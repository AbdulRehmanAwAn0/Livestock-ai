import crypto from "crypto";
import bcrypt from "bcryptjs";

// Email OTP verification rules (register -> 6-digit code -> verified).
// Plain OTP kabhi database mein save nahi hota, sirf bcrypt hash.

export const OTP_LENGTH = 6;
export const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
export const OTP_MAX_ATTEMPTS = 5; // galat try ke baad code cancel
export const OTP_RESEND_COOLDOWN_MS = 60 * 1000; // 60 seconds
export const OTP_MAX_SENDS_PER_HOUR = 5;
export const OTP_SEND_WINDOW_MS = 60 * 60 * 1000;

export function generateOtp() {
  // crypto random, 000000-999999 (leading zeros bhi theek hain)
  return String(crypto.randomInt(0, 1000000)).padStart(OTP_LENGTH, "0");
}

export function isValidOtpFormat(code) {
  return typeof code === "string" && /^\d{6}$/.test(code.trim());
}

export async function hashOtp(code) {
  return bcrypt.hash(String(code), 10);
}

export async function verifyOtpHash(code, otpHash) {
  if (!otpHash) return false;
  return bcrypt.compare(String(code), otpHash);
}

// Naya OTP issue karne ke liye user fields (hash caller banata hai).
// Send-count window: 1 ghante mein max 5 codes.
export function nextOtpSendState(user, now = new Date()) {
  const windowStart = user?.otpSendWindowStartedAt
    ? new Date(user.otpSendWindowStartedAt)
    : null;
  const inWindow =
    windowStart && now.getTime() - windowStart.getTime() < OTP_SEND_WINDOW_MS;
  return {
    otpSendWindowStartedAt: inWindow ? windowStart : now,
    otpSendCount: inWindow ? (user.otpSendCount || 0) + 1 : 1,
  };
}

// Resend allowed hai ya nahi (cooldown + hourly cap). Pure function, testable.
export function checkResendAllowed(user, now = new Date()) {
  const lastSent = user?.otpLastSentAt ? new Date(user.otpLastSentAt) : null;
  if (lastSent) {
    const elapsed = now.getTime() - lastSent.getTime();
    if (elapsed < OTP_RESEND_COOLDOWN_MS) {
      return {
        allowed: false,
        reason: "cooldown",
        retryAfterSeconds: Math.ceil((OTP_RESEND_COOLDOWN_MS - elapsed) / 1000),
      };
    }
  }
  const windowStart = user?.otpSendWindowStartedAt
    ? new Date(user.otpSendWindowStartedAt)
    : null;
  if (
    windowStart &&
    now.getTime() - windowStart.getTime() < OTP_SEND_WINDOW_MS &&
    (user.otpSendCount || 0) >= OTP_MAX_SENDS_PER_HOUR
  ) {
    return {
      allowed: false,
      reason: "hourly_limit",
      retryAfterSeconds: Math.ceil(
        (OTP_SEND_WINDOW_MS - (now.getTime() - windowStart.getTime())) / 1000
      ),
    };
  }
  return { allowed: true };
}

// Verify attempt se pehle ki state check (hash compare caller karta hai).
// Returns { ok:true } ya { ok:false, reason: "no_code"|"expired"|"too_many_attempts" }
export function checkOtpState(user, now = new Date()) {
  if (!user?.otpHash || !user?.otpExpiresAt) {
    return { ok: false, reason: "no_code" };
  }
  if ((user.otpAttempts || 0) >= OTP_MAX_ATTEMPTS) {
    return { ok: false, reason: "too_many_attempts" };
  }
  if (now.getTime() > new Date(user.otpExpiresAt).getTime()) {
    return { ok: false, reason: "expired" };
  }
  return { ok: true };
}

// OTP clear karne wale fields (verify success / cancel par)
export const OTP_CLEAR_FIELDS = {
  otpHash: null,
  otpExpiresAt: null,
  otpAttempts: 0,
};

// Purane users (OTP system se pehle ke) grandfathered verified hain:
// emailVerified field hi nahi hai to verified samjho. Sirf explicit
// false = unverified (naye registrations).
export function isEmailVerified(user) {
  return user?.emailVerified !== false;
}
