import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { setSessionCookie } from "@/lib/auth";
import User from "@/models/User";
import {
  OTP_CLEAR_FIELDS,
  OTP_MAX_ATTEMPTS,
  checkOtpState,
  isEmailVerified,
  isValidOtpFormat,
  verifyOtpHash,
} from "@/lib/otp";

// POST { email, code } — sahi code par emailVerified=true + session cookie
// (login jaisa). Galat code par attempts badhte hain, 5 par code cancel.
export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = String(body?.email || "").trim().toLowerCase();
    const code = String(body?.code || "").trim();

    if (!email || !isValidOtpFormat(code)) {
      return NextResponse.json(
        { error: "Please enter the 6-digit code sent to your email." },
        { status: 400 }
      );
    }

    await connectDB();
    const user = await User.findOne({ email })
      .select(
        "_id name email preferredLanguage emailVerified otpHash otpExpiresAt otpAttempts"
      )
      .lean();

    // Generic error — ye nahi batate ke email registered hai ya nahi
    if (!user) {
      return NextResponse.json(
        { error: "Invalid or expired code. Please request a new code." },
        { status: 400 }
      );
    }

    if (isEmailVerified(user)) {
      return NextResponse.json({
        ok: true,
        alreadyVerified: true,
        message: "Your email is already verified. Please login.",
      });
    }

    const state = checkOtpState(user);
    if (!state.ok) {
      if (state.reason === "too_many_attempts") {
        await User.updateOne({ _id: user._id }, { $set: OTP_CLEAR_FIELDS });
      }
      return NextResponse.json(
        {
          error:
            state.reason === "expired"
              ? "This code has expired. Please request a new code."
              : state.reason === "too_many_attempts"
                ? "Too many wrong attempts. Please request a new code."
                : "No active code. Please request a new code.",
        },
        { status: 400 }
      );
    }

    const matches = await verifyOtpHash(code, user.otpHash);
    if (!matches) {
      const attempts = (user.otpAttempts || 0) + 1;
      const exhausted = attempts >= OTP_MAX_ATTEMPTS;
      await User.updateOne(
        { _id: user._id },
        {
          $set: exhausted
            ? OTP_CLEAR_FIELDS
            : { otpAttempts: attempts },
        }
      );
      return NextResponse.json(
        {
          error: exhausted
            ? "Too many wrong attempts. Please request a new code."
            : `Incorrect code. ${OTP_MAX_ATTEMPTS - attempts} attempt(s) left.`,
        },
        { status: 400 }
      );
    }

    await User.updateOne(
      { _id: user._id },
      { $set: { emailVerified: true, ...OTP_CLEAR_FIELDS } }
    );

    const response = NextResponse.json({
      ok: true,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        preferredLanguage: user.preferredLanguage,
      },
    });
    setSessionCookie(response, user._id);
    return response;
  } catch (error) {
    console.error("Verify email error:", error);
    return NextResponse.json(
      { error: "Unable to verify. Please try again." },
      { status: 500 }
    );
  }
}
