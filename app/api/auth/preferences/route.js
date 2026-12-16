import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import User from "@/models/User";

const prefSchema = z.object({
  preferredLanguage: z.enum(["en", "ur"]),
});

// User ki language preference (EN / UR) cookie + database mein save karta hai
export async function PATCH(request) {
  try {
    const body = await request.json();
    const parsed = prefSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid language choice." },
        { status: 400 }
      );
    }

    const { preferredLanguage } = parsed.data;
    const user = await getCurrentUser();

    if (user) {
      await connectDB();
      await User.findByIdAndUpdate(user.id, {
        $set: { preferredLanguage },
      });
    }

    const response = NextResponse.json({ preferredLanguage });
    response.cookies.set("livestock_lang", preferredLanguage, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });

    return response;
  } catch (error) {
    console.error("PATCH /api/auth/preferences error:", error);
    return NextResponse.json(
      { error: "Failed to save language preference." },
      { status: 500 }
    );
  }
}
