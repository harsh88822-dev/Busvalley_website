/**
 * Resolve per-seat fares from triplist.
 * Prefer subtrip_seatclass + seatclass_price over parent seatclass.
 */

const parseJsonArray = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const parseTripSeatClassConfig = (tripData) => {
  const raw =
    tripData?.subtrip_seatclass ||
    tripData?.subtripSeatclass ||
    tripData?.seatclass;
  return parseJsonArray(raw);
};

const resolveClassName = (classId, selectSeatClass) => {
  const match = selectSeatClass.find(
    (c) => String(c.id) === String(classId)
  );
  if (match?.name) return match.name;
  if (String(classId) === "999") return "Economy class";
  return "Comfort class";
};

/** seatclass_price FinalFare overrides raw seatclass JSON fares. */
export const buildSeatPricing = (tripData, selectSeatClass = []) => {
  const configs = parseTripSeatClassConfig(tripData);
  const priceByClassId = {};

  if (Array.isArray(tripData?.seatclass_price)) {
    tripData.seatclass_price.forEach((row) => {
      const id = row?.seatClassId ?? row?.seatClass;
      if (id == null || String(id).trim() === "") return;
      const fare = Number(row.FinalFare ?? row.fare);
      if (Number.isFinite(fare)) {
        priceByClassId[String(id)] = fare;
      }
    });
  }

  const economyFare = Number(
    priceByClassId["999"] ?? tripData?.adult_fair ?? 0
  );

  const seatClassMap = {};
  const seatFareByNumber = {};
  const seatClassParsed = [];

  configs.forEach(({ seatClass, seatNo, fare }) => {
    const classId = String(seatClass);
    const resolvedFare = Number(
      priceByClassId[classId] ?? fare ?? economyFare
    );
    const className = resolveClassName(classId, selectSeatClass);

    seatClassParsed.push({
      seatClass: classId,
      seatNo: Array.isArray(seatNo) ? seatNo : [],
      fare: resolvedFare,
    });

    (seatNo || []).forEach((seat) => {
      const key = String(seat);
      seatClassMap[key] = className;
      seatFareByNumber[key] = resolvedFare;
    });
  });

  const getSeatFare = (seatNumber) => {
    const key = String(seatNumber);
    if (seatFareByNumber[key] != null) return seatFareByNumber[key];
    return economyFare;
  };

  const getSeatClassName = (seatNumber) => {
    const key = String(seatNumber);
    return seatClassMap[key] || resolveClassName("999", selectSeatClass);
  };

  return {
    seatClassParsed,
    seatClassMap,
    seatFareByNumber,
    getSeatFare,
    getSeatClassName,
    economyFare,
  };
};

/** Lowest listing fare for trip cards (home + booking list). */
export const getTripListingFare = (tripData) => {
  if (!tripData) return 0;

  if (Array.isArray(tripData.seatclass_price) && tripData.seatclass_price.length > 0) {
    const fares = tripData.seatclass_price
      .map((row) => Number(row?.FinalFare ?? row?.fare))
      .filter((fare) => Number.isFinite(fare) && fare > 0);
    if (fares.length > 0) return Math.min(...fares);
  }

  const { seatFareByNumber, economyFare } = buildSeatPricing(tripData);
  const seatFares = Object.values(seatFareByNumber)
    .map(Number)
    .filter((fare) => Number.isFinite(fare) && fare > 0);
  if (seatFares.length > 0) return Math.min(...seatFares);

  const adultFair = Number(tripData.adult_fair);
  if (Number.isFinite(adultFair) && adultFair > 0) return adultFair;

  return Number(economyFare) || 0;
};
