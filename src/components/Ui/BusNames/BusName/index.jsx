import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { busType, localizedTripLabel } from "../../../../helpers";
import {
  getDisplayTripSeatCount,
  shouldShowDisplayTripSeatCount,
  hasLuggageService,
} from "../../../../helpers/bookingJourney";
import languageData from "../../../../lib/lang.config.json";
import { useRTLContext } from "../../../RTLProvider";
import BookingPolicies from "../../BookingPolicies";
import BusPhoto from "../../BusPhoto/BusPhoto.jsx";
import BusSeat from "../../BusSeat/index.jsx";
import Reviews from "../../Reviews/";
import {
  BookingBtn,
  CardWrapper,
  SingleCard,
  CardMainContent,
  BrandSection,
  CompanyBrand,
  TimelineSection,
  TimeBlock,
  RouteVisual,
  StatsSection,
  RatingBadge,
  SeatsLeft,
  PriceCTASection,
  RoundTripSaving,
  CardFooter,
  UtilityLinks,
  UtilityLink,
  BusTypeBadge,
  TripCategoryBadge,
  SafetyMessage,
} from "./BusName.styles.js";
import {
  FaCamera,
  FaCommentAlt,
  FaShieldAlt,
  FaChair,
  FaStar,
  FaSun,
  FaMoon
} from "react-icons/fa";
import { getTripListingFare } from "../../../../helpers/seatPricing.js";
import {
  buildRoundTripDiscountTripLine,
  isRoundTripSearchType,
} from "../../../../helpers/roundTripDiscountNotice.js";
import {
  fetchLocationsCatalog,
  locationDisplayName,
} from "../../../../helpers/placesApi.js";
import LuggageIcon from "../../LuggageIcon/index.jsx";

