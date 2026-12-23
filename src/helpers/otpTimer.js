export const OTP_TTL_SECONDS = 600;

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
