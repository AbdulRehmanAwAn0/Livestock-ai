import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import User from "@/models/User";
import { trialEndFrom } from "@/lib/plans";
import { isEmailVerified } from "@/lib/otp";
import { issueAndSendOtp } from "@/lib/otpService";

export async function POST(request) {
  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid input.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const { name, email, password } = parsed.data;

    await connectDB();

    // Check karein ke ye email pehle se registered to nahi
    const existingUser = await User.findOne({ email })
      .select("_id emailVerified")
      .lean();
    if (existingUser) {
      const verified = isEmailVerified(existingUser);
      return NextResponse.json(
        {
          error: verified
            ? "An account with this email already exists. Please login."
            : "This email is already registered but not verified. Please login to get a new verification code.",
          needsVerification: !verified,
          email,
        },
        { status: 409 }
      );
    }

    // Password ko bcryptjs se hash karein (cost factor 10), plain password save na karein
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name,
      email,
      passwordHash,
      preferredLanguage: "en",
      // Email OTP se verify hoga, tab tak login nahi
      emailVerified: false,
      // Naye user ko 3 din ka free trial (phir Basic Rs 5,000/month se shuru)
      plan: "trial",
      trialEndsAt: trialEndFrom(),
      planExpiresAt: null,
    });

    // OTP bhejo. Agar RESEND_API_KEY set nahi hai to account ban jata hai,
    // code generate hota hai, lekin email nahi jati — verify page par
    // "email service not configured, contact admin" dikhega aur admin
    // /admin se manually verify kar sakta hai.
    const { sent, configured } = await issueAndSendOtp(newUser);

    return NextResponse.json(
      {
        needsVerification: true,
        email: newUser.email,
        emailConfigured: configured,
        emailSent: sent,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Unable to create account. Please try again." },
      { status: 500 }
    );
  }
}
