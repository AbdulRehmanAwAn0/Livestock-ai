import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { requireAdmin } from "@/lib/admin";
import { connectDB } from "@/lib/db";
import Animal from "@/models/Animal";
import Scan from "@/models/Scan";
import User from "@/models/User";
import { PLAN_KEYS, computePlanUpdate, getUserAccess } from "@/lib/plans";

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

// Admin: user ka plan set/extend karo (manual JazzCash/EasyPaisa payment ke baad).
// body: { plan: "trial" | "basic" | "farmer" | "farm" }
// trial = 3 din reset, paid = +30 din (wahi plan active ho to expiry se extend).
export async function PATCH(request, { params }) {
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

    const body = await request.json().catch(() => ({}));

    // Manual email verification (jab email service configured na ho ya
    // user ko code na mile): body { action: "verify" }
    if (body?.action === "verify") {
      await connectDB();
      const target = await User.findById(id).select("_id").lean();
      if (!target) {
        return NextResponse.json({ error: "User not found." }, { status: 404 });
      }
      await User.updateOne(
        { _id: id },
        {
          $set: {
            emailVerified: true,
            otpHash: null,
            otpExpiresAt: null,
            otpAttempts: 0,
          },
        }
      );
      return NextResponse.json({
        ok: true,
        user: { id: String(id), emailVerified: true },
      });
    }

    if (!PLAN_KEYS.includes(body?.plan)) {
      return NextResponse.json(
        { error: "Plan must be trial, basic, farmer or farm." },
        { status: 400 }
      );
    }

    await connectDB();
    const target = await User.findById(id)
      .select("_id email plan trialEndsAt planExpiresAt")
      .lean();
    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const update = computePlanUpdate(target, body.plan);
    await User.updateOne({ _id: id }, { $set: update });

    const access = getUserAccess({ ...target, ...update });
    return NextResponse.json({
      ok: true,
      user: {
        id: String(id),
        plan: access.plan,
        planActive: access.active,
        planDaysLeft: access.daysLeft,
        planExpiresAt: access.expiresAt,
        isTrial: access.isTrial,
      },
    });
  } catch (error) {
    console.error("PATCH /api/admin/users/[id] error:", error);
    return NextResponse.json({ error: "Failed to update plan." }, { status: 500 });
  }
}
