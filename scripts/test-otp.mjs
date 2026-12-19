import assert from "node:assert/strict";
import {
  OTP_MAX_ATTEMPTS,
  checkOtpState,
  checkResendAllowed,
  generateOtp,
  hashOtp,
  isEmailVerified,
  isValidOtpFormat,
  nextOtpSendState,
  verifyOtpHash,
} from "../lib/otp.js";

// OTP unit checks (lib/otp.js) — DB/email mocks ki zaroorat nahi, pure logic
const now = new Date("2026-12-18T00:30:00Z");
const minute = 60 * 1000;

// 1. Generated code hamesha 6 digits
for (let i = 0; i < 50; i++) {
  assert.match(generateOtp(), /^\d{6}$/);
}
assert.equal(isValidOtpFormat("012345"), true);
assert.equal(isValidOtpFormat("12345"), false);
assert.equal(isValidOtpFormat("12345a"), false);
console.log("PASS: 1. OTP format 6 digits");

// 2. Hash: plain code hash mein nahi, sahi code match, galat nahi
const hash = await hashOtp("482913");
assert.notEqual(hash, "482913");
assert.equal(await verifyOtpHash("482913", hash), true);
assert.equal(await verifyOtpHash("482914", hash), false);
assert.equal(await verifyOtpHash("482913", null), false);
console.log("PASS: 2. OTP bcrypt hash verify");

// 3. State: active code ok
let user = {
  otpHash: hash,
  otpExpiresAt: new Date(now.getTime() + 9 * minute),
  otpAttempts: 0,
};
assert.deepEqual(checkOtpState(user, now), { ok: true });
console.log("PASS: 3. Active OTP state ok");

// 4. Expired code rejected
user = { ...user, otpExpiresAt: new Date(now.getTime() - minute) };
assert.equal(checkOtpState(user, now).reason, "expired");
console.log("PASS: 4. Expired OTP rejected");

// 5. Max attempts ke baad rejected (expiry se pehle bhi)
user = {
  otpHash: hash,
  otpExpiresAt: new Date(now.getTime() + 9 * minute),
  otpAttempts: OTP_MAX_ATTEMPTS,
};
assert.equal(checkOtpState(user, now).reason, "too_many_attempts");
console.log("PASS: 5. Too many attempts rejected");

// 6. Code hi nahi -> no_code
assert.equal(checkOtpState({}, now).reason, "no_code");
assert.equal(checkOtpState(null, now).reason, "no_code");
console.log("PASS: 6. No active code");

// 7. Resend cooldown 60s
user = { otpLastSentAt: new Date(now.getTime() - 30 * 1000) };
let check = checkResendAllowed(user, now);
assert.equal(check.allowed, false);
assert.equal(check.reason, "cooldown");
assert.equal(check.retryAfterSeconds, 30);
user = { otpLastSentAt: new Date(now.getTime() - 61 * 1000) };
assert.equal(checkResendAllowed(user, now).allowed, true);
assert.equal(checkResendAllowed({}, now).allowed, true);
console.log("PASS: 7. Resend 60s cooldown");

// 8. Hourly cap: 5 sends/hour ke baad blocked, window guzarne par allowed
user = {
  otpLastSentAt: new Date(now.getTime() - 5 * minute),
  otpSendWindowStartedAt: new Date(now.getTime() - 30 * minute),
  otpSendCount: 5,
};
check = checkResendAllowed(user, now);
assert.equal(check.allowed, false);
assert.equal(check.reason, "hourly_limit");
user = { ...user, otpSendWindowStartedAt: new Date(now.getTime() - 61 * minute) };
assert.equal(checkResendAllowed(user, now).allowed, true);
console.log("PASS: 8. Max 5 codes per hour");

// 9. Send-state window counting
let state = nextOtpSendState({}, now);
assert.equal(state.otpSendCount, 1);
state = nextOtpSendState(
  { otpSendWindowStartedAt: new Date(now.getTime() - 10 * minute), otpSendCount: 3 },
  now
);
assert.equal(state.otpSendCount, 4);
state = nextOtpSendState(
  { otpSendWindowStartedAt: new Date(now.getTime() - 2 * 60 * minute), otpSendCount: 5 },
  now
);
assert.equal(state.otpSendCount, 1);
console.log("PASS: 9. Send window counting");

// 10. Grandfathering: field missing = verified, sirf false = unverified
assert.equal(isEmailVerified({}), true);
assert.equal(isEmailVerified({ emailVerified: true }), true);
assert.equal(isEmailVerified({ emailVerified: false }), false);
console.log("PASS: 10. Existing users grandfathered verified");

console.log("\nAll OTP tests passed.");
