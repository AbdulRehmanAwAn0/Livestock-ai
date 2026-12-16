import Link from "next/link";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Scan from "@/models/Scan";
import ResultCard from "@/components/ResultCard";

// Single scan detail page (userId-scoped: doosre user ka scan nahi khulega)
export default async function HistoryDetailPage({ params }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  let scan = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    await connectDB();
    scan = await Scan.findOne({ _id: id, userId: user.id }).lean();
  }

  if (!scan) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-stone-900">Scan Not Found</h1>
          <p className="mt-2 text-sm text-stone-600">
            This scan record does not exist or does not belong to your account.
          </p>
          <Link
            href="/history"
            className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Back to History
          </Link>
        </div>
      </div>
    );
  }

  const serializedScan = {
    id: String(scan._id),
    species: scan.species,
    breed: scan.breed,
    confidence: scan.confidence,
    visibleFeatures: scan.visibleFeatures || [],
    warning: scan.warning || "",
    manualFallbackUsed: Boolean(scan.manualFallbackUsed),
    thumbnail: scan.thumbnail || "",
    formData: scan.formData,
    dietPlan: scan.dietPlan,
    feedback: scan.feedback || null,
    createdAt: scan.createdAt.toISOString(),
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link
          href="/history"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          &larr; Back to History
        </Link>
        <span className="text-xs text-stone-500">
          {new Date(serializedScan.createdAt).toLocaleString("en-PK")}
        </span>
      </div>

      <ResultCard scan={serializedScan} />
    </div>
  );
}
