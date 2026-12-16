import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { animalSchema } from "@/lib/validators";
import Animal from "@/models/Animal";

// Current logged-in user ke saare animals fetch karein
export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    await connectDB();
    const animals = await Animal.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ animals });
  } catch (error) {
    console.error("GET /api/animals error:", error);
    return NextResponse.json(
      { error: "Failed to load animals." },
      { status: 500 }
    );
  }
}

// Naya animal profile banayein (sirf logged-in user ke userId ke sath)
export async function POST(request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const body = await request.json();
    const parsed = animalSchema.safeParse(body);

    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid input.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    const data = parsed.data;
    if (data.gender === "male") {
      data.milkLitresPerDay = 0;
      data.isPregnant = false;
    }

    await connectDB();
    const animal = await Animal.create({
      ...data,
      userId: user.id,
    });

    return NextResponse.json({ animal }, { status: 201 });
  } catch (error) {
    console.error("POST /api/animals error:", error);
    return NextResponse.json(
      { error: "Failed to create animal." },
      { status: 500 }
    );
  }
}
