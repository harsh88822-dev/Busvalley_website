import { formatOtpCountdown, otpDigits, otpExpiresIn, otpSecondsLeft } from "./otpTimer";

describe("otpTimer", () => {
  test("defaults to a 10 minute code lifetime", () => {
    expect(otpExpiresIn(undefined)).toBe(600);
    expect(otpExpiresIn(0)).toBe(600);
    expect(formatOtpCountdown(600)).toBe("10:00");
    expect(formatOtpCountdown(59)).toBe("00:59");
  });

  test("counts down from the deadline", () => {
    expect(otpSecondsLeft(1_000, 400)).toBe(1);
    expect(otpSecondsLeft(1_000, 1_000)).toBe(0);
  });

  test("keeps Arabic digits in the verification code", () => {
    expect(otpDigits("١٢٣٤٥٦")).toBe("123456");
    expect(otpDigits("۱۲۳۴۵۶")).toBe("123456");
  });
});
