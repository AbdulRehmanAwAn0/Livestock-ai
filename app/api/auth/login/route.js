import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { loginSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth";
import User from "@/models/User";
import { checkResendAllowed, isEmailVerified } from "@/lib/otp";
import { issueAndSendOtp } from "@/lib/otpService";
import { isEmailConfigured } from "@/lib/mailer";

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid input.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { email, password } = parsed.data;

    await connectDB();

    const user = await User.findOne({ email }).lean();
    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Plain password ko database ke hash se compare karein
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    // Purana user (field missing) = grandfathered verified, save kar do
    if (user.emailVerified === undefined) {
      await User.updateOne({ _id: user._id }, { $set: { emailVerified: true } });
    }

    // Unverified: session nahi, verify page par bhejo. Cooldown khatam ho
    // to naya code bhi bhej do taake user atke nahi.
    if (!isEmailVerified(user)) {
      let emailConfigured = isEmailConfigured();
      let emailSent = false;
      if (checkResendAllowed(user).allowed) {
        ({ sent: emailSent, configured: emailConfigured } =
          await issueAndSendOtp(user));
      }
      return NextResponse.json(
        {
          error: "Please verify your email first. We sent you a 6-digit code.",
          needsVerification: true,
          email: user.email,
          emailConfigured,
          emailSent,
        },
        { status: 403 }
      );
    }

    const response = NextResponse.json({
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
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Unable to login. Please try again." },
      { status: 500 }
    );
  }
}
