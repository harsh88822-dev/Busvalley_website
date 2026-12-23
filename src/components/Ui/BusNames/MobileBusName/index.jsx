import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { busType, localizedTripLabel } from "../../../../helpers.js";
import languageData from "../../../../lib/lang.config.json";
import { useRTLContext } from "../../../../components/RTLProvider";
import BookingPolicies from "../../BookingPolicies";
import BusPhoto from "../../BusPhoto/BusPhoto.jsx";
import BusSeat from "../../BusSeat/index.jsx";
import Reviews from "../../Reviews/index.jsx";
import { FaShieldAlt, FaMapMarkerAlt, FaStar, FaCamera, FaCommentAlt, FaSuitcaseRolling } from "react-icons/fa";
import { getTripListingFare } from "../../../../helpers/seatPricing.js";
import {
  buildRoundTripDiscountTripLine,
  isRoundTripSearchType,
} from "../../../../helpers/roundTripDiscountNotice.js";
import {
  hasLuggageService,
  getDisplayTripSeatCount,
  shouldShowDisplayTripSeatCount,
} from "../../../../helpers/bookingJourney.js";
import { fetchLocationsCatalog } from "../../../../helpers/placesApi.js";
import {
  MobileView,
  MobileCard,
  PromoBanner,
  CardMainContent,
  TopRow,
  TimeContainer,
  TimeText,
  PriceContainer,
  CurrentPrice,
  OriginalPrice,
  RoundTripSaving,
  SubRow,
  DurationText,
  SeatsText,
  TripMeta,
  MidRow,
  OperatorContainer,
  OperatorName,
  BusType as StyledBusType,
  RatingBoxContainer,
  RatingBadge,
  RatingCount,
  TagsRow,
  FeatureTag,
  ActionLinksRow,
  ActionLink,
  FooterRow,
  FooterPromoText,
  BookNowBtnSmall
} from "./MobileBusName.styles.js";

