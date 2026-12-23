import { useEffect, useState, useRef, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import Row from "../../bootstrap/Row";
import Skeleton from "../../bootstrap/Skeleton";
import Contact from "../../components/Ui/Contact";
import PassengersCheckList from "../../components/Ui/PassengersCheckList";
import SideBar from "../../components/Ui/SideBar";
import TravellerInformation from "../../components/Ui/TravellerInformation";
import { useRTLContext } from "../../components/RTLProvider";
import { formatBookingDate } from "../../helpers";
import {
  getOutboundSearchDate,
  getReturnSearchDate,
  getRoundTripReturnLocationIds,
  getSearchJourneyDate,
} from "../../helpers/bookingJourney.js";
import {
  appendHoldFieldsToPaymentPayload,
  assertPaymentSeatHold,
  isSeatUnavailableMessage,
  resolveBookingErrorMessage,
  SeatHoldError,
} from "../../helpers/seatHold";
import { releaseIncompleteBookingHolds } from "../../helpers/activeBooking.js";
import {
  flushSeatHoldReleaseSync,
  lockSeatHoldForPayment,
  unlockSeatHoldForPayment,
} from "../../helpers/seatHold.js";
import { getLangLabel } from "../../helpers/langLabel.js";
import { resolveGeideaLanguage } from "../../helpers/geideaLanguage.js";
import {
  buildRoundTripPaymentPayload,
  resolveCheckoutDiscount,
} from "../../helpers/checkoutDiscount.js";
import { ensureCouponEligibleForBooking } from "../../helpers/couponEligibility.js";
import {
  fetchLocationsCatalog,
  locationDisplayName,
} from "../../helpers/placesApi.js";
import {
  buildReturnLaterCheckoutPayload,
  readReturnLaterBookingFlag,
} from "../../helpers/returnLater.js";
import { startReturnLaterPayment } from "../../services/returnLaterApi.js";
import {
  clearBookingHoldTimer,
  getHoldRemainingSeconds,
} from "../../helpers/bookingHoldTimer.js";
import { useBookingHoldTimer } from "../../hooks/useBookingHoldTimer.js";
import { finalizePaymentAfterSuccess } from "../../helpers/finalizePaymentBooking.js";
import { fetchPassengerInfo } from "../../helpers/safeAuthFetch";
import languageData from "../../lib/lang.config.json";
import SinglePhoto from "../../components/Ui/SinglePhoto";
import Advertisment from "../../components/Ui/Advertisment";
import GeideaDropInCheckout from "../../components/Ui/PaymentGateway/GeideaDropInCheckout";
import {
  ComingSoonBadge,
  MethodCopy,
  MethodDesc,
  MethodOption,
  MethodOptionInner,
  MethodRechargeBtn,
  MethodTitle,
  WalletButton,
} from "../../components/Ui/Wallet/Wallet.styles";
import { fetchWalletBalance, fetchPayMethods } from "../../services/passengerWalletApi";
import {
  canWalletRecharge,
  findWalletPayMethod,
  frozenWalletErrorMessage,
  getWalletCheckoutBlockReason,
  hasPositiveWalletBalance,
  isFrozenWalletApiError,
  isWalletPayable,
  isWalletPayBlocked,
  isWalletTopupBlocked,
  normalizeWalletPayMethod,
  resolveCheckoutFareAmount,
  resolveWalletPayMethodId,
  walletDisabledReasonText,
} from "../../helpers/walletPayMethod";
import { bookTicketWithWallet } from "../../helpers/walletCheckoutBooking.js";
import { toast } from "react-toastify";
import {
  CheckoutBody,
  LeftSide,
  LeftSideHeader,
  LeftSideWrapper,
  RightSide,
  SectionCard,
  SectionCardHeader,
  SectionNumber,
  SectionTitle,
  SectionBody,
  TimerBanner,
  TimerCountdown,
  TripInfoCard,
  TripInfoRow,
  TripLeg,
  TripLegTitle,
  TripRoute,
  TripMeta,
  PaymentCTASection,
  PaymentCTAHeader,
  PaymentCTATitle,
  StepProgress,
  StepDot,
  PaymentBody,
  ValidationBanner,
  BackBtn,
} from "./Checkout.styles.js";
import Button from "../../bootstrap/Button";
import { FaArrowLeft, FaChevronDown, FaChevronUp } from "react-icons/fa";

// Trip Details Display Component
const TripDetailsDisplay = ({
  bookingInfo,
  searchInfo,
  returnFirstJourneyInfo,
  webSettingData,
  languageData,
}) => {
  const [locations, setLocations] = useState([]);
  const returnPickLocationId =
    searchInfo?.pickLocation ?? searchInfo?.originLocation;
  const returnDropLocationId =
    searchInfo?.dropLocation ?? searchInfo?.destinationLocation;
  const returnJourneyDate =
    searchInfo?.journeydate ?? searchInfo?.rtt ?? searchInfo?.returnDate;

  const uiLang = webSettingData?.language || "en";

  // Load locations when UI language changes
  useEffect(() => {
    let cancelled = false;
    fetchLocationsCatalog(uiLang)
      .then((rows) => {
        if (!cancelled) setLocations(rows || []);
      })
      .catch((error) => console.error("Error loading locations:", error));
    return () => {
      cancelled = true;
    };
  }, [uiLang]);

  // Helper function to get location name by ID
  const getLocationName = (locationId) => {
    if (!locationId) return "Location not specified";
    const location = locations.find(
      (loc) => String(loc.id) === String(locationId)
    );
    const name = locationDisplayName(location);
    return name || `Location ${locationId}`;
  };

  // Helper function to format seat numbers
  const formatSeatNumbers = (seatNumbers) => {
    if (!seatNumbers) return "N/A";
    if (typeof seatNumbers === "string") {
      return seatNumbers.split(",").join(", ");
    }
    return seatNumbers;
  };

  // Keep route text stable for RTL languages:
  // render origin -> destination in a fixed visual order.
  const renderRoute = (from, to) => (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "6px",
        direction: "ltr",
        unicodeBidi: "isolate",
      }}
    >
      <span dir="auto">{from}</span>
      <span aria-hidden="true">→</span>
      <span dir="auto">{to}</span>
    </span>
  );

  return (
    <TripInfoCard>
      <TripInfoRow>
        {/* Departure Trip */}
        <TripLeg type="departure">
          <TripLegTitle>{languageData?.checkout_page_departure_trip?.[webSettingData?.language || "en"] || "Departure Trip"}</TripLegTitle>
          <TripRoute>
            {renderRoute(
              getLocationName(returnFirstJourneyInfo?.pickLocation),
              getLocationName(returnFirstJourneyInfo?.dropLocation)
            )}
          </TripRoute>
          <TripMeta>
            <span>📅 {formatBookingDate(returnFirstJourneyInfo?.journeydate) || returnFirstJourneyInfo?.journeydate}</span>
          </TripMeta>
          <TripMeta>
            <span>💺 {bookingInfo.departure?.totalseat} {languageData?.checkout_page_seat_singular?.[webSettingData?.language || "en"] || "seat"}{bookingInfo.departure?.totalseat !== 1 ? 's' : ''} • {formatSeatNumbers(bookingInfo.departure?.seatnumbers)}</span>
          </TripMeta>
        </TripLeg>

        {/* Return Trip */}
        <TripLeg type="return">
          <TripLegTitle>{languageData?.checkout_page_return_trip?.[webSettingData?.language || "en"] || "Return Trip"}</TripLegTitle>
          <TripRoute>
            {renderRoute(
              getLocationName(returnPickLocationId),
              getLocationName(returnDropLocationId)
            )}
          </TripRoute>
          <TripMeta>
            <span>📅 {formatBookingDate(returnJourneyDate) || returnJourneyDate}</span>
          </TripMeta>
          <TripMeta>
            <span>💺 {bookingInfo.return?.totalseat} {languageData?.checkout_page_seat_singular?.[webSettingData?.language || "en"] || "seat"}{bookingInfo.return?.totalseat !== 1 ? 's' : ''} • {formatSeatNumbers(bookingInfo.return?.seatnumbers)}</span>
          </TripMeta>
        </TripLeg>
      </TripInfoRow>
    </TripInfoCard>
  );
};

