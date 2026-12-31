import {
  computeOfferDiscountAmount,
  isRoundTripSavingsDiscount,
  normalizeDiscountRecord,
  resolveCheckoutDiscount,
} from "./checkoutDiscount.js";
// computeOfferDiscountForBooking covered via resolveCheckoutDiscount seatCount

describe("checkoutDiscount offer handling", () => {
  test("percentage coupon without offerer is NOT round-trip savings", () => {
    const discount = { discount: "10", discount_type: "2" };
    expect(isRoundTripSavingsDiscount(discount)).toBe(false);

    const fare = resolveCheckoutDiscount(600, discount, { isRoundTrip: false });
    expect(fare.couponAmount).toBe(60);
    expect(fare.payable).toBe(540);
    expect(fare.grandtotal ?? fare.payable).toBe(540);
  });

  test("WIN11-style cap then min_discount matches server (not raw 10%)", () => {
    // Server: 10% of 500 = 50 → cap 5 → 5 → min 40 → 40. Client raw 50 was rejected.
    const discount = {
      discount: "10",
      discount_type: "2",
      offerer: "WIN11",
      source: "offer",
      discount_cap: 5,
      min_discount: 40,
      max_discount: 500,
    };
    expect(computeOfferDiscountAmount(500, discount)).toBe(40);
    const fare = resolveCheckoutDiscount(500, discount, { isRoundTrip: false });
    expect(fare.couponAmount).toBe(40);
    expect(fare.payable).toBe(460);
    expect(fare.offerer).toBe("WIN11");
  });

  test("WIN11 applies per seat then sums (2×500 → discount 80, payable 920)", () => {
    // Screenshot case: UI showed raw 10% → 900; server expects 80 off → 920.
    const discount = {
      discount: "10",
      discount_type: "2",
      offerer: "WIN11",
      source: "offer",
      discount_cap: 5,
      min_discount: 40,
      max_discount: 500,
    };
    const fare = resolveCheckoutDiscount(1000, discount, {
      isRoundTrip: false,
      seatCount: 2,
    });
    expect(fare.couponAmount).toBe(80);
    expect(fare.payable).toBe(920);
  });

  test("WIN11 three seats → discount 120", () => {
    const discount = {
      discount: 10,
      discount_type: 2,
      discount_cap: 5,
      min_discount: 40,
      max_discount: 500,
      offerer: "WIN11",
    };
    const fare = resolveCheckoutDiscount(1500, discount, {
      seatCount: 3,
      seatnumbers: "9,10,11",
    });
    expect(fare.couponAmount).toBe(120);
    expect(fare.payable).toBe(1380);
  });

  test("offer max_discount caps large percent amounts", () => {
    const discount = {
      discount: "50",
      discount_type: "2",
      discount_cap: 1000,
      min_discount: 0,
      max_discount: 80,
      offerer: "BIG50",
    };
    expect(computeOfferDiscountAmount(400, discount)).toBe(80);
  });

  test("only source=round_trip counts as round-trip savings", () => {
    const discount = {
      discount: "10",
      discount_type: "2",
      source: "round_trip",
    };
    expect(isRoundTripSavingsDiscount(discount)).toBe(true);

    const oneWay = resolveCheckoutDiscount(600, discount, {
      isRoundTrip: false,
    });
    expect(oneWay.couponAmount).toBe(0);
    expect(oneWay.payable).toBe(600);

    const roundTrip = resolveCheckoutDiscount(600, discount, {
      isRoundTrip: true,
    });
    expect(roundTrip.roundTripAmount).toBe(60);
    expect(roundTrip.payable).toBe(540);
    expect(roundTrip.couponAmount).toBe(0);
  });

  test("normalizeDiscountRecord unwraps API data and keeps promo code as offerer", () => {
    const normalized = normalizeDiscountRecord(
      {
        status: "success",
        data: { discount: "10", discount_type: "2" },
      },
      "SAVE10"
    );
    expect(normalized.offerer).toBe("SAVE10");
    expect(normalized.discount).toBe("10");

    const fare = resolveCheckoutDiscount(600, normalized, {
      isRoundTrip: false,
    });
    expect(fare.offerer).toBe("SAVE10");
    expect(fare.couponAmount).toBe(60);
    expect(fare.payable).toBe(540);
  });

  test("Group5 does not discount a booking below 5 passengers", () => {
    const discount = {
      discount: 15,
      discount_type: 2,
      offerer: "Group5",
      source: "offer",
      min_passengers: 5,
      min_discount: 50,
      max_discount: 700,
      discount_cap: 500,
    };
    const oneSeat = resolveCheckoutDiscount(650, discount, {
      isRoundTrip: false,
      seatCount: 1,
      seatnumbers: "11",
    });
    expect(oneSeat.couponAmount).toBe(0);
    expect(oneSeat.payable).toBe(650);
    expect(oneSeat.offerer).toBe("");

    const fiveSeats = resolveCheckoutDiscount(3250, discount, {
      isRoundTrip: false,
      seatCount: 5,
      seatnumbers: "1,2,3,4,5",
    });
    expect(fiveSeats.couponAmount).toBe(487.5);
    expect(fiveSeats.payable).toBe(2762.5);
    expect(fiveSeats.offerer).toBe("Group5");
  });

  test("flat coupon amount is applied and sent as discount", () => {
    const fare = resolveCheckoutDiscount(
      600,
      { discount: 60, discount_type: "1", offerer: "FLAT60", source: "coupon" },
      { isRoundTrip: false }
    );
    expect(fare.couponAmount).toBe(60);
    expect(fare.payable).toBe(540);
    expect(fare.offerer).toBe("FLAT60");
  });
});