const MobileBusName = ({ tripData, fleet }) => {
  const { webSettingData, searchInfoStore } = useSelector(
    (state) => state.busLists
  );
  const strings = languageData;
  const lang = webSettingData?.language || "en";
  const { isRTL } = useRTLContext();
  const [location, setLocation] = useState([]);
  const [viewSeats, setViewSeats] = useState(false);
  const [reveiw, setReveiw] = useState(false);
  const [viewBusPhoto, setViewBusPhoto] = useState(false);
  const [showBookingPolicies, setShowBookingPolicies] = useState(false);
  const [pickstandSeatCount, setPickstandSeatCount] = useState(null);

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
        if (!cancelled) setLocation(rows);
      })
      .catch(() => {
        if (!cancelled) setLocation([]);
      });
    return () => {
      cancelled = true;
    };
  }, [lang]);

  const handleAction = (setter) => {
    setViewSeats(false);
    setViewBusPhoto(false);
    setReveiw(false);
    setShowBookingPolicies(false);
    setter((prev) => !prev);
  };

  const handleBooking = () => {
    handleAction(setViewSeats);

    // Store booking info like in desktop version
    const bookingInfo = {
      trip_id: tripData.trip_id,
      subtripId: tripData.subtripId,
      vehicle_id: tripData.vehicle_id,
      cseat: String(tripData.child_seat),
      spseat: String(tripData.special_seat),
    };
    localStorage.setItem("bookingInfo", JSON.stringify(bookingInfo));
  };

  useEffect(() => {
    if (!viewSeats) {
      setPickstandSeatCount(null);
    }
  }, [viewSeats]);

  const getStartTime = () => tripData?.pickup_points?.length ? tripData.pickup_points[0].time : tripData?.start_time;
  const getEndTime = () => tripData?.drop_points?.length ? tripData.drop_points[0].time : tripData?.end_time;
  const showSeatCount = shouldShowDisplayTripSeatCount(
    tripData,
    pickstandSeatCount
  );
  const tripSeatCount = getDisplayTripSeatCount(tripData, pickstandSeatCount);

  const tripDistance = tripData?.distance || tripData?.trip_distance;
  const journeyHours = tripData?.journey_hour || tripData?.trip_journey_hour;
  const kmLabel =
    strings?.booking_page_km?.[lang] || "Km";
  const hourLabel =
    strings?.booking_page_hour_abbr?.[lang] || "hr";

  return (
    <MobileView isRTL={isRTL}>
      <MobileCard isRTL={isRTL}>
        {/* Placeholder for Promo Banner */}
        {tripData?.exclusiveDiscount && (
          <PromoBanner isRTL={isRTL}>
            {strings?.mobile_bus_name_exclusive_discount?.[lang] || "Exclusive 25% OFF"}
          </PromoBanner>
        )}

        <CardMainContent>
          <TopRow>
            <TimeContainer>
              <TimeText>
                {getStartTime()} <span className="separator">{"—"}</span> {getEndTime()}
              </TimeText>
            </TimeContainer>

            <PriceContainer>
              {tripData.adult_fair_original && (
                <OriginalPrice>{webSettingData?.currency_symbol}{tripData.adult_fair_original}</OriginalPrice>
              )}
              <CurrentPrice>
                {strings?.currency_code_display?.[lang] || webSettingData?.currency_symbol || "EGP"}{getTripListingFare(tripData)}
              </CurrentPrice>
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
            </PriceContainer>
          </TopRow>

          <SubRow>
            <DurationText>
              {journeyHours} {hourLabel}
              {tripDistance && ` • ${tripDistance} ${kmLabel}`}
            </DurationText>
            <TripMeta>
              {showSeatCount && (
                <SeatsText>
                  {tripSeatCount}{" "}
                  {strings?.booking_page_seats_label?.[lang] || "Seats"}
                </SeatsText>
              )}
            </TripMeta>
          </SubRow>

          <MidRow>
            <OperatorContainer>
              <OperatorName>
                {tripData?.companyName} <FaMapMarkerAlt />
              </OperatorName>
              <StyledBusType>
                {localizedTripLabel(tripData.trip_bus_types, lang)}
              </StyledBusType>
            </OperatorContainer>

            <RatingBoxContainer>
              <RatingBadge>
                <FaStar size={10} /> {tripData?.rating || "4.5"}
              </RatingBadge>
              <RatingCount>{tripData?.totalbooking || "100+"}</RatingCount>
            </RatingBoxContainer>
          </MidRow>

          {hasLuggageService(tripData) && (
          <TagsRow>
            <FeatureTag>
              <FaSuitcaseRolling size={11} aria-hidden />
              {strings?.booking_page_luggage_service_short?.[lang] || "Luggage"}
            </FeatureTag>
          </TagsRow>
          )}

          <ActionLinksRow>
            <ActionLink onClick={() => handleAction(setViewBusPhoto)} className={viewBusPhoto ? 'active' : ''}>
              <FaCamera />
              {strings?.booking_page_card_bus_photos_btn?.[lang] || "Photos"}
            </ActionLink>
            <ActionLink onClick={() => handleAction(setReveiw)} className={reveiw ? 'active' : ''}>
              <FaCommentAlt />
              {strings?.booking_page_card_reviews_btn?.[lang] || "Reviews"}
            </ActionLink>
            <ActionLink onClick={() => handleAction(setShowBookingPolicies)} className={showBookingPolicies ? 'active' : ''}>
              <FaShieldAlt />
              {strings?.booking_page_card_booking_policies_btn?.[lang] || "Policies"}
            </ActionLink>
          </ActionLinksRow>

        </CardMainContent>

        <FooterRow>
          <FooterPromoText>
            {strings?.booking_page_safe_comfortable_journey?.[lang] || "Safe & Comfortable Journey"}
          </FooterPromoText>
          <BookNowBtnSmall
            onClick={handleBooking}
            btnbgcolor={webSettingData?.buttoncolor}
            btntextcolor={webSettingData?.buttontextcolor}
          >
            {strings?.booking_page_card_book_btn?.[lang] || "Book"}
          </BookNowBtnSmall>
        </FooterRow>

      </MobileCard>

      {/* Expandable Sections */}
      {viewSeats && (
        <BusSeat
          tripData={tripData}
          onPickstandSeatCountChange={setPickstandSeatCount}
        />
      )}
      {viewBusPhoto && <BusPhoto singleBusPhoto={busImages} />}
      {reveiw && (
        <Reviews id={tripData?.subtripId} webSettingData={webSettingData} />
      )}
      {showBookingPolicies && <BookingPolicies tripData={tripData} />}
    </MobileView>
  );
};

export default MobileBusName;
