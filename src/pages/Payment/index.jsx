import { useEffect, useState, useCallback, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import Spinner from "../../bootstrap/Spinner";
import Skeleton from "../../bootstrap/Skeleton";
import GeideaDropInCheckout from "../../components/Ui/PaymentGateway/GeideaDropInCheckout";
import { useRTLContext } from "../../components/RTLProvider";
import languageData from "../../lib/lang.config.json";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { toast } from "react-toastify";
import {
  appendHoldFieldsToPaymentPayload,
  assertPaymentSeatHold,
  isSeatUnavailableMessage,
  resolveBookingErrorMessage,
  SeatHoldError,
} from "../../helpers/seatHold";
import { getLangLabel } from "../../helpers/langLabel.js";
import { resolveGeideaLanguage } from "../../helpers/geideaLanguage.js";
import { buildRoundTripPaymentPayload } from "../../helpers/checkoutDiscount.js";
import { ensureCouponEligibleForBooking } from "../../helpers/couponEligibility.js";
import {
  getOutboundSearchDate,
  getReturnSearchDate,
  getRoundTripReturnLocationIds,
  getSearchJourneyDate,
} from "../../helpers/bookingJourney.js";
import {
  fetchLocationsCatalog,
  locationDisplayName,
} from "../../helpers/placesApi.js";
import { finalizePaymentAfterSuccess } from "../../helpers/finalizePaymentBooking.js";
import {
  PaymentBody,
  PaymentHeader,
  PaymentWrapper,
  SpinnerWrapper,
  BackButtonContainer,
  BackButton,
  PaymentFormContainer,
} from "./Payment.styles.js";
import Button from "../../bootstrap/Button";
import { FaArrowLeft } from "react-icons/fa";

const Payment = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const { webSettingData, fareSummery, userProfileInfo } = useSelector(
    (state) => state.busLists
  );
  const { isRTL } = useRTLContext();
  const [loading, setLoading] = useState(false);
  const [passengerInformation, setPassengerInformation] = useState({
    address: "",
    city: "",
    country_id: "",
    first_name: "",
    id_number: "",
    id_type: "",
    last_name: "",
    login_email: "",
    login_mobile: "",
    slug: "",
    status: "",
    user_id: "",
    zip_code: "",
  });

  // Drop-in checkout state
  const [showDropInCheckout, setShowDropInCheckout] = useState(false);
  const [sessionId, setSessionId] = useState(null);

  // Track if payment was completed or cancelled
  const paymentFinishedRef = useRef(false);

  // Helper to get current language
  const getLang = () => webSettingData?.language || "en";

  // Load passenger information from localStorage
  useEffect(() => {
    const loadUserData = async () => {
      // First try to get from userProfileInfo (the correct key)
      const storedUserProfileInfo = localStorage.getItem("userProfileInfo");
      if (storedUserProfileInfo) {
        const userData = JSON.parse(storedUserProfileInfo);
        const passengerData = {
          address: userData?.address || "",
          city: userData?.city || "",
          country_id: userData?.country_id || "",
          first_name: userData?.first_name || "",
          id_number: userData?.id_number || "",
          id_type: userData?.id_type || "",
          last_name: userData?.last_name || "",
          login_email: userData?.email || userData?.login_email || "",
          login_mobile: userData?.mobile || userData?.login_mobile || "",
          slug: userData?.slug || "",
          status: userData?.status || "",
          user_id: userData?.user_id || userData?.id || "",
          zip_code: userData?.zip_code || "",
        };
        setPassengerInformation(passengerData);
        console.log("User data loaded from localStorage:", passengerData);
        console.log("Key user fields:", {
          email: passengerData.login_email,
          mobile: passengerData.login_mobile,
          first_name: passengerData.first_name,
          last_name: passengerData.last_name,
          user_id: passengerData.user_id
        });
      } else {
        // Fallback to passengerInformation key (from checkout page)
        const storedPassengerInfo = localStorage.getItem("passengerInformation");
        if (storedPassengerInfo) {
          const parsedData = JSON.parse(storedPassengerInfo);
          setPassengerInformation(parsedData);
          console.log("User data loaded from checkout localStorage key:", parsedData);
          console.log("Key user fields from checkout:", {
            email: parsedData.login_email,
            mobile: parsedData.login_mobile,
            first_name: parsedData.first_name,
            last_name: parsedData.last_name,
            user_id: parsedData.user_id
          });
        } else {
          // Check if we have user data in Redux store
          if (userProfileInfo && Object.keys(userProfileInfo).length > 0) {
            const passengerData = {
              address: userProfileInfo?.address || "",
              city: userProfileInfo?.city || "",
              country_id: userProfileInfo?.country_id || "",
              first_name: userProfileInfo?.first_name || "",
              id_number: userProfileInfo?.id_number || "",
              id_type: userProfileInfo?.id_type || "",
              last_name: userProfileInfo?.last_name || "",
              login_email: userProfileInfo?.email || userProfileInfo?.login_email || "",
              login_mobile: userProfileInfo?.mobile || userProfileInfo?.login_mobile || "",
              slug: userProfileInfo?.slug || "",
              status: userProfileInfo?.status || "",
              user_id: userProfileInfo?.user_id || userProfileInfo?.id || "",
              zip_code: userProfileInfo?.zip_code || "",
            };
            setPassengerInformation(passengerData);
            console.log("User data loaded from Redux store:", passengerData);
            console.log("Key user fields:", {
              email: passengerData.login_email,
              mobile: passengerData.login_mobile,
              first_name: passengerData.first_name,
              last_name: passengerData.last_name,
              user_id: passengerData.user_id
            });
          } else {
            // If no user data in localStorage or Redux, try to fetch from API
            const token = localStorage.getItem("token");
            if (token) {
              try {
                const response = await fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/passangers/info`, {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                });
                const result = await response.json();
                if (result?.status === "success") {
                  const userData = result?.data;
                  const passengerData = {
                    address: userData?.address || "",
                    city: userData?.city || "",
                    country_id: userData?.country_id || "",
                    first_name: userData?.first_name || "",
                    id_number: userData?.id_number || "",
                    id_type: userData?.id_type || "",
                    last_name: userData?.last_name || "",
                    login_email: userData?.email || userData?.login_email || "",
                    login_mobile: userData?.mobile || userData?.login_mobile || "",
                    slug: userData?.slug || "",
                    status: userData?.status || "",
                    user_id: userData?.user_id || userData?.id || "",
                    zip_code: userData?.zip_code || "",
                  };
                  setPassengerInformation(passengerData);
                  // Store in localStorage for future use
                  localStorage.setItem("userProfileInfo", JSON.stringify(userData));
                  console.log("User data fetched from API and stored:", userData);
                  console.log("Key user fields:", {
                    email: passengerData.login_email,
                    mobile: passengerData.login_mobile,
                    first_name: passengerData.first_name,
                    last_name: passengerData.last_name,
                    user_id: passengerData.user_id
                  });
                }
              } catch (error) {
                console.error("Error fetching user data:", error);
              }
            }
          }
        }
      }
    };

    loadUserData();
  }, []);

  // Check if we have valid booking data on page load
  useEffect(() => {
    const bookingInfo = localStorage.getItem("bookingInfo");
    const searchInfo = localStorage.getItem("searchInfo");
    const journeyInfo = localStorage.getItem("journeyInfo");

    const hasValidBookingData = bookingInfo || journeyInfo;
    const hasValidSearchData = searchInfo;

    if (!hasValidBookingData) {
      console.log("No booking info - redirecting to booking page");
      toast.error(
        languageData?.checkout_no_booking_info_error?.[getLang()] ||
          "No booking information found. Please select seats first."
      );
      history.push("/booking");
      return;
    }

    if (!hasValidSearchData) {
      console.log("No search info - redirecting to home");
      toast.error(
        languageData?.payment_no_search_info_error?.[getLang()] ||
          "No search information found. Please search for a trip first."
      );
      history.push("/");
      return;
    }

    // If we have valid data, start payment process
    initiateGeideaPayment();
  }, [history]);

  // --- Payment Logic for Drop-in Checkout ---
  const createPaymentSession = async (amount) => {
    try {
      // Get booking data from localStorage (as in Payment component)
      const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo"));
      const searchInfo = JSON.parse(localStorage.getItem("searchInfo"));
      const returnFirstJourneyInfo = JSON.parse(
        localStorage.getItem("returnFirstJourneyInfo") || "null"
      );
      let passengerInfo = passengerInformation;

      // Load locations for name conversion (best-effort only; never block payment flow)
      let locations = [];
      try {
        locations = await fetchLocationsCatalog(
          webSettingData?.language || localStorage.getItem("lang") || "en"
        );
      } catch (error) {
        console.error("Error loading locations:", error);
      }

      // Helper function to get location name by ID
      const getLocationName = (locationId) => {
        if (!locationId) return "Location not specified";
        if (!Array.isArray(locations)) return `Location ${locationId}`;
        const location = locations.find(
          (loc) => String(loc?.id) === String(locationId)
        );
        return locationDisplayName(location) || `Location ${locationId}`;
      };

      // Final fallback: if passengerInformation is empty, try to get from localStorage directly
      if (!passengerInfo || Object.keys(passengerInfo).length === 0 ||
        (!passengerInfo.login_email && !passengerInfo.email &&
          !passengerInfo.login_mobile && !passengerInfo.mobile)) {
        console.log("Passenger information is empty, trying direct localStorage access...");
        const directPassengerInfo = localStorage.getItem("passengerInformation");
        if (directPassengerInfo) {
          const parsedData = JSON.parse(directPassengerInfo);
          passengerInfo = parsedData;
          console.log("Loaded user data directly from localStorage:", parsedData);
        }
      }

      // Validate that we have required user information
      console.log("Current passenger information:", passengerInfo);
      console.log("Checking user data availability:", {
        hasEmail: !!(passengerInfo?.login_email || passengerInfo?.email),
        hasMobile: !!(passengerInfo?.login_mobile || passengerInfo?.mobile),
        hasFirstName: !!passengerInfo?.first_name,
        hasLastName: !!passengerInfo?.last_name,
        hasUserId: !!passengerInfo?.user_id
      });

      if (!passengerInfo?.login_email && !passengerInfo?.email) {
        console.warn("No email found in passenger information");
      }
      if (!passengerInfo?.login_mobile && !passengerInfo?.mobile) {
        console.warn("No mobile found in passenger information");
      }
      if (!passengerInfo?.first_name) {
        console.warn("No first name found in passenger information");
      }
      if (!passengerInfo?.last_name) {
        console.warn("No last name found in passenger information");
      }

      let discountData = JSON.parse(localStorage.getItem("discount") || "null");

      const resolvedUserId =
        passengerInfo?.user_id || passengerInfo?.id || "";

      const ticketToken = await assertPaymentSeatHold({
        bookingInfo,
        searchInfo,
        returnFirstJourneyInfo,
      });

      const currentBookingInfo =
        JSON.parse(localStorage.getItem("bookingInfo") || "null") || bookingInfo;

      const couponGate = await ensureCouponEligibleForBooking({
        discount: discountData,
        bookingInfo: currentBookingInfo,
        searchInfo,
      });
      if (couponGate.rejected) {
        discountData = null;
        toast.error(
          languageData?.coupon_invalid_error?.[getLang()] ||
            languageData?.coupon_invalid_error?.en ||
            "coupon not valid"
        );
      } else {
        discountData = couponGate.discount;
      }

      const isRoundTrip =
        currentBookingInfo?.isRoundTrip &&
        currentBookingInfo?.departure &&
        currentBookingInfo?.return;

      const geideaLanguage = resolveGeideaLanguage(getLang());

      if (isRoundTrip) {
        // Round trip payment processing
        console.log("Processing round trip payment...");

        if (!currentBookingInfo?.departure?.trip_id)
          throw new Error("Departure trip ID is required");
        if (!currentBookingInfo?.departure?.subtripId)
          throw new Error("Departure subtrip ID is required");
        if (!currentBookingInfo?.return?.trip_id)
          throw new Error("Return trip ID is required");
        if (!currentBookingInfo?.return?.subtripId)
          throw new Error("Return subtrip ID is required");
        if (!returnFirstJourneyInfo?.pickLocation)
          throw new Error("Departure pick location is required");
        if (!returnFirstJourneyInfo?.dropLocation)
          throw new Error("Departure drop location is required");
        if (!searchInfo?.pickLocation)
          throw new Error("Return pick location is required");
        if (!searchInfo?.dropLocation)
          throw new Error("Return drop location is required");
        if (!currentBookingInfo?.departure?.seatnumbers)
          throw new Error("Departure seat numbers are required");
        if (!currentBookingInfo?.return?.seatnumbers)
          throw new Error("Return seat numbers are required");
        if (!returnFirstJourneyInfo?.journeydate)
          throw new Error("Departure journey date is required");
        if (!searchInfo?.journeydate)
          throw new Error("Return journey date is required");

        const returnLocations = getRoundTripReturnLocationIds(returnFirstJourneyInfo);
        const outboundJourneyDate = getOutboundSearchDate(returnFirstJourneyInfo);
        const returnJourneyDate = getReturnSearchDate(searchInfo);

        const roundTripPayload = {
          ...buildRoundTripPaymentPayload({
            bookingInfo: currentBookingInfo,
            searchInfo,
            returnFirstJourneyInfo,
            passengerInfo: { ...passengerInfo, user_id: resolvedUserId },
            discount: discountData,
            outboundJourneyDate,
            returnJourneyDate,
            returnPickLocationId: returnLocations.return_pick_location_id,
            returnDropLocationId: returnLocations.return_drop_location_id,
            locationName: getLocationName,
          }),
          callbackUrl: `${window.location.origin}/payment`,
          dropInCheckout: true,
          UiMode: "dropin",
          language: geideaLanguage,
        };
        console.log("User details in round trip payload:", {
          email: roundTripPayload.email,
          mobile: roundTripPayload.mobile,
          first_name: roundTripPayload.first_name,
          last_name: roundTripPayload.last_name,
          user_id: roundTripPayload.user_id
        });
        console.log("Location details in round trip payload:", {
          pick_location_name: roundTripPayload.pick_location_name,
          drop_location_name: roundTripPayload.drop_location_name,
          return_pick_location_name: roundTripPayload.return_pick_location_name,
          return_drop_location_name: roundTripPayload.return_drop_location_name
        });

        const response = await fetch(
          `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/round-trip-payment-process`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Basic ${btoa(
                `${process.env.REACT_APP_GEIDEA_MERCHANT_PUBLIC_KEY}:${process.env.REACT_APP_GEIDEA_API_KEY}`
              )}`,
            },
            body: JSON.stringify(
              appendHoldFieldsToPaymentPayload(roundTripPayload, {
                ticketToken,
                journeyDate: outboundJourneyDate,
                bookingInfo: currentBookingInfo,
              })
            ),
          }
        );

        const data = await response.json();
        console.log("Round trip payment API response:", data);

        if (!response.ok) {
          const msg =
            data.message || "Failed to create round trip payment session";
          if (isSeatUnavailableMessage(msg)) {
            throw new SeatHoldError(msg);
          }
          throw new Error(msg);
        }

        if (data.status !== "success") {
          const msg =
            data.message || "Round trip payment session creation failed";
          if (isSeatUnavailableMessage(msg)) {
            throw new SeatHoldError(msg);
          }
          throw new Error(msg);
        }

        // Extract session ID from response
        const sessionId = data.data?.sessionId;
        if (!sessionId) {
          throw new Error("Session ID not found in response");
        }

        // Return the session ID for Geidea drop-in checkout
        return sessionId;
      } else {
        // Single trip payment processing (existing logic)
        console.log("Processing single trip payment...");

        if (!bookingInfo?.trip_id) throw new Error("Trip ID is required");
        if (!bookingInfo?.subtripId) throw new Error("Subtrip ID is required");
        if (!searchInfo?.pickLocation)
          throw new Error("Pick location is required");
        if (!searchInfo?.dropLocation)
          throw new Error("Drop location is required");
        if (!bookingInfo?.seatnumbers)
          throw new Error("Seat numbers are required");
        if (!searchInfo?.journeydate)
          throw new Error("Journey date is required");

        const paymentPayload = {
          amount: amount,
          user_id: resolvedUserId,
          trip_id: bookingInfo?.trip_id,
          subtrip_id: bookingInfo?.subtripId,
          pick_location_id: searchInfo?.pickLocation,
          drop_location_id: searchInfo?.dropLocation,
          pick_location_name: getLocationName(searchInfo?.pickLocation),
          drop_location_name: getLocationName(searchInfo?.dropLocation),
          pickstand: bookingInfo?.pickstand,
          dropstand: bookingInfo?.dropstand,
          totalprice: fareSummery?.grandTotal,
          discount: 0,
          tax: 0,
          grandtotal: fareSummery?.grandTotal,
          offerer: "0",
          seatnumbers: bookingInfo?.seatnumbers,
          totalseat: bookingInfo?.totalseat,
          journeyDate: getSearchJourneyDate(searchInfo),
          email: passengerInfo?.login_email || passengerInfo?.email || "",
          mobile: passengerInfo?.login_mobile || passengerInfo?.mobile || "",
          first_name: passengerInfo?.first_name || "",
          last_name: passengerInfo?.last_name || "",
          country_id: passengerInfo?.country_id || "",
          callbackUrl: `${window.location.origin}/payment`,
          dropInCheckout: true, // Add flag for drop-in checkout
          UiMode: "dropin", // Add drop-in mode parameter
          language: geideaLanguage,
        };

        console.log("Single trip payment payload:", paymentPayload);
        console.log("User details in payload:", {
          email: paymentPayload.email,
          mobile: paymentPayload.mobile,
          first_name: paymentPayload.first_name,
          last_name: paymentPayload.last_name,
          user_id: paymentPayload.user_id
        });
        console.log("Location details in single trip payload:", {
          pick_location_name: paymentPayload.pick_location_name,
          drop_location_name: paymentPayload.drop_location_name
        });

        const response = await fetch(
          `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/payment-process`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Basic ${btoa(
                `${process.env.REACT_APP_GEIDEA_MERCHANT_PUBLIC_KEY}:${process.env.REACT_APP_GEIDEA_API_KEY}`
              )}`,
            },
            body: JSON.stringify(
              appendHoldFieldsToPaymentPayload(paymentPayload, {
                ticketToken,
                journeyDate: getSearchJourneyDate(searchInfo),
                bookingInfo: currentBookingInfo,
              })
            ),
          }
        );

        const data = await response.json();
        console.log("Single trip payment API response:", data);

        if (!response.ok) {
          const msg = data.message || "Failed to create payment session";
          if (isSeatUnavailableMessage(msg)) {
            throw new SeatHoldError(msg);
          }
          throw new Error(msg);
        }

        if (data.status !== "success") {
          const msg = data.message || "Payment session creation failed";
          if (isSeatUnavailableMessage(msg)) {
            throw new SeatHoldError(msg);
          }
          throw new Error(msg);
        }

        // Extract session ID from response
        let sessionId = null;

        if (data.data?.sessionId) {
          sessionId = data.data.sessionId;
        } else if (data.sessionId) {
          sessionId = data.sessionId;
        } else {
          console.error("Unexpected response structure:", data);
          throw new Error("Session ID not found in response");
        }

        if (!sessionId) {
          throw new Error("Session ID not received from server");
        }

        console.log("Session ID:", sessionId);
        return sessionId;
      }
    } catch (error) {
      console.error("Session creation error:", error);
      if (error instanceof SeatHoldError) {
        throw error;
      }
      throw new Error(`Payment session creation failed: ${error.message}`);
    }
  };

  // Payment callbacks for drop-in checkout - memoized to prevent re-renders
  const onSuccess = useCallback(
    async (data) => {
      if (paymentFinishedRef.current) {
        return;
      }
      paymentFinishedRef.current = true;
      setShowDropInCheckout(false);
      const currentSessionId = sessionId;
      setSessionId(null);
      toast.success(
        languageData?.payment_success_message?.[getLang()] || "Payment successful!"
      );

      await finalizePaymentAfterSuccess({
        paymentCallbackData: data,
        sessionId: currentSessionId,
        dispatch,
        history,
        languageData,
        lang: getLang(),
      });
    },
    [history, sessionId, dispatch, webSettingData?.language]
  );

  const onError = useCallback((data) => {
    paymentFinishedRef.current = true;
    setShowDropInCheckout(false);
    setSessionId(null);
    console.error("Payment error:", data);
    const errorMessage =
      data?.detailResponseMessage ||
      data?.responseMessage ||
      data?.message ||
      languageData?.payment_failed_generic_message?.[getLang()] ||
      "Payment failed. Please try again.";
    toast.error(
      `${languageData?.payment_failed_prefix?.[getLang()] || "Payment failed"}: ${errorMessage}`
    );
  }, [webSettingData?.language]);

  const onCancel = useCallback((data) => {
    paymentFinishedRef.current = true;
    setShowDropInCheckout(false);
    setSessionId(null);
    console.log("Payment cancelled:", data);
    toast.warning(
      languageData?.payment_cancelled_message?.[getLang()] || "Payment was cancelled"
    );
  }, []);

  const onCloseDropInCheckout = useCallback(() => {
    setShowDropInCheckout(false);
    setSessionId(null);
  }, []);

  const initiateGeideaPayment = async () => {
    try {
      setLoading(true);
      const amount = fareSummery?.grandTotal;
      if (!amount || amount <= 0) throw new Error("Invalid payment amount");

      const sessionId = await createPaymentSession(amount);
      if (!sessionId) throw new Error("Invalid session ID received");

      // Use drop-in checkout
      console.log("Using drop-in checkout approach");
      setSessionId(sessionId);
      setShowDropInCheckout(true);
      setLoading(false); // Hide loading before showing payment form

      // Scroll to payment form after a short delay
      setTimeout(() => {
        const paymentForm = document.getElementById("payment-form");
        if (paymentForm) {
          paymentForm.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);
    } catch (error) {
      console.error("Payment initialization error:", error);
      const lang = webSettingData?.language || "en";
      const paymentErrorMessage =
        error instanceof SeatHoldError
          ? resolveBookingErrorMessage(error.message, lang, languageData)
          : error.message ||
            getLangLabel(
              languageData.payment_processing_failed_error,
              lang,
              "Payment processing failed. Please try again."
            );
      toast.error(paymentErrorMessage);
      setLoading(false);
      if (error instanceof SeatHoldError) {
        const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo") || "null");
        const searchInfo = JSON.parse(localStorage.getItem("searchInfo") || "null");
        const bookingPath =
          bookingInfo?.subtripId && searchInfo?.journeydate
            ? `/booking/${bookingInfo.subtripId}/${searchInfo.journeydate}`
            : "/";
        setTimeout(() => history.push(bookingPath), 2500);
      }
    }
  };

  // Handle back button - always go to home page
  const handleBack = () => {
    history.push("/");
  };

  return (
    <Layout
      title={languageData?.payment_page_title?.[getLang()] || "Payment"}
      description={
        languageData?.seo_payment_description?.[getLang()] ||
        "Pay securely to confirm your bus ticket."
      }
      userProfileInfo={passengerInformation}
    >
      <style>
        {`
          /* Ensure Geidea payment form doesn't overflow */
          #checkout-tag iframe,
          #checkout-tag > div {
            max-width: 100% !important;
            width: 100% !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }
          
          /* Mobile responsive adjustments */
          @media (max-width: 768px) {
            #checkout-tag iframe,
            #checkout-tag > div {
              min-width: 0 !important;
              max-width: calc(100vw - 60px) !important;
            }
          }
          
          @media (max-width: 480px) {
            #checkout-tag iframe,
            #checkout-tag > div {
              max-width: calc(100vw - 40px) !important;
            }
          }
        `}
      </style>
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        width: '100%',
        padding: '0 15px',
        boxSizing: 'border-box'
      }}>
        {/* Back Button */}
        <BackButtonContainer>
          <BackButton
            onClick={handleBack}
            buttonColor={webSettingData?.buttoncolor}
            buttonTextColor={webSettingData?.buttontextcolor}
            buttonHoverColor={webSettingData?.buttoncolorhover}
          >
            <FaArrowLeft style={{ fontSize: 20 }} />
            Back to Home
          </BackButton>
        </BackButtonContainer>
      </div>

      {loading && !showDropInCheckout ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
          <Skeleton width="120px" height="120px" borderRadius="15px" />
        </div>
      ) : (
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          width: '100%',
          padding: '0 15px',
          boxSizing: 'border-box'
        }}>
          <PaymentBody>
            <PaymentWrapper>
              <PaymentHeader isRTL={isRTL}>
                <h2>
                  {languageData?.payment_page_title?.[getLang()] || "Payment"}
                </h2>
                <p>
                  {languageData?.payment_page_subtitle?.[getLang()] ||
                    "Complete your payment to confirm your booking"}
                </p>
              </PaymentHeader>

              {/* Payment Form */}
              {showDropInCheckout && sessionId && (
                <PaymentFormContainer id="payment-form">
                  <GeideaDropInCheckout
                    key={sessionId}
                    sessionId={sessionId}
                    onSuccess={onSuccess}
                    onError={onError}
                    onCancel={onCancel}
                    onClose={onCloseDropInCheckout}
                  />
                </PaymentFormContainer>
              )}
            </PaymentWrapper>
          </PaymentBody>
        </div>
      )}
    </Layout>
  );
};

export default Payment;

