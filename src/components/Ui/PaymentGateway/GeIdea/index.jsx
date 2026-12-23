import { useEffect, useState, useRef } from "react";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
import { useHistory } from "react-router-dom"; // Import useHistory
import axios from "axios";
import languageData from "../../../../lib/lang.config.json";
import {
  appendGeideaLanguageToUrl,
  resolveGeideaLanguage,
} from "../../../../helpers/geideaLanguage.js";
import {
  buildRoundTripPaymentPayload,
  resolveCheckoutDiscount,
} from "../../../../helpers/checkoutDiscount.js";
import { ensureCouponEligibleForBooking } from "../../../../helpers/couponEligibility.js";
import {
  getOutboundSearchDate,
  getReturnSearchDate,
  getRoundTripReturnLocationIds,
} from "../../../../helpers/bookingJourney.js";

const btoa = (str) => {
  if (typeof window !== "undefined" && window.btoa) {
    return window.btoa(str);
  }
  return Buffer.from(str).toString("base64");
};

const Geidea = ({
  allBookingInformation,
  setLoading,
  passengerInformation,
}) => {
  const [sessionId, setSessionId] = useState(null);
  const [paymentUrl, setPaymentUrl] = useState("");
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const iframeRef = useRef();
  const history = useHistory();

  const fareSummery = useSelector((state) => state?.busLists?.fareSummery);
  const webSettingData = useSelector((state) => state?.busLists?.webSettingData);
  const lang = webSettingData?.language || "en";

  useEffect(() => {
    let isMounted = true;

    const createPaymentSession = async () => {
      try {
        if (!isMounted) return;

        setLoading(true);
        setIframeLoaded(false);
        setIframeError(false);

        console.log("GeIdea Component - Fare Summary:", fareSummery);
        console.log(
          "GeIdea Component - All Booking Information:",
          allBookingInformation
        );

        // Get the amount from fare summary (this is already the discounted total)
        const amount = fareSummery?.grandTotal;
        console.log("GeIdea Component - Amount:", amount);

        if (!amount || amount <= 0) {
          throw new Error("Invalid payment amount");
        }

        // Get booking data from allBookingInformation
        const bookingData = allBookingInformation?.bookingInfo;
        const searchInfo = allBookingInformation?.searchInfo;
        const passengerInfo = allBookingInformation?.passengerInformation;

        let discountData = JSON.parse(localStorage.getItem("discount") || "null");
        const returnFirstJourneyInfo = JSON.parse(
          localStorage.getItem("returnFirstJourneyInfo") || "null"
        );
        const isRoundTrip =
          bookingData?.isRoundTrip && bookingData?.departure && bookingData?.return;

        const couponGate = await ensureCouponEligibleForBooking({
          discount: discountData,
          bookingInfo: bookingData,
          searchInfo,
        });
        if (couponGate.rejected) {
          discountData = null;
          toast.error(
            languageData?.coupon_invalid_error?.[lang] || "coupon not valid"
          );
        } else {
          discountData = couponGate.discount;
        }

        const resolvedUserId =
          passengerInfo?.user_id || passengerInfo?.id || "";

        let paymentPayload;
        let paymentPath = "/tickets/payment-process";

        if (isRoundTrip) {
          const returnLocations = getRoundTripReturnLocationIds(returnFirstJourneyInfo);
          paymentPath = "/tickets/round-trip-payment-process";
          paymentPayload = {
            ...buildRoundTripPaymentPayload({
              bookingInfo: bookingData,
              searchInfo,
              returnFirstJourneyInfo,
              passengerInfo: { ...passengerInfo, user_id: resolvedUserId },
              discount: discountData,
              outboundJourneyDate: getOutboundSearchDate(returnFirstJourneyInfo),
              returnJourneyDate: getReturnSearchDate(searchInfo),
              returnPickLocationId: returnLocations.return_pick_location_id,
              returnDropLocationId: returnLocations.return_drop_location_id,
            }),
            callbackUrl: `${window.location.origin}/checkout`,
            UiMode: "dropin",
            language: resolveGeideaLanguage(lang),
          };
        } else {
          const grandTotalBeforeDiscount = Number(
            bookingData?.seatSummary?.grandTotal || bookingData?.totalprice || 0
          );
          const oneWayFare = resolveCheckoutDiscount(
            grandTotalBeforeDiscount,
            discountData,
            {
              isRoundTrip: false,
              seatCount: bookingData?.totalseat,
              seatnumbers: bookingData?.seatnumbers,
            }
          );
          paymentPayload = {
            amount: oneWayFare.payable || amount,
            user_id: resolvedUserId,
            trip_id: bookingData?.trip_id,
            subtrip_id: bookingData?.subtripId,
            pick_location_id: searchInfo?.pickLocation,
            drop_location_id: searchInfo?.dropLocation,
            pickstand: bookingData?.pickstand,
            dropstand: bookingData?.dropstand,
            totalprice: grandTotalBeforeDiscount,
            discount: oneWayFare.couponAmount,
            tax: 0,
            grandtotal: oneWayFare.payable,
            offerer: oneWayFare.offerer || "0",
            seatnumbers: bookingData?.seatnumbers,
            totalseat: bookingData?.totalseat,
            journeyDate: searchInfo?.journeydate,
            email: passengerInfo?.login_email,
            mobile: passengerInfo?.login_mobile,
            first_name: passengerInfo?.first_name,
            last_name: passengerInfo?.last_name,
            country_id: passengerInfo?.country_id,
            callbackUrl: `${window.location.origin}/checkout`,
            UiMode: "dropin",
            language: resolveGeideaLanguage(lang),
          };
        }

        console.log("GeIdea Payment Payload:", paymentPayload);
        console.log("Fare Summary:", fareSummery);

        // Create session through your backend
        const sessionResponse = await axios.post(
          `${process.env.REACT_APP_API_MODULE_DOMAIN}${paymentPath}`,
          paymentPayload,
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Basic ${btoa(
                `${process.env.REACT_APP_GEIDEA_MERCHANT_PUBLIC_KEY}:${process.env.REACT_APP_GEIDEA_API_KEY}`
              )}`,
            },
            timeout: 30000, // 30 second timeout
          }
        );

        console.log("GeIdea Session Response:", sessionResponse.data);

        if (
          sessionResponse.data.status === "success" &&
          sessionResponse.data.data?.sessionId
        ) {
          if (!isMounted) return;

          setSessionId(sessionResponse.data.data.sessionId);

          // Use the correct GeIdea HPP URL format
          const sessionId = sessionResponse.data.data.sessionId;
          const publicKey = process.env.REACT_APP_GEIDEA_MERCHANT_PUBLIC_KEY;

          console.log("GeIdea Session ID:", sessionId);
          console.log("GeIdea Public Key:", publicKey);

          // Construct payment URL with the correct HPP format
          const url = appendGeideaLanguageToUrl(
            `https://www.merchant.geidea.net/hpp/session/${sessionId}?publicKey=${publicKey}&callbackUrl=${encodeURIComponent(
              paymentPayload.callbackUrl
            )}`,
            lang
          );

          console.log("GeIdea Payment URL:", url);

          setPaymentUrl(url);
          setLoading(false);
          setTimeout(() => {
            if (isMounted && !iframeLoaded) {
              setIframeError(true);
              setLoading(false);
            }
          }, 15000);
        } else {
          if (!isMounted) return;

          toast.error(
            sessionResponse.data.message || "Failed to create payment session"
          );
          setLoading(false);
        }
      } catch (error) {
        console.error("Error creating Geidea session:", error);

        if (!isMounted) return;

        if (error.message === "Invalid payment amount") {
          toast.error(
            languageData?.payment_invalid_amount_error?.[lang] ||
              "Invalid payment amount. Please check your booking details."
          );
        } else if (
          error.code === "ECONNABORTED" ||
          error.message.includes("timeout")
        ) {
          toast.error(
            languageData?.payment_request_timeout_error?.[lang] ||
              "Request timeout. Please check your internet connection and try again."
          );
        } else if (error.response?.status === 404) {
          toast.error(
            languageData?.payment_endpoint_not_found_error?.[lang] ||
              "Payment endpoint not found. Please check if the backend is running."
          );
        } else if (error.response?.status === 401) {
          toast.error(
            languageData?.payment_auth_failed_error?.[lang] ||
              "Authentication failed. Please check your API credentials."
          );
        } else if (error.response?.status === 422) {
          toast.error(
            languageData?.payment_invalid_data_error?.[lang] ||
              "Invalid payment data. Please check your booking information."
          );
        } else if (error.response?.status === 500) {
          toast.error(
            languageData?.common_server_error_try_later?.[lang] ||
              "Server error. Please try again later."
          );
        } else if (
          error.message.includes("CORS") ||
          error.message.includes("Access-Control-Allow-Origin")
        ) {
          toast.error(
            languageData?.payment_cors_error?.[lang] ||
              "CORS Error: Please contact the administrator to enable CORS for this domain"
          );
        } else if (
          error.code === "NETWORK_ERROR" ||
          error.message.includes("Network Error")
        ) {
          toast.error(
            languageData?.payment_network_error?.[lang] ||
              "Network error. Please check your internet connection."
          );
        } else {
          toast.error(
            `${languageData?.payment_initiate_error?.[lang] || "Error initiating payment"}: ${
              error.response?.data?.message || error.message
            }`
          );
        }

        setLoading(false);
        setIframeError(true);
      }
    };

    createPaymentSession();

    return () => {
      isMounted = false;
    };
  }, [fareSummery, allBookingInformation]);

  const handleIframeLoad = () => {
    try {
      const callbackUrl = `${window.location.origin}/checkout`;
      // Try to read the iframe's URL (will only work if on same origin)
      const iframeWindow = iframeRef.current?.contentWindow;
      let iframeUrl = null;
      try {
        iframeUrl = iframeWindow?.location?.href;
      } catch (e) {
        // Cross-origin, ignore
      }
      // Fallback: check src property
      const srcUrl = iframeRef.current?.src;
      if (
        (iframeUrl && iframeUrl.startsWith(callbackUrl)) ||
        (srcUrl && srcUrl.startsWith(callbackUrl))
      ) {
        history.push("/checkout");
        return;
      }
    } catch (e) {
      // Ignore cross-origin errors
    }
    setIframeLoaded(true);
    setIframeError(false);
    setLoading(false);
  };

  const handleIframeError = () => {
    setIframeLoaded(false);
    setIframeError(true);
    setLoading(false);
    toast.error(
      languageData?.payment_gateway_load_failed?.[lang] ||
        "Failed to load payment gateway. Please try again."
    );
  };

  const testGeideaUrl = () => {
    if (paymentUrl) window.open(paymentUrl, "_blank");
  };

  return paymentUrl ? (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        background: "rgba(0,0,0,0.6)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "12px",
          boxShadow: "0 4px 32px rgba(0,0,0,0.2)",
          padding: 0,
          maxWidth: 420,
          width: "100%",
          minHeight: 600,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          position: "relative",
        }}
      >
        <button
          onClick={() => history.push("/checkout")} // Replace window.location.href
          style={{
            position: "absolute",
            top: 12,
            right: 12,
            background: "transparent",
            border: "none",
            fontSize: 24,
            cursor: "pointer",
            zIndex: 2,
          }}
          aria-label={languageData?.common_close?.[lang] || "Close"}
        >
          ×
        </button>
        <iframe
          ref={iframeRef}
          src={paymentUrl}
          title={languageData?.payment_geidea_title?.[lang] || "Geidea Payment"}
          style={{
            width: "100%",
            height: 600,
            border: "none",
            borderRadius: "12px",
            background: "#fff",
          }}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          allow="payment; camera; microphone"
          sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox"
        />
        {!iframeLoaded && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              background: "rgba(255,255,255,0.7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1,
              borderRadius: "12px",
            }}
          >
            <div
              className="spinner"
              style={{
                width: "40px",
                height: "40px",
                border: "4px solid #f3f3f3",
                borderTop: "4px solid #3498db",
                borderRadius: "50%",
                animation: "spin 1s linear infinite",
                margin: "0 auto",
              }}
            ></div>
          </div>
        )}
      </div>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  ) : null;
};

export default Geidea;
