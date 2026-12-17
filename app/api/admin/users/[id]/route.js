import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import Animal from "@/models/Animal";
import Scan from "@/models/Scan";
import User from "@/models/User";

// Admin: user delete karo, us ke animals aur scans bhi saath delete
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
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    if (String(id) === String(admin.id)) {
      return NextResponse.json(
        { error: "You cannot delete your own admin account." },
        { status: 400 }
      );
    }

    await connectDB();
    const target = await User.findById(id).select("_id").lean();
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const [animals, scans] = await Promise.all([
      Animal.deleteMany({ userId: id }),
      Scan.deleteMany({ userId: id }),
    ]);
    await User.deleteOne({ _id: id });

    return NextResponse.json({
      ok: true,
      deletedAnimals: animals.deletedCount,
      deletedScans: scans.deletedCount,
    });
  } catch (error) {
    console.error("DELETE /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Failed to delete user." }, { status: 500 });
  }
}
