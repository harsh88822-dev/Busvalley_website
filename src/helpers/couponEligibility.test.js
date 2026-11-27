import {
  bookingSubtripIds,
  extractAllowedSubtripIds,
  isCouponEligibleForSubtrips,
  parseCouponValidationRows,
  reconcileStoredCouponDiscount,
} from "./couponEligibility.js";
import { normalizeDiscountRecord } from "./checkoutDiscount.js";

describe("couponEligibility route scope", () => {
  const sharmValidation = {
    status: "success",
    response: 200,
    discount: "10",
    discount_type: "2",
    data: JSON.stringify([
      {
        coupon_id: "49",
        code: "SHARM10",
        discount: "10",
        discount_type: "2",
        coupon_detail_id: "295",
        sub_trip_id: '["237","323","363"]',
        main_trip_id: "75",
        company_id: "4",
      },
    ]),
  };

  test("parses nested JSON string coupon_details sub_trip_id lists", () => {
    const rows = parseCouponValidationRows(sharmValidation.data);
    expect(rows).toHaveLength(1);
    expect(extractAllowedSubtripIds(sharmValidation)).toEqual([
      "237",
      "323",
      "363",
    ]);
  });

  test("normalizeDiscountRecord keeps SHARM10 allowed subtrips", () => {
    const normalized = normalizeDiscountRecord(sharmValidation, "SHARM10");
    expect(normalized.offerer).toBe("SHARM10");
    expect(normalized.allowedSubtripIds).toEqual(["237", "323", "363"]);
  });

  test("SHARM10 is eligible on Cairo↔Sharm subtrip 237 only", () => {
    const discount = normalizeDiscountRecord(sharmValidation, "SHARM10");
    expect(isCouponEligibleForSubtrips(discount, ["237"])).toBe(true);
    expect(isCouponEligibleForSubtrips(discount, ["238"])).toBe(false);
    expect(isCouponEligibleForSubtrips(discount, ["235"])).toBe(false);
  });

  test("reconcile clears SHARM10 when booking is القاهرة→الطور (238)", () => {
    const discount = normalizeDiscountRecord(sharmValidation, "SHARM10");
    const bookingInfo = { subtripId: 238, trip_id: 75 };
    const remaining = reconcileStoredCouponDiscount(bookingInfo, discount);
    expect(remaining).toBeNull();
  });

  test("reconcile keeps SHARM10 on Sharm subtrip booking", () => {
    const discount = normalizeDiscountRecord(sharmValidation, "SHARM10");
    const bookingInfo = { subtripId: "237" };
    expect(reconcileStoredCouponDiscount(bookingInfo, discount)).toEqual(
      discount
    );
  });

  test("bookingSubtripIds reads round-trip legs", () => {
    expect(
      bookingSubtripIds({
        isRoundTrip: true,
        departure: { subtripId: 237 },
        return: { subtripId: 229 },
      })
    ).toEqual(["237", "229"]);
  });

  test("round-trip savings marker is not treated as a scoped coupon", () => {
    const discount = {
      discount: "10",
      discount_type: "2",
      source: "round_trip",
    };
    expect(isCouponEligibleForSubtrips(discount, ["238"])).toBe(true);
  });
});
