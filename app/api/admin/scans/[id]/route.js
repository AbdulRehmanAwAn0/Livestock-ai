import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import Scan from "@/models/Scan";

// Admin: kisi bhi user ka scan/diet plan delete karo
export async function DELETE(request, { params }) {
  try {
    const { user: admin, status } = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: status === 401 ? "Unauthorized." : "Admin access only." },
        { status }
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }

    await connectDB();
    const result = await Scan.deleteOne({ _id: id });
    if (result.deletedCount === 0) {
      return NextResponse.json({ error: "Scan not found." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/admin/scans/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete scan." }, { status: 500 });
  }
}
