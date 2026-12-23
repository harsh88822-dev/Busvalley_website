import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import { useEffect, useState, useMemo, useCallback, memo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router-dom";
import { toast } from "react-toastify";
import Lottie from "lottie-react";
import "react-date-picker/dist/DatePicker.css";
import "react-calendar/dist/Calendar.css";
import { FaBus, FaCalendarAlt, FaSearch, FaExchangeAlt } from "react-icons/fa";
import busAnimation from "../../../assets/Movie time animation.json";
import { useRTLContext } from "../../RTLProvider";
import ThemeSelect from "../ThemeSelect";
import localLanguageData from "../../../lib/lang.config.json";
import {
  addBusName,
  addError,
  clearBusSearchError,
  regularBookingInformation,
  SearchInfoStore,
  updateFareSummery,
} from "../../../redux/action/busAction.js";
import { releaseIncompleteBookingHolds } from "../../../helpers/activeBooking.js";
import { isNetworkFetchError } from "../../../helpers/isNetworkFetchError.js";
import {
  locationOptionLabel,
  locationSearchBlob,
} from "../../../helpers/locationSearch.js";
import {
  clearRoundTripDraftKeys,
  prepareNewSearchCache,
} from "../../../helpers/appCache.js";
import {
  fetchLocationsCatalog,
  locationDisplayName,
  postTriplist,
} from "../../../helpers/placesApi.js";
import {
  RETURN_LATER_TRIP_TYPE,
  isReturnLaterTripType,
} from "../../../helpers/returnLater.js";
import {
  isRoundTripSearchType,
  tripListMatchesRoute,
  tripsMatchingSearch,
} from "../../../helpers/roundTripDiscountNotice.js";
import RoundTripDiscountNotice from "../RoundTripDiscountNotice";
import {
  BookingPageDate,
  BookingPageExchangePhoto,
  BookingPageInnerForm,
  BookingPageJourneyDate,
  BookingPageLocation,
  BookingPageReturnDate,
  Segment,
  SegmentBody,
  SegmentContent,
  SegmentIcon,
  SegmentLabel,
  Form,
  InnerForm,
  ExchangePhoto,
  Calendar,
  SearchFormDatePickerShell,
  SearchBtnArea,
  SearchBtn,
  SearchOverlay,
  TripTypeRow,
  TripTypeLabel,
  TripTypeOption,
} from "./SearchFrom.styles.js";

dayjs.extend(customParseFormat);

// Utility to robustly parse dates in all browsers (including Safari)
const parseDate = (dateStr) => {
  if (!dateStr) return null;
  // Safely check if already a Date object
  if (Object.prototype.toString.call(dateStr) === "[object Date]")
    return dateStr;
  // Try ISO first
  let isoDate = new Date(dateStr);
  if (!isNaN(isoDate)) return isoDate;
  // Try dayjs fallback for other formats
  const dayjsDate = dayjs(
    dateStr,
    ["YYYY-MM-DD", "DD/MM/YYYY", "D/M/YYYY", "MM/DD/YYYY", "DD-MM-YYYY"],
    true
  );
  return dayjsDate.isValid() ? dayjsDate.toDate() : null;
};

const SearchForm = memo(({ locationRef, searchInfo, setFilterBus }) => {
  const { isRTL } = useRTLContext();
  const { webSettingData, busLists: existingTrips } = useSelector(
    (state) => state.busLists
  );
  const lang = webSettingData?.language || "en";
  const getSearchLabel = (key, fallback) =>
    localLanguageData?.[key]?.[lang] || fallback;

  // Sort location options alphabetically using the active language locale
  const sortLocations = useCallback((locs) => {
    const locale = lang === "ar" ? "ar" : "en";
    return [...locs].sort((a, b) =>
      String(a.label ?? "").localeCompare(String(b.label ?? ""), locale, {
        sensitivity: "base",
      })
    );
  }, [lang]);
  const [location, setLocation] = useState([]);
  const [journyStartDate, setJournyStartDate] = useState(new window.Date());
  const [journyReturnDate, setJournyReturnDate] = useState("");
  const [searching, setSearching] = useState(false);
  const initialTripType = isReturnLaterTripType(searchInfo?.tripType)
    ? RETURN_LATER_TRIP_TYPE
    : searchInfo?.returnDate &&
      searchInfo?.returnDate !== "" &&
      searchInfo?.returnDate !== "NaN-NaN-NaN"
      ? "round_trip"
      : searchInfo?.tripType === "round_trip"
        ? "round_trip"
        : "one_way";
  const [tripType, setTripType] = useState(initialTripType);
  const [discountPreview, setDiscountPreview] = useState({
    key: "",
    trips: null,
  });
  const history = useHistory();
  const dispatch = useDispatch();
  const originalRoundTripRoute = useMemo(() => {
    try {
      const first = JSON.parse(
        localStorage.getItem("returnFirstJourneyInfo") || "null"
      );
      if (first?.pickLocation && first?.dropLocation) return first;
    } catch {
      return null;
    }
    return null;
  }, [searchInfo?.pickLocation, searchInfo?.dropLocation, searchInfo?.journeydate]);

  const themeColor = webSettingData?.buttoncolor || "#1e40af";
  const showReturnDate = tripType === "round_trip";

  // Booking dates always use Western numerals and dd/mm/yyyy, even when UI is Arabic.
  const datePickerLocale = "en-GB";

  const dayDatePlaceholder = getSearchLabel("search_form_date_placeholder_day", "dd");
  const monthDatePlaceholder = getSearchLabel("search_form_date_placeholder_month", "mm");
  const yearDatePlaceholder = getSearchLabel("search_form_date_placeholder_year", "yyyy");

  const reloadSubmit = async (info) => {
    dispatch(clearBusSearchError());

    // Clear incomplete round-trip draft when refetching same search
    clearRoundTripDraftKeys();

    const journeyDateISO = dayjs(info?.journeydate).isValid()
      ? dayjs(info?.journeydate).format("YYYY-MM-DD")
      : "";
    if (!info?.pickLocation || !info?.dropLocation || !journeyDateISO) {
      return;
    }

    const infoTripType = isReturnLaterTripType(info?.tripType)
      ? RETURN_LATER_TRIP_TYPE
      : info?.tripType === "round_trip" ||
        (info?.returnDate &&
          info.returnDate !== "" &&
          info.returnDate !== "NaN-NaN-NaN")
        ? "round_trip"
        : "one_way";
    const returnDateISO =
      infoTripType === "round_trip" &&
      info?.returnDate &&
      info?.returnDate !== "NaN-NaN-NaN" &&
      dayjs(info?.returnDate).isValid()
        ? dayjs(info?.returnDate).format("YYYY-MM-DD")
        : "";

    const searchInfo = {
      pickLocation: info?.pickLocation,
      dropLocation: info?.dropLocation,
      pickLocationName: info?.pickLocationName,
      dropLocationName: info?.dropLocationName,
      journeydate: journeyDateISO,
      returnDate: returnDateISO,
      tripType: infoTripType,
    };

    dispatch(SearchInfoStore(searchInfo));

    const { ok, data } = await postTriplist({
      pickLocationId: info?.pickLocation,
      dropLocationId: info?.dropLocation,
      journeyDate: journeyDateISO,
      returnDate: returnDateISO || undefined,
      lang,
    });

    if (ok) {
      const trips = Array.isArray(data) ? data : [];
      dispatch(addBusName(trips));
      setFilterBus(trips);
      if (trips.length > 0) {
        dispatch(clearBusSearchError());
      }
    } else {
      dispatch(addBusName([]));
      setFilterBus([]);
    }
  };

  useEffect(() => {
    // Only re-run a saved search — not the empty placeholder object from Booking
    if (searchInfo?.pickLocation && searchInfo?.dropLocation && searchInfo?.journeydate) {
      if (searchInfo?.journeydate) {
        setJournyStartDate(parseDate(searchInfo?.journeydate));
      }

      if (searchInfo?.returnDate === "NaN-NaN-NaN") {
      } else if (searchInfo?.returnDate) {
        setJournyReturnDate(parseDate(searchInfo?.returnDate));
      }

      if (!Array.isArray(existingTrips) || existingTrips.length === 0) {
        reloadSubmit(searchInfo);
      }
    }
  }, []);

  const toLocationOption = useCallback(
    (item) => ({
      id: item?.id,
      label: locationDisplayName(item),
      name: locationDisplayName(item),
      name_ar: item?.name_ar,
      name_en: item?.name_en,
    }),
    []
  );

  const locationData = useCallback(async () => {
    try {
      if (!process.env.REACT_APP_API_MODULE_DOMAIN) {
        toast.error(
          localLanguageData?.api_configuration_error?.[lang] ||
            "API configuration error. Please contact support."
        );
        return;
      }

      const rows = await fetchLocationsCatalog(lang);

      if (Array.isArray(rows) && rows.length > 0) {
        setLocation(rows);

        const locations = sortLocations(rows.map(toLocationOption));

        setPickLocation(locations);
        setDropLocation(locations);
      } else {
        toast.error(
          localLanguageData?.location_data_load_failed_error?.[lang] ||
            "Failed to load location data. Please refresh the page."
        );
      }
    } catch (error) {
      if (isNetworkFetchError(error)) {
        toast.error(
          localLanguageData?.payment_network_error?.[lang] ||
            "Network error. Please check your internet connection and try again."
        );
      } else if (String(error?.message || "").includes("HTTP error")) {
        toast.error(
          localLanguageData?.common_server_error_try_later?.[lang] ||
            "Server error. Please try again later."
        );
      } else {
        toast.error(
          localLanguageData?.location_data_load_failed_error?.[lang] ||
            "Failed to load location data. Please refresh the page."
        );
      }
    }
  }, [lang, sortLocations, toLocationOption]);

  // Memoize locations array to prevent unnecessary recalculations
  const toSelectOptions = useCallback(
    (items) =>
      items
        .map((item) => ({
          value: String(item.id),
          label: locationOptionLabel(item),
          searchText: locationSearchBlob(item),
          dir: lang === "ar" ? "rtl" : "ltr",
        }))
        .sort((a, b) =>
          a.label.localeCompare(b.label, lang === "ar" ? "ar" : "en", {
            sensitivity: "base",
          })
        ),
    [lang]
  );

  const locations = useMemo(() => {
    if (!location || !Array.isArray(location)) return [];
    return sortLocations(location.map(toLocationOption));
  }, [location, sortLocations, toLocationOption]);


  const [values, setValues] = useState({
    drop_location: searchInfo?.dropLocation,
    pick_location: searchInfo?.pickLocation,
  });

  const [pickLocation, setPickLocation] = useState([]);
  const [dropLocation, setDropLocation] = useState([]);

  useEffect(() => {
    if (!searchInfo?.pickLocation && !searchInfo?.dropLocation) return;
    setValues((prev) => ({
      ...prev,
      drop_location: searchInfo?.dropLocation ?? prev.drop_location,
      pick_location: searchInfo?.pickLocation ?? prev.pick_location,
    }));
  }, [searchInfo?.dropLocation, searchInfo?.pickLocation]);

  const formJourneyDateISO = useMemo(() => {
    if (!journyStartDate || !dayjs(journyStartDate).isValid()) return "";
    return dayjs(journyStartDate).format("YYYY-MM-DD");
  }, [journyStartDate]);

  const discountPreviewPickId =
    originalRoundTripRoute?.pickLocation || values.pick_location || "";
  const discountPreviewDropId =
    originalRoundTripRoute?.dropLocation || values.drop_location || "";
  const discountPreviewDate =
    originalRoundTripRoute?.journeydate &&
    dayjs(originalRoundTripRoute.journeydate).isValid()
      ? dayjs(originalRoundTripRoute.journeydate).format("YYYY-MM-DD")
      : formJourneyDateISO;
  const discountPreviewKey =
    discountPreviewPickId && discountPreviewDropId && discountPreviewDate
      ? `${discountPreviewPickId}|${discountPreviewDropId}|${discountPreviewDate}`
      : "";

  // Load this route and date so the notice percent and amount follow the search.
  useEffect(() => {
    if (!isRoundTripSearchType(tripType)) {
      setDiscountPreview({ key: "", trips: null });
      return undefined;
    }
    if (!discountPreviewKey) {
      setDiscountPreview({ key: "", trips: null });
      return undefined;
    }

    const searchedDate = searchInfo?.journeydate
      ? dayjs(searchInfo.journeydate).isValid()
        ? dayjs(searchInfo.journeydate).format("YYYY-MM-DD")
        : String(searchInfo.journeydate).split(" ")[0]
      : "";
    const canReuseSearchTrips =
      !searching &&
      !originalRoundTripRoute?.pickLocation &&
      Array.isArray(existingTrips) &&
      tripListMatchesRoute({
        trips: existingTrips,
        pickLocationId: discountPreviewPickId,
        dropLocationId: discountPreviewDropId,
        journeyDate: discountPreviewDate,
        searchedDate,
      }) &&
      String(searchInfo?.pickLocation || "") === String(discountPreviewPickId) &&
      String(searchInfo?.dropLocation || "") === String(discountPreviewDropId);

    if (canReuseSearchTrips) {
      setDiscountPreview({
        key: discountPreviewKey,
        trips: tripsMatchingSearch(existingTrips, {
          pickLocationId: discountPreviewPickId,
          dropLocationId: discountPreviewDropId,
          journeyDate: discountPreviewDate,
        }),
      });
      return undefined;
    }

    if (searching) return undefined;

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const { ok, data } = await postTriplist({
          pickLocationId: discountPreviewPickId,
          dropLocationId: discountPreviewDropId,
          journeyDate: discountPreviewDate,
          lang,
        });
        if (cancelled) return;
        setDiscountPreview({
          key: discountPreviewKey,
          trips: tripsMatchingSearch(ok && Array.isArray(data) ? data : [], {
            pickLocationId: discountPreviewPickId,
            dropLocationId: discountPreviewDropId,
            journeyDate: discountPreviewDate,
          }),
        });
      } catch {
        if (!cancelled) {
          setDiscountPreview({ key: discountPreviewKey, trips: [] });
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    discountPreviewDate,
    discountPreviewDropId,
    discountPreviewKey,
    discountPreviewPickId,
    existingTrips,
    lang,
    originalRoundTripRoute?.pickLocation,
    searchInfo?.dropLocation,
    searchInfo?.journeydate,
    searchInfo?.pickLocation,
    searching,
    tripType,
  ]);

  useEffect(() => {
    locationData();
    return () => {
      setLocation([]);
    };
  }, [locationData]);

  // After language-driven location refetch, refresh display names for selected IDs.
  useEffect(() => {
    if (!Array.isArray(location) || location.length === 0) return;
    const pick = location.find(
      (item) => String(item.id) === String(values.pick_location || searchInfo?.pickLocation)
    );
    const drop = location.find(
      (item) => String(item.id) === String(values.drop_location || searchInfo?.dropLocation)
    );
    if (!pick && !drop) return;

    const nextPickName = locationDisplayName(pick);
    const nextDropName = locationDisplayName(drop);
    if (
      nextPickName === searchInfo?.pickLocationName &&
      nextDropName === searchInfo?.dropLocationName
    ) {
      return;
    }
    if (!searchInfo?.pickLocation && !searchInfo?.dropLocation) return;

    const nextInfo = {
      ...searchInfo,
      pickLocationName: nextPickName || searchInfo?.pickLocationName,
      dropLocationName: nextDropName || searchInfo?.dropLocationName,
    };
    dispatch(SearchInfoStore(nextInfo));
    try {
      localStorage.setItem("searchInfo", JSON.stringify(nextInfo));
    } catch {
      // ignore
    }
  }, [location, lang]);

  const handleBoardingChange = useCallback((nextId) => {
    setValues((prev) => ({ ...prev, pick_location: nextId || "" }));
    setDropLocation(
      sortLocations(
        location
          .filter((item) => !nextId || String(item.id) !== String(nextId))
          .map(toLocationOption)
      )
    );
  }, [location, sortLocations, toLocationOption]);

  const handleDroppingChange = useCallback((nextId) => {
    setValues((prev) => ({ ...prev, drop_location: nextId || "" }));
    setPickLocation(
      sortLocations(
        location
          .filter((item) => !nextId || String(item.id) !== String(nextId))
          .map(toLocationOption)
      )
    );
  }, [location, sortLocations, toLocationOption]);

  // Swap handler for locations
  const handleSwapLocations = useCallback(() => {
    setValues((prev) => ({
      ...prev,
      pick_location: prev.drop_location,
      drop_location: prev.pick_location,
    }));

    // Update pickLocation and dropLocation options if you filter them based on selection
    if (location && Array.isArray(location)) {
      const newPick = location
        .filter((item) => !values.pick_location || String(item.id) !== String(values.pick_location))
        .map(toLocationOption);
      const newDrop = location
        .filter((item) => !values.drop_location || String(item.id) !== String(values.drop_location))
        .map(toLocationOption);
      setPickLocation(newPick);
      setDropLocation(newDrop);
    }
  }, [location, values, toLocationOption]);

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault();

    await releaseIncompleteBookingHolds();

    dispatch(clearBusSearchError());
    dispatch(regularBookingInformation(" "));
    dispatch(updateFareSummery(null));

    prepareNewSearchCache();

    const locList = Array.isArray(location) ? location : [];
    const pickLocation = locList.find(
      (item) => String(item.id) === String(values.pick_location)
    );
    const dropLocation = locList.find(
      (item) => String(item.id) === String(values.drop_location)
    );

    // Validation checks
    if (!pickLocation?.id && !dropLocation?.id) {
      toast.error(
        localLanguageData?.search_form_error_select_both[webSettingData?.language] ||
        "Please select both pickup and destination locations"
      );
      return;
    } else if (pickLocation?.id === dropLocation?.id) {
      toast.error(
        localLanguageData?.search_form_error_same_location[
        webSettingData?.language
        ] || "Pickup and destination cannot be the same"
      );
      return;
    } else if (!pickLocation?.id) {
      toast.error(
        localLanguageData?.search_form_error_select_pickup[
        webSettingData?.language
        ] || "Please select pickup location"
      );
      return;
    } else if (!dropLocation?.id) {
      toast.error(
        localLanguageData?.search_form_error_select_destination[
        webSettingData?.language
        ] || "Please select destination location"
      );
      return;
    } else if (!journyStartDate) {
      toast.error(
        localLanguageData?.search_form_error_select_date[webSettingData?.language] ||
        "Please select journey date"
      );
      return;
    }

    // Always use ISO format for dates
    const journeyDateISO = dayjs(journyStartDate).format("YYYY-MM-DD");
    const returnDateISO =
      tripType === "round_trip" && journyReturnDate
        ? dayjs(journyReturnDate).format("YYYY-MM-DD")
        : "";

    if (tripType === "round_trip" && !returnDateISO) {
      toast.error(
        localLanguageData?.search_form_error_select_date?.[lang] ||
          "Please select return date"
      );
      return;
    }

    // Prepare search info — IDs for booking; localized names for display only
    const searchInfo = {
      pickLocation: pickLocation?.id,
      dropLocation: dropLocation?.id,
      pickLocationName: locationDisplayName(pickLocation),
      dropLocationName: locationDisplayName(dropLocation),
      journeydate: journeyDateISO,
      returnDate: returnDateISO,
      tripType,
    };

    // Update search info in Redux and localStorage
    dispatch(SearchInfoStore(searchInfo));
    localStorage.setItem("searchInfo", JSON.stringify(searchInfo));
    // New OD search must not keep a previous route's coupon (e.g. SHARM10).
    try {
      const storedDiscount = JSON.parse(localStorage.getItem("discount") || "null");
      if (storedDiscount && storedDiscount.source !== "round_trip") {
        localStorage.removeItem("discount");
        window.dispatchEvent(new Event("discountUpdated"));
      }
    } catch {
      localStorage.removeItem("discount");
    }

    setSearching(true);
    try {
      if (!process.env.REACT_APP_API_MODULE_DOMAIN) {
        toast.error(
          localLanguageData?.api_configuration_error?.[lang] ||
            "API configuration error. Please contact support."
        );
        return;
      }

      const { ok, data, raw, response } = await postTriplist({
        pickLocationId: pickLocation?.id,
        dropLocationId: dropLocation?.id,
        journeyDate: journeyDateISO,
        returnDate: returnDateISO || undefined,
        lang,
      });

      if (!response?.ok) {
        throw new Error(`HTTP error! status: ${response?.status}`);
      }

      if (ok) {
        const trips = Array.isArray(data) ? data : [];
        dispatch(addBusName(trips));
        setFilterBus(trips);
        dispatch(clearBusSearchError());

        history.push("/booking");
      } else {
        dispatch(addBusName([]));
        setFilterBus([]);
        dispatch(
          addError({
            message:
              raw?.message ||
              localLanguageData?.search_form_error_no_buses?.[
                webSettingData?.language
              ] ||
              "No buses found for the selected route and date",
          })
        );
        toast.error(
          raw?.message ||
          localLanguageData?.search_form_error_no_buses[
          webSettingData?.language
          ] ||
          "No buses found for the selected route and date"
        );
        history.push("/booking");
      }
    } catch (error) {
      dispatch(addBusName([]));
      setFilterBus([]);

      // Show specific error messages based on error type
      if (error.message.includes("Failed to fetch")) {
        toast.error(
          localLanguageData?.payment_network_error?.[lang] ||
            "Network error. Please check your internet connection and try again."
        );
      } else if (error.message.includes("HTTP error")) {
        toast.error(
          localLanguageData?.common_server_error_try_later?.[lang] ||
            "Server error. Please try again later."
        );
      } else {
        toast.error(
          localLanguageData?.search_form_error_general[webSettingData?.language] ||
          "An error occurred while searching for buses. Please try again."
        );
      }
    } finally {
      setSearching(false);
    }
  }, [dispatch, history, journyReturnDate, journyStartDate, localLanguageData, lang, location, setFilterBus, values, webSettingData, tripType]);

  const handleTripTypeChange = useCallback((nextType) => {
    setTripType(nextType);
    if (nextType !== "round_trip") {
      setJournyReturnDate("");
    }
  }, []);

  return (
    <>
      <Form onSubmit={handleSubmit}>
        <TripTypeRow isRTL={isRTL}>
          <TripTypeLabel>
            {getSearchLabel("search_trip_type_label", "Trip type")}
          </TripTypeLabel>
          <TripTypeOption
            type="button"
            $active={tripType === "one_way"}
            $color={themeColor}
            onClick={() => handleTripTypeChange("one_way")}
          >
            {getSearchLabel("search_trip_type_one_way", "One way")}
          </TripTypeOption>
          <TripTypeOption
            type="button"
            $active={tripType === "round_trip"}
            $color={themeColor}
            onClick={() => handleTripTypeChange("round_trip")}
          >
            {getSearchLabel("search_trip_type_round_trip", "Round trip")}
          </TripTypeOption>
          <TripTypeOption
            type="button"
            $active={tripType === RETURN_LATER_TRIP_TYPE}
            $color={themeColor}
            onClick={() => handleTripTypeChange(RETURN_LATER_TRIP_TYPE)}
            title={getSearchLabel(
              "return_later_option_hint",
              "Pay for both legs now; choose return date after travel."
            )}
          >
            {getSearchLabel(
              "search_trip_type_return_later",
              "Round trip – return later"
            )}
          </TripTypeOption>
        </TripTypeRow>
        {isRoundTripSearchType(tripType) && !searchInfo ? (
          <RoundTripDiscountNotice
            tripType={tripType}
            fromName={
              locationDisplayName(
                location.find(
                  (item) =>
                    String(item.id) ===
                    String(
                      originalRoundTripRoute?.pickLocation ||
                        values.pick_location
                    )
                )
              ) ||
              originalRoundTripRoute?.pickLocationName ||
              ""
            }
            toName={
              locationDisplayName(
                location.find(
                  (item) =>
                    String(item.id) ===
                    String(
                      originalRoundTripRoute?.dropLocation ||
                        values.drop_location
                    )
                )
              ) ||
              originalRoundTripRoute?.dropLocationName ||
              ""
            }
            trips={
              discountPreview.key === discountPreviewKey
                ? tripsMatchingSearch(discountPreview.trips || [], {
                    pickLocationId: discountPreviewPickId,
                    dropLocationId: discountPreviewDropId,
                    journeyDate: discountPreviewDate,
                  })
                : null
            }
            currency={
              localLanguageData?.currency_code_display?.[lang] ||
              webSettingData?.currency_code ||
              "EGP"
            }
            lang={lang}
            languageData={localLanguageData}
            isRTL={isRTL}
          />
        ) : null}
        <InnerForm>
          {/* From Segment */}
          <Segment isRTL={isRTL}>
            <SegmentIcon><FaBus /></SegmentIcon>
            <SegmentContent>
              <SegmentLabel>{localLanguageData?.search_form_from_input?.[webSettingData?.language] || "From"}</SegmentLabel>
              <SegmentBody>
                <ThemeSelect
                  searchable
                  plain
                  isRTL={isRTL}
                  themeColor={themeColor}
                  name="pick-location"
                  placeholder={getSearchLabel("search_placeholder_origin", "Select Origin")}
                  options={toSelectOptions(pickLocation)}
                  value={values.pick_location ? String(values.pick_location) : ""}
                  onChange={handleBoardingChange}
                />
              </SegmentBody>
            </SegmentContent>

            <ExchangePhoto isRTL={isRTL} onClick={handleSwapLocations}>
              <FaExchangeAlt />
            </ExchangePhoto>
          </Segment>

          {/* To Segment */}
          <Segment isRTL={isRTL}>
            <SegmentIcon><FaBus /></SegmentIcon>
            <SegmentContent>
              <SegmentLabel>{localLanguageData?.search_form_to_input?.[webSettingData?.language] || "To"}</SegmentLabel>
              <SegmentBody>
                <ThemeSelect
                  searchable
                  plain
                  isRTL={isRTL}
                  themeColor={themeColor}
                  name="drop-location"
                  placeholder={getSearchLabel("search_placeholder_destination", "Select Destination")}
                  options={toSelectOptions(dropLocation)}
                  value={values.drop_location ? String(values.drop_location) : ""}
                  onChange={handleDroppingChange}
                />
              </SegmentBody>
            </SegmentContent>
          </Segment>

          {/* Date of Journey Segment */}
          <Segment $date isRTL={isRTL}>
            <SegmentIcon><FaCalendarAlt /></SegmentIcon>
            <SegmentContent>
              <SegmentLabel>{localLanguageData?.search_form_start_date?.[webSettingData?.language] || "Date of Journey"}</SegmentLabel>
              <SegmentBody>
                <SearchFormDatePickerShell>
                  <Calendar
                    onChange={setJournyStartDate}
                    value={journyStartDate}
                    clearIcon={null}
                    calendarIcon={null}
                    format="dd/MM/yyyy"
                    minDate={dayjs().toDate()}
                    locale={datePickerLocale}
                    calendarType="ISO 8601"
                    dayPlaceholder={dayDatePlaceholder}
                    monthPlaceholder={monthDatePlaceholder}
                    yearPlaceholder={yearDatePlaceholder}
                  />
                </SearchFormDatePickerShell>
              </SegmentBody>
            </SegmentContent>
          </Segment>

          {/* Return Date Segment — only for normal round trip (pick return now) */}
          {showReturnDate ? (
            <Segment $date isRTL={isRTL}>
              <SegmentIcon><FaCalendarAlt /></SegmentIcon>
              <SegmentContent>
                <SegmentLabel>{localLanguageData?.search_form_retrurn_date?.[webSettingData?.language] || "Return Date"}</SegmentLabel>
                <SegmentBody>
                  <SearchFormDatePickerShell>
                    <Calendar
                      onChange={setJournyReturnDate}
                      value={journyReturnDate}
                      clearIcon={null}
                      calendarIcon={null}
                      format="dd/MM/yyyy"
                      calendarType="ISO 8601"
                      minDate={journyStartDate}
                      dayPlaceholder={dayDatePlaceholder}
                      monthPlaceholder={monthDatePlaceholder}
                      yearPlaceholder={yearDatePlaceholder}
                      locale={datePickerLocale}
                    />
                  </SearchFormDatePickerShell>
                </SegmentBody>
              </SegmentContent>
            </Segment>
          ) : null}

          {/* Search Button Area (Overlapping) */}
          <SearchBtnArea>
            <SearchBtn
              type="submit"
              disabled={searching}
              searchbtnbgcolor={webSettingData?.buttoncolor}
              searchbtnbghvcolor={webSettingData?.buttoncolorhover}
            >
              <FaSearch size={18} />
              {searching
                ? (localLanguageData?.booking_page_searching_buses?.[webSettingData?.language] || "Searching...")
                : (localLanguageData?.search_form_button?.[webSettingData?.language] || "find tickets")}
            </SearchBtn>
          </SearchBtnArea>
        </InnerForm>
      </Form>
      {searching ? (
        <SearchOverlay role="status" aria-live="polite">
          <div>
            <Lottie animationData={busAnimation} loop style={{ width: 220, height: 180 }} aria-hidden />
            <h4>
              {localLanguageData?.booking_page_searching_buses?.[webSettingData?.language] || "Searching for the best buses..."}
            </h4>
          </div>
        </SearchOverlay>
      ) : null}
    </>
  );
});

SearchForm.displayName = 'SearchForm';

export default SearchForm;
