import {
  buildRoundTripDiscountNotice,
  buildRoundTripDiscountTripLine,
  splitRoundTripNoticeHighlights,
  collectRoundTripPercents,
  estimateRoundTripDiscountAmount,
  isRoundTripSearchType,
  tripListMatchesRoute,
  tripRoundTripDiscountAmount,
  tripsMatchingSearch,
} from "./roundTripDiscountNotice.js";

describe("roundTripDiscountNotice", () => {
  test("isRoundTripSearchType covers round trip and return later", () => {
    expect(isRoundTripSearchType("round_trip")).toBe(true);
    expect(isRoundTripSearchType("return_later")).toBe(true);
    expect(isRoundTripSearchType("one_way")).toBe(false);
  });

  test("collectRoundTripPercents ignores zero/off trips", () => {
    expect(
      collectRoundTripPercents([
        { roundTripDiscount: 10 },
        { roundTripDiscount: 0 },
        { round_trip_discount: 15 },
      ])
    ).toEqual([10, 15]);
  });

  test("estimateRoundTripDiscountAmount uses listed outbound fare x2", () => {
    expect(
      estimateRoundTripDiscountAmount(
        [{ roundTripDiscount: 10, adult_fair: 500 }],
        10
      )
    ).toBe(100);
  });

  test("buildRoundTripDiscountNotice matches client example once trips load", () => {
    const notice = buildRoundTripDiscountNotice({
      tripType: "round_trip",
      fromName: "Cairo",
      toName: "Sharm",
      trips: [{ roundTripDiscount: 10, adult_fair: 500 }],
      currency: "EGP",
    });
    expect(notice.body).toContain("10%");
    expect(notice.body).toContain("100 EGP");
    expect(notice.body).toContain("Cairo");
    expect(notice.body).toContain("Sharm");
    expect(notice.highlights).toEqual(["10%", "100 EGP"]);
    expect(
      splitRoundTripNoticeHighlights(notice.body, notice.highlights).filter(
        (part) => part.highlight
      ).map((part) => part.text)
    ).toEqual(["10%", "100 EGP"]);
  });

  test("one-way search has no notice", () => {
    expect(
      buildRoundTripDiscountNotice({
        tripType: "one_way",
        fromName: "Cairo",
        toName: "Sharm",
      })
    ).toBeNull();
  });

  test("each trip keeps its own round-trip saving", () => {
    expect(
      tripRoundTripDiscountAmount({ roundTripDiscount: 10, adult_fair: 550 })
    ).toBe(110);
    expect(
      tripRoundTripDiscountAmount({ roundTripDiscount: 10, adult_fair: 500 })
    ).toBe(100);
    expect(
      buildRoundTripDiscountTripLine({
        trip: { roundTripDiscount: 10, adult_fair: 550 },
        currency: "EGP",
      })
    ).toContain("110 EGP");
  });

  test("trip list must match the searched route and date", () => {
    const trips = [
      {
        pick_location_id: 32,
        drop_location_id: 41,
        roundTripDiscount: 10,
        adult_fair: 550,
      },
    ];
    expect(
      tripListMatchesRoute({
        trips,
        pickLocationId: 32,
        dropLocationId: 41,
        journeyDate: "2026-12-19",
        searchedDate: "2026-12-19",
      })
    ).toBe(true);
    expect(
      tripListMatchesRoute({
        trips,
        pickLocationId: 32,
        dropLocationId: 41,
        journeyDate: "2026-12-22",
        searchedDate: "2026-12-19",
      })
    ).toBe(false);
  });

  test("Cairo to Altour banner uses the 430 fare and ignores the return fare", () => {
    const outbound = {
      id: 336,
      roundTripDiscount: 10,
      adult_fair: 430,
      pick_location_id: 32,
      drop_location_id: 43,
      journeydate: "2026-12-22",
      seatclass_price: [
        { seatClass: "Economy class", seatClassId: "999", fare: "430", FinalFare: "430" },
      ],
    };
    const returning = {
      id: 235,
      roundTripDiscount: 10,
      adult_fair: 400,
      pick_location_id: 43,
      drop_location_id: 32,
      journeydate: "2026-12-22",
      seatclass_price: [
        { seatClass: "First class", seatClassId: "6", fare: "500", FinalFare: "500" },
        { seatClass: "Economy class", seatClassId: "999", fare: "400", FinalFare: "400" },
      ],
    };

    expect(tripRoundTripDiscountAmount(outbound)).toBe(86);
    expect(tripRoundTripDiscountAmount(returning)).toBe(80);

    const scoped = tripsMatchingSearch([outbound, returning], {
      pickLocationId: 32,
      dropLocationId: 43,
      journeyDate: "2026-12-22",
    });
    expect(scoped).toEqual([outbound]);

    const notice = buildRoundTripDiscountNotice({
      tripType: "round_trip",
      fromName: "Cairo",
      toName: "Altour",
      trips: scoped,
      currency: "EGP",
    });
    expect(notice.body).toContain("(86 EGP)");
    expect(notice.body).not.toContain("from 80");
    expect(notice.highlights).toEqual(["10%", "86 EGP"]);
  });

  test("different trip fares produce different discount amounts", () => {
    const notice = buildRoundTripDiscountNotice({
      tripType: "round_trip",
      fromName: "Cairo",
      toName: "Sharm",
      trips: [
        { roundTripDiscount: 10, adult_fair: 500 },
        { roundTripDiscount: 10, adult_fair: 550 },
      ],
      currency: "EGP",
    });
    expect(notice.body).toContain("10%");
    expect(notice.body).toContain("from 100 EGP");
    expect(notice.body).toContain("Cairo");
    expect(notice.body).toContain("Sharm");
  });
});
