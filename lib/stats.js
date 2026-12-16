import { connectDB } from "@/lib/db";
import Animal from "@/models/Animal";
import Scan from "@/models/Scan";

// Shared helper: /api/stats aur /dashboard dono isi ko use karte hain (no duplicate logic)
export async function getUserStats(userId) {
  await connectDB();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [totalAnimals, totalScans, weeklyScans, milkCount, breedingCount, weightCount, recentRaw] =
    await Promise.all([
      Animal.countDocuments({ userId }),
      Scan.countDocuments({ userId }),
      Scan.countDocuments({ userId, createdAt: { $gte: sevenDaysAgo } }),
      Scan.countDocuments({ userId, "formData.goal": "milk" }),
      Scan.countDocuments({ userId, "formData.goal": "breeding" }),
      Scan.countDocuments({ userId, "formData.goal": "weight" }),
      Scan.find({ userId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("_id species breed confidence manualFallbackUsed formData.goal dietPlan.wandaKg createdAt")
        .lean(),
    ]);

  const recentScans = recentRaw.map((s) => ({
    id: String(s._id),
    species: s.species,
    breed: s.breed,
    confidence: s.confidence,
    manualFallbackUsed: s.manualFallbackUsed,
    goal: s.formData?.goal || "milk",
    wandaKg: s.dietPlan?.wandaKg ?? 0,
    createdAt: s.createdAt.toISOString(),
  }));

  return {
    totalAnimals,
    totalScans,
    weeklyScans,
    goalCounts: {
      milk: milkCount,
      breeding: breedingCount,
      weight: weightCount,
    },
    recentScans,
  };
}
