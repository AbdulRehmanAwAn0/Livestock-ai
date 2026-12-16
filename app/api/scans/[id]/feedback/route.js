import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { scanFeedbackSchema } from "@/lib/validators";
import Scan from "@/models/Scan";

// User feedback ("yes" / "no") save karne ke liye (sirf apne scan par)
export async function PATCH(request, { params }) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    const body = await request.json();
    const parsed = scanFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid feedback.";
      return NextResponse.json({ error: firstError }, { status: 400 });
    }

    await connectDB();
    const updated = await Scan.findOneAndUpdate(
      { _id: id, userId: user.id },
      { $set: { feedback: parsed.data.feedback } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    return NextResponse.json({ feedback: updated.feedback });
  } catch (error) {
    console.error("PATCH /api/scans/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to save feedback." },
      { status: 500 }
    );
  }
}
