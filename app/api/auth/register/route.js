import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import { registerSchema } from "@/lib/validators";
import { setSessionCookie } from "@/lib/auth";
import User from "@/models/User";
import { trialEndFrom } from "@/lib/plans";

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
    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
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
      // Naye user ko 3 din ka free trial (phir Basic Rs 5,000/month se shuru)
      plan: "trial",
      trialEndsAt: trialEndFrom(),
      planExpiresAt: null,
    });

    const response = NextResponse.json(
      {
        user: {
          id: String(newUser._id),
          name: newUser.name,
          email: newUser.email,
          preferredLanguage: newUser.preferredLanguage,
        },
      },
      { status: 201 }
    );

    // Register ke sath hi session cookie set kar dein
    setSessionCookie(response, newUser._id);
    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Unable to create account. Please try again." },
      { status: 500 }
    );
  }
}
