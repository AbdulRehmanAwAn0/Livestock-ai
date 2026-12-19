import { getCurrentUser } from "@/lib/auth";
import { isAdminEmail } from "@/lib/adminEmails";
import { connectDB } from "@/lib/db";
import Animal from "@/models/Animal";
import Scan from "@/models/Scan";
import User from "@/models/User";
import { getUserAccess } from "@/lib/plans";

export function isAdminUser(user) {
  return Boolean(user && isAdminEmail(user.email));
}

// Har admin page/API ke liye server-side guard.
// Returns { user } for admins, ya { status } 401 (logged out) / 403 (non-admin).
export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) return { user: null, status: 401 };
  if (!isAdminUser(user)) return { user: null, status: 403 };
  return { user, status: 200 };
}

function toCountMap(rows) {
  const map = {};
  for (const row of rows) map[String(row._id)] = row.count;
  return map;
}

export async function getAdminOverview() {
  await connectDB();

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const [
    totalUsers,
    totalAnimals,
    totalScans,
    scansToday,
    newUsers7Days,
    speciesRows,
    breedRows,
    goalRows,
    usersRaw,
    scansRaw,
    animalsRaw,
  ] = await Promise.all([
    User.countDocuments({}),
    Animal.countDocuments({}),
    Scan.countDocuments({}),
    Scan.countDocuments({ createdAt: { $gte: startOfToday } }),
    User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
    Scan.aggregate([{ $group: { _id: "$formData.species", count: { $sum: 1 } } }]),
    Scan.aggregate([
      { $group: { _id: "$formData.breed", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Scan.aggregate([{ $group: { _id: "$formData.goal", count: { $sum: 1 } } }]),
    // passwordHash kabhi select nahi karna
    User.find({}).sort({ createdAt: -1 }).limit(50).select("_id name email createdAt plan trialEndsAt planExpiresAt emailVerified").lean(),
    Scan.find({})
      .sort({ createdAt: -1 })
      .limit(20)
      .select("_id userId formData.species formData.breed formData.goal dietPlan.wandaKg createdAt")
      .populate("userId", "name email")
      .lean(),
    Animal.find({})
      .sort({ createdAt: -1 })
      .limit(20)
      .select("_id userId name species breed goal weightKg createdAt")
      .populate("userId", "name email")
      .lean(),
  ]);

  const userIds = usersRaw.map((u) => u._id);
  const [animalCounts, scanCounts] = await Promise.all([
    Animal.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]),
    Scan.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]),
  ]);
  const animalCountMap = toCountMap(animalCounts);
  const scanCountMap = toCountMap(scanCounts);

  const bySpecies = toCountMap(speciesRows);
  const byGoal = toCountMap(goalRows);

  return {
    totals: { totalUsers, totalAnimals, totalScans, scansToday, newUsers7Days },
    bySpecies: { cow: bySpecies.cow || 0, buffalo: bySpecies.buffalo || 0 },
    byBreed: breedRows
      .filter((row) => row._id)
      .map((row) => ({ breed: row._id, count: row.count })),
    byGoal: {
      milk: byGoal.milk || 0,
      breeding: byGoal.breeding || 0,
      weight: byGoal.weight || 0,
    },
    users: usersRaw.map((u) => {
      const access = getUserAccess(u);
      return {
        id: String(u._id),
        name: u.name,
        email: u.email,
        createdAt: u.createdAt ? u.createdAt.toISOString() : null,
        animalsCount: animalCountMap[String(u._id)] || 0,
        scansCount: scanCountMap[String(u._id)] || 0,
        isAdmin: isAdminEmail(u.email),
        emailVerified: u.emailVerified !== false,
        plan: access.plan,
        planActive: access.active,
        planDaysLeft: access.daysLeft,
        planExpiresAt: access.expiresAt,
        isTrial: access.isTrial,
      };
    }),
    scans: scansRaw.map((s) => ({
      id: String(s._id),
      userName: s.userId?.name || "Deleted user",
      userEmail: s.userId?.email || "",
      species: s.formData?.species || s.species || "",
      breed: s.formData?.breed || "",
      goal: s.formData?.goal || "",
      wandaKg: s.dietPlan?.wandaKg ?? null,
      createdAt: s.createdAt ? s.createdAt.toISOString() : null,
    })),
    animals: animalsRaw.map((a) => ({
      id: String(a._id),
      name: a.name,
      species: a.species,
      breed: a.breed,
      goal: a.goal,
      weightKg: a.weightKg,
      userName: a.userId?.name || "Deleted user",
      userEmail: a.userId?.email || "",
      createdAt: a.createdAt ? a.createdAt.toISOString() : null,
    })),
  };
}
