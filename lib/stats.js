import { connectDB } from "@/lib/db";
import { calculateDietPlan } from "@/lib/diet";
import Animal from "@/models/Animal";
import Scan from "@/models/Scan";

// Shared helper: /api/stats aur /dashboard dono isi ko use karte hain (no duplicate logic)
export async function getUserStats(userId, access = null) {
  await connectDB();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [totalAnimals, totalScans, weeklyScans, milkCount, breedingCount, weightCount, recentRaw, animalsRaw] =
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
      Animal.find({ userId })
        .sort({ createdAt: -1 })
        .limit(20)
        .select("_id name species breed gender ageYears weightKg milkLitresPerDay isPregnant goal")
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

  // Dashboard par har janwar ka diet plan: wahi rule-engine jo animal page use karta hai
  // Plan expired ho to naye diet plans generate nahi hote (records phir bhi dikhte hain)
  const animalDietPlans = (access && !access.active ? [] : animalsRaw).map((a) => {
    const plan = calculateDietPlan(a, { tier: access?.dietTier || "basic" });
    return {
      id: String(a._id),
      name: a.name,
      species: a.species,
      breed: a.breed,
      weightKg: a.weightKg,
      milkLitresPerDay: a.milkLitresPerDay || 0,
      goal: a.goal,
      wandaKg: plan.wandaKg,
      greenFodderKg: plan.greenFodderKg,
      bhusaKg: plan.bhusaKg,
      mineralGrams: plan.mineralGrams,
      tier: plan.tier,
      calciumGrams: plan.calciumGrams,
      vitaminGrams: plan.vitaminGrams,
    };
  });

  return {
    totalAnimals,
    animalDietPlans,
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
