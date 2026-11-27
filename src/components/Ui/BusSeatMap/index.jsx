import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
// import available from "../../../assets/available.svg";
import steering from "../../../assets/images/steering.svg";
import selectedSeatIcon from "../../../assets/selected-seat.svg";
// import unavailable from "../../../assets/unavailable.svg";
import Alert from "../../../bootstrap/Alert";
import languageData from "../../../lib/lang.config.json";
import { useRTLContext } from "../../RTLProvider";
import BusFacilities from "../BusFacilities/index.jsx";
import SeatCount from "../SeatCount/index.jsx";
import { toast } from "react-toastify";
import {
  BusFacilitiesWrapper,
  BusSeatMapWrapper,
  LeftSide,
  LeftSideWrapper,
  RightSide,
  SeatCoutWrapper,
  SeatLegend,
  SeatType,
  SeatTypeHeader,
  SeatUl,
  SeatWrapper,
  SingleSeat,
  Steering,
} from "./BusSeatMap.styles.js";
import fetchSeatData from "../../../helpers/fetch-seat-data";
import {
  getSearchJourneyDate,
  isEmptySeatLayoutResponse,
} from "../../../helpers/bookingJourney.js";
import FourByOneLayout from "./fourByOneLayout.jsx";
import FourteenSeatLayout, { isFourteenSeatBus } from "./fourteenSeatLayout.jsx";
import TwoByTwoLayout from "./twoByTwoLayout.jsx";
import TwoByOneLayout from "./twoByOneLayout.jsx";
import OneByTwoLayout from "./oneByTwoLayout.jsx";
import OneByOneLayout from "./onByoneLayout.jsx";
import available from "../../../assets/seatmap/economy.svg";
import underProcess from "../../../assets/seatmap/selected.svg";
import otherClass from "../../../assets/seatmap/other-class.svg";
import otherClassHold from "../../../assets/seatmap/other-class-booking.svg";
import unavailable from "../../../assets/seatmap/unavailable.svg";
import booked from "../../../assets/seatmap/booked.svg";
import WC from "../../../assets/seatmap/wc.svg";
import doorIcon from "../../../assets/seatmap/stairs-down.svg";
// import stairsUp from "../../../assets/images/guide symbols/"
// import stairsDown from "../../../assets/images/guide symbols/"

