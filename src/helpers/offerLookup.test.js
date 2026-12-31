import {
  discountRecordFromOffer,
  isOfferAllowedForSubtrip,
  offerAllowedSubtripIds,
} from "./offerLookup.js";

describe("offerLookup route + record mapping", () => {
  const win11 = {
    id: "15",
    code: "WIN11",
    discount: 10,
    discount_type: 2,
    discount_cap: 5,
    min_discount: 40,
    max_discount: 500,
    is_active: true,
    subtrips: [
      { id: "237" },
      { id: "229" },
      { id: "323" },
    ],
  };

  test("reads allowed subtrip ids from offer.subtrips", () => {
    expect(offerAllowedSubtripIds(win11)).toEqual(["237", "229", "323"]);
  });

  test("WIN11 is not allowed on القاهرة→الطور (238)", () => {
    expect(isOfferAllowedForSubtrip(win11, 238)).toBe(false);
    expect(isOfferAllowedForSubtrip(win11, "237")).toBe(true);
  });

  test("empty subtrips stays unknown (do not block; coupon/server enforce)", () => {
    expect(
      isOfferAllowedForSubtrip({ ...win11, subtrips: [] }, "238")
    ).toBe(true);
  });

  test("discountRecordFromOffer keeps cap/min/max for payment math", () => {
    const record = discountRecordFromOffer(win11);
    expect(record).toMatchObject({
      offerer: "WIN11",
      discount: 10,
      discount_type: 2,
      discount_cap: 5,
      min_discount: 40,
      max_discount: 500,
      min_passengers: 1,
      source: "offer",
      allowedSubtripIds: ["237", "229", "323"],
    });
  });

  test("Group5 keeps the 5 passenger minimum on the checkout discount", () => {
    const record = discountRecordFromOffer({
      code: "Group5",
      discount: 15,
      discount_type: 2,
      min_passengers: 5,
    });
    expect(record.min_passengers).toBe(5);
  });
});
