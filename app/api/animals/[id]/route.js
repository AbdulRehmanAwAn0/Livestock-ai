import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { animalSchema } from "@/lib/validators";
import Animal from "@/models/Animal";

// Single animal detail (sirf agar wo current user ka ho)
export async function GET(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Animal not found." }, { status: 404 });
    }

    await connectDB();
    // userId filter lazmi hai taake doosre user ka animal na khule
    const animal = await Animal.findOne({ _id: id, userId: user.id }).lean();
    if (!animal) {
      return NextResponse.json({ error: "Animal not found." }, { status: 404 });
    }

    return NextResponse.json({ animal });
  } catch (error) {
    console.error("GET /api/animals/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to load animal." },
      { status: 500 }
    );
  }
}

// Animal update (sirf agar wo current user ka ho)
export async function PUT(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Animal not found." }, { status: 404 });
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
    const animal = await Animal.findOneAndUpdate(
      { _id: id, userId: user.id },
      { $set: data },
      { new: true, runValidators: true }
    ).lean();

    if (!animal) {
      return NextResponse.json({ error: "Animal not found." }, { status: 404 });
    }

    return NextResponse.json({ animal });
  } catch (error) {
    console.error("PUT /api/animals/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update animal." },
      { status: 500 }
    );
  }
}

// Animal delete (sirf agar wo current user ka ho)
export async function DELETE(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Animal not found." }, { status: 404 });
    }

    await connectDB();
    const deleted = await Animal.findOneAndDelete({
      _id: id,
      userId: user.id,
    }).lean();

    if (!deleted) {
      return NextResponse.json({ error: "Animal not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/animals/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete animal." },
      { status: 500 }
    );
  }
}
