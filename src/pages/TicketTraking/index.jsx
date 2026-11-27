import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import Footer from "../../components/Ui/Footer";
import Header from "../../components/Ui/Header";

import NewPayPal from "../../components/Ui/PaymentGateway/NewPayPal";
import Paystack from "../../components/Ui/PaymentGateway/Paystack";
import Razorpay from "../../components/Ui/PaymentGateway/Razorpay";
import SslCommerzLatter from "../../components/Ui/PaymentGateway/SslCommerz/sslCommerzLatter";
import {
  Close,
  Content,
  Input,
  Modal,
  PaymentBtn,
  PaymentBtns,
  PaymentList,
  PaymentWrapper,
  SinglePayment,
  StyledPopup,
  Textarea,
} from "../../components/Ui/SingleTicket/SingleTicket.styles";
import RegularTicketTrackingBody from "../../components/Ui/RegularTicketTrackingBody";
import {
  isWalletPayMethodRow,
  normalizeWalletPayMethod,
} from "../../helpers/walletPayMethod";
import { fetchPayMethods } from "../../services/passengerWalletApi";
import languageData from "../../lib/lang.config.json";
import {
  regularBookingInformation as regularBookingInformationAction,
  ticketTracking as ticketTrackingAction,
} from "../../redux/action/busAction";
import { getLangLabel } from "../../helpers/langLabel";
import {
  isPostPaymentJustCompleted,
  loadPostPaymentTicketCache,
  savePostPaymentTicketCache,
} from "../../helpers/postPaymentTicket";
import { isPaymentSessionReference } from "../../helpers/bookingJourney.js";
import { expirePostPaymentCacheIfStale, BOOKING_ID_KEY } from "../../helpers/appCache.js";
import { mergeBookingApiReturnLater } from "../../helpers/returnLater.js";
import TicketRouteErrorBoundary from "../../components/Ui/TicketRouteErrorBoundary";
import RegistrationBonusPromo from "../../components/Ui/RegistrationBonusPromo";
import {
  addCanvasToPdf,
  fetchImageAsDataUrl,
  isIosDevice,
  openPdfPreviewWindow,
  openReadyPdf,
  replaceCanvasesWithImages,
  savePdfDocument,
  ticketCaptureScale,
  waitForImagesInElement,
  withTimeout,
} from "../../helpers/ticketPdfAssets";

import {
  DownloadButton,
  DownloadButtonWrapper,
  InnerBody,
  PaymentButton,
  TicketActionNote,
  TicketCanvas,
  TicketPageShell,
  TicketPrintStyle,
} from "./TicketTraking.styles";

