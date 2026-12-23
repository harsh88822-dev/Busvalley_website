import dayjs from "dayjs";
import { useEffect, useState, useMemo, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import { toast } from "react-toastify";
import Ul from "../../../bootstrap/Ul";
import { isRegurnDateValid } from "../../../helpers";
import { buildSeatPricing } from "../../../helpers/seatPricing.js";
import {
  canShowSeatMap,
  fetchTriplistSeatCountForTrip,
  getSearchJourneyDate,
  getPickupPointIdFromBoarding,
  tripRequiresPickstand,
} from "../../../helpers/bookingJourney.js";
import { postTriplist } from "../../../helpers/placesApi.js";
import { reconcileStoredCouponDiscount } from "../../../helpers/couponEligibility.js";
import {
  RETURN_LATER_TRIP_TYPE,
  isReturnLaterTripType,
  readReturnLaterBookingFlag,
} from "../../../helpers/returnLater.js";
import { fetchReturnLaterCompanySettings } from "../../../services/returnLaterApi.js";
import { startBookingHoldTimerFromApi } from "../../../helpers/bookingHoldTimer.js";
import {
  extractTemporaryBookId,
  rememberSeatHoldForRelease,
  resolveBookingErrorMessage,
  resolveTicketToken,
  storeTicketHoldContext,
} from "../../../helpers/seatHold";
import localLanguageData from "../../../lib/lang.config.json";
import { addBusName, addError, SearchInfoStore, clearBusSearchError } from "../../../redux/action/busAction";
import BoardingAndDropping from "../BoardingAndDropping/index.jsx";
import BusSeatMap from "../BusSeatMap/index.jsx";
import {
  Amount,
  BookingBtn,
  BusSeatWrapper,
  FareDetails,
  FareHeader,
  PriceItem,
  SeatNo,
  TaxText,
} from "./BustSeat.styles.js";
import { useRTLContext } from "../../RTLProvider";
import { FaChevronRight, FaChevronLeft } from "react-icons/fa";

const BusSeat = ({ tripData, onPickstandSeatCountChange }) => {
  const { webSettingData, searchInfoStore } = useSelector(
    (state) => state.busLists
  );
  const { isRTL } = useRTLContext();

  // Debug tripData when component first loads
  console.log("=== BusSeat Component Loaded ===");
  console.log("BusSeat - Initial tripData:", tripData);
  console.log("BusSeat - Initial privacy_policy:", tripData?.privacy_policy);
  console.log("BusSeat - tripData keys:", tripData ? Object.keys(tripData) : "no tripData");
  console.log("================================");

  const languageData = localLanguageData;

  // Get currency code based on current language - reactive to language changes
  const currencyCode = useMemo(() => {
    const lang = webSettingData?.language || "en";
    return (
      localLanguageData?.currency_code_display?.[lang] ||
      webSettingData?.currency_code ||
      "EGP"
    );
  }, [webSettingData?.language, webSettingData?.currency_code]);

  const [boardingInfromation, setBoardingInfromation] = useState({
    time: "",
    detail: "",
    standName: "",
    stand_id: "",
  });

  const [droppingInformation, setDroppingInformation] = useState({
    time: "",
    detail: "",
    standName: "",
    stand_id: "",
  });

  const [totalSelectSeat, setTotalSelectSeat] = useState("");
  const [childrenSelectSeat, setChildrenSelectSeat] = useState("");
  const [adultSelectSeat, setAdultSelectSeat] = useState(totalSelectSeat);
  const [specialSelectSeat, setSpecialSelectSeat] = useState("");
  const [selectedSeatNumbers, setSelectedSeatNumbers] = useState([]);
  const [totalSeats, setTotalSeats] = useState("");
  const history = useHistory();
  const dispatch = useDispatch();
  const [isLoading, setLoading] = useState(false);
  const [searchData, setSearchData] = useState(null);
  const [selectSeatClass, setSelectSeatClass] = useState([]);
  const [seatSummary, setSeatSummary] = useState({
    summary: {},
    grandTotal: 0,
  });
  console.log(seatSummary, "seatSummaryseatSummary");
  const {
    seatClassParsed,
    seatClassMap,
    getSeatFare,
    getSeatClassName,
    economyFare,
  } = useMemo(
    () => buildSeatPricing(tripData, selectSeatClass),
    [tripData, selectSeatClass]
  );

  const requiresPickstand = useMemo(
    () => tripRequiresPickstand(tripData),
    [tripData]
  );

  const pickstandId = useMemo(
    () => getPickupPointIdFromBoarding(boardingInfromation),
    [boardingInfromation]
  );

  const searchJourneyDate = useMemo(
    () => getSearchJourneyDate(searchData || searchInfoStore),
    [searchData, searchInfoStore]
  );

  const prevPickstandRef = useRef(pickstandId);

  const resetSeatSelectionState = () => {
    setSelectedSeatNumbers([]);
    setTotalSelectSeat("");
    setAdultSelectSeat("");
    setChildrenSelectSeat("");
    setSpecialSelectSeat("");
    setSeatSummary({ summary: {}, grandTotal: 0 });
  };

  const resetBoardingDropping = () => {
    setBoardingInfromation({
      time: "",
      detail: "",
      standName: "",
      stand_id: "",
    });
    setDroppingInformation({
      time: "",
      detail: "",
      standName: "",
      stand_id: "",
    });
  };

  const resetBookingFormState = () => {
    resetBoardingDropping();
    resetSeatSelectionState();
  };

  useEffect(() => {
    resetBookingFormState();
    // Drop coupons that only apply to other subtrips (SHARM10 ≠ الطور).
    try {
      const stored = JSON.parse(localStorage.getItem("discount") || "null");
      if (stored && stored.source !== "round_trip") {
        reconcileStoredCouponDiscount(
          { subtripId: tripData?.subtripId ?? tripData?.id },
          stored
        );
      }
    } catch {
      /* ignore */
    }
  }, [tripData?.subtripId, tripData?.id]);

  useEffect(() => {
    if (
      prevPickstandRef.current &&
      pickstandId &&
      prevPickstandRef.current !== pickstandId
    ) {
      resetSeatSelectionState();
    }
    prevPickstandRef.current = pickstandId;
  }, [pickstandId]);

  useEffect(() => {
    let cancelled = false;
    const searchInfo = searchData || searchInfoStore;

    if (!pickstandId) {
      onPickstandSeatCountChange?.(null);
      return undefined;
    }

    (async () => {
      const count = await fetchTriplistSeatCountForTrip({
        tripData,
        searchInfo,
        pickstand: pickstandId,
        lang: webSettingData?.language || "en",
      });
      if (!cancelled) {
        onPickstandSeatCountChange?.(count);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    pickstandId,
    searchJourneyDate,
    tripData?.id,
    tripData?.subtripId,
    tripData?.pick_location_id,
    tripData?.drop_location_id,
    searchData,
    searchInfoStore,
    webSettingData?.language,
    onPickstandSeatCountChange,
  ]);

  useEffect(() => {
    const computeSeatSummary = () => {
      if (
        !Array.isArray(selectSeatClass) ||
        !Array.isArray(seatClassParsed) ||
        !Array.isArray(selectedSeatNumbers) ||
        !tripData
      ) {
        return;
      }

      const classMap = selectSeatClass.reduce((acc, cls) => {
        acc[cls.id] = cls.name;
        return acc;
      }, {});

      const summary = {};
      let grandTotal = 0;

      seatClassParsed.forEach(({ seatClass, seatNo, fare }) => {
        const className = classMap[seatClass] || "Economy Class";
        if (!summary[className]) {
          summary[className] = {
            totalSeats: 0,
            pricePerSeat: fare,
            totalAmount: 0,
            "Total Selected Seats": 0,
          };
        }
        summary[className].totalSeats += seatNo?.length || 0;
        summary[className].totalAmount += (seatNo?.length || 0) * fare;
      });

      const assignedSeats = new Map();
      seatClassParsed.forEach(({ seatClass, seatNo }) => {
        seatNo?.forEach((seat) => assignedSeats.set(seat, seatClass));
      });

      const allSeats = Array.from({ length: 10 }, (_, i) => (i + 1).toString());
      const unassignedSeats = allSeats.filter(
        (seat) => !assignedSeats.has(seat)
      );

      if (unassignedSeats.length > 0) {
        if (!summary["Economy Class"]) {
          summary["Economy Class"] = {
            totalSeats: 0,
            pricePerSeat: economyFare,
            totalAmount: 0,
            "Total Selected Seats": 0,
          };
        }
        summary["Economy Class"].totalSeats += unassignedSeats.length;
        summary["Economy Class"].totalAmount +=
          unassignedSeats.length * economyFare;
      }

      selectedSeatNumbers.forEach(({ seatNumber }) => {
        const seatClassId = assignedSeats.get(seatNumber);
        const className = seatClassId ? classMap[seatClassId] : "Economy Class";
        if (summary[className]) {
          summary[className]["Total Selected Seats"] += 1;
        }
      });

      Object.keys(summary).forEach((className) => {
        const classSummary = summary[className];
        grandTotal +=
          classSummary["Total Selected Seats"] * classSummary.pricePerSeat;
      });

      setSeatSummary({ summary, grandTotal });
    };

    computeSeatSummary();
  }, [
    selectSeatClass,
    seatClassParsed,
    selectedSeatNumbers,
    tripData,
    economyFare,
    webSettingData.language,
  ]);

  useEffect(() => {
    setTotalSeats(
      Number(childrenSelectSeat) +
      Number(adultSelectSeat) +
      Number(specialSelectSeat)
    );
  }, [childrenSelectSeat, adultSelectSeat, specialSelectSeat]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("searchInfo") || "null");
      const date = getSearchJourneyDate(stored);
      if (stored && date) {
        const cleaned = { ...stored, journeydate: date };
        if (
          stored.returnDate &&
          !String(stored.returnDate).includes("Invalid")
        ) {
          cleaned.returnDate = stored.returnDate;
        } else {
          cleaned.returnDate = "";
        }
        localStorage.setItem("searchInfo", JSON.stringify(cleaned));
        setSearchData(cleaned);
      } else {
        setSearchData(stored);
      }
    } catch {
      setSearchData(null);
    }
  }, []);

  // Update search data when Redux store changes
  useEffect(() => {
    if (searchInfoStore) {
      setSearchData(searchInfoStore);
    }
  }, [searchInfoStore]);

  useEffect(() => {
    fetch(
      `${process.env.REACT_APP_API_MODULE_DOMAIN}/triplist/classname/${tripData?.tripid}`
    )
      .then((res) => res.json())
      .then((data) => setSelectSeatClass(data.data));
  }, [tripData?.tripid]);

  const busDetails = {
    totalSelectSeat,
    setTotalSelectSeat,
    childrenSelectSeat,
    setChildrenSelectSeat,
    adultSelectSeat,
    setAdultSelectSeat,
    specialSelectSeat,
    setSpecialSelectSeat,
  };

  const totalPrice = () => {
    return (
      childrenSelectSeat * tripData.child_fair +
      adultSelectSeat * tripData.adult_fair +
      specialSelectSeat * tripData.special_fair
    );
  };

  const saveSeatBookingInfo = async (bookingInfo) => {
    try {
      console.log(
        "Starting saveSeatBookingInfo with bookingInfo:",
        bookingInfo
      );
      console.log("searchData from localStorage:", searchData);

      // Also get search data from Redux store as fallback
      console.log("searchData from Redux:", searchInfoStore);

      // Use Redux data if localStorage data is missing
      let currentSearchData = searchData || searchInfoStore;

      // Check if we already have departure booking info (this means we're booking return trip)
      const departureBookingInfo = JSON.parse(
        localStorage.getItem("departureBookingInfo") || "null"
      );

      // If we're in return trip phase, get the original search data from returnFirstJourneyInfo
      if (departureBookingInfo) {
        const returnFirstJourneyInfo = JSON.parse(
          localStorage.getItem("returnFirstJourneyInfo") || "null"
        );
        if (returnFirstJourneyInfo) {
          currentSearchData = returnFirstJourneyInfo;
          console.log(
            "Using returnFirstJourneyInfo for return trip booking:",
            currentSearchData
          );
        }
      }

      console.log("Using searchData:", currentSearchData);

      // Return-later: pay locked RT now, choose return date after — never start normal RT return search.
      const isReturnLaterFlow = readReturnLaterBookingFlag(
        bookingInfo,
        currentSearchData
      ) || isReturnLaterTripType(currentSearchData?.tripType);

      // Check if this is a normal round trip (has return date and return date is valid)
      const hasValidReturnDate =
        !isReturnLaterFlow &&
        currentSearchData?.returnDate &&
        currentSearchData?.returnDate !== "" &&
        currentSearchData?.returnDate !== "NaN-NaN-NaN" &&
        dayjs(currentSearchData?.returnDate).isValid();

      const journeyDay = dayjs(currentSearchData?.journeydate).startOf("day");
      const returnDay = dayjs(currentSearchData?.returnDate).startOf("day");
      const hasReturnDate =
        hasValidReturnDate && !returnDay.isBefore(journeyDay);

      console.log("hasReturnDate check:", {
        returnDate: currentSearchData?.returnDate,
        returnDateEmpty: currentSearchData?.returnDate === "",
        hasValidReturnDate,
        journeyBeforeReturn: !returnDay.isBefore(journeyDay),
        hasReturnDate,
      });

      // Additional check: if we have departure booking info, we're definitely in return trip phase
      const isReturnTripPhase = !!departureBookingInfo;

      console.log("Booking phase detection:", {
        hasReturnDate,
        departureBookingInfo: !!departureBookingInfo,
        isDeparturePhase: hasReturnDate && !departureBookingInfo,
        isReturnPhase: isReturnTripPhase,
        currentTripData: tripData?.id,
      });

      if (hasReturnDate && !departureBookingInfo) {
        // This is the departure trip booking
        console.log(
          "Processing round trip booking - departure trip completed, searching for return trips..."
        );

        // Save departure trip booking info first
        localStorage.setItem(
          "departureBookingInfo",
          JSON.stringify({
            ...bookingInfo,
            isRoundTrip: true,
            tripType: "departure",
          })
        );

        // Search for return trips with swapped locations
        const { ok, data, response } = await postTriplist({
          pickLocationId: currentSearchData?.dropLocation,
          dropLocationId: currentSearchData?.pickLocation,
          journeyDate: currentSearchData?.returnDate,
          lang: webSettingData?.language || "en",
        });

        if (!response?.ok) {
          throw new Error(`Return trip API failed: ${response?.status}`);
        }

        const result = { status: ok ? "success" : "fail", data };
        console.log("Return trip API result:", result);

        if (
          result?.status === "success" &&
          result.data &&
          result.data.length > 0
        ) {
          // Update search info for return trip display
          const searchInfo = {
            dropLocation: currentSearchData.pickLocation,
            pickLocation: currentSearchData.dropLocation,
            dropLocationName: currentSearchData.pickLocationName,
            pickLocationName: currentSearchData.dropLocationName,
            journeydate: currentSearchData?.returnDate,
            returnDate: currentSearchData?.journeydate,
            tripType: currentSearchData?.tripType || "round_trip",
          };

          const returnFirstJourneyInfo = {
            dropLocation: currentSearchData.dropLocation,
            pickLocation: currentSearchData.pickLocation,
            dropLocationName: currentSearchData.dropLocationName,
            pickLocationName: currentSearchData.pickLocationName,
            journeydate: currentSearchData?.journeydate,
            returnDate: currentSearchData?.returnDate,
            tripType: currentSearchData?.tripType || "round_trip",
          };

          localStorage.setItem("searchInfo", JSON.stringify(searchInfo));
          localStorage.setItem(
            "returnFirstJourneyInfo",
            JSON.stringify(returnFirstJourneyInfo)
          );
          dispatch(SearchInfoStore(searchInfo));
          dispatch(clearBusSearchError());

          // Update Redux store with return trip data
          dispatch(addBusName(result.data));

          // Scroll to top of page to show return trip options
          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          });

          // Show success message and stay on booking page for return trip selection
          const successMessage = languageData?.booking_page_departure_trip_booked_success?.[webSettingData?.language || "en"] || "✓ Departure trip seats selected successfully!";
          const selectMessage = languageData?.booking_page_select_return_trip_below?.[webSettingData?.language || "en"] || "Please select your return trip below";
          toast.success(`${successMessage} ${selectMessage}`);
          console.log(
            "Return trips loaded, staying on booking page for return trip selection"
          );

          // Don't navigate to checkout yet - stay on booking page for return trip selection
          return "select-return";
        } else {
          // No return trips found
          dispatch(addError(result));
          toast.error(
            languageData?.booking_round_trip_not_found_checkout_fallback?.[webSettingData?.language || "en"] ||
              "No return trips found for the selected date. Proceeding to checkout with departure trip only."
          );

          // Fall back to one-way trip
          localStorage.setItem(
            "bookingInfo",
            JSON.stringify({ ...bookingInfo, isRoundTrip: false })
          );
          localStorage.removeItem("departureBookingInfo");
          console.log(
            "No return trips found, proceeding to checkout with departure trip only"
          );
          history.push("/checkout");
          return "checkout";
        }
      } else if (isReturnTripPhase) {
        // This is the return trip booking - combine both trips and go to checkout
        console.log(
          "Processing return trip booking - combining with departure trip and proceeding to checkout..."
        );

        // Debug: Log tripData to see all available fields
        console.log("Return Trip tripData:", tripData);
        console.log("Return Trip tripData keys:", tripData ? Object.keys(tripData) : "no tripData");
        console.log("Return Trip tripData.roundTripDiscount:", tripData?.roundTripDiscount);
        console.log("Return Trip tripData.round_trip_discount:", tripData?.round_trip_discount);

        // Check if both trips have the same company ID for round trip discount
        const departureCompanyId = departureBookingInfo?.companyId || departureBookingInfo?.company_id || departureBookingInfo?.fleet_id;
        const returnCompanyId = bookingInfo?.companyId || bookingInfo?.company_id || bookingInfo?.fleet_id;

        console.log("Company ID Comparison:", {
          departureCompanyId,
          returnCompanyId,
          match: departureCompanyId && returnCompanyId && String(departureCompanyId) === String(returnCompanyId),
          tripDataRoundTripDiscount: tripData?.roundTripDiscount || tripData?.round_trip_discount,
          tripDataCompanyId: tripData?.companyId || tripData?.company_id || tripData?.fleet_id
        });

        // Apply round trip discount if companies match
        // Get roundTripDiscount from the return trip's tripData (from triplist API)
        let roundTripDiscount = null;
        if (departureCompanyId && returnCompanyId && String(departureCompanyId) === String(returnCompanyId)) {
          // Get roundTripDiscount from the return trip's tripData (from triplist API response)
          const roundTripDiscountValue = tripData?.roundTripDiscount || tripData?.round_trip_discount;
          const roundTripDiscountPercent = Number(roundTripDiscountValue);

          // API sends 0 when Online round-trip discount is Off for this trip/sub-trip.
          if (Number.isFinite(roundTripDiscountPercent) && roundTripDiscountPercent > 0) {
            roundTripDiscount = {
              status: "success",
              discount: String(roundTripDiscountPercent),
              discount_type: "2", // Always percentage for round trip discount
              source: "round_trip",
            };
            localStorage.setItem("discount", JSON.stringify(roundTripDiscount));
            console.log("Round trip discount applied from tripData:", roundTripDiscount);
            console.log("Round trip discount value from API:", roundTripDiscountPercent);

            // Dispatch custom event to notify FareSummery component
            window.dispatchEvent(new Event("discountUpdated"));

            toast.success(
              (
                languageData?.booking_round_trip_discount_applied?.[webSettingData?.language || "en"] ||
                "Round trip discount of {discount}% applied for same company booking!"
              ).replace("{discount}", roundTripDiscountPercent)
            );
          } else {
            console.log("No roundTripDiscount found in return trip's tripData");
            // Clear any existing discount if no discount value in tripData
            localStorage.removeItem("discount");
            window.dispatchEvent(new Event("discountUpdated"));
          }
        } else {
          // Clear any existing discount if companies don't match
          localStorage.removeItem("discount");
          window.dispatchEvent(new Event("discountUpdated"));
          console.log("Companies don't match, no round trip discount applied");
        }

        // Save return trip booking info
        const returnBookingInfo = {
          ...bookingInfo,
          isRoundTrip: true,
          tripType: "return",
        };

        // Combine both booking infos
        const combinedBookingInfo = {
          departure: departureBookingInfo,
          return: returnBookingInfo,
          isRoundTrip: true,
          journeydate: currentSearchData?.journeydate,
          returnDate: currentSearchData?.returnDate,
        };

        // Save combined booking info
        localStorage.setItem(
          "bookingInfo",
          JSON.stringify(combinedBookingInfo)
        );

        // Clean up temporary departure booking info
        localStorage.removeItem("departureBookingInfo");

        console.log("Round trip booking completed, navigating to checkout...");
        toast.success(
          languageData?.booking_round_trip_both_booked_success?.[webSettingData?.language || "en"] ||
            "Both departure and return trips booked successfully!"
        );
        history.push("/checkout");
        return "checkout";
      } else {
        // One-way trip booking
        console.log("Processing one-way trip booking...");
        localStorage.setItem(
          "bookingInfo",
          JSON.stringify({ ...bookingInfo, isRoundTrip: false })
        );
        console.log("One-way trip booking info saved successfully");

        // Navigate to checkout for one-way trip
        console.log("Navigating to checkout page...");
        history.push("/checkout");
        return "checkout";
      }
    } catch (error) {
      console.error("Error saving booking info:", error);
      toast.error(
        languageData?.booking_save_failed_error?.[webSettingData?.language || "en"] ||
          "Failed to save booking information. Please try again."
      );
      setLoading(false);
      return "error";
    }
  };

  // Function to check if all validations are passed
  const isBookingValid = () => {
    // Check if we're in return trip booking mode
    const departureBookingInfo = JSON.parse(
      localStorage.getItem("departureBookingInfo") || "null"
    );
    const isReturnTripPhase = !!departureBookingInfo;

    console.log("Validation Debug:", {
      selectedSeatNumbers: selectedSeatNumbers?.length,
      totalSelectSeat,
      totalSeats,
      childrenSelectSeat,
      tripDataChildSeat: tripData?.child_seat,
      specialSelectSeat,
      tripDataSpecialSeat: tripData?.special_seat,
      boardingStandId: boardingInfromation?.stand_id,
      droppingStandId: droppingInformation?.stand_id,
      totalSeatsCount: totalSeats,
      maxTicket: webSettingData?.max_ticket,
      isReturnTripPhase,
      departureTotalSeats: departureBookingInfo?.totalseat,
    });

    if (!canShowSeatMap(boardingInfromation, droppingInformation)) {
      console.log("Validation failed: Boarding and dropping required before seats");
      return false;
    }

    // Check if seats are selected
    if (!selectedSeatNumbers || selectedSeatNumbers.length === 0) {
      console.log("Validation failed: No seats selected");
      return false;
    }

    // Check if total seats is greater than 0
    if (!totalSeats || Number(totalSeats) <= 0) {
      console.log("Validation failed: No total seats set");
      return false;
    }

    // Check if total selected seats match total seats
    if (Number(totalSelectSeat) !== Number(totalSeats)) {
      console.log("Validation failed: Seat count mismatch");
      return false;
    }

    // Return trip validation: seat count must match departure trip
    if (isReturnTripPhase && departureBookingInfo) {
      const departureTotalSeats = Number(departureBookingInfo.totalseat || 0);
      const currentTotalSeats = Number(totalSeats);

      if (
        departureTotalSeats > 0 &&
        currentTotalSeats !== departureTotalSeats
      ) {
        console.log(
          "Validation failed: Return trip seat count must match departure trip"
        );
        return false;
      }

      // Also validate seat type breakdown if available
      const departureAdultSeats = Number(departureBookingInfo.aseat || 0);
      const departureChildSeats = Number(departureBookingInfo.cseat || 0);
      const departureSpecialSeats = Number(departureBookingInfo.spseat || 0);

      if (
        departureAdultSeats > 0 &&
        Number(adultSelectSeat) !== departureAdultSeats
      ) {
        console.log("Validation failed: Adult seats must match departure trip");
        return false;
      }

      if (
        departureChildSeats > 0 &&
        Number(childrenSelectSeat) !== departureChildSeats
      ) {
        console.log("Validation failed: Child seats must match departure trip");
        return false;
      }

      if (
        departureSpecialSeats > 0 &&
        Number(specialSelectSeat) !== departureSpecialSeats
      ) {
        console.log(
          "Validation failed: Special seats must match departure trip"
        );
        return false;
      }
    }

    // Check if children seats don't exceed available child seats
    if (Number(childrenSelectSeat) > Number(tripData?.child_seat || 0)) {
      console.log("Validation failed: Too many children seats");
      return false;
    }

    // Check if special seats don't exceed available special seats
    if (Number(specialSelectSeat) > Number(tripData?.special_seat || 0)) {
      console.log("Validation failed: Too many special seats");
      return false;
    }

    // Check if boarding point is selected
    if (!boardingInfromation?.stand_id || boardingInfromation.stand_id === "") {
      console.log("Validation failed: No boarding point selected");
      return false;
    }

    // Check if dropping point is selected
    if (!droppingInformation?.stand_id || droppingInformation.stand_id === "") {
      console.log("Validation failed: No dropping point selected");
      return false;
    }

    // Check if total seats don't exceed maximum allowed
    if (Number(totalSeats) > Number(webSettingData?.max_ticket || 999)) {
      console.log("Validation failed: Too many total seats");
      return false;
    }

    console.log("Validation passed: All checks successful");
    return true;
  };

  const handleBooking = async () => {
    setLoading(true);
    try {
      // Check return trip seat validation before proceeding
      const departureBookingInfo = JSON.parse(
        localStorage.getItem("departureBookingInfo") || "null"
      );
      const isReturnTripPhase = !!departureBookingInfo;
      const privacyPolicyObject = tripData?.main_privacy_policy;
      console.log(privacyPolicyObject, "privacyPolicyObject");

      // Extract the description from the privacy policy object
      const privacyPolicy = privacyPolicyObject?.description || privacyPolicyObject;
      console.log("Extracted privacy policy description:", privacyPolicy);

      console.log("DEBUG - BusSeat handleBooking:");
      console.log("- FULL tripData object:", tripData);
      console.log("- tripData.main_privacy_policy:", privacyPolicyObject);
      console.log("- privacy_policy description:", privacyPolicy);
      console.log("- privacy_policy type:", typeof privacyPolicy);
      console.log("- privacy_policy length:", privacyPolicy?.length);
      console.log("- isReturnTripPhase:", isReturnTripPhase);
      console.log("- tripData.trip_id:", tripData?.trip_id);
      console.log("- tripData.subtripId:", tripData?.subtripId);
      console.log("- tripData keys:", tripData ? Object.keys(tripData) : "tripData is null/undefined");

      // For round trips, only save privacy policy during departure trip booking
      // Don't overwrite it during return trip booking
      if (!isReturnTripPhase) {
        // This is either a one-way trip or the departure trip of a round trip
        localStorage.setItem("privacyPolicy", privacyPolicy);
        console.log("✅ Saved privacy policy for trip:", privacyPolicy);
        console.log("✅ Privacy policy saved to localStorage");
      } else {
        const existingPolicy = localStorage.getItem("privacyPolicy");
        console.log("Return trip phase - keeping existing departure trip privacy policy:", existingPolicy);
      }
      if (isReturnTripPhase && departureBookingInfo) {
        const departureTotalSeats = Number(departureBookingInfo.totalseat || 0);
        const currentTotalSeats = Number(totalSeats);

        if (
          departureTotalSeats > 0 &&
          currentTotalSeats !== departureTotalSeats
        ) {
          toast.error(
            `Return trip must have exactly ${departureTotalSeats} seat(s) to match your departure trip booking.`
          );
          setLoading(false);
          return;
        }
      }
      // Reuse hold token from first checkseats through payment (same session).
      const ticket_token = await resolveTicketToken();

      const journeyDateForHold = searchJourneyDate;

      var formdata = new FormData();
      formdata.append("subtrip_id", tripData.subtripId);
      formdata.append("ticket_token", ticket_token);
      formdata.append(
        "seat_names",
        selectedSeatNumbers?.map((seat) => seat.seatNumber).join(",")
      );
      formdata.append("journey_date", journeyDateForHold);
      if (pickstandId) {
        formdata.append("pickstand", pickstandId);
      }

      console.log("Calling client checkseats API...");
      // Call hold API for client
      const clientResponse = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/checkseats/client`,
        {
          method: "POST",
          body: formdata,
        }
      );

      if (!clientResponse.ok) {
        throw new Error(`Client API failed: ${clientResponse.status}`);
      }

      console.log("Calling main checkseats API...");
      const checkseats = await fetch(
        `${process.env.REACT_APP_API_MODULE_DOMAIN}/tickets/checkseats`,
        {
          method: "POST",
          body: formdata,
        }
      );

      if (!checkseats.ok) {
        throw new Error(`Checkseats API failed: ${checkseats.status}`);
      }

      const result = await checkseats.json();
      console.log("Checkseats API response:", result);

      if (result.status == "success") {
        const temporaryBookId = extractTemporaryBookId(result);
        storeTicketHoldContext({
          ticketToken: ticket_token,
          journeyDate: journeyDateForHold,
          temporaryBookId,
        });
        rememberSeatHoldForRelease({
          subtripId: tripData.subtripId,
          seatnumbers: selectedSeatNumbers
            ?.map((seat) => seat.seatNumber)
            .join(","),
          journeyDate: journeyDateForHold,
          ticketToken: ticket_token,
          pickstand: pickstandId,
          temporaryBookId,
        });
        if (String(totalSelectSeat) === "0") {
          toast.error(
            languageData?.booking_select_seat_first_error?.[webSettingData?.language || "en"] ||
              "Please select seat first"
          );
          setLoading(false);
          return;
        } else if (Number(totalSelectSeat) !== Number(totalSeats)) {
          toast.error(
            languageData?.booking_selected_total_seat_mismatch_error?.[webSettingData?.language || "en"] ||
              "Selected seat and total seat must be equal"
          );
          setLoading(false);
          return;
        } else if (childrenSelectSeat > tripData.child_seat) {
          toast.error(
            `For children, only ${tripData.child_seat} seats are available`
          );
          setLoading(false);
          return;
        } else if (specialSelectSeat > tripData.special_seat) {
          toast.error(
            (
              languageData?.booking_special_seat_limit_error?.[webSettingData?.language || "en"] ||
              "Only {count} seats are available"
            ).replace("{count}", tripData.special_seat)
          );
          setLoading(false);
          return;
        } else if (!boardingInfromation.stand_id) {
          toast.error(
            languageData?.booking_select_boarding_point_error?.[webSettingData?.language || "en"] ||
              "Please select boarding point"
          );
          setLoading(false);
          return;
        } else if (!droppingInformation.stand_id) {
          toast.error(
            languageData?.booking_select_dropping_point_error?.[webSettingData?.language || "en"] ||
              "Please select dropping point"
          );
          setLoading(false);
          return;
        } else if (totalSeats > webSettingData?.max_ticket) {
          toast.error(
            `Your total seats are ${totalSeats}. You may add only 4 seats at a time.`
          );
          setLoading(false);
          return;
        }

        // RETURN TRIP VALIDATION: Check if seat count matches departure trip
        const departureBookingInfo = JSON.parse(
          localStorage.getItem("departureBookingInfo") || "null"
        );
        const isReturnTripPhase = !!departureBookingInfo;

        if (isReturnTripPhase && departureBookingInfo) {
          const departureTotalSeats = Number(departureBookingInfo.totalseat || 0);
          const currentTotalSeats = Number(totalSeats);

          if (departureTotalSeats > 0 && currentTotalSeats !== departureTotalSeats) {
            const seatPlural = departureTotalSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] || "s") : "";
            const errorMsg = (languageData?.booking_page_return_trip_exact_seats_error?.[webSettingData?.language || "en"] ||
              "Please select exactly {total} seat{plural} for return trip (same as departure trip)")
              .replace("{total}", departureTotalSeats)
              .replace("{plural}", seatPlural);
            toast.error(errorMsg);
            setLoading(false);
            return;
          }

          // Validate seat type breakdown
          const departureAdultSeats = Number(departureBookingInfo.aseat || 0);
          const departureChildSeats = Number(departureBookingInfo.cseat || 0);
          const departureSpecialSeats = Number(departureBookingInfo.spseat || 0);

          if (departureAdultSeats > 0 && Number(adultSelectSeat) !== departureAdultSeats) {
            const seatPlural = departureAdultSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] || "s") : "";
            const errorMsg = (languageData?.booking_page_return_trip_exact_adult_seats_error?.[webSettingData?.language || "en"] ||
              "Please select exactly {total} adult seat{plural} for return trip (same as departure trip)")
              .replace("{total}", departureAdultSeats)
              .replace("{plural}", seatPlural);
            toast.error(errorMsg);
            setLoading(false);
            return;
          }

          if (departureChildSeats > 0 && Number(childrenSelectSeat) !== departureChildSeats) {
            const seatPlural = departureChildSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] || "s") : "";
            const errorMsg = (languageData?.booking_page_return_trip_exact_child_seats_error?.[webSettingData?.language || "en"] ||
              "Please select exactly {total} child seat{plural} for return trip (same as departure trip)")
              .replace("{total}", departureChildSeats)
              .replace("{plural}", seatPlural);
            toast.error(errorMsg);
            setLoading(false);
            return;
          }

          if (departureSpecialSeats > 0 && Number(specialSelectSeat) !== departureSpecialSeats) {
            const seatPlural = departureSpecialSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] || "s") : "";
            const errorMsg = (languageData?.booking_page_return_trip_exact_special_seats_error?.[webSettingData?.language || "en"] ||
              "Please select exactly {total} special seat{plural} for return trip (same as departure trip)")
              .replace("{total}", departureSpecialSeats)
              .replace("{plural}", seatPlural);
            toast.error(errorMsg);
            setLoading(false);
            return;
          }
        }

        await startBookingHoldTimerFromApi();

        const bookingInfo = {
          trip_id: tripData.trip_id,
          subtripId: tripData.subtripId,
          pickstand: boardingInfromation.stand_id,
          dropstand: droppingInformation.stand_id,
          temporary_book_id: temporaryBookId,
          totalprice: String(seatSummary.grandTotal),
          grandtotal: String(seatSummary.grandTotal),
          seatSummary: seatSummary,
          aseat: String(adultSelectSeat),
          cseat: String(childrenSelectSeat),
          spseat: String(specialSelectSeat),
          vehicle_id: tripData.vehicle_id,
          seatnumbers: selectedSeatNumbers
            ?.map((seat) => seat.seatNumber)
            .join(","),
          totalseat: totalSeats,
          ticket_token: ticket_token,
          companyId: tripData.companyId || tripData.company_id || tripData.fleet_id, // Store company ID for round trip discount comparison
        };

        // Return-later: verify company setting before checkout.
        const isReturnLater =
          isReturnLaterTripType(searchData?.tripType) ||
          isReturnLaterTripType(searchInfoStore?.tripType);
        if (isReturnLater) {
          const companyId =
            bookingInfo.companyId ||
            tripData.companyId ||
            tripData.company_id ||
            tripData.fleet_id;
          try {
            const settings = await fetchReturnLaterCompanySettings(
              companyId,
              webSettingData?.language || "en"
            );
            if (!settings.return_date_later_enabled) {
              toast.error(
                languageData?.return_later_company_disabled?.[
                  webSettingData?.language || "en"
                ] ||
                  "This company does not offer return-later booking."
              );
              setLoading(false);
              return;
            }
            bookingInfo.returnDateLater = true;
            bookingInfo.tripType = RETURN_LATER_TRIP_TYPE;
            bookingInfo.returnLaterDays = settings.return_date_later_days;
            // Percent only for pay payload (never quote money as roundTripDiscount).
            // 0 means Online discount is Off for this trip — do not send a fake %.
            const tripRtPercent = Number(
              tripData?.roundTripDiscount ?? tripData?.round_trip_discount
            );
            if (Number.isFinite(tripRtPercent) && tripRtPercent > 0) {
              bookingInfo.roundTripDiscount = tripRtPercent;
              bookingInfo.round_trip_discount = tripRtPercent;
            } else {
              delete bookingInfo.roundTripDiscount;
              delete bookingInfo.round_trip_discount;
            }
          } catch (settingsError) {
            toast.error(
              settingsError?.message ||
                languageData?.return_later_company_disabled?.[
                  webSettingData?.language || "en"
                ] ||
                  "This company does not offer return-later booking."
            );
            setLoading(false);
            return;
          }
        }

        console.log("Saving booking info and navigating to checkout...");
        const bookingOutcome = await saveSeatBookingInfo(bookingInfo);
        if (bookingOutcome !== "checkout") {
          setLoading(false);
        }
      } else {
        const lang = webSettingData?.language || "en";
        toast.error(
          resolveBookingErrorMessage(
            result.message,
            lang,
            languageData
          )
        );
        setLoading(false);
      }
    } catch (error) {
      console.error("Booking error:", error);
      const lang = webSettingData?.language || "en";

      // Provide more specific error messages
      if (error.message.includes("timeout")) {
        toast.error(
          languageData?.booking_request_timeout_error?.[lang] ||
            "Request timed out. Please check your internet connection and try again."
        );
      } else if (error.message.includes("Failed to fetch")) {
        toast.error(
          languageData?.payment_network_error?.[lang] ||
            "Network error. Please check your internet connection and try again."
        );
      } else if (error.message.includes("API failed")) {
        toast.error(
          languageData?.common_server_error_try_later?.[webSettingData?.language || "en"] ||
            "Server error. Please try again later."
        );
      } else {
        toast.error(
          languageData?.booking_generic_error?.[webSettingData?.language || "en"] ||
            "An error occurred during booking. Please try again."
        );
      }
      setLoading(false);
    }
  };

  // REMOVE timer/notice logic from BusSeat, move to Checkout page
  // Remove holdTimer, setHoldTimer, holdActive, setHoldActive, timerRef, getLang, releaseSeats, and related useEffects from this file.
  // Only call the hold API on booking, but do not show timer/notice here.

  // Release seats if user navigates away
  useEffect(() => {
    const handleBeforeUnload = async (e) => {
      // REMOVED: if (holdActive) {
      // REMOVED:   await releaseSeats();
      // REMOVED: }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [selectedSeatNumbers]);

  const showSeatMap = canShowSeatMap(boardingInfromation, droppingInformation);

  const seatMapBlockedMessage = useMemo(() => {
    const lang = webSettingData?.language || "en";
    if (!pickstandId) {
      return (
        languageData?.booking_select_boarding_before_seats?.[lang] ||
        "Please select a boarding point first."
      );
    }
    if (!droppingInformation?.stand_id) {
      return (
        languageData?.booking_select_dropping_before_seats?.[lang] ||
        "Please select a dropping point to view seats."
      );
    }
    return "";
  }, [
    pickstandId,
    droppingInformation?.stand_id,
    webSettingData?.language,
    languageData,
  ]);

  const boardingDroppingSection = (
    <BoardingAndDropping
      tripId={tripData?.subtripId ?? tripData?.id}
      tripData={tripData}
      searchJourneyDate={searchJourneyDate}
      boardingInfromation={boardingInfromation}
      droppingInformation={droppingInformation}
      setBoardingInfromation={setBoardingInfromation}
      setDroppingInformation={setDroppingInformation}
    />
  );

  const seatMapSection = showSeatMap ? (
    <BusSeatMap
      tripData={tripData}
      busDetails={busDetails}
      selectedSeatNumbers={selectedSeatNumbers}
      setSelectedSeatNumbers={setSelectedSeatNumbers}
      seatSummary={seatSummary}
      setSeatSummary={setSeatSummary}
      seatClassMap={seatClassMap}
      getSeatFare={getSeatFare}
      getSeatClassName={getSeatClassName}
      pickstandId={pickstandId}
      requiresPickstand={requiresPickstand}
      searchJourneyDate={searchJourneyDate}
    />
  ) : null;

  return (
    <BusSeatWrapper isRTL={isRTL}>
      {boardingDroppingSection}

      {!showSeatMap && seatMapBlockedMessage ? (
        <p
          dir="auto"
          style={{
            margin: "12px 0 4px",
            padding: "12px 16px",
            borderRadius: "8px",
            background: "#fff8e6",
            border: "1px solid #ffe08a",
            color: "#856404",
            fontSize: "14px",
            fontWeight: 500,
          }}
        >
          {seatMapBlockedMessage}
        </p>
      ) : null}

      {seatMapSection}

      {/* Return Trip Information Banner */}
      {(() => {
        const departureBookingInfo = JSON.parse(
          localStorage.getItem("departureBookingInfo") || "null"
        );
        const isReturnTripPhase = !!departureBookingInfo;

        if (isReturnTripPhase && departureBookingInfo) {
          const departureTotalSeats = Number(departureBookingInfo.totalseat || 0);
          const currentTotalSeats = Number(totalSeats);
          const remainingSeats = departureTotalSeats - currentTotalSeats;

          return (
            <div style={{
              background: remainingSeats === 0 ? '#d4edda' : '#fff3cd',
              border: `1px solid ${remainingSeats === 0 ? '#c3e6cb' : '#ffeaa7'}`,
              borderRadius: '8px',
              padding: '16px',
              margin: '16px 0',
              textAlign: 'center',
              color: remainingSeats === 0 ? '#155724' : '#856404',
              fontWeight: '600',
              fontSize: '16px'
            }}>
              {remainingSeats === 0 ? (
                (languageData?.booking_page_return_trip_perfect_message?.[webSettingData?.language || "en"] ||
                  localLanguageData?.booking_page_return_trip_perfect_message?.[webSettingData?.language || "en"] ||
                  "✅ Perfect! You have selected exactly {total} seat{plural} for return trip (same as departure trip)")
                  .replace("{total}", departureTotalSeats)
                  .replace("{plural}", departureTotalSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    localLanguageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    "s") : "")
              ) : (
                (() => {
                  const seatPlural = departureTotalSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    localLanguageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    "s") : "";
                  const remainingPlural = remainingSeats > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    localLanguageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    "s") : "";
                  const excessPlural = Math.abs(remainingSeats) > 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    localLanguageData?.checkout_page_seat_plural?.[webSettingData?.language || "en"] ||
                    "s") : "";

                  const message = remainingSeats > 0
                    ? (languageData?.booking_page_return_trip_need_more_seats?.[webSettingData?.language || "en"] ||
                      localLanguageData?.booking_page_return_trip_need_more_seats?.[webSettingData?.language || "en"] ||
                      "You need to select {remaining} more seat{plural}.")
                      .replace("{remaining}", remainingSeats)
                      .replace("{plural}", remainingPlural)
                    : (languageData?.booking_page_return_trip_too_many_seats?.[webSettingData?.language || "en"] ||
                      localLanguageData?.booking_page_return_trip_too_many_seats?.[webSettingData?.language || "en"] ||
                      "You have selected {excess} too many seat{plural}.")
                      .replace("{excess}", Math.abs(remainingSeats))
                      .replace("{plural}", excessPlural);

                  return (languageData?.booking_page_return_trip_info_banner?.[webSettingData?.language || "en"] ||
                    localLanguageData?.booking_page_return_trip_info_banner?.[webSettingData?.language || "en"] ||
                    "ℹ️ Return Trip: Please select exactly {total} seat{plural} (same as departure trip). {message}")
                    .replace("{total}", departureTotalSeats)
                    .replace("{plural}", seatPlural)
                    .replace("{message}", message);
                })()
              )}
            </div>
          );
        }
        return null;
      })()}

      <div>
        <FareDetails isRTL={isRTL}>
          <FareHeader isRTL={isRTL}>
            {languageData?.booking_page_fare_details_title?.[
              webSettingData?.language || "en"
            ] || "Fare Details"}
          </FareHeader>

          {Object.keys(seatSummary.summary)
            .filter(
              (className) =>
                seatSummary.summary[className]?.["Total Selected Seats"] > 0
            )
            .map((className) => {
            const summary = seatSummary.summary[className];
            return (
              <div key={className}>
                <PriceItem isRTL={isRTL} key={className}>
                  <div>{className}</div>
                  <div>
                    {`${currencyCode} `}
                    {summary["Total Selected Seats"] * summary.pricePerSeat}
                  </div>
                </PriceItem>
              </div>
            );
          })}

          <PriceItem isRTL={isRTL}>
            <Amount isRTL={isRTL}>
              {localLanguageData?.booking_page_total_ammount_title?.[
                webSettingData?.language || "en"
              ] || languageData?.booking_page_total_ammount_title?.[
                webSettingData?.language
              ] || "Total Amount"}
            </Amount>
            <Amount isRTL={isRTL}>
              {`${currencyCode} `}
              {isNaN(seatSummary.grandTotal) ? "0.00" : seatSummary.grandTotal}
            </Amount>
          </PriceItem>
        </FareDetails>

        <TaxText isRTL={isRTL}>
          {languageData?.booking_page_tax_message?.[
            webSettingData?.language || "en"
          ] || "Taxes will be calculated during payment"}
        </TaxText>

        <BookingBtn
          onClick={(e) => handleBooking()}
          disabled={
            isLoading || !isBookingValid() || selectedSeatNumbers?.length === 0
          }
          btnbgcolor={webSettingData?.buttoncolor}
          btnbghvcolor={webSettingData?.buttoncolorhover}
          btntextcolor={webSettingData?.buttontextcolor}
        >
          {isLoading ? (
            <>
              <span style={{ marginRight: "8px" }}>⏳</span>
              {languageData?.booking_processing?.[
                webSettingData?.language || "en"
              ] || "Processing..."}
            </>
          ) : (
            <>
              {languageData?.booking_page_Proccess_to_book_btn?.[
                webSettingData?.language || "en"
              ] || "Process to Book"}
              <span style={{ marginLeft: isRTL ? "0" : "10px", marginRight: isRTL ? "10px" : "0" }}>
                {isRTL ? <FaChevronLeft /> : <FaChevronRight />}
              </span>
            </>
          )}
        </BookingBtn>
      </div>
      {/* REMOVED: {holdActive && (
        <div
          style={{
            background: "#fff3cd",
            color: "#856404",
            border: "1px solid #ffeeba",
            borderRadius: 8,
            padding: 16,
            margin: "16px 0",
            textAlign: "center",
            fontWeight: 600,
            fontSize: 16,
          }}
        >
          {languageData?.payment_timer_notice?.[getLang()]}
          <br />
          <span style={{ fontWeight: 700, fontSize: 20 }}>
            {Math.floor(holdTimer / 60)}:
            {(holdTimer % 60).toString().padStart(2, "0")}
          </span>
        </div>
      )} */}
    </BusSeatWrapper>
  );
};

export default BusSeat;
