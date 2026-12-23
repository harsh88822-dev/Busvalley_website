import { useEffect, useState } from "react";
import { useHistory } from "react-router-dom";
import { AccordionItem, AccordionItemPanel } from "react-accessible-accordion";
import { useDispatch, useSelector } from "react-redux";
import { Rating } from "react-simple-star-rating";
import { toast } from "react-toastify";
import "reactjs-popup/dist/index.css";
import {
  dateForm,
  fetchTicketBoardingTimeFromApi,
  getLocation,
  getTicketBoardingTimeFromPayload,
  getTicketDisplayJourneyDate,
  getTicketListDepartureTimeSync,
} from "../../../helpers";
import languageData from "../../../lib/lang.config.json";
import {
  isWalletPayMethodRow,
  normalizeWalletPayMethod,
} from "../../../helpers/walletPayMethod";
import { fetchPayMethods } from "../../../services/passengerWalletApi";
import RegularTicketTrackingBody from "../RegularTicketTrackingBody";
import TicketCompanyName from "../TicketCompanyName";
import {
  regularBookingInformation,
  ticketTracking,
} from "../../../redux/action/busAction";
import { savePostPaymentTicketCache } from "../../../helpers/postPaymentTicket";
import { fetchPassengerInfo } from "../../../helpers/safeAuthFetch";
import TicketCancellationModal from "../TicketCancellation/TicketCancellationModal";
import { CancellableBadge } from "../TicketCancellation/TicketCancellation.styles";
import { fetchEditOptions } from "../../../services/ticketEditApi";
import {
  canAddReturn,
  canModifyReturn,
  extractEntitlementFromTicket,
  mergeBookingApiReturnLater,
} from "../../../helpers/returnLater.js";
import { getReturnLaterByBooking } from "../../../services/returnLaterApi.js";
import NewPayPal from "../PaymentGateway/NewPayPal";
import Paystack from "../PaymentGateway/Paystack";
import Razorpay from "../PaymentGateway/Razorpay";
import SslCommerzLatter from "../PaymentGateway/SslCommerz/sslCommerzLatter";
import {
  Btn,
  ButtonWrapper,
  Close,
  CloseBtn,
  CommentWrapper,
  Content,
  Date,
  DateAndTime,
  FirstRow,
  Input,
  Location,
  Modal,
  ModalHeader,
  ModalSubtitle,
  ModalTitle,
  PanelCloseWrapper,
  PaymentBtn,
  PaymentBtns,
  PaymentList,
  PaymentWrapper,
  RatingWrapper,
  SecondRow,
  SinglePayment,
  StyledPopup,
  SubmitBtnWrapper,
  Textarea,
  TicketBookingIdTitle,
  TicketId,
  Time,
  Wrapper,
} from "./SingleTicket.styles";

const isBookingCancelled = (t) => {
  const cancelled =
    t?.cancel_status !== undefined &&
    t?.cancel_status !== null &&
    t?.cancel_status !== "" &&
    String(t.cancel_status) !== "0";
  const refunded =
    t?.refund !== undefined &&
    t?.refund !== null &&
    t?.refund !== "" &&
    String(t.refund) !== "0";
  return cancelled || refunded;
};

