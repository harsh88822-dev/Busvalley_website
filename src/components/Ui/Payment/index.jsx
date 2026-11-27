import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useHistory } from "react-router";
import { toast } from "react-toastify";
import fetchSeatData from "../../../helpers/fetch-seat-data";
import { clearBookingSessionCache } from "../../../helpers/appCache.js";
import {
  isWalletPayMethodRow,
  normalizeWalletPayMethod,
} from "../../../helpers/walletPayMethod";
import { fetchPayMethods } from "../../../services/passengerWalletApi";
import localLanguageData from "../../../lib/lang.config.json";
import Flutterwave from "../PaymentGateway/Flutterwave";
import NewPayPal from "../PaymentGateway/NewPayPal";
import Paystack from "../PaymentGateway/Paystack";
import Razorpay from "../PaymentGateway/Razorpay";
import SslCommerz from "../PaymentGateway/SslCommerz";
import StripeCheckoutBtn from "../PaymentGateway/StripeCheckoutBtn";
import {
  ButtonWrapper,
  CancelButton,
  Label,
  PaymentAndButton,
  PaymentButton,
  PaymentInput,
  PaymentMethod,
  PaymentUl,
  SinglePayment,
} from "./Payment.styles";

const Payment = ({
  handleSubmitPayment,
  paymentStutas,
  setPaymentStutas,
  paymentGateway,
  setpaymentGateway,
  passengerInformation,
  allBookingInformation,
  setLoading,
}) => {
  const history = useHistory();
  const { webSettingData } = useSelector((state) => state.busLists);
  const languageData = localLanguageData;
  const [paymentMethods, setPaymentMethods] = useState(null);
  const [seatsForBooking, setSeatsForBooking] = useState([]);
  const [date, setDate] = useState();
  const [emailError, setEmailError] = useState("");

  const getPaymentMethods = async () => {
    const token = localStorage.getItem("token") || "";
    let lastError = null;
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        const methods = await fetchPayMethods(token);
        setPaymentMethods(Array.isArray(methods) ? methods : []);
        return;
      } catch (error) {
        lastError = error;
        if (attempt < 3) {
          await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
        }
      }
    }

    throw lastError || new Error("Failed to load paymethods");
  };

  useEffect(() => {
    getPaymentMethods().catch((error) => {
      console.error("paymentMethods", error);
    });
  }, []);

  const handleCancel = () => {
    history.push("/");
    clearBookingSessionCache();
  };

  useEffect(() => {
    const searchInfo = JSON.parse(localStorage.getItem("searchInfo"));
    setDate(searchInfo?.journeydate);

    if (allBookingInformation?.bookingInfo?.seatnumbers) {
      const _convertToArray =
        allBookingInformation?.bookingInfo?.seatnumbers?.split(",");
      setSeatsForBooking(
        _convertToArray.length
          ? _convertToArray
          : [allBookingInformation?.bookingInfo?.seatnumbers]
      );
    }
  }, []);

  const paymentStutasChange = async (e) => {
    // *check seat available or not

    if (date && allBookingInformation?.bookingInfo?.trip_id) {
      const result = await fetchSeatData(
        date,
        allBookingInformation?.bookingInfo?.trip_id
      );

      // Check response data
      if (!result?.seatlayout) {
        toast.error(
          languageData?.payment_error_data_loading?.[
            webSettingData?.language
          ] || "Error loading payment data"
        );
      } else {
        // Set in state
        const _seatInfo = result?.seatlayout;

        const isSeatAvailable = [];
        seatsForBooking.forEach((seat) => {
          _seatInfo.forEach((seats) => {
            seats.forEach((item) => {
              if (!item) return;
              if (seat === item?.seatNumber && item.isReserved) {
                isSeatAvailable.push(0);
              } else {
                isSeatAvailable.push(1);
              }
            });
          });
        });
        if (isSeatAvailable.includes(0)) {
          toast.error(
            languageData?.payment_error_seat_booked?.[
              webSettingData?.language
            ] || "Seat already booked"
          );
          return;
        }
      }
    }

    if (!passengerInformation?.login_email) {
      toast("Fill in the contact email");
      return;
    } else if (!passengerInformation?.login_mobile) {
      toast("Fill in the contact mobile");
      return;
    } else if (!passengerInformation?.first_name) {
      toast("Fill in the passenger name");
      return;
    }

    // else if (!passengerInformation?.last_name) {
    //   toast("set all information");
    //   return;
    // } else if (!passengerInformation?.id_number) {
    //   toast("set all information");
    //   return;
    // } else if (!passengerInformation?.zip_code) {
    //   toast("set all information");
    //   return;
    // } else if (!passengerInformation?.city) {
    //   toast("set all information");
    //   return;
    // } else if (!passengerInformation?.address) {
    //   toast("set all information");
    //   return;
    // } else if (!passengerInformation?.country_id) {
    //   toast("set all information");
    //   return;
    // }

    setPaymentStutas(e.target.value);
    setpaymentGateway("");
  };

  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  useEffect(() => {
    var ele = document.querySelectorAll("input[type='radio']:checked");
    for (let index = 0; index < ele.length; index++) {
      ele[index].checked = false;
    }
    setPaymentStutas("Pay Now"); // Set default to "Pay Now" since radio button is removed
  }, [passengerInformation, setPaymentStutas]);

  // Email validation effect
  useEffect(() => {
    if (passengerInformation?.login_email) {
      if (validateEmail(passengerInformation.login_email)) {
        setEmailError("");
      } else {
        setEmailError("email is not valid");
      }
    }
  }, [passengerInformation?.login_email]);

  return (
    <>
      <PaymentMethod>{/* Pay Now radio button removed */}</PaymentMethod>

      {emailError && (
        <p id="email-error" style={{ color: "red" }}>
          {emailError}
        </p>
      )}

      <PaymentAndButton>
        <PaymentUl>
          {paymentMethods?.map((item) => {
            const isWallet = isWalletPayMethodRow(item);
            const walletMethod = isWallet
              ? normalizeWalletPayMethod(item)
              : null;
            const walletDisabled = Boolean(
              walletMethod && walletMethod.available === false
            );
            const enabled = String(item?.status) === "1" || item?.status === 1;

            if (!enabled && !isWallet) return null;

            return (
              <SinglePayment
                key={item?.id}
                style={
                  walletDisabled
                    ? { opacity: 0.55, pointerEvents: "none" }
                    : undefined
                }
              >
                <PaymentInput
                  type="radio"
                  id={item?.name}
                  name="payment"
                  value={item?.name}
                  disabled={walletDisabled}
                  onChange={(e) => {
                    if (walletDisabled) return;
                    setpaymentGateway(e.target.value);
                  }}
                />
                <Label htmlFor={item?.name}>
                  {item?.name === "flutterwave"
                    ? `${
                        languageData?.flutterwavepay?.[
                          webSettingData?.language
                        ] || item?.name
                      }`
                    : `${
                        languageData?.[item?.name]?.[
                          webSettingData?.language
                        ] || item?.name
                      }`}
                  {walletDisabled
                    ? ` — ${
                        walletMethod?.disabled_reason ||
                        "Frozen — not available"
                      }`
                    : ""}
                </Label>
              </SinglePayment>
            );
          })}
        </PaymentUl>

        {!emailError && (
          <ButtonWrapper>
            <CancelButton onClick={handleCancel}>
              {languageData?.checkout_page_cancel_btn?.[
                webSettingData?.language
              ] || "Cancel"}
            </CancelButton>
            {paymentGateway ? (
              <>
                {paymentGateway === "paypal" && (
                  <NewPayPal
                    passengerInformation={passengerInformation}
                    allBookingInformation={allBookingInformation}
                    setLoading={setLoading}
                  />
                )}

                {paymentGateway === "paystack" && (
                  <Paystack
                    passengerInformation={passengerInformation}
                    allBookingInformation={allBookingInformation}
                    setLoading={setLoading}
                  />
                )}

                {paymentGateway === "stripe" && (
                  <StripeCheckoutBtn
                    allBookingInformation={allBookingInformation}
                    setLoading={setLoading}
                  />
                )}

                {paymentGateway === "razorpay" && (
                  <Razorpay
                    allBookingInformation={allBookingInformation}
                    setLoading={setLoading}
                  />
                )}

                {paymentGateway === "flutterwave" && (
                  <Flutterwave
                    allBookingInformation={allBookingInformation}
                    setLoading={setLoading}
                  />
                )}

                {paymentGateway === "sslcommerz" && (
                  <SslCommerz
                    allBookingInformation={allBookingInformation}
                    setLoading={setLoading}
                  />
                )}
              </>
            ) : (
              <PaymentButton
                onClick={() => handleSubmitPayment(paymentStutas)}
                btnbgcolor={webSettingData?.buttoncolor}
                btnbghvcolor={webSettingData?.buttoncolorhover}
                btntextcolor={webSettingData?.buttontextcolor}
              >
                {languageData?.checkout_page_make_payment_btn?.[
                  webSettingData?.language
                ] || "Make Payment"}
              </PaymentButton>
            )}
          </ButtonWrapper>
        )}
      </PaymentAndButton>

      {paymentStutas === "Pay Latter" && (
        <ButtonWrapper>
          <CancelButton onClick={handleCancel}>
            {languageData?.checkout_page_cancel_btn?.[
              webSettingData?.language
            ] || "Cancel"}
          </CancelButton>
          <PaymentButton
            onClick={() => handleSubmitPayment(paymentStutas)}
            btnbghvcolor={webSettingData?.buttoncolorhover}
            btnbgcolor={webSettingData?.buttoncolor}
          >
            {languageData?.checkout_page_book_your_ticket_btn?.[
              webSettingData?.language
            ] || "Book Your Ticket"}
          </PaymentButton>
        </ButtonWrapper>
      )}
    </>
  );
};

export default Payment;
