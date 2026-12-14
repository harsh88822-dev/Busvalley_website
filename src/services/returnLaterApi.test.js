import {
  classifyReturnLaterError,
  isWalletPayMethodValue,
  toNumber,
} from "./returnLaterApi.js";
import {
  canAddReturn,
  isValidReturnLaterDate,
  readReturnLaterBookingFlag,
  seatCountMatches,
} from "../helpers/returnLater.js";

describe("returnLater helpers", () => {
  test("toNumber parses currency-like strings", () => {
    expect(toNumber("1,250.50")).toBe(1250.5);
    expect(toNumber(null)).toBeNull();
  });

  test("classifyReturnLaterError maps HTTP codes", () => {
    expect(classifyReturnLaterError({ status: 402 })).toBe("payment_required");
    expect(classifyReturnLaterError({ status: 409 })).toBe("conflict");
    expect(classifyReturnLaterError({ status: 422 })).toBe("validation");
  });

  test("isWalletPayMethodValue detects wallet id and label", () => {
    expect(isWalletPayMethodValue("wallet")).toBe(true);
    expect(isWalletPayMethodValue("8")).toBe(true);
    expect(isWalletPayMethodValue("geidea")).toBe(false);
    expect(isWalletPayMethodValue("6")).toBe(false);
  });

  test("return date must be after outbound and on/before valid_until", () => {
    expect(
      isValidReturnLaterDate({
        returnDate: "2026-11-10",
        outboundJourneyDate: "2026-11-05",
        validUntil: "2026-11-20",
      })
    ).toBe(true);
    expect(
      isValidReturnLaterDate({
        returnDate: "2026-11-05",
        outboundJourneyDate: "2026-11-05",
        validUntil: "2026-11-20",
      })
    ).toBe(false);
    expect(
      isValidReturnLaterDate({
        returnDate: "2026-11-21",
        outboundJourneyDate: "2026-11-05",
        validUntil: "2026-11-20",
      })
    ).toBe(false);
    expect(
      isValidReturnLaterDate({
        returnDate: "2026-11-20",
        outboundJourneyDate: "2026-11-05",
        validUntil: "2026-11-20",
      })
    ).toBe(true);
  });

  test("seatCountMatches requires exact group size", () => {
    expect(seatCountMatches("1,2,3", 3)).toBe(true);
    expect(seatCountMatches(["1", "2"], 3)).toBe(false);
  });

  test("canAddReturn only for pending + flag", () => {
    expect(
      canAddReturn({ entitlement_status: "pending", can_add_return: true })
    ).toBe(true);
    expect(
      canAddReturn({ entitlement_status: "used", can_add_return: true })
    ).toBe(false);
  });

  test("readReturnLaterBookingFlag detects search/booking markers", () => {
    expect(
      readReturnLaterBookingFlag({ returnDateLater: true }, null)
    ).toBe(true);
    expect(
      readReturnLaterBookingFlag(null, { tripType: "return_later" })
    ).toBe(true);
    expect(readReturnLaterBookingFlag({ isRoundTrip: true }, null)).toBe(false);
  });
});
