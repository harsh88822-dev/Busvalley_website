import { useEffect, useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { FaMapMarkerAlt, FaMapPin } from "react-icons/fa";
import languageData from "../../../lib/lang.config.json";
import {
  buildStandNameLookup,
  enrichPickupDropPoints,
  formatBoardingPointLabel,
  formatBoardingPointValue,
  formatDroppingPointLabel,
  formatDroppingPointValue,
  hasTriplistPickupDropPoints,
  resolveBoardingPointName,
  resolveBoardingsTripKey,
  resolvePickupPointId,
} from "../../../helpers/bookingJourney.js";
import {
  fetchBoardingsForTrip,
  fetchDroppingsForTrip,
  fetchStandsCatalog,
} from "../../../helpers/placesApi.js";
import { useRTLContext } from "../../RTLProvider";
import ThemeSelect from "../ThemeSelect";
import {
  CommonHeader,
  LabelRow,
  Point,
  PointField,
  PointIcon,
  PointsCard,
  PointsRow,
} from "./BoardingAndDropping.styles.js";

const BoardingAndDropping = ({
  tripId,
  tripData,
  searchJourneyDate = "",
  boardingInfromation,
  droppingInformation,
  setBoardingInfromation,
  setDroppingInformation,
}) => {
  const { webSettingData } = useSelector((state) => state.busLists);
  const { isRTL } = useRTLContext();
  const lang = webSettingData?.language || "en";
  const strings = languageData;
  const boardingPlaceholder =
    strings?.booking_page_boarding_placeholder?.[lang] ||
    "-- Select Boarding Point --";
  const droppingPlaceholder =
    strings?.booking_page_dropping_placeholder?.[lang] ||
    "-- Select Dropping Point --";
  const [boardingPoint, setBoardingPoint] = useState([]);
  const [droppingPoint, setDroppingPoint] = useState([]);
  const boardingsTripKey = resolveBoardingsTripKey(tripData, tripId);
  const useTriplistPoints = hasTriplistPickupDropPoints(tripData);
  const labelDir = lang === "ar" ? "rtl" : "ltr";

  useEffect(() => {
    let cancelled = false;

    const applyPoints = (boardingRows, droppingRows, standLookup) => {
      if (useTriplistPoints) {
        setBoardingPoint(
          enrichPickupDropPoints(
            tripData.pickup_points,
            boardingRows,
            standLookup
          )
        );
        setDroppingPoint(
          enrichPickupDropPoints(tripData.drop_points, droppingRows, standLookup)
        );
        return;
      }

      setBoardingPoint(
        enrichPickupDropPoints(boardingRows, boardingRows, standLookup)
      );
      setDroppingPoint(
        enrichPickupDropPoints(droppingRows, droppingRows, standLookup)
      );
    };

    if (!boardingsTripKey) {
      if (useTriplistPoints) {
        applyPoints([], [], new Map());
      } else {
        setBoardingPoint([]);
        setDroppingPoint([]);
      }
      return () => {
        cancelled = true;
      };
    }

    const loadPoints = async () => {
      try {
        const [boardingRows, droppingRows, stands] = await Promise.all([
          fetchBoardingsForTrip(boardingsTripKey, lang).catch(() => []),
          fetchDroppingsForTrip(boardingsTripKey, lang).catch(() => []),
          fetchStandsCatalog(lang).catch(() => []),
        ]);

        if (cancelled) return;

        const standLookup = buildStandNameLookup(stands);
        applyPoints(boardingRows, droppingRows, standLookup);
      } catch {
        if (!cancelled) {
          if (useTriplistPoints) {
            applyPoints([], [], new Map());
          } else {
            setBoardingPoint([]);
            setDroppingPoint([]);
          }
        }
      }
    };

    loadPoints();

    return () => {
      cancelled = true;
    };
  }, [
    boardingsTripKey,
    useTriplistPoints,
    tripData?.subtripId,
    tripData?.id,
    tripData?.pickup_points,
    tripData?.drop_points,
    lang,
  ]);

  const getStandName = (item) => resolveBoardingPointName(item);

  const boardingLabel = (item) =>
    formatBoardingPointLabel({
      point: item,
      placeName: getStandName(item),
      searchJourneyDate,
      tripData,
      lang,
      languageData: strings,
    });

  const handleBoardingClick = (nextValue) => {
    if (!nextValue) {
      setBoardingInfromation({
        time: "",
        detail: "",
        standName: "",
        stand_id: "",
      });
      return;
    }

    const item = boardingPoint.find(
      (row) => formatBoardingPointValue(row) === nextValue
    );

    if (!item) return;

    const name = getStandName(item);
    setBoardingInfromation({
      time: item.time,
      detail: name,
      standName: name,
      stand_id: resolvePickupPointId(item),
    });
  };

  const handleDroppingClick = (nextValue) => {
    if (!nextValue) {
      setDroppingInformation({
        time: "",
        detail: "",
        standName: "",
        stand_id: "",
      });
      return;
    }

    const item = droppingPoint.find(
      (row) => formatDroppingPointValue(row, getStandName(row)) === nextValue
    );

    if (!item) return;

    const name = getStandName(item);
    setDroppingInformation({
      time: item.time,
      detail: name,
      standName: name,
      stand_id:
        item?.id != null && String(item.id).trim() !== ""
          ? String(item.id)
          : item?.dropid || "",
    });
  };

  const boardingValue =
    boardingInfromation?.stand_id
      ? `pick:${boardingInfromation.stand_id}`
      : "";

  const droppingValue = droppingInformation?.stand_id
    ? `drop:${droppingInformation.stand_id}`
    : "";

  const selectedBoardingLabel =
    boardingInfromation?.stand_id &&
    boardingPoint.find(
      (row) => resolvePickupPointId(row) === String(boardingInfromation.stand_id)
    )
      ? boardingLabel(
          boardingPoint.find(
            (row) =>
              resolvePickupPointId(row) === String(boardingInfromation.stand_id)
          )
        )
      : "";

  const selectedDroppingLabel =
    droppingInformation?.stand_id &&
    droppingPoint.find(
      (row) =>
        String(row?.id ?? row?.dropid ?? "") ===
        String(droppingInformation.stand_id)
    )
      ? formatDroppingPointLabel(
          droppingPoint.find(
            (row) =>
              String(row?.id ?? row?.dropid ?? "") ===
              String(droppingInformation.stand_id)
          ),
          droppingInformation.standName
        )
      : "";

  const boardingOptions = useMemo(
    () =>
      boardingPoint.map((item, index) => ({
        value: formatBoardingPointValue(item) || String(index),
        label: boardingLabel(item),
        dir: labelDir,
      })),
    // boardingLabel closes over lang/trip; refresh when points or lang change
    [boardingPoint, lang, labelDir, searchJourneyDate, tripData]
  );

  const droppingOptions = useMemo(
    () =>
      droppingPoint.map((item, index) => ({
        value:
          formatDroppingPointValue(item, getStandName(item)) || String(index),
        label: formatDroppingPointLabel(item, getStandName(item)),
        dir: labelDir,
      })),
    [droppingPoint, lang, labelDir]
  );

  return (
    <Point isRTL={isRTL}>
      <PointsCard isRTL={isRTL}>
        <PointsRow>
          <PointField>
            <LabelRow>
              <PointIcon $type="boarding" aria-hidden>
                <FaMapMarkerAlt />
              </PointIcon>
              <CommonHeader isRTL={isRTL}>
                {strings?.booking_page_boarding_title?.[lang]}
                <span>*</span>
              </CommonHeader>
            </LabelRow>
            <ThemeSelect
              id="boardingPoint"
              name="boardingPoint"
              isRTL={isRTL}
              themeColor={webSettingData?.buttoncolor || "#1e40af"}
              value={boardingValue}
              clearable
              placeholder={boardingPlaceholder}
              title={selectedBoardingLabel || boardingPlaceholder}
              onChange={handleBoardingClick}
              options={boardingOptions}
            />
          </PointField>

          <PointField>
            <LabelRow>
              <PointIcon $type="dropping" aria-hidden>
                <FaMapPin />
              </PointIcon>
              <CommonHeader isRTL={isRTL}>
                {strings?.booking_page_dropping_title?.[lang]}
                <span>*</span>
              </CommonHeader>
            </LabelRow>
            <ThemeSelect
              id="droppingPoint"
              name="droppingPoint"
              isRTL={isRTL}
              themeColor={webSettingData?.buttoncolor || "#1e40af"}
              value={droppingValue}
              clearable
              placeholder={droppingPlaceholder}
              title={selectedDroppingLabel || droppingPlaceholder}
              onChange={handleDroppingClick}
              options={droppingOptions}
            />
          </PointField>
        </PointsRow>
      </PointsCard>
    </Point>
  );
};

export default BoardingAndDropping;