const SingleTicket = ({
  item,
  userProfileInfo,
  setReload,
  boardingAndDroppingPoint = [],
  isPastTicket = false,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const [rating, setRating] = useState(0);
  const [values, setValues] = useState(null);
  const [token, setToken] = useState(null);
  const [allPaymentGateway, setAllPaymentGateway] = useState(null);
  const [singlePayment, setSinglePayment] = useState("");
  const [comments, setComments] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [viewTicketDetail, setViewTicketDetail] = useState(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [changeLoading, setChangeLoading] = useState(false);
  const [editBlockReason, setEditBlockReason] = useState("");
  const [listDepartureTime, setListDepartureTime] = useState(() =>
    getTicketListDepartureTimeSync(item)
  );
  const [returnLater, setReturnLater] = useState(() =>
    extractEntitlementFromTicket(item)
  );

  const history = useHistory();
  const dispatch = useDispatch();

  useEffect(() => {
    let cancelled = false;
    const embedded = extractEntitlementFromTicket(item);
    if (embedded) {
      setReturnLater(embedded);
      return undefined;
    }
    const bookingId = item?.booking_id ?? item?.bookingId ?? item?.bookingid;
    if (!token || !bookingId) return undefined;
    getReturnLaterByBooking({
      bookingId,
      token,
      language: lang,
    })
      .then((data) => {
        if (!cancelled && data) setReturnLater(data);
      })
      .catch(() => {
        if (!cancelled) setReturnLater(null);
      });
    return () => {
      cancelled = true;
    };
  }, [item, token, lang]);

  const isJourneyCompleted = () => {
    try {
      const journeyDate = String(getTicketDisplayJourneyDate(item)).trim();
      if (!journeyDate) return false;
      let parsedDate = null;
      
      // Try DD/MM/YYYY format
      if (journeyDate.includes('/')) {
        const parts = journeyDate.split('/');
        if (parts.length === 3) {
          const [day, month, year] = parts;
          parsedDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
        }
      } 
      // Try date with dash
      else if (journeyDate.includes('-')) {
        // YYYY-MM-DD format
        if (journeyDate.match(/^\d{4}-\d{2}-\d{2}/)) {
          parsedDate = new Date(journeyDate);
        } 
        // DD-MM-YYYY format
        else {
          const parts = journeyDate.split('-');
          if (parts.length === 3) {
            const [day, month, year] = parts;
            parsedDate = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
          }
        }
      }
      // Try native Date parsing as fallback
      else {
        parsedDate = new Date(journeyDate);
      }
      
      // Check if date is valid
      if (!parsedDate || isNaN(parsedDate.getTime())) {
        // Last fallback - try native parsing
        parsedDate = new Date(journeyDate);
        if (isNaN(parsedDate.getTime())) return false;
      }
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      parsedDate.setHours(0, 0, 0, 0);
      
      // Journey is completed if the date is in the past (before today)
      return parsedDate < today;
    } catch (error) {
      console.error("Error parsing journey date:", error);
      return false;
    }
  };

  const [paypalShow, setPaypalShow] = useState(false);
  const [paystackShow, setPaystacklShow] = useState(false);
  const [razorpayShow, setRazorpayShow] = useState(false);
  const [sslCommerzShow, setSslCommerzShow] = useState(false);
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

  useEffect(() => {
    const token = localStorage.getItem("token") || "";
    fetchPayMethods(token)
      .then((methods) => setAllPaymentGateway(Array.isArray(methods) ? methods : []))
      .catch((error) => {
        console.error("Error loading paymethods:", error);
        setAllPaymentGateway([]);
      });
  }, []);

  useEffect(() => {
    const result = allPaymentGateway?.find(
      (item) => item?.name === singlePayment
    );
    if (!result) return;
    const walletRow = isWalletPayMethodRow(result)
      ? normalizeWalletPayMethod(result)
      : null;
    if (walletRow && walletRow.available === false) {
      setPaymentMethod(null);
      return;
    }
    setPaymentMethod(result?.id);
  }, [allPaymentGateway, singlePayment]);

  useEffect(() => {
    setListDepartureTime(getTicketListDepartureTimeSync(item));

    const fromPayload = getTicketBoardingTimeFromPayload(item);
    if (fromPayload) return undefined;

    const tripId = item?.trip_id;
    const pickStandId =
      item?.pick_stand_id ?? item?.pickstand ?? item?.pick_stand;
    if (tripId == null || tripId === "" || pickStandId == null || pickStandId === "")
      return undefined;

    let cancelled = false;
    fetchTicketBoardingTimeFromApi(tripId, pickStandId).then((t) => {
      if (cancelled) return;
      if (t) setListDepartureTime(t);
      else
        setListDepartureTime(
          item?.startime != null ? String(item.startime).trim() : ""
        );
    });

    return () => {
      cancelled = true;
    };
  }, [item]);

  useEffect(() => {
    setValues({
      comment: "",
      bookingId: item?.booking_id,
      ratting: rating ? String(Number(rating / 20)) : 0,
      subTripId: Number(item?.subtrip_id),
      passangerId: item?.passanger_id,
      tripId: Number(item?.trip_id),
      status: item?.payment_status,
    });

    setToken(localStorage.getItem("token"));
  }, [item, rating]);

  useEffect(() => {
    if (!token) return undefined;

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

  const handleRating = (rate) => {
    setRating(rate);
    // other logic
  };


  const handleView = async (id) => {
    if (!id) {
      toast.error(
        languageData?.tickets_view_error_no_id?.[lang] ||
          "Booking ID is missing for this ticket."
      );
      return;
    }

    if (isExpanded) {
      setIsExpanded(false);
      setViewTicketDetail(null);
      return;
    }

    setViewLoading(true);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/bookingid/${id}`
      );
      const result = await response.json();

      if (result?.status === "success" && result?.data) {
        const detail = mergeBookingApiReturnLater(result.data, result);
        setViewTicketDetail({
          ...detail,
          seat_rows: detail.seat_rows || item?.seat_rows,
          seat_summary: detail.seat_summary || item?.seat_summary,
          seatnumber: detail.seatnumber || item?.seatnumber,
          return_later: detail.return_later || item?.return_later,
        });
        setIsExpanded(true);
      } else {
        toast.error(
          result?.message ||
            languageData?.tickets_view_error_load?.[lang] ||
            "Could not load ticket details. Please try again."
        );
      }
    } catch (error) {
      console.error("View ticket error:", error);
      toast.error(
        languageData?.tickets_view_error_network?.[lang] ||
          "Could not load ticket details. Check your connection and try again."
      );
    } finally {
      setViewLoading(false);
    }
  };

  const handleClosePanel = () => {
    setIsExpanded(false);
    setViewTicketDetail(null);
  };

  const handleReviwSubmit = async (e) => {
    e.preventDefault();

    if (!values?.ratting) {
      toast.error(
        languageData?.review_rating_required_error?.[lang] ||
          "Please set rating"
      );
      return;
    }
    if (!values?.comment) {
      toast.error(
        languageData?.review_comment_required_error?.[lang] ||
          "Please set comment"
      );
      return;
    }

    const formData = new FormData();

    formData.append("user_id", values?.passangerId);
    formData.append("trip_id", values?.tripId);
    formData.append("subtrip_id", values?.subTripId);
    formData.append("booking_id", values?.bookingId);
    formData.append("comments", values?.comment);
    formData.append("rating", values?.ratting);
    formData.append("status", values?.status);

    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/ratings/create`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );
      const result = await response.json();

      if (result?.status === "success") {
        toast.success(result?.status);

        setReload((preState) => !preState);
      } else {
        toast.error(result?.data);
      }
    } catch (error) {
      console.log("review", error);
    }
  };

  const handlePayment = (item) => {
    console.log("item", item);
  };

  const handleSubmitPayment = async (paymentStutas) => {
    if (comments === "") {
      toast.error(
        languageData?.common_comment_required?.[lang] || "Please add comments"
      );
      return;
    } else if (singlePayment === "paypal") {
      setPaypalShow(true);
      setPaystacklShow(false);
      setRazorpayShow(false);
      setSslCommerzShow(false);
    } else if (singlePayment === "paystack") {
      setPaystacklShow(true);
      setPaypalShow(false);
      setRazorpayShow(false);
      setSslCommerzShow(false);
    } else if (singlePayment === "razorpay") {
      setRazorpayShow(true);
      setPaypalShow(false);
      setPaystacklShow(false);
      setSslCommerzShow(false);
    } else if (singlePayment === "sslcommerz") {
      setSslCommerzShow(true);
      setRazorpayShow(false);
      setPaypalShow(false);
      setPaystacklShow(false);
    }
  };

  const handleInvoice = async (id) => {
    if (!id) {
      toast.error(
        languageData?.tickets_view_error_no_id?.[lang] ||
          "Booking ID is missing for this ticket."
      );
      return;
    }

    setInvoiceLoading(true);
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/bookingid/${id}`
      );
      const result = await response.json();

      if (result?.status === "success" && result?.data) {
        const detail = mergeBookingApiReturnLater(result.data, result);
        const snapshot = savePostPaymentTicketCache(
          {
            ...detail,
            return_later: detail.return_later || item?.return_later,
          },
          id
        );
        dispatch(regularBookingInformation(id));
        dispatch(ticketTracking(snapshot));
        history.push("/ticket-traking");
      } else {
        toast.error(
          result?.message ||
            languageData?.tickets_invoice_error_load?.[lang] ||
            "Could not open invoice. Please try again."
        );
      }
    } catch (error) {
      console.error("Invoice ticket error:", error);
      toast.error(
        languageData?.tickets_invoice_error_network?.[lang] ||
          "Could not open invoice. Check your connection and try again."
      );
    } finally {
      setInvoiceLoading(false);
    }
  };

  const handleOpenCancel = () => {
    const authToken = localStorage.getItem("token");
    if (!authToken) {
      toast.error(
        languageData?.tickets_cancel_error_login?.[lang] ||
          "Please log in to cancel your booking."
      );
      history.push("/login");
      return;
    }
    const bookingId =
      item?.booking_id ?? item?.bookingId ?? item?.bookingid;
    const ticketId = item?.ticket_id ?? item?.ticketId ?? item?.id;
    if (!bookingId || ticketId == null || ticketId === "") {
      toast.error(
        languageData?.tickets_cancel_error_generic?.[lang] ||
          "Could not cancel the ticket. Please try again."
      );
      return;
    }
    setShowCancelModal(true);
  };

  const handleChangeTicket = async () => {
    if (changeLoading) return;
    if (!token) {
      history.push("/login");
      return;
    }
    const bookingId = item?.booking_id ?? item?.bookingId ?? item?.bookingid;
    if (!bookingId) return;
    setChangeLoading(true);
    try {
      const options = await fetchEditOptions({
        bookingId,
        token,
        language: lang,
      });
      if (!options.editable) {
        setEditBlockReason(
          options.reason ||
            languageData?.ticket_edit_not_allowed?.[lang] ||
            "This ticket cannot be changed."
        );
        return;
      }
      history.push(`/account/tickets/${bookingId}/change`);
    } catch (error) {
      toast.error(
        error?.message ||
          languageData?.ticket_edit_load_failed?.[lang] ||
          "Could not open ticket change."
      );
    } finally {
      setChangeLoading(false);
    }
  };

  const rescheduledFromTripId = Number(item?.rescheduled_from_trip_id);
  const showRescheduled =
    (Number.isFinite(rescheduledFromTripId) && rescheduledFromTripId > 0) ||
    item?.is_rescheduled === true ||
    item?.is_rescheduled === 1 ||
    item?.is_rescheduled === "1";

  const showCancellableBadge =
    item?.cancellation_preview?.can_cancel === true &&
    !isPastTicket &&
    !isBookingCancelled(item);

  return (
    <AccordionItem uuid={`ticket-${item?.id}`} dangerouslySetExpanded={isExpanded}>
      <Wrapper>
        <FirstRow>
          <Location>{getLocation(item, boardingAndDroppingPoint)}</Location>
          <TicketId>
            <TicketBookingIdTitle>
              {languageData?.tickets_page_booking_id[webSettingData?.language] || "Booking ID"}
            </TicketBookingIdTitle>
            {item?.booking_id}
            {showCancellableBadge && (
              <CancellableBadge>
                {languageData?.tickets_cancellable_badge?.[lang] || "Cancellable"}
              </CancellableBadge>
            )}
            {showRescheduled && (
              <CancellableBadge>
                {languageData?.ticket_edit_rescheduled?.[lang] || "Rescheduled"}
                {item?.rescheduled_from_trip_id
                  ? ` · ${
                      languageData?.ticket_edit_rescheduled_from?.[lang] || "from Trip"
                    } #${item.rescheduled_from_trip_id}${
                      item?.rescheduled_from_date ? `, ${item.rescheduled_from_date}` : ""
                    }`
                  : ""}
              </CancellableBadge>
            )}
          </TicketId>
        </FirstRow>
        <SecondRow>
          <DateAndTime>
            <Date>
              📅 {dateForm(getTicketDisplayJourneyDate(item), webSettingData?.language || "en")}
            </Date>
            <Time>⏰ {listDepartureTime}</Time>
          </DateAndTime>
          <ButtonWrapper>
            {item?.refund === "0" &&
              (item?.review_status === 0 || item?.review_status === "0") &&
              item?.payment_status === "paid" &&
              item?.cancel_status === "0" &&
              isPastTicket && (
                <StyledPopup
                  trigger={
                    <Btn
                      btnbgcolor={webSettingData?.buttoncolor}
                      btnbghvcolor={webSettingData?.buttoncolorhover}
                      btntextcolor={webSettingData?.buttontextcolor}
                    >
                      {
                        languageData?.tickets_page_review_btn?.[
                        webSettingData?.language
                        ] || "Review"
                      }
                    </Btn>
                  }
                  modal
                  nested
                >
                  {(close) => (
                    <Modal>
                      <Close onClick={close}>&times;</Close>
                      <ModalHeader 
                        bgColor={webSettingData?.buttoncolor}
                        bgColorHover={webSettingData?.buttoncolorhover}
                      >
                        <ModalTitle>
                          {languageData?.review_modal_title?.[webSettingData?.language] || "Share Your Experience"}
                        </ModalTitle>
                        <ModalSubtitle>
                          {languageData?.review_modal_subtitle?.[webSettingData?.language] || "Your feedback helps us improve our service"}
                        </ModalSubtitle>
                      </ModalHeader>

                      <Content>
                        <RatingWrapper>
                          <label>
                            {languageData?.review_modal_rating_label?.[webSettingData?.language] || "How was your trip?"}
                          </label>
                          <Rating
                            onClick={handleRating}
                            ratingValue={rating}
                            size={32}
                            transition
                            fillColor="#fbbf24"
                            emptyColor="#e5e7eb"
                          />
                        </RatingWrapper>
                        <CommentWrapper focusColor={webSettingData?.buttoncolor}>
                          <label htmlFor="comment">
                            {languageData?.review_modal_comment_label?.[webSettingData?.language] || "Tell us more about your experience"}
                          </label>
                          <textarea
                            id="comment"
                            name="comment"
                            placeholder={languageData?.review_modal_comment_placeholder?.[webSettingData?.language] || "Share your thoughts about the journey, service, comfort..."}
                            value={values?.comment}
                            onChange={(e) =>
                              setValues({
                                ...values,
                                comment: e.target.value,
                              })
                            }
                          />
                        </CommentWrapper>
                        <SubmitBtnWrapper>
                          <Btn
                            onClick={close}
                            btnbgcolor="#e5e7eb"
                            btnbghvcolor="#d1d5db"
                            btntextcolor="#374151"
                          >
                            {languageData?.review_modal_cancel_btn?.[webSettingData?.language] || "Cancel"}
                          </Btn>
                          <Btn
                            onClick={(e) => {
                              handleReviwSubmit(e);
                              if (values?.ratting && values?.comment) {
                                close();
                              }
                            }}
                            btnbgcolor={webSettingData?.buttoncolor}
                            btnbghvcolor={webSettingData?.buttoncolorhover}
                            btntextcolor={webSettingData?.buttontextcolor}
                          >
                            {languageData?.review_modal_submit_btn?.[webSettingData?.language] || "Submit Review"}
                          </Btn>
                        </SubmitBtnWrapper>
                      </Content>
                    </Modal>
                  )}
                </StyledPopup>
              )}

            {item?.payment_status !== "paid" &&
              item?.cancel_status === "0" &&
              item?.refund === "0" && (
                <StyledPopup
                  trigger={
                    <Btn
                      onClick={() => handlePayment(item)}
                      btnbgcolor={webSettingData?.buttoncolor}
                      btnbghvcolor={webSettingData?.buttoncolorhover}
                      btntextcolor={webSettingData?.buttontextcolor}
                    >
                      {
                        languageData?.tickets_page_payment_btn[
                        webSettingData?.language
                        ]
                      }
                    </Btn>
                  }
                >
                  {(close) => (
                    <Modal>
                      <Close onClick={close}>&times;</Close>

                      <Content>
                        <h1>{item?.booking_id}</h1>
                        <Textarea
                          name=""
                          id=""
                          cols="30"
                          rows="4"
                            placeholder={languageData?.review_modal_comment_placeholder?.[webSettingData?.language || "en"] || "Comments"}
                          onChange={(e) => setComments(e.target.value)}
                        ></Textarea>
                        <PaymentList>
                          {allPaymentGateway?.map((gateway) => {
                            const isWallet = isWalletPayMethodRow(gateway);
                            const walletMethod = isWallet
                              ? normalizeWalletPayMethod(gateway)
                              : null;
                            const walletDisabled = Boolean(
                              walletMethod && walletMethod.available === false
                            );
                            return (
                              <li
                                key={gateway.id}
                                style={
                                  walletDisabled
                                    ? { opacity: 0.55 }
                                    : undefined
                                }
                              >
                                <Input
                                  type="radio"
                                  id={gateway?.name}
                                  name="payment"
                                  value={gateway?.name}
                                  disabled={walletDisabled}
                                  onChange={(e) => {
                                    if (walletDisabled) return;
                                    setSinglePayment(e.target.value);
                                  }}
                                />
                                <label htmlFor={gateway?.name}>
                                  {gateway?.name}
                                  {walletDisabled
                                    ? ` — ${
                                        walletMethod?.disabled_reason ||
                                        "Frozen — not available"
                                      }`
                                    : ""}
                                </label>
                              </li>
                            );
                          })}
                        </PaymentList>

                        <PaymentWrapper>
                          <PaymentBtn onClick={handleSubmitPayment}>
                            payment
                          </PaymentBtn>
                        </PaymentWrapper>

                        <PaymentBtns>
                          {paypalShow && (
                            <SinglePayment>
                              <NewPayPal
                                booking_id={item?.booking_id}
                                paydetail={comments}
                                paidamount={item?.paidamount}
                                setReload={setReload}
                              />
                            </SinglePayment>
                          )}

                          {paystackShow && (
                            <SinglePayment>
                              <Paystack
                                booking_id={item?.booking_id}
                                paydetail={comments}
                                paidamount={item?.paidamount}
                                pay_method={paymentMethod}
                                email={userProfileInfo?.login_email}
                                phone={userProfileInfo?.login_mobile}
                                name={userProfileInfo?.first_name}
                                setReload={setReload}
                              />
                            </SinglePayment>
                          )}
                          {razorpayShow && (
                            <SinglePayment>
                              <Razorpay
                                booking_id={item?.booking_id}
                                paydetail={comments}
                                paidamount={item?.paidamount}
                                pay_method={paymentMethod}
                                setReload={setReload}
                              />
                            </SinglePayment>
                          )}
                          {sslCommerzShow && (
                            <SinglePayment>
                              <SslCommerzLatter
                                booking_id={item?.booking_id}
                                paydetail={comments}
                                paidamount={item?.paidamount}
                                pay_method={paymentMethod}
                                setReload={setReload}
                              />
                            </SinglePayment>
                          )}
                        </PaymentBtns>
                      </Content>
                    </Modal>
                  )}
                </StyledPopup>
              )}

            <Btn
              type="button"
              disabled={invoiceLoading || viewLoading}
              onClick={() => handleInvoice(item?.booking_id)}
              btnbgcolor={webSettingData?.buttoncolor}
              btnbghvcolor={webSettingData?.buttoncolorhover}
              btntextcolor={webSettingData?.buttontextcolor}
            >
              {invoiceLoading
                ? languageData?.common_loading?.[lang] || "Loading..."
                : languageData?.tickets_page_invoice_btn?.[webSettingData?.language] ||
                  "Invoice"}
            </Btn>
            {!isPastTicket && !isBookingCancelled(item) && item?.can_edit !== false && (
              <Btn
                type="button"
                disabled={changeLoading}
                onClick={handleChangeTicket}
                btnbgcolor={webSettingData?.buttoncolor}
                btnbghvcolor={webSettingData?.buttoncolorhover}
                btntextcolor={webSettingData?.buttontextcolor}
              >
                {changeLoading
                  ? languageData?.common_loading?.[lang] || "Loading..."
                  : languageData?.ticket_edit_title?.[lang] || "Modify Booking"}
              </Btn>
            )}
            {canAddReturn(returnLater) ? (
              <Btn
                type="button"
                onClick={() => {
                  const id =
                    returnLater?.entitlement_id ||
                    returnLater?.id ||
                    item?.booking_id;
                  if (returnLater?.entitlement_id || returnLater?.id) {
                    history.push(`/account/return-later/${id}`);
                  } else {
                    history.push(`/account/return-later/booking/${id}`);
                  }
                }}
                btnbgcolor={webSettingData?.buttoncolor}
                btnbghvcolor={webSettingData?.buttoncolorhover}
                btntextcolor={webSettingData?.buttontextcolor}
              >
                {languageData?.return_later_cta_choose?.[lang] ||
                  "Choose return date"}
              </Btn>
            ) : null}
            {canModifyReturn(returnLater) ? (
              <Btn
                type="button"
                onClick={() => {
                  const id = returnLater?.entitlement_id || returnLater?.id;
                  if (id) {
                    history.push(`/account/return-later/${id}/modify`);
                  } else if (item?.booking_id) {
                    history.push(
                      `/account/return-later/booking/${item.booking_id}/modify`
                    );
                  }
                }}
                btnbgcolor={webSettingData?.buttoncolor}
                btnbghvcolor={webSettingData?.buttoncolorhover}
                btntextcolor={webSettingData?.buttontextcolor}
              >
                {languageData?.return_later_cta_change?.[lang] || "Change return"}
              </Btn>
            ) : null}
            {returnLater?.return_ticket_id || returnLater?.return_booking_id ? (
              <Btn
                type="button"
                onClick={() => {
                  const bid =
                    returnLater.return_booking_id || returnLater.return_ticket_id;
                  history.push(`/ticket-traking?booking_id=${bid}`);
                }}
                btnbgcolor={webSettingData?.buttoncolor}
                btnbghvcolor={webSettingData?.buttoncolorhover}
                btntextcolor={webSettingData?.buttontextcolor}
              >
                {languageData?.return_later_status_used?.[lang] ||
                  "Return confirmed"}
              </Btn>
            ) : null}
            {!isPastTicket && !isBookingCancelled(item) && (
              <Btn
                type="button"
                onClick={handleOpenCancel}
                btnbgcolor={webSettingData?.buttoncolor}
                btnbghvcolor={webSettingData?.buttoncolorhover}
                btntextcolor={webSettingData?.buttontextcolor}
              >
                {languageData?.tickets_page_cancel_btn?.[webSettingData?.language] || "Cancel"}
              </Btn>
            )}
            <Btn
              type="button"
              disabled={viewLoading || invoiceLoading}
              onClick={() => handleView(item?.booking_id)}
              btnbgcolor={webSettingData?.buttoncolor}
              btnbghvcolor={webSettingData?.buttoncolorhover}
              btntextcolor={webSettingData?.buttontextcolor}
            >
              {viewLoading
                ? languageData?.common_loading?.[lang] || "Loading..."
                : isExpanded
                  ? languageData?.tickets_page_hide_btn?.[webSettingData?.language] ||
                    "Hide"
                  : languageData?.tickets_page_view_btn?.[webSettingData?.language] ||
                    "View"}
            </Btn>
          </ButtonWrapper>
        </SecondRow>
      </Wrapper>
      <AccordionItemPanel>
        {isExpanded && viewTicketDetail ? (
          <>
            <TicketCompanyName
              ticket={viewTicketDetail}
              accent={webSettingData?.buttoncolor}
              variant="inline"
            />
            <RegularTicketTrackingBody regularBookingTraking={viewTicketDetail} />
          </>
        ) : null}
        <PanelCloseWrapper>
          <CloseBtn
            onClick={handleClosePanel}
            btnbgcolor={webSettingData?.buttoncolor}
            btnbghvcolor={webSettingData?.buttoncolorhover}
            btntextcolor={webSettingData?.buttontextcolor}
          >
            {languageData?.tickets_page_close_btn?.[webSettingData?.language] || "Close"}
          </CloseBtn>
        </PanelCloseWrapper>
      </AccordionItemPanel>

      {editBlockReason ? (
        <div
          role="dialog"
          onClick={() => setEditBlockReason("")}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            zIndex: 100000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <div
            onClick={(event) => event.stopPropagation()}
            style={{
              background: "#fff",
              borderRadius: 14,
              padding: 24,
              maxWidth: 420,
              width: "100%",
            }}
          >
            <p style={{ marginTop: 0 }}>{editBlockReason}</p>
            <Btn
              type="button"
              onClick={() => setEditBlockReason("")}
              btnbgcolor={webSettingData?.buttoncolor}
              btnbghvcolor={webSettingData?.buttoncolorhover}
              btntextcolor={webSettingData?.buttontextcolor}
            >
              {languageData?.logout_cancel_btn?.[lang] || "Close"}
            </Btn>
          </div>
        </div>
      ) : null}

      <TicketCancellationModal
        open={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        ticket={item}
        token={token}
        currencyCode={webSettingData?.currency_code}
        lang={lang}
        buttonColor={webSettingData?.buttoncolor}
        onCancelled={() => {
          setIsExpanded(false);
          setViewTicketDetail(null);
          if (typeof setReload === "function") {
            setReload((preState) => !preState);
          }
        }}
      />
    </AccordionItem>
  );
};

export default SingleTicket;
