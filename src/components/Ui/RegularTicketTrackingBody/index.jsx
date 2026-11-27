import React, { useEffect, useMemo, useState } from "react";
import { useHistory } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  dateForm,
  getBoardingTimeFromBoardingsList,
  getTicketBoardingTimeFromPayload,
  getTicketCompanyName,
} from "../../../helpers";
import { operatorNameFromTicket } from "../../../helpers/walletUx";
import {
  fetchBoardingsForTrip,
  fetchDroppingsForTrip,
  fetchStandsCatalog,
  postTriplist,
} from "../../../helpers/placesApi.js";
import { resolveBoardingPointName } from "../../../helpers/bookingJourney.js";
import {
  canAddReturn,
  extractEntitlementFromTicket,
  isPendingEntitlement,
  normalizeReturnLaterForDisplay,
  returnLaterSelectPath,
} from "../../../helpers/returnLater.js";
import languageData from "../../../lib/lang.config.json";
import ETicketDocument from "../ETicketDocument";

const labelText = (value) => {
  if (value == null) return "";
  if (typeof value === "object") {
    return String(value.name || value.bus_type || value.company_name || "").trim();
  }
  const text = String(value).trim();
  return text === "[object Object]" ? "" : text;
};

const facilityLabelFromTicket = (ticket) => {
  const raw = ticket?.facility_names ?? ticket?.Facility ?? ticket?.facility;
  const text = Array.isArray(raw)
    ? raw.map((item) => labelText(item)).filter(Boolean).join(", ")
    : labelText(raw);
  if (!text || text === "0" || /^no fi?cility$/i.test(text)) return "";
  return text;
};

const passengerNameFromTicket = (ticket) => {
  const full = labelText(ticket?.fullName);
  if (full) return full;
  const parts = [ticket?.first_name, ticket?.last_name]
    .map((part) => labelText(part))
    .filter(Boolean);
  return parts.join(" ");
};