const BusName = ({
  tripData,
  fleet,
  isSeatPanelOpen = false,
  onSeatPanelToggle,
}) => {
  const { isRTL } = useRTLContext();
  const { webSettingData, searchInfoStore } = useSelector(
    (state) => state.busLists
  );
  const strings = languageData;
  const lang = webSettingData?.language || "en";
  const [location, setLocation] = useState([]);
  const [showBusPhoto, setShowBusPhoto] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [showBookingPolicies, setShowBookingPolicies] = useState(false);
  const [pickstandSeatCount, setPickstandSeatCount] = useState(null);
  const showBusSeat = isSeatPanelOpen;
  const pickLocation = location.find(
    (item) => String(item?.id) === String(tripData?.pick_location_id)
  );
  const dropLocation = location.find(
    (item) => String(item?.id) === String(tripData?.drop_location_id)
  );

  const pickCityName =
    locationDisplayName(pickLocation) ||
    tripData?.pickup_points?.[0]?.stand_name ||
    tripData?.pickup_points?.[0]?.place ||
    tripData?.pick_location_name ||
    "";
  const dropCityName =
    locationDisplayName(dropLocation) ||
    tripData?.drop_points?.[0]?.stand_name ||
    tripData?.drop_points?.[0]?.place ||
    tripData?.drop_location_name ||
    "";

  // Transform bus_images array to match the expected format
  const busImages =
    tripData?.bus_images?.map((imgUrl, index) => ({
      id: index,
      img_path: imgUrl,
    })) || [];

  useEffect(() => {
    let cancelled = false;
    fetchLocationsCatalog(lang)
      .then((rows) => {
        if (!cancelled && Array.isArray(rows)) setLocation(rows);
      })
      .catch((error) => {
        console.warn("BusName locations load failed", error);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const closeOtherPanels = (except = null) => {
    if (except !== "photo") setShowBusPhoto(false);
    if (except !== "review") setShowReview(false);
    if (except !== "policies") setShowBookingPolicies(false);
  };

  const showPhoto = () => {
    const opening = !showBusPhoto;
    closeOtherPanels("photo");
    setShowBusPhoto(opening);
    if (showBusSeat && onSeatPanelToggle) {
      onSeatPanelToggle(tripData);
    }
  };

  const handleShowReview = () => {
    const opening = !showReview;
    closeOtherPanels("review");
    setShowReview(opening);
    if (showBusSeat && onSeatPanelToggle) {
      onSeatPanelToggle(tripData);
    }
  };

  const handleShowBookingPolicies = () => {
    const opening = !showBookingPolicies;
    closeOtherPanels("policies");
    setShowBookingPolicies(opening);
    if (showBusSeat && onSeatPanelToggle) {
      onSeatPanelToggle(tripData);
    }
  };

  const showSeat = () => {
    closeOtherPanels();
    onSeatPanelToggle?.(tripData);
  };

  const getTimeIcon = (timeStr) => {
    if (!timeStr) return null;
    const isPM = timeStr.toLowerCase().includes('pm');
    return isPM ? (
      <FaMoon className="time-icon moon" />
    ) : (
      <FaSun className="time-icon sun" />
    );
  };

  const startTime = tripData?.pickup_points && tripData.pickup_points.length > 0
    ? tripData.pickup_points[0].time
    : tripData?.start_time;
    
  const endTime = tripData?.drop_points && tripData.drop_points.length > 0
    ? tripData.drop_points[0].time
    : tripData?.end_time;

  const tripDistance = tripData?.distance || tripData?.trip_distance;
  const journeyHours = tripData?.journey_hour || tripData?.trip_journey_hour;
  const kmLabel =
    strings?.booking_page_km?.[lang] || "Km";
  const hourLabel =
    strings?.booking_page_hour_abbr?.[lang] || "hr";

  useEffect(() => {
    if (!showBusSeat) {
      setPickstandSeatCount(null);
    }
  }, [showBusSeat]);

  const showSeatCount = shouldShowDisplayTripSeatCount(
    tripData,
    pickstandSeatCount
  );
  const tripSeatCount = getDisplayTripSeatCount(tripData, pickstandSeatCount);

  return (
    <CardWrapper>
      <SingleCard>
        <CardMainContent>
          <BrandSection>
            <CompanyBrand>
              {tripData.company_logo && (
                <img src={tripData.company_logo} alt={tripData?.companyName} />
              )}
              <h5>{tripData?.companyName}</h5>
            </CompanyBrand>
            <BusTypeBadge>{localizedTripLabel(tripData.trip_bus_types, lang)}</BusTypeBadge>
            <TripCategoryBadge bgColor={webSettingData?.buttoncolor}>
              {localizedTripLabel(tripData?.trip_category, lang)}
            </TripCategoryBadge>
            {hasLuggageService(tripData) && (
              <LuggageIcon
                inline
                size="sm"
                title={
                  strings?.booking_page_luggage_service_label?.[lang] ||
                  "Luggage service"
                }
                label={
                  strings?.booking_page_luggage_service_short?.[lang] ||
                  "Luggage"
                }
              />
            )}
          </BrandSection>

          <TimelineSection>
            <TimeBlock $isRTL={isRTL}>
              <span className="time">
                {startTime}
                {getTimeIcon(startTime)}
              </span>
              <span className="city">{pickCityName}</span>
            </TimeBlock>

            <RouteVisual>
              {tripDistance && (
                <span className="duration">
                  {tripDistance} {kmLabel}
                </span>
              )}
              <div className="line" />
              <span className="duration">
                {journeyHours} {hourLabel}
              </span>
            </RouteVisual>

            <TimeBlock align="right" $isRTL={isRTL}>
              <span className="time">
                {endTime}
                {getTimeIcon(endTime)}
              </span>
              <span className="city">{dropCityName}</span>
            </TimeBlock>
          </TimelineSection>

          <StatsSection>
            <RatingBadge>
              <FaStar size={12} /> {tripData?.rating || "4.5"}
            </RatingBadge>
            {showSeatCount && (
              <SeatsLeft low={tripSeatCount < 5}>
                {tripSeatCount}{" "}
                {
                  strings?.booking_page_card_title_seat_available?.[lang]
                }
              </SeatsLeft>
            )}
          </StatsSection>

          <PriceCTASection>
            <div className="price">
              <span>{strings?.currency_code_display?.[lang] || webSettingData?.currency_code || "EGP"}</span>
              {getTripListingFare(tripData)}
            </div>
            {isRoundTripSearchType(searchInfoStore?.tripType) ? (
              (() => {
                const line = buildRoundTripDiscountTripLine({
                  trip: tripData,
                  lang,
                  languageData: strings,
                  currency:
                    strings?.currency_code_display?.[lang] ||
                    webSettingData?.currency_code ||
                    "EGP",
                });
                return line ? <RoundTripSaving>{line}</RoundTripSaving> : null;
              })()
            ) : null}
            <BookingBtn
              onClick={showSeat}
              btnbgcolor={webSettingData?.buttoncolor}
              btnbghvcolor={webSettingData?.buttoncolorhover}
              btntextcolor={webSettingData?.buttontextcolor}
              isRTL={isRTL}
            >
              {strings?.booking_page_card_book_btn?.[lang]}
            </BookingBtn>
          </PriceCTASection>
        </CardMainContent>

        <CardFooter>
          <UtilityLinks>
            <UtilityLink onClick={showPhoto} className={showBusPhoto ? 'active' : ''}>
              <FaCamera size={14} />
              {strings?.booking_page_card_bus_photos_btn?.[lang]}
            </UtilityLink>
            <UtilityLink onClick={handleShowReview} className={showReview ? 'active' : ''}>
              <FaCommentAlt size={14} />
              {strings?.booking_page_card_reviews_btn?.[lang]}
            </UtilityLink>
            <UtilityLink onClick={handleShowBookingPolicies} className={showBookingPolicies ? 'active' : ''}>
              <FaShieldAlt size={14} />
              {strings?.booking_page_card_booking_policies_btn?.[lang]}
            </UtilityLink>
            <UtilityLink onClick={showSeat} className={showBusSeat ? 'active' : ''}>
              <FaChair size={14} />
              {strings?.booking_page_card_view_seats_btn?.[lang]}
            </UtilityLink>
          </UtilityLinks>

          <SafetyMessage>
            {strings?.booking_page_safe_comfortable_journey?.[lang] || "Safe & Comfortable Journey"} <FaShieldAlt color="#059669" size={12} />
          </SafetyMessage>
        </CardFooter>
      </SingleCard>

      {showBusPhoto && <BusPhoto singleBusPhoto={busImages} />}
      {showReview && (
        <Reviews id={tripData?.subtripId} webSettingData={webSettingData} />
      )}
      {showBookingPolicies && <BookingPolicies tripData={tripData} />}
      {showBusSeat && (
        <BusSeat
          key={`${tripData?.subtripId ?? tripData?.id}-${tripData?.journeydate ?? ""}`}
          tripData={tripData}
          onPickstandSeatCountChange={setPickstandSeatCount}
        />
      )}
    </CardWrapper>
  );
};

export default BusName;
