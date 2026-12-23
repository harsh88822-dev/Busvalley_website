import { useEffect, useState, useMemo } from "react";
import { useDispatch } from "react-redux";
import { useSelector } from "react-redux";
import localLanguageData from "../../../lib/lang.config.json";
import { updateFareSummery } from "../../../redux/action/busAction";
import {
  formatReturnLaterMoney,
  readReturnLaterBookingFlag,
} from "../../../helpers/returnLater.js";
import {
  computeOfferDiscountForBooking,
  normalizeDiscountRecord,
  resolveBookingCheckoutDiscount,
} from "../../../helpers/checkoutDiscount.js";
import { reconcileStoredCouponDiscount } from "../../../helpers/couponEligibility.js";
import { enrichDiscountFromOffersCatalog } from "../../../helpers/offerLookup.js";
import { quoteReturnLaterCheckout } from "../../../services/returnLaterApi.js";
import { useRTLContext } from "../../RTLProvider";
import {
  Amount,
  BaseFare,
  DepartureAmmount,
  Discount,
  FareSummaryHeader,
  FareSummaryWrapper,
  PriceItem,
  SubTotalAmount,
  Summary,
  TotalAmount,
} from "./FareSummery.styles";

const FareSummery = ({ discountValue, subTripid, setSubtripid }) => {
  const dispatch = useDispatch();
  const { isRTL } = useRTLContext();

  const { webSettingData } = useSelector(
    (state) => state.busLists
  );
  const [taxApi, setTaxApi] = useState([]);
  const [bookingInfo, setBookingInfo] = useState(null);
  const [journeyInfo, setJourneyInfo] = useState(null);
  const [discount, setDiscount] = useState(null);
  const [returnLaterQuote, setReturnLaterQuote] = useState(null);
  const [returnLaterQuoteLoading, setReturnLaterQuoteLoading] = useState(false);
  const [returnLaterQuoteError, setReturnLaterQuoteError] = useState("");

  const currentLanguageData = localLanguageData;
  const languageData = localLanguageData;
  const lang = webSettingData?.language || "en";
  const getFareLabel = (key, fallback) =>
    localLanguageData?.[key]?.[lang] || fallback;

  // Get currency code based on current language - reactive to language changes
  const currencyCode = useMemo(() => {
    const lang = webSettingData?.language || "en";
    // Prioritize localLanguageData for currency_code_display (always has the key)
    // Then check languageData from API, then fallback to webSettingData
    return (
      localLanguageData?.currency_code_display?.[lang] ||
      webSettingData?.currency_code ||
      "EGP"
    );
  }, [webSettingData?.language, webSettingData?.currency_code]);


  useEffect(() => {
    const loadBookingData = () => {
      try {
        // Always use the same keys regardless of language
        const storedJourneyInfo = localStorage.getItem("journeyInfo");
        const storedBookingInfo = localStorage.getItem("bookingInfo");
        if (storedJourneyInfo) {
          setJourneyInfo(JSON.parse(storedJourneyInfo));
        } else {
          setJourneyInfo(null);
        }
        if (storedBookingInfo) {
          const parsedBookingInfo = JSON.parse(storedBookingInfo);
          setBookingInfo(parsedBookingInfo);
          
          // If this is a round trip, also load discount if it exists
          if (parsedBookingInfo?.isRoundTrip && parsedBookingInfo?.departure && parsedBookingInfo?.return) {
            const storedDiscount = localStorage.getItem("discount");
            if (storedDiscount) {
              try {
                const parsedDiscount = JSON.parse(storedDiscount);
                setDiscount(parsedDiscount);
                console.log("FareSummery - Round trip discount loaded on initial load:", parsedDiscount);
              } catch (error) {
                console.error("Error parsing discount on initial load:", error);
              }
            }
          }
        } else {
          setBookingInfo(null);
        }
      } catch (error) {
        console.error("Error loading booking data:", error);
      }
    };

    loadBookingData();

    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/taxs`)
      .then((res) => res.json())
      .then((data) => {
        setTaxApi(data);
      })
      .catch((error) => {
        console.error("Error loading tax data:", error);
      });
  }, [webSettingData?.language]); // recalc on language change

  // Reload booking data when localStorage changes
  useEffect(() => {
    const handleStorageChange = (e) => {
      try {
        const storedJourneyInfo = localStorage.getItem("journeyInfo");
        const storedBookingInfo = localStorage.getItem("bookingInfo");

        if (storedJourneyInfo) {
          setJourneyInfo(JSON.parse(storedJourneyInfo));
        }
        if (storedBookingInfo) {
          setBookingInfo(JSON.parse(storedBookingInfo));
        }
        
        // Also reload discount if it changed
        if (e.key === "discount" || e.key === null) {
          const storedDiscount = localStorage.getItem("discount");
          if (storedDiscount) {
            try {
              const parsedDiscount = JSON.parse(storedDiscount);
              setDiscount(parsedDiscount);
              console.log("FareSummery - Discount updated from storage event:", parsedDiscount);
            } catch (error) {
              console.error("Error parsing discount from storage event:", error);
            }
          } else {
            setDiscount(null);
          }
        }
      } catch (error) {
        console.error("Error loading booking data on storage change:", error);
      }
    };

    // Listen for storage events (from other tabs/windows)
    window.addEventListener("storage", handleStorageChange);
    
    // Also listen for custom storage events (from same tab)
    // This is needed because storage event only fires for cross-tab changes
    const handleCustomStorageChange = () => {
      const storedDiscount = localStorage.getItem("discount");
      if (storedDiscount) {
        try {
          const parsedDiscount = JSON.parse(storedDiscount);
          setDiscount(parsedDiscount);
          console.log("FareSummery - Discount updated from custom event:", parsedDiscount);
        } catch (error) {
          console.error("Error parsing discount from custom event:", error);
        }
      } else {
        setDiscount(null);
      }
    };
    
    // Listen for custom event that we can dispatch when discount changes
    window.addEventListener("discountUpdated", handleCustomStorageChange);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("discountUpdated", handleCustomStorageChange);
    };
  }, []);

  useEffect(() => {
    // Read discount from localStorage; drop coupons scoped to another route
    // and merge offer cap/min/max so multi-seat payable matches payment-process.
    let cancelled = false;
    const loadDiscount = async () => {
      const storedDiscount = localStorage.getItem("discount");
      if (!storedDiscount) {
        if (!cancelled) setDiscount(null);
        return;
      }
      try {
        const parsedDiscount = JSON.parse(storedDiscount);
        let eligible = reconcileStoredCouponDiscount(
          bookingInfo,
          parsedDiscount
        );
        if (!eligible) {
          if (!cancelled) setDiscount(null);
          return;
        }
        const searchInfo = (() => {
          try {
            return JSON.parse(localStorage.getItem("searchInfo") || "null");
          } catch {
            return null;
          }
        })();
        const subtripIds = bookingInfo?.isRoundTrip
          ? [
              bookingInfo?.departure?.subtripId,
              bookingInfo?.return?.subtripId,
            ].filter(Boolean)
          : [bookingInfo?.subtripId || bookingInfo?.subtrip_id].filter(Boolean);
        const enriched = await enrichDiscountFromOffersCatalog(eligible, {
          journeyDate: searchInfo?.journeydate,
          subtripIds,
        });
        if (cancelled) return;
        if (enriched === null) {
          try {
            localStorage.removeItem("discount");
            window.dispatchEvent(new Event("discountUpdated"));
          } catch {
            /* ignore */
          }
          setDiscount(null);
          return;
        }
        if (
          enriched &&
          JSON.stringify(enriched) !== JSON.stringify(eligible)
        ) {
          try {
            localStorage.setItem("discount", JSON.stringify(enriched));
            window.dispatchEvent(new Event("discountUpdated"));
          } catch {
            /* ignore */
          }
          setDiscount(enriched);
        } else {
          setDiscount(enriched || eligible);
        }
      } catch (error) {
        console.error("Error parsing discount from localStorage:", error);
        if (!cancelled) setDiscount(null);
      }
    };
    loadDiscount();
    return () => {
      cancelled = true;
    };
  }, [discountValue, subTripid, webSettingData.language, bookingInfo]);

  const tax = (taxAmount) => {
    let value = 0;
    for (let i = 0; i < taxApi?.data?.length; i++) {
      value = value + (taxApi?.data[i]?.value * taxAmount) / 100;
    }

    return isNaN(value) ? 0 : value;
  };

  // Load locked return-later quote (server re-quotes; never invent totals).
  useEffect(() => {
    let cancelled = false;
    const loadQuote = async () => {
      if (!readReturnLaterBookingFlag(bookingInfo, null)) {
        setReturnLaterQuote(bookingInfo?.returnLaterQuote || null);
        return;
      }
      if (bookingInfo?.returnLaterQuote?.grand_total != null) {
        setReturnLaterQuote(bookingInfo.returnLaterQuote);
        return;
      }
      const searchInfo = (() => {
        try {
          return JSON.parse(localStorage.getItem("searchInfo") || "null");
        } catch {
          return null;
        }
      })();
      if (!bookingInfo?.trip_id || !bookingInfo?.seatnumbers) return;

      setReturnLaterQuoteLoading(true);
      setReturnLaterQuoteError("");
      try {
        const quote = await quoteReturnLaterCheckout(
          {
            trip_id: bookingInfo.trip_id,
            subtrip_id: bookingInfo.subtripId || bookingInfo.subtrip_id,
            seatnumbers: bookingInfo.seatnumbers,
            journeyDate: searchInfo?.journeydate,
            offerer: bookingInfo.offerer,
          },
          lang
        );
        if (cancelled) return;
        setReturnLaterQuote(quote);
        const nextBooking = { ...bookingInfo, returnLaterQuote: quote };
        setBookingInfo(nextBooking);
        localStorage.setItem("bookingInfo", JSON.stringify(nextBooking));
      } catch (error) {
        if (cancelled) return;
        setReturnLaterQuoteError(
          error?.message ||
            getFareLabel(
              "return_later_quote_failed",
              "Could not load return-later quote."
            )
        );
      } finally {
        if (!cancelled) setReturnLaterQuoteLoading(false);
      }
    };
    loadQuote();
    return () => {
      cancelled = true;
    };
  }, [
    bookingInfo?.trip_id,
    bookingInfo?.subtripId,
    bookingInfo?.seatnumbers,
    bookingInfo?.returnDateLater,
    bookingInfo?.tripType,
    lang,
  ]);

  const getGrandTotalAmount = () => {
    if (readReturnLaterBookingFlag(bookingInfo, null) && returnLaterQuote) {
      const total =
        Number(returnLaterQuote.grand_total ?? returnLaterQuote.grandtotal) || 0;
      return total;
    }

    // Handle round trip booking
    if (bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return) {
      let departureTotal = 0;
      let returnTotal = 0;

      // Calculate departure total
      if (bookingInfo.departure?.seatSummary?.summary) {
        Object.keys(bookingInfo.departure.seatSummary.summary).forEach((className) => {
          const summary = bookingInfo.departure.seatSummary.summary[className];
          const classTotal = summary["Total Selected Seats"] * summary.pricePerSeat;
          departureTotal += classTotal;
        });
      } else if (bookingInfo.departure?.seatSummary?.grandTotal) {
        departureTotal = Number(bookingInfo.departure.seatSummary.grandTotal) || 0;
      }

      // Calculate return total
      if (bookingInfo.return?.seatSummary?.summary) {
        Object.keys(bookingInfo.return.seatSummary.summary).forEach((className) => {
          const summary = bookingInfo.return.seatSummary.summary[className];
          const classTotal = summary["Total Selected Seats"] * summary.pricePerSeat;
          returnTotal += classTotal;
        });
      } else if (bookingInfo.return?.seatSummary?.grandTotal) {
        returnTotal = Number(bookingInfo.return.seatSummary.grandTotal) || 0;
      }

      return departureTotal + returnTotal;
    }

    // Handle single trip booking
    // If we have seat summary, calculate total from the breakdown
    if (bookingInfo?.seatSummary?.summary) {
      let calculatedTotal = 0;
      Object.keys(bookingInfo.seatSummary.summary).forEach((className) => {
        const summary = bookingInfo.seatSummary.summary[className];
        const classTotal =
          summary["Total Selected Seats"] * summary.pricePerSeat;
        calculatedTotal += classTotal;
      });
      return calculatedTotal;
    }

    // Fallback to the stored grandTotal if no breakdown available
    if (bookingInfo?.seatSummary?.grandTotal) {
      return Number(bookingInfo.seatSummary.grandTotal) || 0;
    }

    // Fallback to old calculation method
    if (taxApi?.tax_type === "exclusive") {
      const totalAmount =
        Number(tax(bookingInfo?.totalprice)) +
        Number(bookingInfo?.totalprice ? bookingInfo?.totalprice : 0);
      const totalReturnTicketFare =
        Number(tax(journeyInfo?.totalprice)) +
        Number(journeyInfo?.totalprice ? journeyInfo?.totalprice : 0);

      if (journeyInfo) {
        return totalAmount + totalReturnTicketFare;
      }

      return bookingInfo && bookingInfo?.totalprice ? totalAmount : 0;
    } else {
      const totalAmount = Number(
        bookingInfo?.totalprice ? bookingInfo?.totalprice : 0
      );
      const totalReturnTicketFare = Number(
        journeyInfo?.totalprice ? journeyInfo?.totalprice : 0
      );

      if (journeyInfo) {
        return totalAmount + totalReturnTicketFare;
      }

      return bookingInfo && bookingInfo?.totalprice ? totalAmount : 0;
    }
  };

  useEffect(() => {
    const grandTotal = getGrandTotalAmount();
    const taxAmount = readReturnLaterBookingFlag(bookingInfo, null)
      ? Number(returnLaterQuote?.tax || 0)
      : Number(tax(bookingInfo?.totalprice) + tax(journeyInfo?.totalprice));
    
    // Keep fare summary aligned with payment-process (per-seat offer caps).
    const fare = resolveBookingCheckoutDiscount(
      bookingInfo,
      normalizeDiscountRecord(discount) || discount
    );
    const discountAmount = fare.roundTripAmount + fare.couponAmount;
    const finalGrandTotal = fare.payable;

    console.log("FareSummery Calculation:", {
      originalTotal: grandTotal,
      discountAmount: discountAmount,
      discountType: discount?.discount_type,
      discountValue: discount?.discount,
      finalTotal: finalGrandTotal
    });

    const fareSummery = {
      tax: taxAmount,
      grandTotal: finalGrandTotal,
    };

    dispatch(updateFareSummery(fareSummery));
  }, [
    taxApi,
    discountValue,
    discount?.discount,
    discount?.discount_type,
    bookingInfo,
    journeyInfo,
    returnLaterQuote,
    webSettingData.language,
  ]);

  const NewTotalAmount = (totalbl, discount) => {
    const applied = computeOfferDiscountForBooking(totalbl, discount, {
      seatCount: bookingInfo?.totalseat,
      seatnumbers: bookingInfo?.seatnumbers,
    });
    return Math.max(Number(totalbl) - applied, 0);
  };

  return (
    <Summary isRTL={isRTL}>
      <FareSummaryWrapper isRTL={isRTL}>
        <FareSummaryHeader isRTL={isRTL}>
          {getFareLabel("side_bar_fare_summery_title", "Fare Summary")}
        </FareSummaryHeader>

        {readReturnLaterBookingFlag(bookingInfo, null) ? (
          <div
            style={{
              marginBottom: "15px",
              padding: "10px",
              backgroundColor: "#f0f7ff",
              borderRadius: "5px",
            }}
          >
            <div
              style={{
                fontWeight: "bold",
                marginBottom: "8px",
                color: "#1976d2",
              }}
            >
              {getFareLabel(
                "return_later_quote_title",
                "Round trip – return later"
              )}
            </div>
            {returnLaterQuoteLoading ? (
              <div style={{ fontSize: "12px", color: "#666" }}>
                {getFareLabel(
                  "return_later_quote_loading",
                  "Calculating locked return fare…"
                )}
              </div>
            ) : null}
            {returnLaterQuoteError ? (
              <div style={{ fontSize: "12px", color: "#b91c1c" }}>
                {returnLaterQuoteError}
              </div>
            ) : null}
            {returnLaterQuote ? (
              <>
                <PriceItem
                  isRTL={isRTL}
                  style={{ fontSize: "12px", padding: "2px 0" }}
                >
                  <div>
                    {getFareLabel(
                      "return_later_outbound_fare",
                      "Outbound fare"
                    )}
                  </div>
                  <div>
                    {formatReturnLaterMoney(
                      returnLaterQuote.outbound_fare,
                      currencyCode
                    )}
                  </div>
                </PriceItem>
                <PriceItem
                  isRTL={isRTL}
                  style={{ fontSize: "12px", padding: "2px 0" }}
                >
                  <div>
                    {getFareLabel(
                      "return_later_locked_return_fare",
                      "Locked return fare"
                    )}
                  </div>
                  <div>
                    {formatReturnLaterMoney(
                      returnLaterQuote.return_fare ??
                        returnLaterQuote.locked_return_fare,
                      currencyCode
                    )}
                  </div>
                </PriceItem>
                {Number(returnLaterQuote.roundtrip_discount) > 0 ? (
                  <PriceItem
                    isRTL={isRTL}
                    style={{ fontSize: "12px", padding: "2px 0" }}
                  >
                    <div>
                      {getFareLabel(
                        "return_later_roundtrip_discount",
                        "Round-trip discount"
                      )}
                    </div>
                    <div>
                      -
                      {formatReturnLaterMoney(
                        returnLaterQuote.roundtrip_discount,
                        currencyCode
                      )}
                    </div>
                  </PriceItem>
                ) : null}
                {returnLaterQuote.valid_until ? (
                  <div
                    style={{
                      fontSize: "12px",
                      marginTop: "6px",
                      color: "#666",
                    }}
                  >
                    {getFareLabel(
                      "return_later_valid_until",
                      "Choose return by"
                    )}{" "}
                    {String(returnLaterQuote.valid_until).slice(0, 10)}
                  </div>
                ) : null}
              </>
            ) : null}
          </div>
        ) : null}

        {/* Round Trip Display */}
        {bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return ? (
          <>
            {/* Departure Trip */}
            <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#1976d2' }}>
                {languageData?.side_bar_departure_trip_title?.[webSettingData?.language || "en"] ||
                 localLanguageData?.side_bar_departure_trip_title?.[webSettingData?.language || "en"] ||
                 "Departure Trip"}
              </div>
              {bookingInfo.departure?.seatnumbers && (
                <div style={{ fontSize: '12px', marginBottom: '8px', color: '#666' }}>
                  <strong>
                    {languageData?.side_bar_seats_label?.[webSettingData?.language] || 
                     localLanguageData?.side_bar_seats_label?.[webSettingData?.language || "en"] || 
                     "Seats:"}
                  </strong> {bookingInfo.departure.seatnumbers.split(',').join(', ')}
                </div>
              )}
              {bookingInfo.departure?.seatSummary?.summary &&
                Object.keys(bookingInfo.departure.seatSummary.summary).map((className) => {
                  const summary = bookingInfo.departure.seatSummary.summary[className];
                  return (
                    <PriceItem key={`dep-${className}`} isRTL={isRTL} style={{ fontSize: '12px', padding: '2px 0' }}>
                      <div>{className}</div>
                      <div>
                        {`${currencyCode} `}
                        {summary["Total Selected Seats"] * summary.pricePerSeat}
                      </div>
                    </PriceItem>
                  );
                })}
              <PriceItem isRTL={isRTL} style={{ fontWeight: 'bold', borderTop: '1px solid #ddd', marginTop: '5px', paddingTop: '5px' }}>
                <div>
                  {languageData?.side_bar_departure_total?.[webSettingData?.language || "en"] ||
                   localLanguageData?.side_bar_departure_total?.[webSettingData?.language || "en"] ||
                   "Departure Total"}
                </div>
                <div>
                  {`${currencyCode} `}
                  {bookingInfo.departure?.seatSummary?.grandTotal || 0}
                </div>
              </PriceItem>
            </div>

            {/* Return Trip */}
            <div style={{ marginBottom: '15px', padding: '10px', backgroundColor: '#f8f9fa', borderRadius: '5px' }}>
              <div style={{ fontWeight: 'bold', marginBottom: '8px', color: '#1976d2' }}>
                {languageData?.side_bar_return_trip_title?.[webSettingData?.language || "en"] ||
                 localLanguageData?.side_bar_return_trip_title?.[webSettingData?.language || "en"] ||
                 "Return Trip"}
              </div>
              {bookingInfo.return?.seatnumbers && (
                <div style={{ fontSize: '12px', marginBottom: '8px', color: '#666' }}>
                  <strong>
                    {languageData?.side_bar_seats_label?.[webSettingData?.language] || 
                     localLanguageData?.side_bar_seats_label?.[webSettingData?.language || "en"] || 
                     "Seats:"}
                  </strong> {bookingInfo.return.seatnumbers.split(',').join(', ')}
                </div>
              )}
              {bookingInfo.return?.seatSummary?.summary &&
                Object.keys(bookingInfo.return.seatSummary.summary).map((className) => {
                  const summary = bookingInfo.return.seatSummary.summary[className];
                  return (
                    <PriceItem key={`ret-${className}`} isRTL={isRTL} style={{ fontSize: '12px', padding: '2px 0' }}>
                      <div>{className}</div>
                      <div>
                        {`${currencyCode} `}
                        {summary["Total Selected Seats"] * summary.pricePerSeat}
                      </div>
                    </PriceItem>
                  );
                })}
              <PriceItem isRTL={isRTL} style={{ fontWeight: 'bold', borderTop: '1px solid #ddd', marginTop: '5px', paddingTop: '5px' }}>
                <div>
                  {languageData?.side_bar_return_total?.[webSettingData?.language || "en"] ||
                   localLanguageData?.side_bar_return_total?.[webSettingData?.language || "en"] ||
                   "Return Total"}
                </div>
                <div>
                  {`${currencyCode} `}
                  {bookingInfo.return?.seatSummary?.grandTotal || 0}
                </div>
              </PriceItem>
            </div>

            {/* Round Trip Total */}
            <div style={{ marginTop: '15px', padding: '10px', backgroundColor: '#e3f2fd', borderRadius: '5px', border: '2px solid #1976d2' }}>
              <PriceItem isRTL={isRTL} style={{ fontWeight: 'bold', fontSize: '16px', color: '#1976d2' }}>
                <div>
                  {languageData?.side_bar_total_for_both_trips?.[webSettingData?.language || "en"] ||
                   localLanguageData?.side_bar_total_for_both_trips?.[webSettingData?.language || "en"] ||
                   "Total for Both Trips"}
                </div>
                <div>
                  {`${currencyCode} `}
                  {((bookingInfo.departure?.seatSummary?.grandTotal || 0) + (bookingInfo.return?.seatSummary?.grandTotal || 0)).toFixed(2)}
                </div>
              </PriceItem>
            </div>
          </>
        ) : (
          /* Single Trip Display */
          <>
            {bookingInfo?.seatnumbers && (
              <div style={{ fontSize: '12px', marginBottom: '8px', color: '#666', padding: '5px 0' }}>
                <strong>
                  {languageData?.side_bar_seats_label?.[webSettingData?.language] || 
                   localLanguageData?.side_bar_seats_label?.[webSettingData?.language || "en"] || 
                   "Seats:"}
                </strong> {bookingInfo.seatnumbers.split(',').join(', ')}
              </div>
            )}
            {bookingInfo?.seatSummary?.summary &&
              Object.keys(bookingInfo.seatSummary.summary).map((className) => {
                const summary = bookingInfo.seatSummary.summary[className];
                return (
                  <PriceItem key={className} isRTL={isRTL}>
                    <div>{className}</div>
                    <div>
                      {`${currencyCode} `}
                      {summary["Total Selected Seats"] * summary.pricePerSeat}
                    </div>
                  </PriceItem>
                );
              })}
          </>
        )}
      </FareSummaryWrapper>

      <Amount isRTL={isRTL}>
        <DepartureAmmount isRTL={isRTL}>
          <BaseFare isRTL={isRTL}>
            <div>
              {currentLanguageData?.side_bar_tax_title?.[
                webSettingData?.language || "en"
              ] || "Tax"}
            </div>
            {bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return ? (
              <strong>
                {`${currencyCode} `}
                {tax(bookingInfo.departure?.seatSummary?.grandTotal || 0).toFixed(2)}
              </strong>
            ) : (
              <strong>
                {`${currencyCode} `}
                {tax(bookingInfo?.seatSummary?.grandTotal || bookingInfo?.totalprice || 0).toFixed(2)}
              </strong>
            )}
          </BaseFare>
        </DepartureAmmount>

        {bookingInfo?.isRoundTrip && bookingInfo?.departure && bookingInfo?.return && (
          <BaseFare isRTL={isRTL}>
            <div>
              {currentLanguageData?.side_bar_return_ticket_tax_title?.[
                webSettingData?.language || "en"
              ] || "Return Tax"}
            </div>
            <strong>
              {`${currencyCode} `}
              {tax(bookingInfo.return?.seatSummary?.grandTotal || 0).toFixed(2)}
            </strong>
          </BaseFare>
        )}
      </Amount>

      <SubTotalAmount isRTL={isRTL}>
        <div>
          {getFareLabel("side_bar_sub_total_ammount_title", "Subtotal Amount")}
        </div>
        <strong>
          {`${currencyCode} `}
          {getGrandTotalAmount().toFixed(2)}
        </strong>
      </SubTotalAmount>

      {(() => {
        const fare = resolveBookingCheckoutDiscount(
          bookingInfo,
          normalizeDiscountRecord(discount) || discount
        );
        const totalDiscount = fare.roundTripAmount + fare.couponAmount;
        if (!(totalDiscount > 0)) return null;
        const discountLabel =
          fare.roundTripAmount > 0 && !(fare.couponAmount > 0)
            ? `${getFareLabel("side_bar_round_trip_discount", "Round-trip discount")}${
                fare.roundTripPercent > 0 ? ` (${fare.roundTripPercent}%)` : ""
              }`
            : getFareLabel("side_bar_total_discount", "Discount");
        return (
          <Discount isRTL={isRTL}>
            <div>{discountLabel}</div>
            <strong>
              {`${currencyCode} `}
              {totalDiscount.toFixed(2)}
            </strong>
          </Discount>
        );
      })()}

      <TotalAmount isRTL={isRTL}>
        <div>
          {getFareLabel("side_bar_total_ammount", "Total Amount")}
        </div>
        <strong>
          {`${currencyCode} `}
          {(() => {
            const fare = resolveBookingCheckoutDiscount(
              bookingInfo,
              normalizeDiscountRecord(discount) || discount
            );
            return Number.isFinite(fare.payable)
              ? fare.payable.toFixed(2)
              : "0.00";
          })()}
        </strong>
      </TotalAmount>
    </Summary>
  );
};

export default FareSummery;
