import {
  formatEgyptInvoiceDate,
  mergeBookingApiReturnLater,
  normalizeReturnLaterForDisplay,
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
});
