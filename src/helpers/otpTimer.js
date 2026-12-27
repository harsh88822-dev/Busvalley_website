export const OTP_TTL_SECONDS = 600;

export function otpDigits(value) {
  const mapped = String(value || "").replace(/[٠-٩۰-۹]/g, (digit) => {
    const code = digit.charCodeAt(0);
    const base = code >= 0x06f0 ? 0x06f0 : 0x0660;
    return String(code - base);
  });

  return mapped.replace(/\D/g, "").slice(0, 6);
}

export function otpExpiresIn(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : OTP_TTL_SECONDS;
}

export function formatOtpCountdown(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const minutes = String(Math.floor(safe / 60)).padStart(2, "0");
  const rest = String(safe % 60).padStart(2, "0");
  return `${minutes}:${rest}`;
}

export function otpSecondsLeft(deadline, now = Date.now()) {
  if (!deadline) return 0;
  const ms = deadline - now;
  if (ms <= 0) return 0;
  return Math.ceil(ms / 1000);
}
