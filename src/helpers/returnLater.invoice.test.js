import {
  buildReturnLaterCheckoutPayload,
  formatEgyptInvoiceDate,
  mergeBookingApiReturnLater,
  normalizeReturnLaterForDisplay,
  normalizeReturnLaterRoundTripPercent,
  resolveReturnLaterRoundTripPercent,
  returnLaterSelectPath,
} from "./returnLater.js";

describe("returnLater invoice display helpers", () => {
  test("formatEgyptInvoiceDate converts ISO to dd-mm-yyyy", () => {
    expect(formatEgyptInvoiceDate("2026-12-31")).toBe("31-12-2026");
    expect(formatEgyptInvoiceDate("2026-12-31T00:00:00Z")).toBe("31-12-2026");
    expect(formatEgyptInvoiceDate("31-12-2026")).toBe("31-12-2026");
    expect(formatEgyptInvoiceDate("")).toBe("—");
  });

  test("normalizeReturnLaterForDisplay formats valid_until", () => {
    const view = normalizeReturnLaterForDisplay({
      entitlement_status: "pending",
      valid_until: "2026-12-15",
      locked_return_fare: 400,
      return_from: "شرم الشيخ",
      return_to: "القاهرة",
    });
    expect(view.valid_until).toBe("15-12-2026");
    expect(normalizeReturnLaterForDisplay(null)).toBeNull();
    expect(normalizeReturnLaterForDisplay({})).toBeNull();
  });

  test("returnLaterSelectPath prefers entitlement id", () => {
    expect(returnLaterSelectPath({ entitlement_id: 9 }, "TB1")).toBe(
      "/account/return-later/9"
    );
    expect(returnLaterSelectPath({}, "TB1")).toBe(
      "/account/return-later/booking/TB1"
    );
  });

  test("mergeBookingApiReturnLater lifts envelope return_later", () => {
    const merged = mergeBookingApiReturnLater(
      { booking_id: "TB1" },
      {
        return_later: {
          entitlement_status: "pending",
          locked_return_fare: 100,
        },
        verify_url: "https://example.test/v",
      }
    );
    expect(merged.return_later.locked_return_fare).toBe(100);
    expect(merged.booking_type).toBe("round_trip_return_date_later");
    expect(merged.verify_url).toBe("https://example.test/v");
    expect(mergeBookingApiReturnLater({ booking_id: "TB2" }, {})).toEqual({
      booking_id: "TB2",
    });
  });

  test("normalizeReturnLaterRoundTripPercent rejects money-sized values", () => {
    expect(normalizeReturnLaterRoundTripPercent(160)).toBe(0);
    expect(normalizeReturnLaterRoundTripPercent(10)).toBe(10);
    expect(normalizeReturnLaterRoundTripPercent(0)).toBe(0);
  });

  test("buildReturnLaterCheckoutPayload matches app pay field rules", () => {
    // Screenshot case: 800 + 800 − 160 = 1440 with 10% trip discount.
    const quote = {
      outbound_fare: 800,
      return_fare: 800,
      roundtrip_discount: 160, // money in quote UI
      tax: 0,
      grand_total: 1440,
    };
    const payload = buildReturnLaterCheckoutPayload({
      bookingInfo: {
        trip_id: 1,
        subtripId: 2,
        seatnumbers: "1,2",
        totalseat: 2,
        pickstand: 3,
        dropstand: 4,
        roundTripDiscount: 10,
      },
      searchInfo: {
        pickLocation: 10,
        dropLocation: 20,
        journeydate: "2026-12-10",
      },
      passengerInfo: { login_email: "a@b.com", login_mobile: "010" },
      quote,
      payMethod: 8,
      discount: { source: "round_trip", discount: "10" },
    });

    expect(payload.amount).toBe(1440);
    expect(payload.grandtotal).toBe(1440);
    expect(payload.totalprice).toBe(1600);
    expect(payload.roundTripDiscount).toBe(10);
    expect(payload.roundtrip_discount).toBe(10);
    expect(payload.discount).toBe(0);
    expect(payload.offerer).toBe("0");
    expect(payload.outbound_fare).toBe(800);
    expect(payload.locked_return_fare).toBe(800);
    expect(payload.booking_type).toBe("round_trip_return_date_later");
  });

  test("resolveReturnLaterRoundTripPercent derives percent from quote money", () => {
    expect(
      resolveReturnLaterRoundTripPercent({
        quote: {
          outbound_fare: 800,
          return_fare: 800,
          roundtrip_discount: 160,
        },
        tripRoundTripDiscount: null,
      })
    ).toBe(10);
  });
});
