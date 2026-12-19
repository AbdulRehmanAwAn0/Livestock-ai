import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { checkResendAllowed, isEmailVerified } from "@/lib/otp";
import { issueAndSendOtp } from "@/lib/otpService";
import { isEmailConfigured } from "@/lib/mailer";

// POST { email } — naya OTP bhejo. Rate limit: 60s cooldown, 5/hour.
// Enumeration se bachne ke liye unknown/verified email par bhi generic
// success milta hai; sirf asli unverified user ko cooldown/limit error
// dikhta hai taake wo atke nahi.
const GENERIC_OK = {
  ok: true,
  message: "If this email needs verification, a new code has been sent.",
};

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body?.email || "").trim().toLowerCase();
    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 });
    }

    await connectDB();
    const user = await User.findOne({ email })
      .select(
        "_id name email emailVerified otpLastSentAt otpSendCount otpSendWindowStartedAt"
      )
      .lean();

    if (!user || isEmailVerified(user)) {
      return NextResponse.json({
        ...GENERIC_OK,
        emailConfigured: isEmailConfigured(),
      });
    }

    const check = checkResendAllowed(user);
    if (!check.allowed) {
      return NextResponse.json(
        {
          error:
            check.reason === "hourly_limit"
              ? "Too many codes requested. Please try again after some time."
              : `Please wait ${check.retryAfterSeconds} seconds before requesting a new code.`,
          retryAfterSeconds: check.retryAfterSeconds,
        },
        { status: 429 }
      );
    }

    const { sent, configured } = await issueAndSendOtp(user);
    return NextResponse.json({
      ok: true,
      message: configured
        ? "A new code has been sent to your email."
        : "Email service is not configured yet. Please contact the admin to verify your account.",
      emailConfigured: configured,
      emailSent: sent,
    });
  } catch (error) {
    console.error("Resend OTP error:", error);
    return NextResponse.json(
      { error: "Unable to send code. Please try again." },
      { status: 500 }
    );
  }
}