const TicketTraking = ({ maxWidth }) => {
  const dispatch = useDispatch();
  const { ticketTracking, webSettingData, regularBookingInformation } =
    useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const label = (key, fallback = "") =>
    getLangLabel(languageData?.[key], lang, fallback);
  const history = useHistory();
  const pathName = history.location.pathname === "/ticket-traking";
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [comments, setComments] = useState("");
  const [allPaymentGateway, setAllPaymentGateway] = useState([]);
  const [singlePayment, setSinglePayment] = useState("");

  const [paypalShow, setPaypalShow] = useState(false);
  const [paystackShow, setPaystacklShow] = useState(false);
  const [razorpayShow, setRazorpayShow] = useState(false);
  const [sslCommerzShow, setSslCommerzShow] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [reload, setReload] = useState(false);
  const [passengerInformation, setPassengerInformation] = useState(null);
  const [regularBookingTraking, setRegularBookingTraking] = useState(() =>
    loadPostPaymentTicketCache()
  );
  const [ticketLoadState, setTicketLoadState] = useState(() =>
    loadPostPaymentTicketCache() ? "ready" : "loading"
  );
  const [downloading, setDownloading] = useState(false);

  // Restore booking id + ticket snapshot in Redux (SPA navigation keeps state; reload uses cache)
  useEffect(() => {
    expirePostPaymentCacheIfStale();

    const storedBookingId = localStorage.getItem(BOOKING_ID_KEY);
    if (
      storedBookingId &&
      storedBookingId.trim() &&
      storedBookingId !== " " &&
      !regularBookingInformation
    ) {
      dispatch(regularBookingInformationAction(storedBookingId));
    }

    if (!ticketTracking) {
      const cached = loadPostPaymentTicketCache();
      if (cached) {
        dispatch(ticketTrackingAction(cached));
        setRegularBookingTraking((prev) => prev || cached);
        setTicketLoadState("ready");
      }
    }
  }, [dispatch, regularBookingInformation, ticketTracking]);

  // Fetch ticket by booking id (retry, no abort on Redux update — fixes cancelled requests)
  useEffect(() => {
    document.title =
      languageData?.seo_tracking_title?.[webSettingData?.language] ||
      "Ticket Tracking - BusValley";

    const bookingId = (localStorage.getItem(BOOKING_ID_KEY) || "").trim();

    if (!bookingId || bookingId === " ") {
      setTicketLoadState("missing");
      return;
    }

    if (isPaymentSessionReference(bookingId)) {
      const enriched = loadPostPaymentTicketCache();
      if (enriched) {
        setRegularBookingTraking(enriched);
        dispatch(ticketTrackingAction(enriched));
        setTicketLoadState("ready");
      } else {
        setTicketLoadState("error");
      }
      return;
    }

    const initialCache = loadPostPaymentTicketCache();
    let cancelled = false;

    const fetchTicket = async () => {
      const maxAttempts = isPostPaymentJustCompleted() ? 15 : 6;
      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        if (cancelled) return;
        try {
          const response = await fetch(
            `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/bookingid/${bookingId}`
          );
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          const result = await response.json();
          if (result?.status === "success" && result?.data) {
            if (!cancelled) {
              const apiData = Array.isArray(result.data)
                ? result.data[0]
                : result.data;
              const trip =
                result.trip && typeof result.trip === "object" ? result.trip : {};
              const journey = Array.isArray(result.journeylist)
                ? result.journeylist[0]
                : null;
              const textOf = (value) => {
                if (value == null) return "";
                if (typeof value === "object") {
                  return String(value.name || value.bus_type || "").trim();
                }
                return String(value).trim();
              };
              const firstText = (...values) => values.map(textOf).find(Boolean) || "";
              const withReturnLater = mergeBookingApiReturnLater(
                apiData,
                result
              );
              const merged = savePostPaymentTicketCache(
                {
                  ...withReturnLater,
                  bus_type: firstText(
                    withReturnLater.bus_type,
                    withReturnLater.trip_bus_types,
                    trip.bus_type,
                    trip.trip_bus_types
                  ),
                  trip_bus_types: firstText(
                    withReturnLater.trip_bus_types,
                    withReturnLater.bus_type,
                    trip.trip_bus_types,
                    trip.bus_type
                  ),
                  facility: firstText(
                    withReturnLater.facility_names,
                    withReturnLater.facility,
                    withReturnLater.Facility,
                    trip.facility_names,
                    trip.facility
                  ),
                  facility_names: firstText(
                    withReturnLater.facility_names,
                    withReturnLater.facility,
                    trip.facility_names,
                    trip.facility
                  ),
                  first_name: firstText(
                    withReturnLater.first_name,
                    journey?.first_name
                  ),
                  last_name: firstText(
                    withReturnLater.last_name,
                    journey?.last_name
                  ),
                  fullName: firstText(
                    withReturnLater.fullName,
                    [withReturnLater.first_name, withReturnLater.last_name]
                      .filter(Boolean)
                      .join(" "),
                    [journey?.first_name, journey?.last_name]
                      .filter(Boolean)
                      .join(" ")
                  ),
                },
                bookingId
              );
              setRegularBookingTraking(merged);
              dispatch(ticketTrackingAction(merged));
              setTicketLoadState("ready");
            }
            return;
          }
        } catch (error) {
          if (!cancelled) {
            console.warn("Ticket fetch attempt failed:", error);
          }
        }
        if (attempt < maxAttempts - 1) {
          const delay = isPostPaymentJustCompleted()
            ? 900 * (attempt + 1)
            : 700 * (attempt + 1);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
      if (!cancelled) {
        setTicketLoadState(initialCache ? "ready" : "error");
      }
    };

    if (initialCache) {
      setTicketLoadState("ready");
    }
    fetchTicket();

    return () => {
      cancelled = true;
    };
  }, [dispatch, webSettingData?.language]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("passengerInformation");
      setPassengerInformation(raw ? JSON.parse(raw) : null);
    } catch {
      setPassengerInformation(null);
    }
  }, []);

  // Secondary data (locations, pay methods) — load after ticket is visible; failures are non-fatal
  useEffect(() => {
    const ticketReady = ticketTracking || regularBookingTraking;
    if (!ticketReady) {
      return;
    }

    let isMounted = true;
    setUserProfileInfo(() => {
      try {
        const raw = localStorage.getItem("userProfileInfo");
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    });

    const fetchJsonWithRetry = async (url, retries = 2, delayMs = 900) => {
      for (let attempt = 0; attempt <= retries; attempt += 1) {
        try {
          const response = await fetch(url);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
          }
          return await response.json();
        } catch (error) {
          if (attempt < retries) {
            await new Promise((resolve) => setTimeout(resolve, delayMs));
          }
        }
      }
      return null;
    };

    const loadSecondary = async () => {
      const token = localStorage.getItem("token") || "";

      try {
        const payMethods = await fetchPayMethods(token);
        if (!isMounted) return;
        setAllPaymentGateway(Array.isArray(payMethods) ? payMethods : []);
      } catch {
        if (!isMounted) return;
        setAllPaymentGateway([]);
      }
    };

    const timer = setTimeout(loadSecondary, 400);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [reload, ticketTracking, regularBookingTraking]);

  const pendingPdfRef = useRef(null);
  const [pdfReady, setPdfReady] = useState(false);
  const phoneDownload = isIosDevice();

  const printTicket = () => {
    const root = document.documentElement;
    root.classList.add("ticket-printing");
    const end = () => root.classList.remove("ticket-printing");
    window.addEventListener("afterprint", end, { once: true });
    try {
      window.print();
    } catch (error) {
      end();
      console.error("Print error:", error);
      toast.error(
        languageData?.ticket_pdf_generate_failed_error?.[lang] ||
          "Failed to generate PDF. Please try printing instead."
      );
    }
  };

  const handleOpenReadyPdf = async () => {
    const pending = pendingPdfRef.current;
    if (!pending) return;
    pendingPdfRef.current = null;
    setPdfReady(false);
    try {
      await openReadyPdf(pending);
    } catch (error) {
      console.error("PDF open error:", error);
      toast.error(
        languageData?.ticket_pdf_generate_failed_error?.[lang] ||
          "Failed to generate PDF. Please try printing instead."
      );
    }
  };

  const handleDownload = async () => {
    if (downloading) return;
    if (phoneDownload) {
      printTicket();
      return;
    }
    if (pendingPdfRef.current) {
      handleOpenReadyPdf();
      return;
    }
    const previewWindow = openPdfPreviewWindow();
    const input = document.getElementById("download");
    if (!input) {
      if (previewWindow && !previewWindow.closed) previewWindow.close();
      toast.error(
        languageData?.ticket_pdf_generate_unavailable_error?.[lang] ||
          "Unable to generate PDF. Please try again."
      );
      return;
    }

    const images = [...input.querySelectorAll("img")];
    const originalSources = images.map((img) => img.getAttribute("src") || "");
    const previousWidth = input.style.width;
    const previousMaxWidth = input.style.maxWidth;
    let restoreCanvases = () => {};
    setDownloading(true);
    input.classList.add("eticket-pdf");
    input.style.width = "820px";
    input.style.maxWidth = "820px";
    await new Promise((resolve) => {
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    });

    try {
      await Promise.all(
        images.map(async (img) => {
          const src = img.getAttribute("src") || "";
          if (!src || src.startsWith("data:")) return;
          const embedded = await fetchImageAsDataUrl(src);
          if (embedded) {
            img.src = embedded;
          } else {
            img.style.visibility = "hidden";
          }
        })
      );
      restoreCanvases = replaceCanvasesWithImages(input);
      await waitForImagesInElement(input);

      const width = Math.ceil(input.scrollWidth || input.offsetWidth);
      const height = Math.ceil(input.scrollHeight || input.offsetHeight);
      const top = input.getBoundingClientRect().top + window.scrollY;
      const fullScale = ticketCaptureScale(width, height);
      const canvas = await withTimeout(
        html2canvas(input, {
        scale: isIosDevice() ? Math.min(1, fullScale) : fullScale,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        scrollX: 0,
        scrollY: 0,
        windowWidth: Math.max(document.documentElement.clientWidth, width),
        windowHeight: Math.ceil(top + height + 24),
        onclone: (clonedDoc) => {
          const clonedElement = clonedDoc.getElementById("download");
          if (clonedElement) {
            clonedElement.classList.add("eticket-pdf");
            clonedElement.style.width = "820px";
            clonedElement.style.maxWidth = "820px";
            clonedElement.style.background = "#ffffff";
          }
        },
      }),
        30000,
        "PDF capture timed out"
      );

      const pdf = new jsPDF("p", "mm", "a4");
      addCanvasToPdf(pdf, canvas);
      const fileName = String(
        ticketData?.booking_id || ticketData?.fullName || "ticket"
      ).replace(/[^\w.-]+/g, "_");
      const saved = await savePdfDocument(pdf, fileName, { previewWindow });
      if (saved.status === "needs-tap") {
        pendingPdfRef.current = saved;
        setPdfReady(true);
        toast.info(
          languageData?.ticket_pdf_tap_to_open?.[lang] ||
            "PDF is ready. Tap Open PDF to save it."
        );
      }
    } catch (error) {
      if (previewWindow && !previewWindow.closed) previewWindow.close();
      console.error("PDF generation error:", error);
      toast.error(
        languageData?.ticket_pdf_generate_failed_error?.[lang] ||
          "Failed to generate PDF. Please try printing instead."
      );
    } finally {
      input.classList.remove("eticket-pdf");
      input.style.width = previousWidth;
      input.style.maxWidth = previousMaxWidth;
      restoreCanvases();
      images.forEach((img, index) => {
        img.style.visibility = "";
        if (originalSources[index]) img.src = originalSources[index];
      });
      setDownloading(false);
    }
  };

  // Redirect only when there is no booking to show (allow fetch after payment reload)
  useEffect(() => {
    const storedBookingId = localStorage.getItem(BOOKING_ID_KEY);
    const hasBookingRef =
      (storedBookingId && storedBookingId.trim() && storedBookingId !== " ") ||
      (regularBookingInformation &&
        String(regularBookingInformation).trim() &&
        regularBookingInformation !== " ");

    if (
      pathName &&
      !ticketTracking &&
      !regularBookingTraking &&
      !hasBookingRef &&
      ticketLoadState !== "loading"
    ) {
      history.push("/");
    }
  }, [
    pathName,
    ticketTracking,
    regularBookingTraking,
    regularBookingInformation,
    ticketLoadState,
    history,
  ]);

  const handlePayment = (item) => {
    console.log("anik", item);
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

  useEffect(() => {
    const result = allPaymentGateway?.find(
      (item) => item?.name === singlePayment
    );
    if (result) {
      setPaymentMethod(result?.id);
    }
  }, [allPaymentGateway, singlePayment]);

  // Show loading state if no data is available yet
  if (pathName && !ticketTracking && !regularBookingTraking) {
    return (
      <>
        <Header userProfileInfo={userProfileInfo} />
        <InnerBody maxWidth={maxWidth}>
          <div style={{
            textAlign: "center",
            padding: "50px",
            color: "#666",
            fontSize: "18px"
          }}>
            {ticketLoadState === "error"
              ? languageData?.checkout_booking_still_finalizing_message?.[lang] ||
                "Payment successful. Your ticket is still loading — please wait a moment or refresh."
              : languageData?.checkout_finalizing_booking_message?.[lang] ||
                "Loading ticket information..."}
          </div>
        </InnerBody>
      </>
    );
  }

  const ticketData =
    ticketTracking || regularBookingTraking || loadPostPaymentTicketCache();

  const showPaymentActions =
    !isPostPaymentJustCompleted() &&
    ticketData?.payment_status !== "paid" &&
    String(ticketData?.cancel_status ?? "0") === "0" &&
    String(ticketData?.refund ?? "0") === "0";

  return (
    <>
      <TicketPrintStyle />
      {pathName && <Header userProfileInfo={userProfileInfo} />}

      <TicketPageShell>
      <InnerBody maxWidth={maxWidth}>
        {pathName ? <RegistrationBonusPromo ticketData={ticketData} /> : null}
        <div id="ticket">
          <TicketCanvas id="download">
            <RegularTicketTrackingBody regularBookingTraking={ticketData} />
          </TicketCanvas>
        </div>
        {pathName && (
          <>
            <DownloadButtonWrapper>
              <DownloadButton
                type="button"
                onClick={printTicket}
                btnBgColor={webSettingData?.buttoncolor}
                btnBgHvColor={webSettingData?.buttoncolorhover}
                btnTextColor={webSettingData?.buttontextcolor}
              >
                🖨️ {label("ticket_traking_page_print_btn", "Print")}
              </DownloadButton>
              <DownloadButton
                type="button"
                disabled={downloading}
                onClick={handleDownload}
                btnBgColor={webSettingData?.buttoncolor}
                btnBgHvColor={webSettingData?.buttoncolorhover}
                btnTextColor={webSettingData?.buttontextcolor}
              >
                📥{" "}
                {downloading
                  ? label("ticket_pdf_preparing", "Preparing PDF...")
                  : pdfReady
                    ? label("ticket_pdf_open", "Open PDF")
                    : label("ticket_traking_page_download_btn", "Download")}
              </DownloadButton>
              {phoneDownload ? (
                <TicketActionNote>
                  {label(
                    "ticket_pdf_ios_hint",
                    "On iPhone, tap the share icon in the print sheet, then Save to Files."
                  )}
                </TicketActionNote>
              ) : null}

              {showPaymentActions && !reload && (
                  <StyledPopup
                    trigger={
                      <PaymentButton
                        onClick={() => handlePayment}
                        btnBgColor={webSettingData?.buttoncolor}
                        btnBgHvColor={webSettingData?.buttoncolorhover}
                        btnTextColor={webSettingData?.buttontextcolor}
                      >
                        💳 {languageData?.tickets_page_payment_btn?.[lang] || "Payment"}
                      </PaymentButton>
                    }
                  >
                    {(close) => (
                      <Modal>
                        <Close onClick={close}>&times;</Close>

                        <Content>
                          <h1>{ticketData?.booking_id}</h1>
                          <Textarea
                            name=""
                            id=""
                            cols="30"
                            rows="4"
                            placeholder={languageData?.review_modal_comment_placeholder?.[lang] || "Comments"}
                            onChange={(e) => setComments(e.target.value)}
                          ></Textarea>
                          <PaymentList>
                            {allPaymentGateway?.map((item) => {
                              const isWallet = isWalletPayMethodRow(item);
                              const walletMethod = isWallet
                                ? normalizeWalletPayMethod(item)
                                : null;
                              const walletDisabled = Boolean(
                                walletMethod && walletMethod.available === false
                              );
                              return (
                                <li
                                  key={item.id}
                                  style={
                                    walletDisabled
                                      ? { opacity: 0.55 }
                                      : undefined
                                  }
                                >
                                  <Input
                                    type="radio"
                                    id={item?.name}
                                    name="payment"
                                    value={item?.name}
                                    disabled={walletDisabled}
                                    onChange={(e) => {
                                      if (walletDisabled) return;
                                      setSinglePayment(e.target.value);
                                    }}
                                  />
                                  <label htmlFor={item?.name}>
                                    {item?.name}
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
                              {languageData?.tickets_page_payment_btn?.[lang] || "Payment"}
                            </PaymentBtn>
                          </PaymentWrapper>

                          <PaymentBtns>
                            {paypalShow && (
                              <SinglePayment>
                                <NewPayPal />
                              </SinglePayment>
                            )}
                            {paystackShow && (
                              <SinglePayment>
                                <Paystack
                                  booking_id={ticketData?.booking_id}
                                  paydetail={comments}
                                  paidamount={ticketData?.paidamount}
                                  pay_method={paymentMethod}
                                  email={
                                    userProfileInfo?.login_email
                                      ? userProfileInfo?.login_email
                                      : passengerInformation?.login_email
                                  }
                                  phone={
                                    userProfileInfo?.login_mobile
                                      ? userProfileInfo?.login_mobile
                                      : passengerInformation?.login_mobile
                                  }
                                  name={
                                    userProfileInfo?.first_name
                                      ? userProfileInfo?.first_name
                                      : passengerInformation?.first_name
                                  }
                                  setReload={setReload}
                                />
                              </SinglePayment>
                            )}
                            {razorpayShow && (
                              <SinglePayment>
                                <Razorpay
                                  booking_id={ticketData?.booking_id}
                                  paydetail={comments}
                                  paidamount={ticketData?.paidamount}
                                  pay_method={paymentMethod}
                                  setReload={setReload}
                                />
                              </SinglePayment>
                            )}
                            {sslCommerzShow && (
                              <SinglePayment>
                                <SslCommerzLatter
                                  booking_id={ticketData?.booking_id}
                                  paydetail={comments}
                                  paidamount={ticketData?.paidamount}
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
            </DownloadButtonWrapper>
          </>
        )}
      </InnerBody>
      </TicketPageShell>
      {pathName && <Footer />}
    </>
  );
};

const TicketTrakingPage = (props) => (
  <TicketRouteErrorBoundary>
    <TicketTraking {...props} />
  </TicketRouteErrorBoundary>
);

export default TicketTrakingPage;