const weekdayLabel = (value, lang) => {
  const raw = String(value || "").trim();
  if (!raw) return "";
  const parsed = new Date(`${raw.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "";
  const locale = lang === "ar" ? "ar" : lang === "fr" ? "fr" : lang === "afr" ? "af" : "en";
  try {
    return new Intl.DateTimeFormat(locale, { weekday: "long" }).format(parsed);
  } catch (error) {
    return "";
  }
};

const bookingStamp = (value, lang) => {
  const dateLabel = dateForm(value, lang);
  if (!dateLabel) return "";
  const raw = String(value || "");
  if (!/\d{1,2}:\d{2}/.test(raw)) return dateLabel;
  const parsed = new Date(raw.includes("T") ? raw : raw.replace(" ", "T"));
  if (Number.isNaN(parsed.getTime())) return dateLabel;
  const time = new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(parsed);
  return `${dateLabel} ${time}`;
};

const isRoundTripTicket = (ticket) => {
  if (!ticket || typeof ticket !== "object") return false;
  if (
    ticket.isRoundTrip === true ||
    ticket.isRoundTrip === 1 ||
    ticket.isRoundTrip === "1"
  ) {
    return true;
  }
  const flags = [
    ticket.is_round_trip,
    ticket.is_roundtrip,
    ticket.round_trip,
    ticket.roundtrip,
  ];
  if (
    flags.some(
      (value) =>
        value === true ||
        value === 1 ||
        value === "1" ||
        String(value).toLowerCase() === "yes"
    )
  ) {
    return true;
  }
  const typed = String(
    ticket.trip_type || ticket.triptype || ticket.booking_type || ticket.ticket_type || ""
  ).toLowerCase();
  if (typed.includes("round")) return true;
  if (typed.includes("single") || typed.includes("one")) return false;
  if (
    ticket.return_journeydata ||
    ticket.returnJourneyDate ||
    ticket.return_trip_id ||
    ticket.returntrip_id
  ) {
    return true;
  }
  if (ticket.return && typeof ticket.return === "object") return true;
  return Number(ticket.roundtrip_discount || 0) > 0;
};

const RegularTicketTrackingBody = ({ regularBookingTraking }) => {
  const history = useHistory();
  const { webSettingData, contactInfoData } = useSelector((state) => state.busLists);
  const lang = webSettingData?.language || "en";

  const ticketBasePrice =
    regularBookingTraking?.price != null &&
    String(regularBookingTraking.price).trim() !== "" &&
    Number(regularBookingTraking.price) > 0
      ? regularBookingTraking.price
      : regularBookingTraking?.paidamount ||
        regularBookingTraking?.totalprice ||
        regularBookingTraking?.grandtotal;

  const [boardingPoint, setBoardingPoint] = useState(null);
  const [droppingPoint, setDroppingPoint] = useState(null);
  const [standLists, setStandLists] = useState(null);
  const [resolvedBusType, setResolvedBusType] = useState("");
  const [resolvedPayMethod, setResolvedPayMethod] = useState("");

  const discountAmount = Number(regularBookingTraking?.discount || 0);
  const roundTripDiscountAmount = Number(
    regularBookingTraking?.roundtrip_discount || 0
  );

  const activeDiscount = useMemo(() => {
    if (discountAmount <= 0 && roundTripDiscountAmount <= 0) return null;
    if (discountAmount > 0 && roundTripDiscountAmount <= 0) {
      return {
        labelKey: "ticket_traking_page_discount",
        fallbackEn: "Discount",
        amount: discountAmount,
      };
    }
    if (roundTripDiscountAmount > 0 && discountAmount <= 0) {
      return {
        labelKey: "ticket_traking_page_round_trip_discount",
        fallbackEn: "Round Trip Discount",
        amount: roundTripDiscountAmount,
      };
    }
    if (roundTripDiscountAmount >= discountAmount) {
      return {
        labelKey: "ticket_traking_page_round_trip_discount",
        fallbackEn: "Round Trip Discount",
        amount: roundTripDiscountAmount,
      };
    }
    return {
      labelKey: "ticket_traking_page_discount",
      fallbackEn: "Discount",
      amount: discountAmount,
    };
  }, [discountAmount, roundTripDiscountAmount]);

  const pickupTimeDisplay = useMemo(() => {
    if (!regularBookingTraking) return "";
    const pickupTimeFromPayload =
      regularBookingTraking?.PickupLocationTime ||
      regularBookingTraking?.pickup_location_time ||
      regularBookingTraking?.pickup_time;
    if (pickupTimeFromPayload && String(pickupTimeFromPayload).trim() !== "") {
      return String(pickupTimeFromPayload).trim();
    }
    const fromPayload = getTicketBoardingTimeFromPayload(regularBookingTraking);
    if (fromPayload) return fromPayload;
    const fromList = getBoardingTimeFromBoardingsList(
      boardingPoint,
      regularBookingTraking?.pick_stand_id ??
        regularBookingTraking?.pickstand ??
        regularBookingTraking?.pick_stand
    );
    if (fromList) return fromList;
    const st = regularBookingTraking?.startime;
    return st != null ? String(st).trim() : "";
  }, [regularBookingTraking, boardingPoint]);

  const dropTimeDisplay = useMemo(() => {
    if (!regularBookingTraking) return "";
    const dropTimeFromPayload =
      regularBookingTraking?.PickDropLocationTime ||
      regularBookingTraking?.drop_location_time ||
      regularBookingTraking?.drop_time ||
      regularBookingTraking?.endtime ||
      regularBookingTraking?.end_time;
    if (dropTimeFromPayload && String(dropTimeFromPayload).trim() !== "") {
      return String(dropTimeFromPayload).trim();
    }
    return "";
  }, [regularBookingTraking]);

  const journeyDateDisplay = useMemo(() => {
    if (!regularBookingTraking?.journeydata) return "";
    return dateForm(regularBookingTraking.journeydata, lang);
  }, [regularBookingTraking?.journeydata, lang]);

  useEffect(() => {
    const ticket = regularBookingTraking;
    if (!ticket) {
      setResolvedBusType("");
      setResolvedPayMethod("");
      return undefined;
    }

    const directBus = [
      ticket.bus_type,
      ticket.trip_bus_types,
      ticket.fleet_type,
      ticket.vehicle_type,
      ticket.vehical_type,
    ]
      .map(labelText)
      .find(Boolean);
    const directPay = [
      ticket.pay_method_name,
      ticket.payment_method,
      ticket.payment_gateway,
      ticket.payment_detail,
    ]
      .map(labelText)
      .find((value) => value && !value.startsWith("{") && !value.startsWith("["));

    setResolvedBusType(directBus || "");
    setResolvedPayMethod(directPay || "");

    let cancelled = false;
    const base = process.env.REACT_APP_API_MODULE_DOMAIN;

    if (!directBus && base) {
      const pick = ticket.pick_location_id;
      const drop = ticket.drop_location_id;
      const date = String(ticket.journeydata || ticket.boarding_date || "").slice(0, 10);
      const tripId = String(ticket.trip_id || ticket.tripid || "");
      const subId = String(ticket.subtrip_id || ticket.subtripId || "");
      if (pick && drop && date) {
        const lang =
          typeof window !== "undefined"
            ? localStorage.getItem("lang") || "en"
            : "en";
        postTriplist({
          pickLocationId: pick,
          dropLocationId: drop,
          journeyDate: date,
          lang,
        })
          .then((result) => {
            if (cancelled) return;
            const rows = Array.isArray(result?.data) ? result.data : [];
            const match =
              rows.find((row) => subId && String(row.subtripId) === subId) ||
              rows.find((row) => tripId && String(row.tripid) === tripId);
            const name = match?.trip_bus_types || match?.bus_type;
            if (name != null && String(name).trim() !== "") {
              setResolvedBusType(String(name).trim());
            }
          })
          .catch(() => {});
      }
    }

    if (!directPay && base && ticket.pay_method_id) {
      fetch(`${base}/paymethods`)
        .then((response) => response.json())
        .then((result) => {
          if (cancelled) return;
          const rows = Array.isArray(result?.data) ? result.data : [];
          const row = rows.find(
            (item) => String(item.id) === String(ticket.pay_method_id)
          );
          const name = row?.name || row?.paymethod;
          if (name != null && String(name).trim() !== "") {
            const label = String(name).trim();
            setResolvedPayMethod(label.charAt(0).toUpperCase() + label.slice(1));
          }
        })
        .catch(() => {});
    }

    return () => {
      cancelled = true;
    };
  }, [regularBookingTraking]);

  useEffect(() => {
    const tripId = regularBookingTraking?.trip_id;
    if (!tripId) return;

    let cancelled = false;

    const load = async () => {
      try {
        const lang =
          typeof window !== "undefined"
            ? localStorage.getItem("lang") || "en"
            : "en";
        const [boardingRes, droppingRes, standsRes] = await Promise.allSettled([
          fetchBoardingsForTrip(tripId, lang),
          fetchDroppingsForTrip(tripId, lang),
          fetchStandsCatalog(lang),
        ]);

        if (cancelled) return;

        if (boardingRes.status === "fulfilled") {
          setBoardingPoint(boardingRes.value || []);
        }
        if (droppingRes.status === "fulfilled") {
          setDroppingPoint(droppingRes.value || []);
        }
        if (standsRes.status === "fulfilled") {
          setStandLists(standsRes.value || []);
        }
      } catch (error) {
        console.warn("Could not load boarding/dropping details:", error);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [regularBookingTraking?.trip_id, webSettingData?.language]);

  const pickStandName = (id) => {
    if (!id || !Array.isArray(boardingPoint)) {
      return "";
    }
    const findNumber = boardingPoint.find(
      (item) => String(item?.id) === String(id)
    );
    const fromRow = resolveBoardingPointName(findNumber);
    if (fromRow) return fromRow;
    if (!Array.isArray(standLists)) return "";
    const findName = standLists.find(
      (item) => String(item?.id) === String(findNumber?.stand_id)
    );
    return findName?.name || "";
  };

  const dropStandName = (id) => {
    if (!id || !Array.isArray(droppingPoint)) {
      return "";
    }
    const findNumber = droppingPoint.find(
      (item) => String(item?.id) === String(id)
    );
    const fromRow = resolveBoardingPointName(findNumber);
    if (fromRow) return fromRow;
    if (!Array.isArray(standLists)) return "";
    const findName = standLists.find(
      (item) => String(item?.id) === String(findNumber?.stand_id)
    );
    return findName?.name || "";
  };

  if (!regularBookingTraking || typeof regularBookingTraking !== "object") {
    return null;
  }

  const boardingStand =
    regularBookingTraking?.Pickupstand ||
    pickStandName(regularBookingTraking?.pick_stand_id);
  const droppingStand =
    regularBookingTraking?.PickDropstand ||
    dropStandName(regularBookingTraking?.drop_stand_id);

  const currencyCode = webSettingData?.currency_code || "";
  const fromCity =
    regularBookingTraking?.pick_location_name ||
    regularBookingTraking?.PickupLocation ||
    boardingStand;
  const toCity =
    regularBookingTraking?.drop_location_name ||
    regularBookingTraking?.PickDropLocation ||
    droppingStand;
  const passengerName = passengerNameFromTicket(regularBookingTraking);
  const classBySeat = {};
  (Array.isArray(regularBookingTraking?.seatwithClass)
    ? regularBookingTraking.seatwithClass
    : []
  ).forEach((row) => {
    const number = labelText(row?.seatnumber);
    const name = labelText(row?.seatclass || row?.class);
    if (number && name) classBySeat[number] = name;
  });
  const seatRows = (
    Array.isArray(regularBookingTraking?.seat_rows)
      ? regularBookingTraking.seat_rows
      : String(regularBookingTraking?.seatnumber || "")
          .split(",")
          .map((seat) => seat.trim())
          .filter(Boolean)
          .map((seatnumber) => ({
            seatnumber,
            status: "confirmed",
            price: ticketBasePrice,
            passenger: passengerName,
          }))
  ).map((row) => ({
    ...row,
    seatclass: labelText(row?.seatclass) || classBySeat[labelText(row?.seatnumber)] || "Economy",
    passenger: labelText(row?.passenger) || passengerName,
  }));
  const seatClassGroups = new Map();
  seatRows.forEach((row) => {
    const name = row.seatclass || "Economy";
    const seats = seatClassGroups.get(name) || [];
    seats.push(String(row.seatnumber));
    seatClassGroups.set(name, seats);
  });
  const seatClassLabel = [...seatClassGroups.entries()]
    .map(([name, seats]) => `${name} (${seats.join(", ")})`)
    .join(" · ");

  const returnLaterEntitlement = extractEntitlementFromTicket(
    regularBookingTraking
  );
  const returnLaterDisplay = normalizeReturnLaterForDisplay(
    returnLaterEntitlement
  );
  const selectReturnPath =
    returnLaterDisplay && canAddReturn(returnLaterEntitlement)
      ? returnLaterSelectPath(
          returnLaterEntitlement,
          regularBookingTraking?.booking_id
        )
      : null;
  const returnLaterNote =
    !returnLaterDisplay &&
    isPendingEntitlement(returnLaterEntitlement) &&
    returnLaterEntitlement?.valid_until
      ? (
          languageData?.return_later_eticket_pending?.[lang] ||
          "Return to be selected by {date}"
        ).replace(
          "{date}",
          String(returnLaterEntitlement.valid_until).slice(0, 10)
        )
      : "";

  return (
    <ETicketDocument
      logo={webSettingData?.headerlogo}
      siteName={webSettingData?.site_name || webSettingData?.company_name || "BusValley"}
      bookingId={regularBookingTraking?.booking_id}
      bookingDate={bookingStamp(
        regularBookingTraking?.created_at ||
          regularBookingTraking?.booking_date ||
          regularBookingTraking?.bookingdate,
        lang
      )}
      fromCity={fromCity}
      fromStation={boardingStand}
      fromTime={pickupTimeDisplay}
      toCity={toCity}
      toStation={droppingStand}
      toTime={dropTimeDisplay}
      journeyDate={journeyDateDisplay}
      journeyWeekday={weekdayLabel(regularBookingTraking?.journeydata, lang)}
      routeLabel={
        fromCity && toCity ? `${fromCity} - ${toCity}` : ""
      }
      tripNumber={
        regularBookingTraking?.trip_id ||
        regularBookingTraking?.tripid ||
        regularBookingTraking?.subtripId
      }
      busType={resolvedBusType}
      company={getTicketCompanyName(regularBookingTraking)}
      operator={operatorNameFromTicket(regularBookingTraking)}
      facilities={facilityLabelFromTicket(regularBookingTraking)}
      seatClassLabel={seatClassLabel}
      passengerName={passengerName}
      phone={regularBookingTraking?.mobile || regularBookingTraking?.login_mobile}
      email={regularBookingTraking?.email || regularBookingTraking?.login_email}
      supportPhone={contactInfoData?.contact || ""}
      supportEmail={contactInfoData?.email || ""}
      paymentMethod={resolvedPayMethod}
      paymentStatus={regularBookingTraking?.payment_status}
      totalAmount={ticketBasePrice}
      taxAmount={regularBookingTraking?.totaltax || 0}
      discount={activeDiscount?.amount || 0}
      refundAmount={
        regularBookingTraking?.seat_summary?.refund_amount ||
        regularBookingTraking?.refund_amount ||
        0
      }
      seatRows={seatRows}
      seatSummary={regularBookingTraking?.seat_summary}
      currencyCode={currencyCode}
      verifyUrl={
        regularBookingTraking?.verify_url ||
        regularBookingTraking?.verifyUrl ||
        regularBookingTraking?.verification_url
      }
      qrUrl={
        regularBookingTraking?.qr_url ||
        regularBookingTraking?.qrUrl ||
        regularBookingTraking?.qr
      }
      lang={lang}
      tripKind={isRoundTripTicket(regularBookingTraking) ? "round" : "single"}
      rescheduledFromTripId={regularBookingTraking?.rescheduled_from_trip_id}
      rescheduledFromDate={
        regularBookingTraking?.rescheduled_from_date
          ? dateForm(String(regularBookingTraking.rescheduled_from_date).slice(0, 10), lang)
          : ""
      }
      returnLaterNote={returnLaterNote}
      returnLater={returnLaterDisplay}
      selectReturnHref={selectReturnPath}
      onSelectReturn={
        selectReturnPath
          ? () => history.push(selectReturnPath)
          : undefined
      }
      selectReturnLabel={
        languageData?.return_later_cta_choose?.[lang] ||
        "Select return date"
      }
    />
  );
};

export default RegularTicketTrackingBody;