const Checkout = () => {
  const history = useHistory();
  const dispatch = useDispatch();
  const { webSettingData, fareSummery } = useSelector(
    (state) => state.busLists
  );
  const { isRTL } = useRTLContext();
  const [width, setWidth] = useState();
  const [discountValue, setDiscountValue] = useState(null);
  const [subTripid, setSubtripid] = useState(null);
  // Removed loading state - no longer needed for payment
  const [rangeValue, setRangeValue] = useState({
    min: 300,
    max: 3000,
  });
  const [paymentStutas, setPaymentStutas] = useState("");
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

  const [isRegesteredUser, setRegesteredUser] = useState(false);
  const [token, setToken] = useState("");
  const [returnAmmount, setReturnAmmount] = useState(null);
  const [regularAmmount, setRegularAmmount] = useState(null);
  // Removed PayPal client ID - no longer needed

  // Removed drop-in checkout state - now handled on payment page

  const [values, setValues] = useState({
    id_type: "nid",
    mobile_country_code: "",
  });
  const innerWidth = window.innerWidth;
  const getLang = () => webSettingData?.language || "en";
  const paymentFinalizedRef = useRef(false);
  const abandoningRef = useRef(false);

  const releaseSeats = useCallback(async (useBeacon = false) => {
    try {
      await releaseIncompleteBookingHolds({ useBeacon });
    } catch (error) {
      console.error("Error releasing seats:", error);
    }
  }, []);

  const handleHoldExpired = useCallback(() => {
    toast.error(
      languageData?.checkout_hold_expired_error?.[getLang()] ||
        "Your seat hold time has ended. The seats have been released."
    );
    releaseSeats();
    history.push("/");
  }, [history, releaseSeats, webSettingData?.language]);

  const {
    holdActive,
    holdTimer,
    activateFromStorage,
    deactivate,
  } = useBookingHoldTimer({ onExpired: handleHoldExpired });

  // Inactivity policy:
  // If user stops interacting with checkout (tab left idle / no events) for 3 minutes,
  // proactively release the seat hold (instead of keeping it until the full 10 minutes).
  const lastActivityAtRef = useRef(Date.now());
  const inactivityTimeoutRef = useRef(null);

  const releaseDueToInactivity = useCallback(async () => {
    if (paymentFinalizedRef.current) return;
    if (!holdActive) return;
    if (abandoningRef.current) return;

    abandoningRef.current = true;
    try {
      // Best-effort release; when user is inactive, keepalive helps.
      await releaseSeats(true);
    } catch {
      // ignore
    } finally {
      deactivate();
    }

    toast.error(
      languageData?.checkout_hold_expired_error?.[getLang()] ||
        "Your seat hold time has ended. The seats have been released."
    );
    history.push("/");
  }, [deactivate, holdActive, history, languageData, releaseSeats, webSettingData?.language]);

  useEffect(() => {
    if (!holdActive) return;

    const INACTIVITY_MS = 3 * 60 * 1000;
    const markActivity = () => {
      lastActivityAtRef.current = Date.now();
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
      inactivityTimeoutRef.current = setTimeout(() => {
        releaseDueToInactivity();
      }, INACTIVITY_MS);
    };

    // Start counting from now (when hold becomes active).
    markActivity();

    const events = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "focus",
    ];

    events.forEach((evt) => window.addEventListener(evt, markActivity, { passive: true }));

    return () => {
      if (inactivityTimeoutRef.current) {
        clearTimeout(inactivityTimeoutRef.current);
      }
      events.forEach((evt) => window.removeEventListener(evt, markActivity));
    };
  }, [holdActive, releaseDueToInactivity]);

  // Validation state
  const [validationStatus, setValidationStatus] = useState({
    isValid: false,
    missingFields: [],
    completedFields: 0,
    totalFields: 4,
  });

  // Policy acceptance state
  const [policyAccepted, setPolicyAccepted] = useState(false);

  // Payment accordion state
  const [paymentAccordionOpen, setPaymentAccordionOpen] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [checkoutAdvertisement, setCheckoutAdvertisement] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [showDropInCheckout, setShowDropInCheckout] = useState(false);
  const [selectedPayMethod, setSelectedPayMethod] = useState("geidea"); // geidea | wallet
  const [walletBalance, setWalletBalance] = useState(null);
  const [walletPayMethodId, setWalletPayMethodId] = useState(null);
  const [walletPayMethod, setWalletPayMethod] = useState(null);
  const [walletLoading, setWalletLoading] = useState(false);

  // Fetch checkout advertisement
  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/adds`)
      .then((res) => res.json())
      .then((result) => {
        const ad = result?.data?.find((item) => item?.pagename === "checkout");
        setCheckoutAdvertisement(ad);
      })
      .catch(() => {});
  }, []);
  const paymentFinishedRef = useRef(false);
  const paymentInProgressRef = useRef(false);
  const sessionIdRef = useRef(null);

  // Validation function to check if required traveler information is filled
  const isTravelerInfoValid = () => {
    const missingFields = [];

    // Only check contact details (email and mobile)
    if (!passengerInformation?.login_email) missingFields.push("Email");
    if (!passengerInformation?.login_mobile)
      missingFields.push("Mobile Number");

    // Check if first passenger name and surname are filled
    if (!passengerInformation?.first_name) {
      missingFields.push("First Passenger Name");
    }
    if (!passengerInformation?.last_name) {
      missingFields.push("Passenger Surname");
    }

    // Check if booking policy is accepted
    if (!policyAccepted) {
      missingFields.push("Booking Policy Acceptance");
    }

    if (missingFields.length > 0) {
      toast.error(
        (
          languageData?.checkout_complete_fields_prefix?.[getLang()] ||
          "Please complete: {fields}"
        ).replace("{fields}", missingFields.join(", "))
      );
      return false;
    }

    return true;
  };

  // Create payment session
  const createPaymentSession = async (amount) => {
    try {
      const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo"));
      const searchInfo = JSON.parse(localStorage.getItem("searchInfo"));
      const returnFirstJourneyInfo = JSON.parse(
        localStorage.getItem("returnFirstJourneyInfo") || "null"
      );
      let discountData = JSON.parse(localStorage.getItem("discount") || "null");
      let passengerInfo = passengerInformation;

      const couponGate = await ensureCouponEligibleForBooking({
        discount: discountData,
        bookingInfo,
        searchInfo,
      });
      if (couponGate.rejected) {
        discountData = null;
        toast.error(
          languageData?.coupon_invalid_error?.[webSettingData?.language || "en"] ||
            languageData?.coupon_invalid_error?.en ||
            "coupon not valid"
        );
      } else {
        discountData = couponGate.discount;
      }

      const getGrandTotalBeforeDiscount = () => {
        if (bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return) {
          const departureTotal = bookingInfo.departure?.seatSummary?.grandTotal || bookingInfo.departure?.totalprice || 0;
          const returnTotal = bookingInfo.return?.seatSummary?.grandTotal || bookingInfo.return?.totalprice || 0;
          return Number(departureTotal) + Number(returnTotal);
        }
        return Number(bookingInfo?.seatSummary?.grandTotal || bookingInfo?.totalprice || 0);
      };

      const grandTotalBeforeDiscount = getGrandTotalBeforeDiscount();
      const oneWayFare = resolveCheckoutDiscount(
        grandTotalBeforeDiscount,
        discountData,
        {
          isRoundTrip: false,
          seatCount: bookingInfo?.totalseat,
          seatnumbers: bookingInfo?.seatnumbers,
        }
      );

      // Load locations for name conversion (best-effort only; never block payment)
      let paymentLocations = [];
      try {
        paymentLocations = await fetchLocationsCatalog(
          webSettingData?.language || "en"
        );
      } catch (error) {
        console.error("Error loading locations:", error);
      }

      // Helper function to get location name by ID
      const getLocationName = (locationId) => {
        if (!locationId) return "Location not specified";
        if (!Array.isArray(paymentLocations)) return `Location ${locationId}`;
        const location = paymentLocations.find(
          (loc) => String(loc?.id) === String(locationId)
        );
        return locationDisplayName(location) || `Location ${locationId}`;
      };

      // Final fallback: if passengerInformation is empty, try to get from localStorage directly
      if (!passengerInfo || Object.keys(passengerInfo).length === 0 ||
        (!passengerInfo.login_email && !passengerInfo.email &&
          !passengerInfo.login_mobile && !passengerInfo.mobile)) {
        const directPassengerInfo = localStorage.getItem("passengerInformation");
        if (directPassengerInfo) {
          passengerInfo = JSON.parse(directPassengerInfo);
        }
      }

      const resolvedUserId =
        passengerInfo?.user_id || passengerInfo?.id || "";

      const ticketToken = await assertPaymentSeatHold({
        bookingInfo,
        searchInfo,
        returnFirstJourneyInfo,
      });

      const currentBookingInfo =
        JSON.parse(localStorage.getItem("bookingInfo") || "null") || bookingInfo;

      // Check if this is a round trip booking
      const isRoundTrip =
        currentBookingInfo?.isRoundTrip &&
        currentBookingInfo?.departure &&
        currentBookingInfo?.return;
      const isReturnLater = readReturnLaterBookingFlag(
        currentBookingInfo,
        searchInfo
      );

      const geideaLanguage = resolveGeideaLanguage(getLang());

      // Return-later: NEVER use round-trip-payment-process
      if (isReturnLater && !isRoundTrip) {
        const quote = currentBookingInfo?.returnLaterQuote || {};
        const returnLaterPayload = buildReturnLaterCheckoutPayload({
          bookingInfo: currentBookingInfo,
          searchInfo,
          passengerInfo: { ...passengerInfo, user_id: resolvedUserId },
          quote,
          payMethod: "geidea",
          geideaExtras: {
            callbackUrl: `${window.location.origin}/checkout`,
            dropInCheckout: true,
            UiMode: "dropin",
            language: geideaLanguage,
          },
        });

        const data = await startReturnLaterPayment(
          appendHoldFieldsToPaymentPayload(returnLaterPayload, {
            ticketToken,
            journeyDate: getSearchJourneyDate(searchInfo),
            bookingInfo: currentBookingInfo,
          }),
          getLang()
        );

        const sessionId = data?.sessionId || data?.session_id;
        if (!sessionId) {
          throw new Error(
            data?.message || "Failed to create return-later payment session"
          );
        }
        if (data?.return_later) {
          localStorage.setItem(
            "bookingInfo",
            JSON.stringify({
              ...currentBookingInfo,
              returnLaterEntitlementPreview: data.return_later,
            })
          );
        }
        return sessionId;
      }

      if (isRoundTrip) {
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
          callbackUrl: `${window.location.origin}/checkout`,
          dropInCheckout: true,
          UiMode: "dropin",
          language: geideaLanguage,
        };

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
        console.log("Round trip payment response:", data);

        if (!response.ok || data.status !== "success") {
          const msg = data.message || "Failed to create round trip payment session";
          if (isSeatUnavailableMessage(msg)) {
            throw new SeatHoldError(msg);
          }
          throw new Error(msg);
        }

        const sessionId = data.data?.sessionId;
        console.log("Round trip session ID:", sessionId);
        return sessionId;
      } else {
        // Single trip payment processing
        // amount + grandtotal must both be the payable (after offer). Never send UI amount alone.
        const payableAmount = oneWayFare.payable;
        const paymentPayload = {
          amount: payableAmount,
          user_id: resolvedUserId,
          trip_id: bookingInfo?.trip_id,
          subtrip_id: bookingInfo?.subtripId,
          pick_location_id: searchInfo?.pickLocation,
          drop_location_id: searchInfo?.dropLocation,
          pick_location_name: getLocationName(searchInfo?.pickLocation),
          drop_location_name: getLocationName(searchInfo?.dropLocation),
          pickstand: bookingInfo?.pickstand,
          dropstand: bookingInfo?.dropstand,
          totalprice: grandTotalBeforeDiscount,
          discount: oneWayFare.couponAmount,
          tax: 0,
          grandtotal: payableAmount,
          offerer: oneWayFare.offerer || "0",
          seatnumbers: bookingInfo?.seatnumbers,
          totalseat: bookingInfo?.totalseat,
          journeyDate: getSearchJourneyDate(searchInfo),
          email: passengerInfo?.login_email || passengerInfo?.email || "",
          mobile: passengerInfo?.login_mobile || passengerInfo?.mobile || "",
          first_name: passengerInfo?.first_name || "",
          last_name: passengerInfo?.last_name || "",
          country_id: passengerInfo?.country_id || "",
          callbackUrl: `${window.location.origin}/checkout`,
          dropInCheckout: true,
          UiMode: "dropin",
          language: geideaLanguage,
        };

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
        console.log("Single trip payment response:", data);

        if (!response.ok || data.status !== "success") {
          const msg = data.message || "Failed to create payment session";
          if (isSeatUnavailableMessage(msg)) {
            throw new SeatHoldError(msg);
          }
          throw new Error(msg);
        }

        const sessionId = data.data?.sessionId || data.sessionId;
        console.log("Single trip session ID:", sessionId);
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

  // Keep latest session id for success handler without re-creating Geidea UI.
  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  const onSuccess = useCallback(
    async (data) => {
      if (paymentFinishedRef.current) {
        return;
      }
      paymentFinishedRef.current = true;
      paymentFinalizedRef.current = true;
      paymentInProgressRef.current = false;
      deactivate();
      setShowDropInCheckout(false);
      const currentSessionId = sessionIdRef.current;
      setSessionId(null);
      setPaymentAccordionOpen(false);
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
    [history, dispatch, deactivate]
  );

  const onError = useCallback((data) => {
    if (paymentFinishedRef.current) {
      return;
    }
    paymentFinishedRef.current = true;
    paymentInProgressRef.current = false;
    paymentFinalizedRef.current = false;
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
    unlockSeatHoldForPayment();
  }, [webSettingData?.language]);

  const onCancel = useCallback((data) => {
    if (paymentFinishedRef.current) {
      return;
    }
    paymentFinishedRef.current = true;
    paymentInProgressRef.current = false;
    paymentFinalizedRef.current = false;
    setShowDropInCheckout(false);
    setSessionId(null);
    console.log("Payment cancelled:", data);
    toast.warning(
      languageData?.payment_cancelled_message?.[getLang()] || "Payment was cancelled"
    );
    unlockSeatHoldForPayment();
  }, []);

  const onCloseDropInCheckout = useCallback(() => {
    paymentInProgressRef.current = false;
    paymentFinishedRef.current = false;
    unlockSeatHoldForPayment();
    setShowDropInCheckout(false);
    setSessionId(null);
    setPaymentAccordionOpen(false);
  }, []);

  const checkoutFareAmount = resolveCheckoutFareAmount(fareSummery);

  const walletBlockReason = getWalletCheckoutBlockReason({
    token,
    walletBalance,
    fare: checkoutFareAmount,
    walletPayMethodId,
    walletPayMethod,
  });

  const walletEligible = walletBlockReason === "ok";
  const walletFrozen =
    walletBlockReason === "frozen" ||
    isWalletPayBlocked(walletBalance, walletPayMethod);
  const walletDisabledReason = walletDisabledReasonText(
    walletPayMethod,
    walletBalance,
    languageData?.wallet_checkout_frozen_unavailable?.[getLang()] ||
      "Frozen — not available"
  );
  // Show wallet row when logged in with a balance (or frozen) so users see why it's blocked.
  const showWalletOption =
    Boolean(token) &&
    Boolean(walletPayMethodId) &&
    (hasPositiveWalletBalance(walletBalance) || walletFrozen);
  const walletNeedsRecharge =
    showWalletOption &&
    !walletFrozen &&
    !isWalletTopupBlocked(walletBalance, walletPayMethod) &&
    canWalletRecharge(walletBalance) &&
    walletBlockReason === "insufficient";

  // Never keep wallet selected when frozen / not payable.
  useEffect(() => {
    if (
      selectedPayMethod === "wallet" &&
      (walletFrozen || !walletEligible)
    ) {
      setSelectedPayMethod("geidea");
    }
  }, [selectedPayMethod, walletFrozen, walletEligible]);

  const loadWalletCheckoutOptions = useCallback(async () => {
    const authToken = localStorage.getItem("token") || token;

    if (!authToken) {
      setWalletBalance(null);
      setWalletPayMethod(null);
      setWalletPayMethodId(resolveWalletPayMethodId([]));
      return { balance: null, payMethod: null };
    }
    setWalletLoading(true);
    try {
      const [balance, paymethods] = await Promise.all([
        fetchWalletBalance(0, authToken),
        fetchPayMethods(authToken).catch(() => []),
      ]);
      const method = normalizeWalletPayMethod(findWalletPayMethod(paymethods));
      setWalletBalance(balance);
      setWalletPayMethod(method);
      setWalletPayMethodId(
        method?.id || resolveWalletPayMethodId(paymethods)
      );
      return { balance, payMethod: method };
    } catch {
      setWalletBalance(null);
      setWalletPayMethod(null);
      setWalletPayMethodId(resolveWalletPayMethodId([]));
      return { balance: null, payMethod: null };
    } finally {
      setWalletLoading(false);
    }
  }, [token]);

  const goToWalletRecharge = useCallback(() => {
    if (isWalletTopupBlocked(walletBalance, walletPayMethod)) {
      toast.error(
        walletDisabledReasonText(
          walletPayMethod,
          walletBalance,
          languageData?.wallet_frozen_no_topup?.[getLang()] ||
            "Wallet is frozen. Top-up is unavailable."
        )
      );
      return;
    }
    history.push({
      pathname: "/tickets",
      state: { openWallet: true, openWalletTopup: true },
    });
  }, [history, walletBalance, walletPayMethod]);

  const startGeideaPayment = async () => {
    paymentFinishedRef.current = false;
    paymentFinalizedRef.current = false;
    paymentInProgressRef.current = true;
    lockSeatHoldForPayment();
    setShowDropInCheckout(false);
    setSessionId(null);

    try {
      setPaymentLoading(true);
      const amount = checkoutFareAmount || fareSummery?.grandTotal;
      if (!amount || amount <= 0) throw new Error("Invalid payment amount");

      const newSessionId = await createPaymentSession(amount);
      if (!newSessionId) throw new Error("Invalid session ID received");

      setSessionId(newSessionId);
      setShowDropInCheckout(true);
      setPaymentLoading(false);

      setTimeout(() => {
        const paymentForm = document.getElementById("checkout-tag");
        if (paymentForm) {
          paymentForm.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 300);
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
      paymentInProgressRef.current = false;
      unlockSeatHoldForPayment();
      setPaymentLoading(false);
      if (error instanceof SeatHoldError) {
        const bookingInfo = JSON.parse(
          localStorage.getItem("bookingInfo") || "null"
        );
        const searchInfo = JSON.parse(
          localStorage.getItem("searchInfo") || "null"
        );
        const bookingPath =
          bookingInfo?.subtripId && searchInfo?.journeydate
            ? `/booking/${bookingInfo.subtripId}/${searchInfo.journeydate}`
            : "/";
        setTimeout(() => history.push(bookingPath), 2500);
      }
    }
  };

  const startWalletPayment = async () => {
    // Always re-read JWT — checkout token state can lag after login.
    const authToken = localStorage.getItem("token") || "";
    if (!authToken) {
      toast.error(
        languageData?.wallet_checkout_login_required?.[getLang()] ||
          "Please log in to pay with wallet."
      );
      return;
    }
    if (authToken !== token) {
      setToken(authToken);
    }

    // Fresh balance + paymethods check — never silently debit a frozen wallet.
    const { balance: liveBalance, payMethod: livePayMethod } =
      await loadWalletCheckoutOptions();
    if (
      isWalletPayBlocked(liveBalance, livePayMethod) ||
      !isWalletPayable(liveBalance, checkoutFareAmount)
    ) {
      const reason = getWalletCheckoutBlockReason({
        token: authToken || token,
        walletBalance: liveBalance,
        fare: checkoutFareAmount,
        walletPayMethodId:
          livePayMethod?.id || walletPayMethodId,
        walletPayMethod: livePayMethod,
      });
      if (reason === "frozen") {
        toast.error(
          walletDisabledReasonText(
            livePayMethod,
            liveBalance,
            languageData?.wallet_checkout_frozen?.[getLang()] ||
              "Wallet is frozen and cannot be used for payment."
          )
        );
        setSelectedPayMethod("geidea");
        return;
      }
      toast.error(
        languageData?.wallet_checkout_insufficient?.[getLang()] ||
          "Wallet balance is insufficient or unavailable for this fare."
      );
      return;
    }

    paymentFinishedRef.current = false;
    paymentFinalizedRef.current = false;
    paymentInProgressRef.current = true;
    lockSeatHoldForPayment();
    setShowDropInCheckout(false);
    setSessionId(null);

    try {
      setPaymentLoading(true);
      const amount = checkoutFareAmount || fareSummery?.grandTotal;
      if (!amount || amount <= 0) throw new Error("Invalid payment amount");

      await bookTicketWithWallet({
        walletPayMethodId,
        fareGrandTotal: amount,
        dispatch,
        history,
        lang: getLang(),
      });
      paymentFinalizedRef.current = true;
      paymentInProgressRef.current = false;
      deactivate();
    } catch (error) {
      console.error("Wallet payment error:", error);
      const lang = webSettingData?.language || "en";
      if (isFrozenWalletApiError(error)) {
        toast.error(
          frozenWalletErrorMessage(
            error,
            languageData?.wallet_checkout_frozen?.[lang] ||
              "Wallet is frozen and cannot be used for payment."
          )
        );
        setSelectedPayMethod("geidea");
        paymentInProgressRef.current = false;
        unlockSeatHoldForPayment();
        return;
      }
      const paymentErrorMessage =
        error instanceof SeatHoldError
          ? resolveBookingErrorMessage(error.message, lang, languageData)
          : error.message ||
            languageData?.wallet_checkout_failed?.[lang] ||
            "Wallet payment failed. Please try again.";
      toast.error(paymentErrorMessage);
      paymentInProgressRef.current = false;
      unlockSeatHoldForPayment();
      if (error instanceof SeatHoldError) {
        const bookingInfo = JSON.parse(
          localStorage.getItem("bookingInfo") || "null"
        );
        const searchInfo = JSON.parse(
          localStorage.getItem("searchInfo") || "null"
        );
        const bookingPath =
          bookingInfo?.subtripId && searchInfo?.journeydate
            ? `/booking/${bookingInfo.subtripId}/${searchInfo.journeydate}`
            : "/";
        setTimeout(() => history.push(bookingPath), 2500);
      }
    } finally {
      setPaymentLoading(false);
    }
  };

  // Wrapper: open accordion + load wallet options (do not auto-start Geidea)
  const handlePaymentWithValidation = async () => {
    if (!isTravelerInfoValid()) {
      return;
    }

    paymentFinishedRef.current = false;
    paymentFinalizedRef.current = false;
    paymentInProgressRef.current = false;
    setShowDropInCheckout(false);
    setSessionId(null);
    setPaymentAccordionOpen(true);
    setSelectedPayMethod("geidea");
    const { balance } = await loadWalletCheckoutOptions();
    // Enough balance → default to wallet payment (never when frozen).
    if (isWalletPayable(balance, resolveCheckoutFareAmount(fareSummery))) {
      setSelectedPayMethod("wallet");
    }
  };

  const handleConfirmSelectedPayment = async () => {
    if (!isTravelerInfoValid()) return;
    if (selectedPayMethod === "wallet") {
      if (walletFrozen) {
        toast.error(
          languageData?.wallet_checkout_frozen?.[getLang()] ||
            "Wallet is frozen and cannot be used for payment."
        );
        setSelectedPayMethod("geidea");
        return;
      }
      if (!walletEligible) {
        toast.info(
          languageData?.checkout_page_wallet_needs_recharge?.[getLang()] ||
            "Balance is less than the fare. Recharge to pay with wallet."
        );
        return;
      }
      await startWalletPayment();
    } else {
      await startGeideaPayment();
    }
  };

  // Function to get validation status for display
  const getValidationStatus = () => {
    const missingFields = [];

    // Only check contact details (email and mobile)
    if (!passengerInformation?.login_email) missingFields.push("Email");
    if (!passengerInformation?.login_mobile)
      missingFields.push("Mobile Number");

    // Check if first passenger name and surname are filled
    if (!passengerInformation?.first_name)
      missingFields.push("First Passenger Name");
    if (!passengerInformation?.last_name)
      missingFields.push("Passenger Surname");

    // Check if booking policy is accepted
    if (!policyAccepted) {
      missingFields.push("Booking Policy Acceptance");
    }

    return {
      isValid: missingFields.length === 0,
      missingFields,
      completedFields: 5 - missingFields.length,
      totalFields: 5,
    };
  };

  // Update validation status when form values change
  useEffect(() => {
    const status = getValidationStatus();
    setValidationStatus(status);
  }, [passengerInformation, values, policyAccepted]);

  // Checkout guard: booking data + active hold from booking page (never start a new timer here).
  useEffect(() => {
    const bookingInfo = localStorage.getItem("bookingInfo");
    const journeyInfo = localStorage.getItem("journeyInfo");
    const hasBooking = bookingInfo || journeyInfo;

    if (!hasBooking) {
      toast.error(
        languageData?.checkout_no_booking_info_error?.[getLang()] ||
          "No booking information found. Please select seats first."
      );
      history.push("/booking");
      return;
    }

    const holdFlag = localStorage.getItem("holdActive");
    const holdExpiry = localStorage.getItem("holdExpiry");

    if (holdFlag !== "true" || !holdExpiry) {
      toast.error(
        languageData?.checkout_no_active_hold_error?.[getLang()] ||
          "Your seat hold has expired or is missing. Please select your seats again."
      );
      history.push("/booking");
      return;
    }

    const remaining = getHoldRemainingSeconds();
    if (remaining <= 0) {
      releaseSeats();
      clearBookingHoldTimer();
      toast.error(
        languageData?.checkout_hold_expired_error?.[getLang()] ||
          "Your seat hold time has ended. The seats have been released."
      );
      history.push("/");
      return;
    }

    activateFromStorage();
  }, [activateFromStorage, history, releaseSeats, webSettingData?.language]);

  // Removed PayPal data fetching - no longer needed

  useEffect(() => {
    setWidth(innerWidth);
  }, [width]);

  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, [token]);

  useEffect(() => {
    if (!token) return undefined;

    // Prefer cached profile immediately so checkout isn't empty if API CORS fails
    try {
      const cached = JSON.parse(
        localStorage.getItem("userProfileInfo") || "null"
      );
      if (cached && (cached.login_email || cached.first_name)) {
        setPassengerInformation((prev) => ({
          ...prev,
          ...cached,
        }));
      }
    } catch {
      // ignore bad cache
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      const profile = await fetchPassengerInfo(token);
      if (cancelled || !profile) return;
      setPassengerInformation(profile);
      localStorage.setItem("userProfileInfo", JSON.stringify(profile));
    }, 1000);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [token]);

  useEffect(() => {
    setReturnAmmount(JSON.parse(localStorage.getItem("return")));
    setRegularAmmount(JSON.parse(localStorage.getItem("regular")));
  }, [discountValue, passengerInformation, subTripid]);

  // Add a handler for the Back button
  const handleBack = async () => {
    abandoningRef.current = true;
    await releaseSeats();
    deactivate();
    history.push("/booking");
  };

  const abandonCheckout = useCallback(
    async (useBeacon = false) => {
      if (paymentFinalizedRef.current || abandoningRef.current) {
        return;
      }
      abandoningRef.current = true;
      await releaseSeats(useBeacon);
      deactivate();
    },
    [releaseSeats, deactivate]
  );

  // Release holds when user leaves checkout via SPA navigation (logo, home, etc.)
  useEffect(() => {
    const unlisten = history.listen((location) => {
      if (paymentFinalizedRef.current) return;
      if (String(location?.pathname || "").startsWith("/checkout")) return;
      void abandonCheckout(true);
    });
    return () => {
      unlisten();
    };
  }, [history, abandonCheckout]);

  // Release seats if user closes/refreshes the tab (unless payment already succeeded).
  // Must stay synchronous — async fetch is cancelled before it leaves the browser.
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (paymentFinalizedRef.current) return;
      flushSeatHoldReleaseSync();
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("pagehide", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("pagehide", handleBeforeUnload);
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues({ ...values, [name]: value });
    var ele = document.querySelectorAll("input[type='radio']:checked");
    for (let index = 0; index < ele.length; index++) {
      ele[index].checked = false;
    }
    setPaymentStutas("");

    // console.log(" e.target :- ", e.target);
  };

  useEffect(() => {
    localStorage.setItem(
      "passengerInformation",
      JSON.stringify(passengerInformation)
    );
  }, [passengerInformation]);

  // Removed PayPal initialization - no longer needed

  // Payment logic moved to payment page

  return (
    <Layout
      title={languageData?.seo_checkout_title?.[uiLang] || "Checkout"}
      description={
        languageData?.seo_checkout_description?.[uiLang] ||
        "Complete passenger details and confirm your bus booking."
      }
      userProfileInfo={passengerInformation}
    >
      <style>
        {`
          /* Geidea drop-in — keep responsive without clipping the widget */
          #checkout-tag iframe,
          #checkout-tag > div {
            max-width: 100% !important;
            width: 100% !important;
            box-sizing: border-box !important;
          }
          
          @media (max-width: 768px) {
            #checkout-tag iframe,
            #checkout-tag > div {
              min-width: 0 !important;
              max-width: 100% !important;
            }
          }
        `}
      </style>
      {holdActive && (() => {
        const urgent = holdTimer < 120;
        return (
          <TimerBanner urgent={urgent}>
            <span style={{ fontSize: 18 }}>{urgent ? '🔴' : '⏱'}</span>
            <span>{languageData?.payment_timer_notice?.[getLang()] || "Your seats are held for:"}</span>
            <TimerCountdown urgent={urgent}>
              {Math.floor(holdTimer / 60)}:{(holdTimer % 60).toString().padStart(2, "0")}
            </TimerCountdown>
          </TimerBanner>
        );
      })()}
      <Container>
        <BackBtn
          themeColor={webSettingData?.buttoncolor}
          onClick={handleBack}
        >
          <FaArrowLeft style={{ fontSize: 14 }} />
          {languageData?.checkout_page_back_btn?.[getLang()] || "Back"}
        </BackBtn>
      </Container>
      <Container>
        <CheckoutBody>
          <Row>
            <LeftSide lg="9" md="12">
              <LeftSideWrapper>
                <LeftSideHeader isRTL={isRTL}>
                  <SinglePhoto
                    img={webSettingData?.headerlogo}
                    alt={languageData?.website_logo_alt?.[uiLang] || "Website Logo"}
                    style={{
                      height: "50px",
                      cursor: "pointer",
                      background: "transparent",
                      width: "auto",
                      padding: "0",
                      borderRadius: "0",
                    }}
                    onClick={async () => {
                      abandoningRef.current = true;
                      await releaseSeats();
                      deactivate();
                      history.push("/");
                    }}
                  />
                  <div>
                    {
                      languageData?.checkout_page_sub_title[
                      webSettingData?.language
                      ]
                    }
                  </div>
                </LeftSideHeader>

                {/* ─── SECTION 1: Trip Details (round-trip only) ─── */}
                {(() => {
                  const bookingInfo = JSON.parse(localStorage.getItem("bookingInfo") || "null");
                  const searchInfo = JSON.parse(localStorage.getItem("searchInfo") || "null");
                  const returnFirstJourneyInfo = JSON.parse(localStorage.getItem("returnFirstJourneyInfo") || "null");
                  if (bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return) {
                    return (
                      <SectionCard>
                        <SectionCardHeader>
                          <SectionNumber active themeColor={webSettingData?.buttoncolor}>①</SectionNumber>
                          <SectionTitle>
                            {languageData?.checkout_page_trip_details_title?.[webSettingData?.language] ||
                              "Trip Summary"}
                          </SectionTitle>
                        </SectionCardHeader>
                        <SectionBody>
                          <TripDetailsDisplay
                            bookingInfo={bookingInfo}
                            searchInfo={searchInfo}
                            returnFirstJourneyInfo={returnFirstJourneyInfo}
                            webSettingData={webSettingData}
                            languageData={languageData}
                          />
                        </SectionBody>
                      </SectionCard>
                    );
                  }
                  return null;
                })()}

                {/* ─── SECTION 2: Contact Details ─── */}
                <SectionCard>
                  <SectionCardHeader>
                    <SectionNumber active themeColor={webSettingData?.buttoncolor}>②</SectionNumber>
                    <SectionTitle>{languageData?.checkout_page_sub_title?.[webSettingData?.language] || "Contact Details"}</SectionTitle>
                  </SectionCardHeader>
                  <SectionBody>
                    <Contact
                      passengerInformation={passengerInformation}
                      setPassengerInformation={setPassengerInformation}
                      values={values}
                      setValues={setValues}
                      handleChange={handleChange}
                      setRegesteredUser={setRegesteredUser}
                      token={token}
                      paymentStutas={paymentStutas}
                      setPaymentStutas={setPaymentStutas}
                    />
                  </SectionBody>
                </SectionCard>

                {/* ─── SECTION 3: Traveller Information ─── */}
                <SectionCard>
                  <SectionCardHeader>
                    <SectionNumber active themeColor={webSettingData?.buttoncolor}>③</SectionNumber>
                    <SectionTitle>{languageData?.checkout_page_traveller_info_title?.[webSettingData?.language] || "Traveller Information"}</SectionTitle>
                  </SectionCardHeader>
                  <SectionBody>
                    <TravellerInformation
                      isRegesteredUser={isRegesteredUser}
                      setPassengerInformation={setPassengerInformation}
                      passengerInformation={passengerInformation}
                      values={values}
                      setValues={setValues}
                      handleChange={handleChange}
                      discountValue={discountValue}
                      setDiscountValue={setDiscountValue}
                      returnAmmount={returnAmmount}
                      regularAmmount={regularAmmount}
                      subTripid={subTripid}
                      token={token}
                      setLoading={() => { }}
                      paymentStutas={paymentStutas}
                      setPaymentStutas={setPaymentStutas}
                    />
                  </SectionBody>
                </SectionCard>
              </LeftSideWrapper>
              {/* end formArea */}

              {width < 922 && (
                <SideBar
                  setRangeValue={setRangeValue}
                  discountValue={discountValue}
                  setDiscountValue={setDiscountValue}
                  subTripid={subTripid}
                  setSubtripid={setSubtripid}
                  handlePayNow={handlePaymentWithValidation}
                  hideCheckoutAd={true}
                />
              )}

              {/* ─── SECTION 4: Review & Policy ─── */}
              <SectionCard>
                <SectionCardHeader>
                  <SectionNumber active themeColor={webSettingData?.buttoncolor}>④</SectionNumber>
                  <SectionTitle>{languageData?.passengers_checklist_title?.[webSettingData?.language] || "Review & Policy"}</SectionTitle>
                </SectionCardHeader>
                <SectionBody>
                  <PassengersCheckList
                    policyAccepted={policyAccepted}
                    setPolicyAccepted={setPolicyAccepted}
                  />
                </SectionBody>
              </SectionCard>

              {/* ─── SECTION 5: Payment ─── */}
              <PaymentCTASection
                valid={validationStatus.isValid}
                themeColor={webSettingData?.buttoncolor}
              >
                <PaymentCTAHeader
                  valid={validationStatus.isValid}
                  themeColor={webSettingData?.buttoncolor}
                  textColor={webSettingData?.buttontextcolor}
                  onClick={() => {
                    if (!validationStatus.isValid) {
                      toast.error(
                        (
                          languageData?.checkout_complete_fields_prefix?.[getLang()] ||
                          "Please complete: {fields}"
                        ).replace("{fields}", validationStatus.missingFields.join(", "))
                      );
                      return;
                    }
                    if (!paymentAccordionOpen && !sessionId) {
                      handlePaymentWithValidation();
                    } else {
                      setPaymentAccordionOpen(!paymentAccordionOpen);
                    }
                  }}
                  onMouseOver={(e) => {
                    if (validationStatus.isValid) {
                      e.currentTarget.style.background = webSettingData?.buttoncolorhover || "#174ea6";
                    }
                  }}
                  onMouseOut={(e) => {
                    if (validationStatus.isValid) {
                      e.currentTarget.style.background = webSettingData?.buttoncolor || "#2563eb";
                    }
                  }}
                >
                  <div>
                    <PaymentCTATitle>
                      <span>🔒</span>
                      {validationStatus.isValid
                        ? (languageData?.checkout_page_payment_method_title?.[getLang()] || "Select Payment Method")
                        : (languageData?.checkout_page_complete_required_fields?.[getLang()] || "Complete Required Fields ({completed}/{total})")
                          .replace("{completed}", validationStatus.completedFields)
                          .replace("{total}", validationStatus.totalFields)
                      }
                    </PaymentCTATitle>
                    <StepProgress>
                      {Array.from({ length: validationStatus.totalFields }).map((_, i) => (
                        <StepDot key={i} done={i < validationStatus.completedFields} />
                      ))}
                      <span style={{ fontSize: 11, opacity: 0.8, marginLeft: 6 }}>
                        {validationStatus.completedFields}/{validationStatus.totalFields} {languageData?.checkout_page_fields_completed_short?.[getLang()] || "fields completed"}
                      </span>
                    </StepProgress>
                  </div>
                  {validationStatus.isValid ? (
                    paymentAccordionOpen ? <FaChevronUp style={{ fontSize: 18 }} /> : <FaChevronDown style={{ fontSize: 18 }} />
                  ) : (
                    <span style={{ fontSize: 16 }}>⚠</span>
                  )}
                </PaymentCTAHeader>

                {paymentAccordionOpen && (
                  <PaymentBody>
                    <ValidationBanner valid={validationStatus.isValid}>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>
                        {validationStatus.isValid
                          ? (languageData?.checkout_page_all_fields_completed?.[getLang()] || "✓ All required fields completed")
                          : (languageData?.checkout_page_required_fields_missing?.[getLang()] || "⚠ Required fields missing")}
                      </div>
                      <div style={{ fontSize: 13 }}>
                        {(languageData?.checkout_page_fields_completed_template?.[getLang()] || "{completed} of {total} fields completed")
                          .replace("{completed}", validationStatus.completedFields)
                          .replace("{total}", validationStatus.totalFields)}
                      </div>
                      {!validationStatus.isValid && validationStatus.missingFields.length > 0 && (
                        <div style={{ fontSize: 12, opacity: 0.8, marginTop: 4 }}>
                          {languageData?.checkout_page_missing_fields_label?.[getLang()] || "Missing:"} {validationStatus.missingFields.join(", ")}
                        </div>
                      )}
                    </ValidationBanner>

                    {paymentLoading && !showDropInCheckout ? (
                      <div style={{ display: "flex", flexDirection: "column", gap: 15, padding: 20, minHeight: 300 }}>
                        <Skeleton width="100%" height="45px" borderRadius="6px" />
                        <Skeleton width="60%" height="20px" />
                        <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
                          <Skeleton width="48%" height="45px" borderRadius="6px" />
                          <Skeleton width="48%" height="45px" borderRadius="6px" />
                        </div>
                        <Skeleton width="100%" height="50px" borderRadius="6px" marginTop="30px" />
                      </div>
                    ) : (
                      <>
                        <div style={{
                          marginBottom: 15, padding: 12, background: "#f0f7ff",
                          borderRadius: 6,
                          borderInlineStart: `4px solid ${webSettingData?.buttoncolor || "#2563eb"}`,
                        }}>
                          <p style={{
                            margin: 0,
                            fontSize: 14,
                            color: "#1e40af",
                            textAlign: isRTL ? "right" : "left",
                            direction: isRTL ? "rtl" : "ltr",
                          }}>
                            {languageData?.checkout_page_payment_instruction?.[getLang()] ||
                              "Select your preferred payment method below to complete your booking."}
                          </p>
                        </div>

                        {!showDropInCheckout && (
                          <div style={{ marginBottom: 16, direction: isRTL ? "rtl" : "ltr" }}>
                            <MethodOption
                              type="button"
                              $rtl={isRTL}
                              $active={selectedPayMethod === "geidea"}
                              $color={webSettingData?.buttoncolor}
                              onClick={() => setSelectedPayMethod("geidea")}
                            >
                              <MethodTitle>
                                {languageData?.checkout_page_card_payment?.[getLang()] ||
                                  "Bank Payment"}
                              </MethodTitle>
                              <MethodDesc>
                                {languageData?.checkout_page_card_payment_desc?.[getLang()] ||
                                  "Pay with your credit or debit card or mobile wallet"}
                              </MethodDesc>
                            </MethodOption>

                            {walletLoading ? (
                              <MethodDesc style={{ marginBottom: 10 }}>
                                {languageData?.wallet_loading?.[getLang()] ||
                                  "Loading wallet…"}
                              </MethodDesc>
                            ) : showWalletOption ? (
                              <MethodOption
                                type="button"
                                $rtl={isRTL}
                                $active={
                                  walletEligible && selectedPayMethod === "wallet"
                                }
                                $disabledLook={walletNeedsRecharge || walletFrozen}
                                $color={webSettingData?.buttoncolor}
                                onClick={() => {
                                  if (walletFrozen) {
                                    toast.error(
                                      languageData?.wallet_checkout_frozen?.[
                                        getLang()
                                      ] ||
                                        "Wallet is frozen and cannot be used for payment."
                                    );
                                    return;
                                  }
                                  if (walletEligible) {
                                    setSelectedPayMethod("wallet");
                                  }
                                }}
                              >
                                <MethodOptionInner>
                                  <MethodCopy>
                                    <MethodTitle>
                                      {languageData?.checkout_page_wallet_payment?.[
                                        getLang()
                                      ] || "Wallet Payment"}
                                    </MethodTitle>
                                    <MethodDesc>
                                      {(
                                        languageData?.wallet_checkout_balance_line?.[
                                          getLang()
                                        ] || "Balance: {balance} — fare: {fare}"
                                      )
                                        .replace(
                                          "{balance}",
                                          `${Number(
                                            walletBalance?.balance || 0
                                          ).toFixed(2)} ${
                                            languageData?.currency_code_display?.[
                                              getLang()
                                            ] ||
                                            webSettingData?.currency_code ||
                                            "EGP"
                                          }`
                                        )
                                        .replace(
                                          "{fare}",
                                          `${Number(
                                            checkoutFareAmount || 0
                                          ).toFixed(2)} ${
                                            languageData?.currency_code_display?.[
                                              getLang()
                                            ] ||
                                            webSettingData?.currency_code ||
                                            "EGP"
                                          }`
                                        )}
                                    </MethodDesc>
                                    {walletFrozen ? (
                                      <MethodDesc
                                        style={{
                                          marginTop: 6,
                                          color: "#9a3412",
                                          fontWeight: 600,
                                        }}
                                      >
                                        {walletDisabledReason}
                                      </MethodDesc>
                                    ) : null}
                                    {walletNeedsRecharge ? (
                                      <MethodDesc
                                        style={{
                                          marginTop: 6,
                                          color: "#9a3412",
                                        }}
                                      >
                                        {languageData
                                          ?.checkout_page_wallet_needs_recharge?.[
                                          getLang()
                                        ] ||
                                          "Balance is less than the fare. Recharge to pay with wallet."}
                                      </MethodDesc>
                                    ) : null}
                                  </MethodCopy>
                                  {walletFrozen ? (
                                    <ComingSoonBadge>
                                      {walletDisabledReason}
                                    </ComingSoonBadge>
                                  ) : null}
                                  {walletNeedsRecharge ? (
                                    <MethodRechargeBtn
                                      type="button"
                                      $color={webSettingData?.buttoncolor}
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        goToWalletRecharge();
                                      }}
                                    >
                                      {languageData
                                        ?.checkout_page_wallet_recharge_btn?.[
                                        getLang()
                                      ] || "Recharge"}
                                    </MethodRechargeBtn>
                                  ) : null}
                                </MethodOptionInner>
                              </MethodOption>
                            ) : token &&
                              walletBlockReason !== "zero_balance" &&
                              walletBlockReason !== "no_token" &&
                              walletBlockReason !== "frozen" ? (
                              <MethodDesc
                                style={{ marginBottom: 10, color: "#9a3412" }}
                              >
                                {walletBlockReason === "no_balance"
                                  ? languageData
                                      ?.wallet_checkout_balance_unavailable?.[
                                      getLang()
                                    ] ||
                                    "Could not load wallet balance. Try again or use bank payment."
                                  : walletBlockReason === "no_fare"
                                    ? languageData?.wallet_checkout_no_fare?.[
                                        getLang()
                                      ] ||
                                      "Fare total is missing. Refresh checkout and try again."
                                    : null}
                              </MethodDesc>
                            ) : null}

                            <WalletButton
                              type="button"
                              $color={webSettingData?.buttoncolor}
                              $text={webSettingData?.buttontextcolor}
                              disabled={paymentLoading}
                              onClick={handleConfirmSelectedPayment}
                              style={{ width: "100%", marginTop: 8 }}
                            >
                              {selectedPayMethod === "wallet" && walletEligible
                                ? languageData?.wallet_checkout_pay_btn?.[
                                    getLang()
                                  ] || "Pay with Wallet"
                                : languageData?.checkout_page_continue_card_btn?.[
                                    getLang()
                                  ] || "Continue to bank payment"}
                            </WalletButton>
                          </div>
                        )}

                        {showDropInCheckout && sessionId && (
                          <GeideaDropInCheckout
                            key={sessionId}
                            sessionId={sessionId}
                            onSuccess={onSuccess}
                            onError={onError}
                            onCancel={onCancel}
                            onClose={onCloseDropInCheckout}
                          />
                        )}
                      </>
                    )}
                  </PaymentBody>
                )}
              </PaymentCTASection>
            </LeftSide>
            <RightSide lg="3" md="12">
              {width > 922 && (
                <SideBar
                  setRangeValue={setRangeValue}
                  discountValue={discountValue}
                  setDiscountValue={setDiscountValue}
                  subTripid={subTripid}
                  setSubtripid={setSubtripid}
                  handlePayNow={handlePaymentWithValidation}
                />
              )}
            </RightSide>
          </Row>
        </CheckoutBody>
      </Container>
      {width < 922 && checkoutAdvertisement && (
        <div style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}>
          <Advertisment advertisement={checkoutAdvertisement} />
        </div>
      )}
    </Layout>
  );
};

export default Checkout;