const BusSeatMap = ({
  tripData,
  busDetails,
  selectedSeatNumbers,
  setSelectedSeatNumbers,
  showBusSeat,
  seatClassCount,
  seatSummary, // ✅ Use this
  setSeatSummary,
  seatClassMap,
  getSeatFare,
  getSeatClassName,
  pickstandId = "",
  requiresPickstand = false,
  searchJourneyDate = "",
}) => {
  const { isRTL } = useRTLContext();
  const {
    totalSelectSeat,
    setTotalSelectSeat,
    childrenSelectSeat,
    setChildrenSelectSeat,
    adultSelectSeat,
    setAdultSelectSeat,
    specialSelectSeat,
    setSpecialSelectSeat,
  } = busDetails;

  const { webSettingData } = useSelector((state) => state.busLists);
  const strings = languageData;
  const lang = webSettingData?.language || "en";
  const [seats, setSeats] = useState([]);
  const [selectSeat, setSelectSeat] = useState(false);
  const [seatSelectionError, setSeatSelectionError] = useState("");
  const [date, setDate] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSeat = async () => {
    try {
      const searchInfo = JSON.parse(localStorage.getItem("searchInfo") || "null");
      const currentDate =
        searchJourneyDate || getSearchJourneyDate(searchInfo);
      setDate(currentDate);

      if (!pickstandId) {
        setIsLoading(false);
        setSeats([]);
        setError(
          strings?.booking_select_boarding_before_seats?.[lang] ||
            strings?.booking_select_boarding_before_seats?.en ||
            "Please select a boarding point first."
        );
        return;
      }

      if (!currentDate) {
        setIsLoading(false);
        setSeats([]);
        setError(
          strings?.search_form_error_select_date?.[lang] ||
            "Please select a valid journey date and search again."
        );
        return;
      }

      const tripId = tripData?.subtripId ?? tripData?.id ?? tripData?.tripid;
      if (!tripId) {
        setIsLoading(false);
        setSeats([]);
        setError(
          strings?.payment_error_no_seats?.[lang] ||
            "No seats available for this trip."
        );
        return;
      }

      setIsLoading(true);
      setError(null);

      const result = await fetchSeatData(
        currentDate,
        tripId,
        pickstandId || null
      );

      if (isEmptySeatLayoutResponse(result)) {
        setSeats(null);
        setError(
          requiresPickstand
            ? strings?.booking_select_boarding_before_seats?.[lang] ||
                strings?.booking_select_boarding_before_seats?.en ||
                "Please select a boarding point first."
            : strings?.payment_error_no_seats?.[lang] ||
                strings?.payment_error_no_seats?.en ||
                "No seats available"
        );
        console.error("No seat layout data received", result);
      } else {
        setSeats(result);
      }
    } catch (err) {
      console.error("Error fetching seat data:", err);
      setError(
        err?.message ||
          strings?.booking_retry_loading_seats?.[lang] ||
          "Failed to load seat data. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setSeats([]);
    fetchSeat();
  }, [tripData?.subtripId, tripData?.id, pickstandId, requiresPickstand, searchJourneyDate]);

  // Add polling for real-time seat updates with reduced frequency
  useEffect(() => {
    // Don't poll if user has selected seats to avoid losing selection
    if (totalSelectSeat > 0) {
      return;
    }

    const interval = setInterval(() => {
      fetchSeat();
    }, 15000); // Poll every 15 seconds instead of 5
    return () => clearInterval(interval);
  }, [tripData?.tripid, date, totalSelectSeat, pickstandId, requiresPickstand]);

  const handleAdultSelectSeat = (num) => {
    setAdultSelectSeat(num);
  };

  const handleSelectSeat = (event, selectedSeat) => {
    const isSelecting = event.currentTarget.dataset.seatStatus === "available";
    const isDeselecting = event.currentTarget.dataset.seatStatus === "unavailable";
    const seatClassName =
      selectedSeat.seatClassName ||
      getSeatClassName?.(selectedSeat.seatNumber) ||
      seatClassMap?.[selectedSeat.seatNumber] ||
      "Economy Class";
    const seatFare =
      getSeatFare?.(selectedSeat.seatNumber) ??
      selectedSeat.fare ??
      0;

    if (isSelecting) {
      // Check limits
      const maxTicketLimit = parseInt(webSettingData?.max_ticket) || 6;
      const currentTotalSeats = parseInt(totalSelectSeat) || 0;

      if (currentTotalSeats >= maxTicketLimit) {
        const errorMessage = `Sorry, you can not book more than ${maxTicketLimit} seats at a time`;
        setSeatSelectionError(errorMessage);
        return;
      }

      // Return trip validation
      const departureBookingInfo = JSON.parse(localStorage.getItem("departureBookingInfo") || "null");
      if (departureBookingInfo) {
        const departureTotalSeats = Number(departureBookingInfo.totalseat || 0);
        if (departureTotalSeats > 0 && (currentTotalSeats + 1) > departureTotalSeats) {
          const seatPlural = departureTotalSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] || "s") : "";
          const errorMessage = (languageData?.booking_page_return_trip_max_seats_error?.[webSettingData?.language || "en"] ||
            "You can only book {total} seat{plural} for return trip (same as departure trip)")
            .replace("{total}", departureTotalSeats)
            .replace("{plural}", seatPlural);
          setSeatSelectionError(errorMessage);
          toast.error(errorMessage);
          return;
        }
      }

      setSeatSelectionError("");

      // SELECTING A SEAT
      setTotalSelectSeat(prev => {
        const newTotal = (parseInt(prev) || 0) + 1;
        handleAdultSelectSeat(newTotal - (Number(childrenSelectSeat) + Number(specialSelectSeat)));
        return newTotal;
      });

      setSelectedSeatNumbers(prev => [
        ...prev,
        { ...selectedSeat, fare: seatFare, seatClassName },
      ]);

      setSeatSummary(prev => {
        const updatedSummary = { ...prev.summary };
        if (!updatedSummary[seatClassName]) {
          updatedSummary[seatClassName] = {
            totalSeats: 0,
            pricePerSeat: seatFare,
            totalAmount: 0,
            "Total Selected Seats": 0,
          };
        } else {
          updatedSummary[seatClassName].pricePerSeat = seatFare;
        }
        updatedSummary[seatClassName]["Total Selected Seats"] += 1;

        const newGrandTotal = Object.keys(updatedSummary).reduce((total, key) =>
          total + (updatedSummary[key]["Total Selected Seats"] * updatedSummary[key].pricePerSeat), 0
        );
        return { summary: updatedSummary, grandTotal: newGrandTotal };
      });

    } else if (isDeselecting) {
      handleRemoveSeat(selectedSeat.seatNumber, seatClassName);
    }
  };

  const handleRemoveSeat = (seatNumber, seatClassName) => {
    setTotalSelectSeat(prev => {
      const newTotal = Math.max(0, (parseInt(prev) || 0) - 1);
      handleAdultSelectSeat(newTotal - (Number(childrenSelectSeat) + Number(specialSelectSeat)));
      return newTotal;
    });

    setSelectedSeatNumbers(prev => prev.filter(seat => seat.seatNumber !== seatNumber));

    setSeatSummary(prev => {
      const updatedSummary = { ...prev.summary };
      if (updatedSummary[seatClassName]) {
        updatedSummary[seatClassName]["Total Selected Seats"] = Math.max(0, updatedSummary[seatClassName]["Total Selected Seats"] - 1);
      }

      const newGrandTotal = Object.keys(updatedSummary).reduce((total, key) =>
        total + (updatedSummary[key]["Total Selected Seats"] * updatedSummary[key].pricePerSeat), 0
      );
      return { summary: updatedSummary, grandTotal: newGrandTotal };
    });
  };
  return (
    <BusSeatMapWrapper isRTL={isRTL}>
      <LeftSideWrapper isRTL={isRTL}>
        <LeftSide isRTL={isRTL} $coach={isFourteenSeatBus(seats)}>
          {isLoading ? (
            <Alert type="info">
              {languageData?.booking_loading_seats?.[webSettingData?.language || "en"] || "Loading Seats..."}
            </Alert>
          ) : error ? (
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Alert type="danger" dir="auto">{error}</Alert>
              <button
                onClick={() => fetchSeat()}
                style={{
                  marginTop: "10px",
                  padding: "8px 16px",
                  backgroundColor: "#007bff",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                {languageData?.booking_retry_loading_seats?.[webSettingData?.language || "en"] || "Retry Loading Seats"}
              </button>
            </div>
          ) : (
            isFourteenSeatBus(seats) ? (
              <FourteenSeatLayout
                seats={{
                  ...seats,
                  seatinfo: {
                    ...(seats?.seatinfo || {}),
                    forth_seat: seats?.forth_seat ?? tripData?.forth_seat,
                    last_seat: seats?.last_seat ?? tripData?.last_seat,
                  },
                }}
                onSeatSelect={handleSelectSeat}
                selectedSeatNumbers={selectedSeatNumbers}
              />
            ) : seats?.layout === "4-1" && (
              <FourByOneLayout
                seats={{
                  ...seats,
                  seatinfo: {
                    ...(seats?.seatinfo || {}),
                    forth_seat: tripData?.forth_seat,
                    last_seat: tripData?.last_seat,
                  },
                }}
                onSeatSelect={handleSelectSeat}
                selectedSeatNumbers={selectedSeatNumbers}
                seatClassMap={seatClassMap}
              />
            )
          )}
          {!isLoading && !error && !isFourteenSeatBus(seats) && seats?.layout === "2-2" && (
            <TwoByTwoLayout
              seats={seats}
              onSeatSelect={handleSelectSeat}
              selectedSeatNumbers={selectedSeatNumbers}
              seatClassMap={seatClassMap}
            />
          )}
          {!isLoading && !error && !isFourteenSeatBus(seats) && seats?.layout === "2-1" && (
            <TwoByOneLayout
              seats={seats}
              onSeatSelect={handleSelectSeat}
              selectedSeatNumbers={selectedSeatNumbers}
              seatClassMap={seatClassMap}
            />
          )}
          {!isLoading && !error && !isFourteenSeatBus(seats) && seats?.layout === "1-2" && (
            <OneByTwoLayout
              seats={seats}
              onSeatSelect={handleSelectSeat}
              selectedSeatNumbers={selectedSeatNumbers}
              seatClassMap={seatClassMap}
            />
          )}
          {!isLoading && !error && !isFourteenSeatBus(seats) && seats?.layout === "1-1" && (
            <OneByOneLayout
              seats={seats}
              onSeatSelect={handleSelectSeat}
              selectedSeatNumbers={selectedSeatNumbers}
              seatClassMap={seatClassMap}
            />
          )}
        </LeftSide>
      </LeftSideWrapper>

      <RightSide isRTL={isRTL}>
        {seatSelectionError && (
          <div style={{
            backgroundColor: '#f8d7da',
            color: '#721c24',
            padding: '10px',
            marginBottom: '15px',
            border: '1px solid #f5c6cb',
            borderRadius: '4px',
            fontWeight: 'bold',
            textAlign: 'center'
          }}>
            {seatSelectionError}
          </div>
        )}

        <SeatTypeHeader isRTL={isRTL}>
          {languageData?.booking_page_seat_legend[webSettingData?.language]}
        </SeatTypeHeader>
        <SeatLegend isRTL={isRTL}>
          <SeatType isRTL={isRTL}>
            <img src={available} alt="" />
            <div>
              {languageData?.booking_page_available[webSettingData?.language]}
            </div>
          </SeatType>
          <SeatType isRTL={isRTL}>
            <img src={underProcess} alt="" />
            <div>
              {
                languageData?.booking_page_economy_class_hold[
                webSettingData?.language
                ]
              }
            </div>
          </SeatType>
          <SeatType isRTL={isRTL}>
            <img src={unavailable} alt="" />
            <div>
              {languageData?.booking_page_unavailable[webSettingData?.language]}
            </div>
          </SeatType>
          <SeatType isRTL={isRTL}>
            <img src={booked} alt="" />
            <div>
              {
                languageData?.booking_page_booked_for_all[
                webSettingData?.language
                ]
              }
            </div>
          </SeatType>
          <SeatType isRTL={isRTL}>
            <img src={otherClass} alt="" />
            <div>
              {languageData?.booking_page_other_class[webSettingData?.language]}
            </div>
          </SeatType>
          <SeatType isRTL={isRTL}>
            <img src={otherClassHold} alt="" />
            <div>
              {
                languageData?.booking_page_other_class_hold[
                webSettingData?.language
                ]
              }
            </div>
          </SeatType>
          <SeatType isRTL={isRTL}>
            <img src={doorIcon} alt="" />
            <div>
              {languageData?.booking_page_stairs_down[webSettingData?.language]}
            </div>
          </SeatType>
          <SeatType isRTL={isRTL}>
            <img src={WC} alt="" />
            <div>{languageData?.booking_page_wc[webSettingData?.language]}</div>
          </SeatType>
        </SeatLegend>

        <SeatCoutWrapper isRTL={isRTL}>
          <SeatCount
            totalSelectSeat={totalSelectSeat}
            setTotalSelectSeat={setTotalSelectSeat}
            childrenSelectSeat={childrenSelectSeat}
            setChildrenSelectSeat={setChildrenSelectSeat}
            specialSelectSeat={specialSelectSeat}
            setSpecialSelectSeat={setSpecialSelectSeat}
            setAdultSelectSeat={setAdultSelectSeat}
            adultSelectSeat={adultSelectSeat}
            seatSummary={seatSummary} // ✅ Use from prop
            setSeatSummary={setSeatSummary} // ✅ Use from prop
            seatClassMap={seatClassMap}
            selectedSeatNumbers={selectedSeatNumbers}
            onRemoveSeat={handleRemoveSeat}
          />
        </SeatCoutWrapper>

        {tripData?.facility &&
          tripData.facility.trim() !== "" &&
          tripData.facility !== "0" &&
          tripData.facility !== "null" && (
            <BusFacilitiesWrapper isRTL={isRTL}>
              <BusFacilities facility={tripData.facility} />
            </BusFacilitiesWrapper>
          )}
      </RightSide>
    </BusSeatMapWrapper>
  );
};

export default BusSeatMap;
