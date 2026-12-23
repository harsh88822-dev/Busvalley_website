/**
 * Booking page – search results and trip selection.
 * Shows trip list with date pills (current + next 2 days), filters, bus cards; fetches trips from API.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import React from "react";
import dayjs from "dayjs";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import { Link } from "react-router-dom";
import { FaBus, FaFilter, FaTimes } from "react-icons/fa";
import Container from "../../bootstrap/Container";
import Layout from "../../bootstrap/Layout";
import Spinner from "../../bootstrap/Spinner/index";
import BusName from "../../components/Ui/BusNames/BusName";
import BusNameSkeleton from "../../components/Ui/BusNames/BusName/BusNameSkeleton";
import SearchFrom from "../../components/Ui/SearchFrom";
import RoundTripDiscountNotice from "../../components/Ui/RoundTripDiscountNotice";
import { tripsMatchingSearch } from "../../helpers/roundTripDiscountNotice.js";
import SideBar from "../../components/Ui/SideBar";
import HorizontalFilter from "../../components/Ui/HorizontalFilter";
import InFeedAds from "../../components/Ui/InFeedAds";
import { useRTLContext } from "../../components/RTLProvider";
import {
  convertTime12to24,
  formatBookingDate,
  getMaxValue,
  getMinValue,
  isRegurnDateValid,
  toUpperFirst,
} from "../../helpers";
import languageData from "../../lib/lang.config.json";
import {
  BookingBody,
  CardHeaderList,
  CardHeaderListUl,
  DateOptionLabel,
  DateOptionsRow,
  DatePill,
  Depature,
  ErrorMsg,
  HeroComponent,
  HeroWrapper,
  InnerContainer,
  Location,
  LocationAndDate,
  NotFound,
  PageLoaderContainer,
  RightSide,
  SearchFormWrapper,
  TripHeader,
  TripHeaderLeft,
  TripHeaderRight,
  BusesFoundHeader,
  CompanyHeader,
  TransitionOverlay,
  TransitionCard,
  TransitionMessage,
} from "./Booking.styles.js";
import { addBusName, addError, SearchInfoStore, clearBusSearchError } from "../../redux/action/busAction";
import { toast } from "react-toastify";
import Lottie from "lottie-react";
import busAnimation from "../../assets/Movie time animation.json";
import {
  clearActiveBookingDraft,
  getDepartureBookingInfo,
  getTripPanelId,
  releaseIncompleteBookingHolds,
  writeTripBookingShell,
} from "../../helpers/activeBooking.js";
import {
  fetchLocationsCatalog,
  locationDisplayName,
  postTriplist,
} from "../../helpers/placesApi.js";

const Booking = () => {
  const { isRTL } = useRTLContext();
  const dispatch = useDispatch();
  const { webSettingData, busLists, error, searchInfoStore } = useSelector(
    (state) => state.busLists
  );
  const searchInfoStoreRef = useRef(searchInfoStore);
  searchInfoStoreRef.current = searchInfoStore;

  const hasTripsOnArrival = Array.isArray(busLists) && busLists.length > 0;
  const [pageLoader, setPageLoader] = useState(!hasTripsOnArrival);
  const [userProfileInfo, setUserProfileInfo] = useState(null);
  const [busTypes, setBusTypes] = useState([]);

  const [isLoading, setLoading] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [heroData, setHeroData] = useState([]);
  const [width, setWidth] = useState();
  const [rangeValue, setRangeValue] = useState({
    min: 300,
    max: 3000,
  });
  const [commomArray, setCommomArray] = useState([]);
  const [arrivalDuration, setArrivalDuration] = useState([]);
  const [departureDuration, setDepartureDuration] = useState([]);
  const [location, setLocation] = useState([]);
  const [fleet, setFleet] = useState([]);
  const [searchInfo, setSearchInfo] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("searchInfo")) || {
        pick_location: "",
        drop_location: "",
      };
    } catch {
      return { pick_location: "", drop_location: "" };
    }
  });
  const [busTypesArray, setBusTypesArray] = useState([]);

  const [departureArray, setDepartureArray] = useState([]);
  const [arrivalArray, setArrivalArray] = useState([]);
  const [selectedCommonArray, setSelectedCommonArray] = useState([]);
  const [priceRange, setPriceRange] = useState(null);
  const [filterPriceRange, setFilterPriceRange] = useState(null);
  const history = useHistory();

  // If user leaves booking without reaching checkout, release any held seats.
  useEffect(() => {
    const unlisten = history.listen((location) => {
      const path = String(location?.pathname || "");
      if (path.startsWith("/checkout") || path.startsWith("/booking")) {
        return;
      }
      if (localStorage.getItem("holdActive") === "true") {
        void releaseIncompleteBookingHolds({ useBeacon: true });
      }
    });
    return () => unlisten();
  }, [history]);

  const [filterBus, setFilterBus] = useState(hasTripsOnArrival ? busLists : []);
  const [isReturnTripBooking, setIsReturnTripBooking] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [ticketAds, setTicketAds] = useState([]);
  const [isDateSearching, setIsDateSearching] = useState(false);
  const [isReturnTripTransition, setIsReturnTripTransition] = useState(false);
  const returnTransitionStartedRef = useRef(false);
  const returnTransitionStartAtRef = useRef(0);
  const [activeSeatTripId, setActiveSeatTripId] = useState(null);
  const activeSeatTripIdRef = useRef(null);

  const handleSeatPanelToggle = useCallback(async (tripData) => {
    const tripId = getTripPanelId(tripData);
    if (!tripId) return;

    const isOpen = activeSeatTripIdRef.current === tripId;

    if (!isOpen && activeSeatTripIdRef.current) {
      await clearActiveBookingDraft();
    }

    const nextId = isOpen ? null : tripId;
    activeSeatTripIdRef.current = nextId;
    setActiveSeatTripId(nextId);

    if (nextId) {
      writeTripBookingShell(tripData);
    }
  }, []);

  useEffect(() => {
    activeSeatTripIdRef.current = activeSeatTripId;
  }, [activeSeatTripId]);

  useEffect(() => {
    setActiveSeatTripId(null);
    activeSeatTripIdRef.current = null;

    if (!getDepartureBookingInfo()) {
      returnTransitionStartedRef.current = false;
      setIsReturnTripTransition(false);
    }
  }, [searchInfoStore?.pickLocation, searchInfoStore?.dropLocation, searchInfoStore?.journeydate]);

  useEffect(() => {
    // Check if we're in return trip booking mode
    const departureBookingInfo = JSON.parse(localStorage.getItem("departureBookingInfo") || "null");
    console.log("Booking page - departureBookingInfo:", departureBookingInfo);
    console.log("Booking page - searchInfoStore:", searchInfoStore);
    setIsReturnTripBooking(!!departureBookingInfo);

    // Initialize filterBus with busLists when component mounts
    if (busLists && Array.isArray(busLists) && busLists?.length > 0) {
      console.log("Booking page - busLists received:", busLists.length, "trips");

      const fares = busLists
        .map((bus) => Number(bus?.adult_fair))
        .filter((n) => Number.isFinite(n) && n > 0);
      if (fares.length > 0) {
        const minFare = Math.min(...fares);
        const maxFare = Math.max(...fares);
        // Keep a valid InputRange span (min < max) within slider bounds
        const min = Math.max(100, Math.min(minFare, 2999));
        const max = Math.min(3000, Math.max(maxFare, min + 1));
        setRangeValue({ min, max });
        const initialFilteredBuses = busLists.filter((item) => {
          const fare = Number(item?.adult_fair);
          return Number.isFinite(fare) && fare >= minFare && fare <= maxFare;
        });
        console.log("Booking page - filtered buses:", initialFilteredBuses.length);
        setFilterBus(initialFilteredBuses);
      } else {
        setFilterBus(busLists);
      }
    } else {
      console.log("Booking page - no busLists or empty array");
      setFilterBus([]);
    }
    // Show layout immediately so the Lottie / searching state can render (was hidden for 1s before).
    setPageLoader(false);
  }, [busLists]);

  useEffect(() => {
    setCommomArray([...busTypesArray, ...departureArray, ...arrivalArray]);
  }, [busTypesArray, departureArray, arrivalArray]);

  // Monitor return trip booking state changes
  useEffect(() => {
    const departureBookingInfo = JSON.parse(localStorage.getItem("departureBookingInfo") || "null");
    console.log("Booking page - return trip booking state changed:", !!departureBookingInfo);
    setIsReturnTripBooking(!!departureBookingInfo);
  }, [busLists]); // Re-run when busLists change (which happens when return trips are loaded)

  // Show transition animation exactly when user enters return-trip booking mode.
  useEffect(() => {
    if (isReturnTripBooking && !returnTransitionStartedRef.current) {
      returnTransitionStartedRef.current = true;
      returnTransitionStartAtRef.current = Date.now();
      setIsReturnTripTransition(true);
    }
  }, [isReturnTripBooking]);

  // Hide transition loader once return-trip data is ready, with a small minimum time.
  useEffect(() => {
    if (!isReturnTripTransition) return undefined;

    const hasTripPayload = Array.isArray(busLists);
    const isReady = hasTripPayload && !isLoading && !isSearching && !isDateSearching;
    if (!isReady) return undefined;

    const elapsed = Date.now() - returnTransitionStartAtRef.current;
    const minLoaderMs = 900;
    const remaining = Math.max(0, minLoaderMs - elapsed);

    const doneTimer = setTimeout(() => {
      setIsReturnTripTransition(false);
    }, remaining);

    return () => clearTimeout(doneTimer);
  }, [isReturnTripTransition, busLists, isLoading, isSearching, isDateSearching]);

  useEffect(() => {
    function getUnique(array) {
      var uniqueArray = [];

      // Loop through array values
      for (let i = 0; i < array.length; i++) {
        if (uniqueArray.indexOf(array[i]) === -1) {
          uniqueArray.push(array[i]);
        }
      }
      return uniqueArray;
    }

    setSelectedCommonArray(getUnique(commomArray));
  }, [commomArray]);

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/frontend/fleets`)
      .then((res) => res.json())
      .then((data) => setFleet(Array.isArray(data?.data) ? data.data : []))
      .catch(() => setFleet([]));
    try {
      setUserProfileInfo(JSON.parse(localStorage.getItem("userProfileInfo")));
    } catch {
      setUserProfileInfo(null);
    }

    fetch(`${process.env.REACT_APP_API_MODULE_DOMAIN}/adds`)
      .then((res) => res.json())
      .then((result) => {
        if (result.status === "success" && Array.isArray(result.data)) {
          const ads = result.data.filter(ad => ad.pagename === "ticket");
          setTicketAds(ads);
        }
      })
      .catch(err => console.error("Error fetching ads:", err));
  }, []);

  useEffect(() => {
    if (busLists === undefined || busLists === null) {
      setIsSearching(true);
      setLoading(true);
    } else {
      setIsSearching(false);
      setLoading(false);
    }

    const storedSearchInfo = JSON.parse(localStorage.getItem("searchInfo"));
    if (storedSearchInfo) {
      setSearchInfo(storedSearchInfo);
    }
  }, [busLists]);

  useEffect(() => {
    if (!busLists || !Array.isArray(busLists)) {
      setFilterBus([]);
      return;
    }

    const filteredBuses = busLists.filter(
      (item) =>
        item?.adult_fair >= rangeValue.min && item?.adult_fair <= rangeValue.max
    );

    // Apply additional filters if they exist
    let finalFilteredBuses = filteredBuses;

    if (selectedCommonArray && selectedCommonArray?.length > 0) {
      finalFilteredBuses = finalFilteredBuses.filter((bus) =>
        selectedCommonArray.includes(bus.fleet_id)
      );
    }

    if (departureDuration && departureDuration?.length > 0) {
      finalFilteredBuses = finalFilteredBuses.filter(
        (bus) =>
          convertTime12to24(bus.start_time) >= departureDuration[0]?.start &&
          convertTime12to24(bus.start_time) <= departureDuration[0]?.end
      );
    }

    setFilterBus(finalFilteredBuses);
    setPriceRange(finalFilteredBuses);
    setFilterPriceRange(finalFilteredBuses);
  }, [busLists, rangeValue, selectedCommonArray, departureDuration]);

  const getFilteredBusLists = (Types) => {
    if (!busLists || !Array.isArray(busLists) || !Types) {
      setFilterBus([]);
      return;
    }

    let filteredBuses = busLists.filter((bus) => Types.includes(bus.fleet_id));

    // Apply price range filter
    filteredBuses = filteredBuses.filter(
      (bus) =>
        bus.adult_fair >= rangeValue.min && bus.adult_fair <= rangeValue.max
    );

    setFilterBus(filteredBuses);
  };

  useEffect(() => {
    setWidth(window.innerWidth);
  }, []);

  const uiLang = webSettingData?.language || "en";

  useEffect(() => {
    fetch(`${process.env.REACT_APP_API_DOMAIN}/hero`)
      .then((res) => res.json())
      .then((data) => {
        setHeroData(data?.data?.[0] || null);
      })
      .catch(() => setHeroData(null));
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchLocationsCatalog(uiLang)
      .then((rows) => {
        if (!cancelled) setLocation(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setLocation([]);
      });
    return () => {
      cancelled = true;
    };
  }, [uiLang]);

  const handleCheckout = () => {
    history.push("/checkout");
  };

  const getLocationName = (id) => {
    if (id == null || id === "") return "";
    const locationName = location.find(
      (item) => String(item.id) === String(id)
    );
    return toUpperFirst(locationDisplayName(locationName)) || "";
  };

  const departureDateOptions = useMemo(() => {
    if (!searchInfoStore?.journeydate) return [];
    const base = dayjs(searchInfoStore.journeydate);
    if (!base.isValid()) return [];
    return [base, base.add(1, "day"), base.add(2, "day")];
  }, [searchInfoStore?.journeydate]);

  const returnDateOptions = useMemo(() => {
    if (!searchInfoStore?.returnDate || !searchInfoStore?.journeydate) return [];
    const dep = dayjs(searchInfoStore.journeydate);
    const ret = dayjs(searchInfoStore.returnDate);
    if (!ret.isValid() || !dep.isValid() || ret.isBefore(dep)) return [];
    return [ret, ret.add(1, "day"), ret.add(2, "day")];
  }, [searchInfoStore?.returnDate, searchInfoStore?.journeydate]);

  const fetchTripsForDate = useCallback(
    async (newDepartureDate, newReturnDate) => {
      if (
        !searchInfoStore?.pickLocation ||
        !searchInfoStore?.dropLocation ||
        !process.env.REACT_APP_API_MODULE_DOMAIN
      ) {
        toast.error(
          languageData?.search_form_error_select_date?.[webSettingData?.language] ||
            "Please select a valid date"
        );
        return;
      }
      setIsDateSearching(true);
      dispatch(clearBusSearchError());
      try {
        const journeyDate = dayjs(newDepartureDate).format("YYYY-MM-DD");
        const returnDate = newReturnDate
          ? dayjs(newReturnDate).format("YYYY-MM-DD")
          : "";
        const latestSearchInfo = searchInfoStoreRef.current || searchInfoStore;
        const { ok, data, raw } = await postTriplist({
          pickLocationId: latestSearchInfo.pickLocation,
          dropLocationId: latestSearchInfo.dropLocation,
          journeyDate,
          returnDate: returnDate || undefined,
          lang: uiLang,
        });
        if (ok) {
          const trips = Array.isArray(data) ? data : [];
          const pickName = locationDisplayName(
            location.find((l) => String(l.id) === String(latestSearchInfo.pickLocation))
          );
          const dropName = locationDisplayName(
            location.find((l) => String(l.id) === String(latestSearchInfo.dropLocation))
          );
          let storedTripType = latestSearchInfo.tripType;
          if (!storedTripType) {
            try {
              storedTripType = JSON.parse(
                localStorage.getItem("searchInfo") || "null"
              )?.tripType;
            } catch {
              storedTripType = undefined;
            }
          }
          const searchInfo = {
            pickLocation: latestSearchInfo.pickLocation,
            dropLocation: latestSearchInfo.dropLocation,
            pickLocationName: pickName,
            dropLocationName: dropName,
            journeydate: journeyDate,
            returnDate,
            tripType:
              storedTripType ||
              (returnDate ? "round_trip" : "one_way"),
          };
          dispatch(SearchInfoStore(searchInfo));
          localStorage.setItem("searchInfo", JSON.stringify(searchInfo));
          try {
            const storedDiscount = JSON.parse(
              localStorage.getItem("discount") || "null"
            );
            if (storedDiscount && storedDiscount.source !== "round_trip") {
              localStorage.removeItem("discount");
              window.dispatchEvent(new Event("discountUpdated"));
            }
          } catch {
            localStorage.removeItem("discount");
          }
          dispatch(addBusName(trips));
          setFilterBus(trips);
          if (trips.length > 0) {
            dispatch(clearBusSearchError());
          } else {
            dispatch(
              addError({
                message:
                  raw?.message ||
                  languageData?.search_form_error_no_buses?.[
                    webSettingData?.language
                  ] ||
                  "No buses found for the selected date",
              })
            );
          }
        } else {
          dispatch(addBusName([]));
          setFilterBus([]);
          dispatch(
            addError({
              message:
                raw?.message ||
                languageData?.search_form_error_no_buses?.[
                  webSettingData?.language
                ] ||
                "No buses found for the selected date",
            })
          );
          toast.error(
            raw?.message ||
              languageData?.search_form_error_no_buses?.[webSettingData?.language] ||
              "No buses found for the selected date"
          );
        }
      } catch (err) {
        toast.error(
          languageData?.search_form_error_general?.[webSettingData?.language] ||
            "An error occurred. Please try again."
        );
      } finally {
        setIsDateSearching(false);
      }
    },
    [
      searchInfoStore?.pickLocation,
      searchInfoStore?.dropLocation,
      dispatch,
      location,
      uiLang,
      webSettingData?.language,
      languageData,
    ]
  );

  // Language toggle clears busLists — refetch trip cards with localized pickup/drop labels.
  useEffect(() => {
    if (
      !searchInfoStore?.pickLocation ||
      !searchInfoStore?.dropLocation ||
      !searchInfoStore?.journeydate
    ) {
      return;
    }
    if (Array.isArray(busLists) && busLists.length > 0) return;
    fetchTripsForDate(
      searchInfoStore.journeydate,
      searchInfoStore.returnDate || null
    );
  }, [uiLang]);

  const handleDepartureDateSelect = useCallback(
    (d) => {
      const newDep = dayjs(d);
      const currentReturn = searchInfoStore?.returnDate
        ? dayjs(searchInfoStore.returnDate)
        : null;
      const newReturn =
        currentReturn &&
        currentReturn.isValid() &&
        !currentReturn.isBefore(newDep)
          ? currentReturn.format("YYYY-MM-DD")
          : newDep.add(1, "day").format("YYYY-MM-DD");
      fetchTripsForDate(newDep, searchInfoStore?.returnDate ? newReturn : null);
    },
    [searchInfoStore?.returnDate, fetchTripsForDate]
  );

  const handleReturnDateSelect = useCallback(
    (d) => {
      const newReturn = dayjs(d);
      const dep = dayjs(searchInfoStore?.journeydate);
      if (newReturn.isBefore(dep)) return;
      fetchTripsForDate(searchInfoStore.journeydate, newReturn);
    },
    [searchInfoStore?.journeydate, fetchTripsForDate]
  );

  // Fallback no-op for setFilterBus if undefined
  const safeSetFilterBus =
    typeof setFilterBus === "function" ? setFilterBus : () => { };

  return (
    <div>
      {pageLoader ? (
        <PageLoaderContainer>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
            <div style={{ width: 260, maxWidth: "80vw", height: 200 }}>
              {busAnimation && typeof busAnimation === "object" ? (
                <Lottie
                  animationData={busAnimation}
                  loop
                  style={{ width: "100%", height: "100%" }}
                  aria-hidden
                />
              ) : (
                <Spinner />
              )}
            </div>
            <h4 style={{ marginTop: 8, color: "#334155" }}>
              {languageData?.booking_page_searching_buses?.[webSettingData?.language] || "Searching for the best buses..."}
            </h4>
          </div>
        </PageLoaderContainer>
      ) : (
        <Layout
          title={languageData?.seo_booking_title?.[webSettingData?.language] || "Search Results - BusValley"}
          description={languageData?.seo_booking_description?.[webSettingData?.language] || "Find the best bus trips and schedules for your desired route. Compare prices and book your tickets online instantly."}
          keywords="bus search, find bus tickets, bus schedules, booking results"
          userProfileInfo={userProfileInfo}
        >
          {isReturnTripTransition && (
            <TransitionOverlay>
              <TransitionCard>
                <div style={{ width: 260, maxWidth: "80vw", height: 200 }}>
                  {busAnimation && typeof busAnimation === "object" ? (
                    <Lottie
                      animationData={busAnimation}
                      loop
                      style={{ width: "100%", height: "100%" }}
                      aria-hidden
                    />
                  ) : (
                    <Spinner />
                  )}
                </div>
                <TransitionMessage>
                  {languageData?.booking_page_loading_return_trip_message?.[webSettingData?.language] ||
                    "Preparing your return trips..."}
                </TransitionMessage>
              </TransitionCard>
            </TransitionOverlay>
          )}
          {/* start hero section */}
          <HeroWrapper>
            <HeroComponent img={heroData?.image} />
            <SearchFormWrapper>
              <SearchFrom searchInfo={searchInfo} setFilterBus={setFilterBus} />
            </SearchFormWrapper>
          </HeroWrapper>
          {/* end hero section */}

          {/* start card section */}
          <Container>
            <InnerContainer>
              {error ? (
                <>
                  <h4 style={{ textAlign: "center" }}>
                    {typeof error === "string" ? error : error?.message || "Something went wrong"}
                  </h4>
                  <p>
                    {(languageData?.booking_page_search_again_or_checkout?.[webSettingData?.language || "en"] ||
                      "Please search again to get your desired trip or you may")}{" "}
                    <Link to="/checkout">{languageData?.booking_page_checkout_link_text?.[webSettingData?.language || "en"] || "checkout"}</Link>
                  </p>
                </>
              ) : (
                <>
                  {/* Floating Mobile Filter Button */}
                  {width <= 1024 && busLists && Array.isArray(busLists) && filterBus && (
                    <button
                      onClick={() => setShowMobileFilters(true)}
                      style={{
                        position: 'fixed',
                        bottom: '100px',
                        right: isRTL ? 'auto' : '20px',
                        left: isRTL ? '20px' : 'auto',
                        backgroundColor: webSettingData?.buttoncolor || '#4a90e2',
                        color: webSettingData?.buttontextcolor || '#fff',
                        borderRadius: '50px',
                        padding: '12px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        border: 'none',
                        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
                        zIndex: 99,
                        fontWeight: '600',
                        fontSize: '15px',
                        cursor: 'pointer'
                      }}
                    >
                      <FaFilter />{" "}
                      {languageData?.booking_page_filters_mobile_title?.[
                        webSettingData?.language
                      ] || "Filters"}
                    </button>
                  )}

                  <TripHeader>
                    <TripHeaderLeft>
                      <Depature>
                        {languageData?.booking_page_departure_title?.[
                          webSettingData?.language
                        ] || "Departure Trip"}
                        {isReturnTripBooking && (
                          <span style={{
                            marginLeft: isRTL ? '0' : '10px',
                            marginRight: isRTL ? '10px' : '0',
                            fontSize: '12px',
                            color: '#4caf50',
                            fontWeight: 'bold'
                          }}>
                            {languageData?.booking_page_booked_status?.[webSettingData?.language] || "✓ Booked"}
                          </span>
                        )}
                      </Depature>
                      <LocationAndDate>
                        <Location>
                          {getLocationName(searchInfoStore?.pickLocation)} -{" "}
                          {getLocationName(searchInfoStore?.dropLocation)}
                        </Location>
                        {departureDateOptions.length >= 2 && (
                          <DateOptionsRow isRTL={isRTL}>
                            <DateOptionLabel>
                              {languageData?.booking_page_other_dates?.[webSettingData?.language] || "Other dates:"}
                            </DateOptionLabel>
                            {departureDateOptions.map((d) => {
                              const dateStr = d.format("YYYY-MM-DD");
                              const isActive =
                                searchInfoStore?.journeydate &&
                                dayjs(searchInfoStore.journeydate).format("YYYY-MM-DD") === dateStr;
                              return (
                                <DatePill
                                  key={dateStr}
                                  type="button"
                                  $themeColor={webSettingData?.buttoncolor}
                                  className={isActive ? "active" : ""}
                                  disabled={isDateSearching}
                                  onClick={() => handleDepartureDateSelect(d)}
                                >
                                  {formatBookingDate(d)}
                                </DatePill>
                              );
                            })}
                          </DateOptionsRow>
                        )}
                      </LocationAndDate>
                    </TripHeaderLeft>

                    {(() => {
                      // Check if return date exists and is not empty
                      const hasValidReturnDate = searchInfoStore?.returnDate &&
                        searchInfoStore?.returnDate !== "" &&
                        searchInfoStore?.returnDate !== "NaN-NaN-NaN" &&
                        dayjs(searchInfoStore?.returnDate).isValid();

                      const hasReturnDate = hasValidReturnDate &&
                        !dayjs(searchInfoStore?.returnDate).startOf("day").isBefore(
                          dayjs(searchInfoStore?.journeydate).startOf("day")
                        );

                      // Show return section if:
                      // 1. We have a valid return date AND we're not booking return trip (original case)
                      // 2. OR we are booking return trip (so user can see both departure and return info)
                      return hasReturnDate && (!isReturnTripBooking || isReturnTripBooking);
                    })() && (
                        <TripHeaderRight>
                          <Depature>
                            {languageData?.booking_page_return_title?.[
                              webSettingData?.language
                            ] || "Return Trip"}
                            {isReturnTripBooking && (
                              <span style={{
                                marginLeft: isRTL ? '0' : '10px',
                                marginRight: isRTL ? '10px' : '0',
                                fontSize: '12px',
                                color: '#2196f3',
                                fontWeight: 'bold'
                              }}>
                                {languageData?.booking_page_now_booking_status?.[webSettingData?.language] || "(Booking Now)"}
                              </span>
                            )}
                          </Depature>
                          <LocationAndDate>
                            <Location>
                              {getLocationName(searchInfoStore?.dropLocation)} -{" "}
                              {getLocationName(searchInfoStore?.pickLocation)}
                            </Location>
                            {returnDateOptions.length >= 2 && (
                              <DateOptionsRow isRTL={isRTL}>
                                <DateOptionLabel>
                                  {languageData?.booking_page_other_dates?.[webSettingData?.language] || "Other dates:"}
                                </DateOptionLabel>
                                {returnDateOptions.map((d) => {
                                  const dateStr = d.format("YYYY-MM-DD");
                                  const isActive =
                                    searchInfoStore?.returnDate &&
                                    dayjs(searchInfoStore.returnDate).format("YYYY-MM-DD") === dateStr;
                                  return (
                                    <DatePill
                                      key={dateStr}
                                      type="button"
                                      $themeColor={webSettingData?.buttoncolor}
                                      className={isActive ? "active" : ""}
                                      disabled={isDateSearching}
                                      onClick={() => handleReturnDateSelect(d)}
                                    >
                                      {formatBookingDate(d)}
                                    </DatePill>
                                  );
                                })}
                              </DateOptionsRow>
                            )}
                          </LocationAndDate>
                        </TripHeaderRight>
                      )}
                  </TripHeader>

                  <RoundTripDiscountNotice
                    tripType={
                      searchInfoStore?.tripType ||
                      (searchInfoStore?.returnDate ? "round_trip" : "")
                    }
                    fromName={
                      isReturnTripBooking
                        ? getLocationName(searchInfoStore?.dropLocation)
                        : getLocationName(searchInfoStore?.pickLocation)
                    }
                    toName={
                      isReturnTripBooking
                        ? getLocationName(searchInfoStore?.pickLocation)
                        : getLocationName(searchInfoStore?.dropLocation)
                    }
                    trips={tripsMatchingSearch(
                      Array.isArray(busLists) ? busLists : [],
                      {
                        pickLocationId: searchInfoStore?.pickLocation,
                        dropLocationId: searchInfoStore?.dropLocation,
                        journeyDate: searchInfoStore?.journeydate,
                      }
                    )}
                    currency={
                      languageData?.currency_code_display?.[
                        webSettingData?.language || "en"
                      ] ||
                      webSettingData?.currency_code ||
                      "EGP"
                    }
                    lang={webSettingData?.language || "en"}
                    languageData={languageData}
                    isRTL={isRTL}
                    requireDiscount
                    wide
                  />

                  <HorizontalFilter
                    rangeValue={rangeValue}
                    setRangeValue={setRangeValue}
                    busLists={busLists}
                    setFilterBus={setFilterBus}
                  />

                  <BookingBody isRTL={isRTL}>

                    <RightSide isRTL={isRTL}>
                      {/* Status message for return trip booking */}
                      {isReturnTripBooking && (() => {
                        const departureBookingInfo = JSON.parse(localStorage.getItem("departureBookingInfo") || "null");
                        const requiredSeats = departureBookingInfo?.totalseat || 0;

                        return (
                          <div style={{
                            marginBottom: '15px',
                            textAlign: 'center',
                            padding: '10px',
                            backgroundColor: '#e8f5e8',
                            border: '1px solid #4caf50',
                            borderRadius: '5px',
                            color: '#2e7d32'
                          }}>
                            <strong>
                              {languageData?.booking_page_departure_trip_booked_success?.[webSettingData?.language] || "✓ Departure trip seats selected successfully!"}
                            </strong>
                            <br />
                            <span style={{ fontSize: '14px' }}>
                              {languageData?.booking_page_select_return_trip_below?.[webSettingData?.language] || "Please select your return trip below"}
                            </span>
                            <br />
                            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#1976d2' }}>
                              {(languageData?.booking_page_required_seats_template?.[webSettingData?.language] || "Required: {seats} seat{plural} (must match departure trip)")
                                .replace("{seats}", requiredSeats)
                                .replace("{plural}", requiredSeats !== 1 ? (languageData?.checkout_page_seat_plural?.[webSettingData?.language] || "s") : "")}
                            </span>
                          </div>
                        );
                      })()}


                      <BusesFoundHeader
                        $themeColor={webSettingData?.buttoncolor}
                        $isRTL={isRTL}
                      >
                        <FaBus
                          className="buses-found-icon"
                          aria-hidden
                        />
                        <span className="buses-found-count">
                          {filterBus?.length ?? 0}
                        </span>
                        <span className="buses-found-label">
                          {
                            languageData
                              ?.booking_page_card_title_buses_found[
                                webSettingData?.language
                              ]
                          }
                        </span>
                      </BusesFoundHeader>


                      {isLoading || isSearching || isDateSearching ? (
                        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '300px', flexDirection: 'column' }}>
                          <div style={{ width: 280, maxWidth: '90vw', height: 280 }}>
                            {busAnimation && typeof busAnimation === "object" ? (
                              <Lottie
                                animationData={busAnimation}
                                loop
                                style={{ width: "100%", height: "100%" }}
                                aria-hidden
                              />
                            ) : (
                              <Spinner />
                            )}
                          </div>
                          <h4 style={{ marginTop: 16, color: '#555', textAlign: 'center' }}>
                            {languageData?.booking_page_searching_buses?.[webSettingData?.language] || "Searching for the best buses..."}
                          </h4>
                        </div>
                      ) : filterBus?.length > 0 ? (
                        <>
                          {filterBus?.map((item, index) => (
                            <React.Fragment key={item.id}>
                              <BusName
                                tripData={item}
                                fleet={fleet}
                                isSeatPanelOpen={
                                  activeSeatTripId === getTripPanelId(item)
                                }
                                onSeatPanelToggle={handleSeatPanelToggle}
                              />
                              {(index + 1) % 2 === 0 && ticketAds.length > 0 && (
                                <InFeedAds ads={ticketAds} />
                              )}
                            </React.Fragment>
                          ))}
                        </>
                      ) : (
                        <>
                          {busLists && Array.isArray(busLists) && busLists.length > 0 ? (
                            <NotFound>
                              {languageData?.booking_page_no_trips_found?.[webSettingData?.language] ||
                                "No trips found matching your current filters. Please adjust your search criteria."}
                            </NotFound>
                          ) : (
                            <NotFound>
                              {languageData?.booking_page_holiday_message?.[webSettingData?.language] ||
                                "Holiday for all trips! No trips found for the selected date and route."}
                            </NotFound>
                          )}
                        </>
                      )}
                    </RightSide>
                  </BookingBody>

                </>
              )}
            </InnerContainer>
          </Container>

          {/* end card section */}
        </Layout>
      )}
    </div>
  );
};

export default Booking;
