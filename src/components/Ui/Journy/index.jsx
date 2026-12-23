import React, { useEffect, useState, memo, useMemo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import { toast } from "react-toastify";
import { FaChair } from "react-icons/fa";
import "slick-carousel/slick/slick.css";
import Container from "../../../bootstrap/Container";
import {
  resolvePopularTripJourneyDate,
  enrichJourneyTrips,
  hasLuggageService,
  prioritizeJourneyTripInTriplist,
} from "../../../helpers/bookingJourney.js";
import { getTripListingFare } from "../../../helpers/seatPricing.js";
import { localizedTripLabel } from "../../../helpers";
import {
  fetchLocationsCatalog,
  locationDisplayName,
  postTriplist,
} from "../../../helpers/placesApi.js";
import LuggageIcon, { TripAmenitySlot } from "../LuggageIcon/index.jsx";
import languageData from "../../../lib/lang.config.json";
import { tripSettings } from "../../../lib/settings";
import {
  addBusName,
  SearchInfoStore,
} from "../../../redux/action/busAction.js";
import SectionHeader from "../SectionHeader/";
import {
  BookingBtn,
  BusCategoryBadge,
  CardBody,
  CardFooter,
  CompanyName,
  CompanyRow,
  Image,
  ImageOverlay,
  ImageWrap,
  InnerJournyCard,
  JournySection,
  PhotoAndLocation,
  Price,
  PriceBlock,
  PriceLabel,
  RouteBanner,
  SeatsChip,
  SectionAccent,
  SliderWrapper,
  StyledSlider,
  TripLabel,
} from "./Journy.styles.js";
import JournySkeleton from "./JournySkeleton";

const Journy = memo(() => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";
  const [journyHeader, setJournyHeader] = useState(null);
  const [journyData, setJournyData] = useState([]);
  const [locationName, setLocationName] = useState([]);
  const [loading, setLoading] = useState(true);
  const history = useHistory();
  const dispatch = useDispatch();

  const isRTL = webSettingData?.language === "ar";
  const accentColor = webSettingData?.buttoncolor || "#2563eb";

  const sliderSettings = useMemo(() => {
    const baseSettings = { ...tripSettings };

    if (isRTL) {
      baseSettings.rtl = true;
      baseSettings.nextArrow = tripSettings.prevArrow;
      baseSettings.prevArrow = tripSettings.nextArrow;
    }

    return baseSettings;
  }, [isRTL]);

  const getJourneyHeader = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_DOMAIN}/journey`
      );
      const result = await response.json();

      if (result.status === "success" && result.data && result.data.length > 0) {
        setJournyHeader(result.data[0]);
      }
    } catch (error) {
      console.error("Journey error", error);
    }
  };

  const getJourneyContent = async () => {
    try {
      const response = await fetch(
        `${process.env.REACT_APP_API_DOMAIN}/journey/trips`
      );
      const result = await response.json();

      if (result.status === "success") {
        const enriched = await enrichJourneyTrips(result.data || [], lang);
        setJournyData(enriched);
      }
    } catch (error) {
      console.error("Trips error", error);
    }
  };

  const getLocation = async () => {
    try {
      const rows = await fetchLocationsCatalog(lang);
      setLocationName(rows);
    } catch (error) {
      console.error("Location error", error);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          getJourneyHeader(),
          getJourneyContent(),
          getLocation(),
        ]);
      } catch (error) {
        console.error("Error fetching journey data", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    return () => {
      setJournyHeader(null);
      setJournyData([]);
      setLocationName([]);
    };
  }, [webSettingData?.language]);

  const handleBooking = useCallback(
    async (item) => {
      try {
        const journeyDateISO = resolvePopularTripJourneyDate(item);

        if (!item?.pick_location_id || !item?.drop_location_id) {
          toast.error(
            languageData?.journey_invalid_location_error?.[lang] ||
              "Invalid location information. Please try again."
          );
          return;
        }

        const loadingToast = toast.loading(
          languageData?.journey_search_loading?.[lang] ||
            "Searching for trips..."
        );

        const pickName = locationDisplayName(
          locationName?.find(
            (loc) => String(loc.id) === String(item?.pick_location_id)
          )
        );
        const dropName = locationDisplayName(
          locationName?.find(
            (loc) => String(loc.id) === String(item?.drop_location_id)
          )
        );

        const searchInfo = {
          pickLocation: item?.pick_location_id,
          dropLocation: item?.drop_location_id,
          pickLocationName: pickName,
          dropLocationName: dropName,
          journeydate: journeyDateISO,
          returnDate: "",
        };

        try {
          dispatch(SearchInfoStore(searchInfo));
          localStorage.setItem("searchInfo", JSON.stringify(searchInfo));
        } catch (error) {
          toast.error(
            languageData?.journey_search_save_error?.[lang] ||
              "Error saving search information. Please try again."
          );
          return;
        }

        const { ok, data, raw } = await postTriplist({
          pickLocationId: item?.pick_location_id,
          dropLocationId: item?.drop_location_id,
          journeyDate: journeyDateISO,
          lang,
        });
        const result = raw || { status: ok ? "success" : "fail", data };
        toast.dismiss(loadingToast);

        if (!result) {
          toast.error(
            languageData?.journey_no_server_response_error?.[lang] ||
              "No response received from server. Please try again."
          );
          return;
        }

        if (
          result.status === "success" &&
          result.data &&
          Array.isArray(result.data) &&
          result.data.length > 0
        ) {
          dispatch(addBusName(prioritizeJourneyTripInTriplist(result.data, item)));
          history.push("/booking");
        } else if (
          result.data &&
          Array.isArray(result.data) &&
          result.data.length === 0
        ) {
          toast.error(
            languageData?.journey_no_trips_for_route_error?.[lang] ||
              "No trips available for the selected date and route. Please try a different date or route."
          );
        } else {
          toast.error(
            result?.message ||
              languageData?.journey_no_trips_found_error?.[lang] ||
              "No trips found for the selected criteria"
          );
        }
      } catch (error) {
        toast.error(
          languageData?.journey_search_generic_error?.[lang] ||
            "An error occurred while searching for trips. Please try again."
        );
      }
    },
    [dispatch, history, lang, locationName]
  );

  const showLatestTripMemo = useCallback(
    (pickId, dropId) => {
      const pickLocation = locationName.find(
        (item) => String(item.id) === String(pickId)
      );
      const dropLocation = locationName.find(
        (item) => String(item.id) === String(dropId)
      );
      return `${locationDisplayName(pickLocation)} - ${locationDisplayName(
        dropLocation
      )}`;
    },
    [locationName]
  );

  return (
    <JournySection>
      <SliderWrapper>
        <Container>
          <SectionHeader
            header={
              journyHeader?.title ||
              languageData?.journey_section_title[webSettingData?.language]
            }
            subHeader={
              journyHeader?.sub_title ||
              languageData?.journey_section_subtitle[webSettingData?.language]
            }
          />
          <SectionAccent />
          <StyledSlider {...sliderSettings}>
            {loading
              ? [1, 2, 3].map((i) => (
                  <div key={i}>
                    <JournySkeleton />
                  </div>
                ))
              : journyData?.map((item) => (
                  <div key={item.id}>
                    <InnerJournyCard>
                      <PhotoAndLocation>
                        <ImageWrap>
                          <Image img={item.imglocation} />
                        </ImageWrap>
                        <ImageOverlay />
                        {hasLuggageService(item) && (
                          <TripAmenitySlot>
                            <LuggageIcon
                              size="sm"
                              title={
                                languageData?.booking_page_luggage_service_label?.[
                                  webSettingData?.language
                                ] || "Luggage service"
                              }
                              label={
                                languageData?.booking_page_luggage_service_short?.[
                                  webSettingData?.language
                                ] || "Luggage"
                              }
                            />
                          </TripAmenitySlot>
                        )}
                        {(item?.trip_category || item?.bus_category) && (
                          <BusCategoryBadge
                            dir="auto"
                            $accent={accentColor}
                          >
                            {localizedTripLabel(
                              item?.trip_category || item?.bus_category,
                              lang
                            )}
                          </BusCategoryBadge>
                        )}
                        <RouteBanner dir="auto">
                          {showLatestTripMemo(
                            item.pick_location_id,
                            item.drop_location_id
                          )}
                        </RouteBanner>
                      </PhotoAndLocation>

                      <CardBody>
                        <CompanyRow>
                          <CompanyName dir="auto">
                            {item?.companyName ||
                              item?.company_name ||
                              item?.bus_type ||
                              "-"}
                          </CompanyName>
                          <SeatsChip dir="ltr">
                            <FaChair size={11} aria-hidden />
                            {item?.total_seat ?? "-"}
                            <span>
                              {languageData?.booking_page_seats_label?.[
                                webSettingData?.language
                              ] || "Seats"}
                            </span>
                          </SeatsChip>
                        </CompanyRow>

                        <TripLabel>
                          {languageData?.journey_page_one_trip[
                            webSettingData?.language
                          ] || "One Trip"}
                        </TripLabel>

                        <CardFooter>
                          <PriceBlock>
                            <PriceLabel>
                              {languageData?.journey_page_booking_price[
                                webSettingData?.language
                              ] || "Price"}
                            </PriceLabel>
                            <Price $color={accentColor}>
                              <span>
                                {webSettingData?.currency_code || "EGP"}
                              </span>
                              {getTripListingFare(item)}
                            </Price>
                          </PriceBlock>
                          <BookingBtn
                            to=""
                            onClick={() => handleBooking(item)}
                            btnbgcolor={webSettingData?.buttoncolor}
                            btnbghvcolor={webSettingData?.buttoncolorhover}
                            btntextcolor={webSettingData?.buttontextcolor}
                          >
                            {languageData?.journey_page_booking_btn[
                              webSettingData?.language
                            ] || "Book Now"}
                          </BookingBtn>
                        </CardFooter>
                      </CardBody>
                    </InnerJournyCard>
                  </div>
                ))}
          </StyledSlider>
        </Container>
      </SliderWrapper>
    </JournySection>
  );
});

Journy.displayName = "Journy";

export default Journy;
