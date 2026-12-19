import User from "@/models/User";
import {
  OTP_EXPIRY_MS,
  generateOtp,
  hashOtp,
  nextOtpSendState,
} from "@/lib/otp";
import { sendOtpEmail } from "@/lib/mailer";

// Naya OTP banao, hash save karo, email bhejo.
// Returns { sent, configured } from mailer. Caller rate-limit check
// (checkResendAllowed) pehle khud karta hai jahan zaroori ho.
export async function issueAndSendOtp(user) {
  const code = generateOtp();
  const now = new Date();
  await User.updateOne(
    { _id: user._id },
    {
      $set: {
        otpHash: await hashOtp(code),
        otpExpiresAt: new Date(now.getTime() + OTP_EXPIRY_MS),
        otpAttempts: 0,
        otpLastSentAt: now,
        ...nextOtpSendState(user, now),
      },
    }
  );
  return sendOtpEmail({ to: user.email, name: user.name, code });
}
