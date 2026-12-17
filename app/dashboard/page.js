import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { getTranslations } from "@/lib/i18n";
import { getUserStats } from "@/lib/stats";
import GoalChart from "@/components/GoalChart";

// Protected page: baghair login ke /login par redirect karega
export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const lang = await getCurrentLanguage(user);
  const t = getTranslations(lang).dashboard;
  const stats = await getUserStats(user.id, user.access);

  const goalLabels = {
    milk: t.milkGoal,
    breeding: t.breedingGoal,
    weight: t.weightGoal,
  };

  return (
    <div
      dir={lang === "ur" ? "rtl" : "ltr"}
      className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 sm:py-12"
    >
      {/* Plan banner: trial khatam hone wala ho ya plan expire ho gaya ho */}
      {user.access && !user.access.isAdmin && (!user.access.active || (user.access.isTrial && user.access.daysLeft <= 1)) && (
        <div className={`rounded-2xl border p-5 shadow-sm ${user.access.active ? "border-amber-200 bg-amber-50" : "border-red-200 bg-red-50"}`}>
          <p className={`text-sm font-bold ${user.access.active ? "text-amber-900" : "text-red-900"}`}>
            {user.access.active
              ? lang === "ur"
                ? `آپ کا مفت ٹرائل ${user.access.daysLeft} دن میں ختم ہو رہا ہے۔`
                : `Your free trial ends in ${user.access.daysLeft} day${user.access.daysLeft === 1 ? "" : "s"}.`
              : lang === "ur"
                ? "آپ کا ٹرائل/پلان ختم ہو گیا ہے۔ اسکین اور خوراک پلان کے لیے پلان اپ گریڈ کریں۔ آپ کے محفوظ جانور اور ریکارڈ اب بھی موجود ہیں۔"
                : "Your trial/plan has ended. Upgrade to continue scans and diet plans — your saved animals and history are still here."}
          </p>
          <Link href="/pricing" className="mt-3 inline-flex rounded-xl bg-[#f97316] px-4 py-2 text-sm font-bold text-white hover:bg-[#ea580c]">
            {lang === "ur" ? "پلان دیکھیں — Basic Rs 5,000/مہینہ سے" : "See plans — Basic from Rs 5,000/month"}
          </Link>
        </div>
      )}

      {/* Header Card */}
      <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-8">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          {t.badge}
        </span>
        <h1 className="mt-3 text-2xl font-bold text-stone-900 sm:text-3xl">
          {t.welcome}, {user.name}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {t.signedInAs}{" "}
          <span className="font-medium text-stone-800">{user.email}</span>
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/scan"
            className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            {t.newScan}
          </Link>
          <Link
            href="/animals"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            {t.manageAnimals}
          </Link>
          <Link
            href="/history"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            {t.viewHistory}
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          href="/animals"
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-300"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            {t.totalAnimals}
          </p>
          <p className="mt-2 text-3xl font-bold text-stone-900">
            {stats.totalAnimals}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">
            {t.viewAnimals} &rarr;
          </p>
        </Link>

        <Link
          href="/history"
          className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-300"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            {t.totalScans}
          </p>
          <p className="mt-2 text-3xl font-bold text-stone-900">
            {stats.totalScans}
          </p>
          <p className="mt-1 text-xs font-medium text-emerald-700">
            {t.openHistory} &rarr;
          </p>
        </Link>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            {t.weeklyScans}
          </p>
          <p className="mt-2 text-3xl font-bold text-stone-900">
            {stats.weeklyScans}
          </p>
          <p className="mt-1 text-xs text-stone-500">{t.last7Days}</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            {t.byGoal}
          </p>
          <div className="mt-2 space-y-1 text-xs text-stone-700">
            <div className="flex justify-between">
              <span>{t.milkGoal}</span>
              <span className="font-bold">{stats.goalCounts.milk}</span>
            </div>
            <div className="flex justify-between">
              <span>{t.breedingGoal}</span>
              <span className="font-bold">{stats.goalCounts.breeding}</span>
            </div>
            <div className="flex justify-between">
              <span>{t.weightGoal}</span>
              <span className="font-bold">{stats.goalCounts.weight}</span>
            </div>
          </div>
        </div>
      </div>


      {/* Daily Diet Plans: farmer dashboard par hi feed names + kg/day dekh sake */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="text-base font-bold text-stone-900">{t.dietTitle}</h2>
        <p className="mt-0.5 text-xs text-stone-500">{t.dietSubtitle}</p>

        {stats.animalDietPlans.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-stone-200 bg-stone-50/70 p-6 text-center">
            <p className="text-sm font-medium text-stone-700">{t.noAnimalsDiet}</p>
            <p className="mt-1 text-xs text-stone-500">{t.noAnimalsDietDesc}</p>
            <Link
              href="/animals/new"
              className="mt-4 inline-flex rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              {t.addAnimal}
            </Link>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            {stats.animalDietPlans.map((animal) => (
              <div
                key={animal.id}
                className="rounded-xl border border-stone-200 bg-stone-50/60 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-stone-900">
                      {animal.name} &bull; {animal.breed}
                    </p>
                    <p className="text-xs text-stone-500">
                      <span className="capitalize">{animal.species}</span> &bull;{" "}
                      {animal.weightKg} kg &bull; {animal.milkLitresPerDay} L/day
                      &bull; {goalLabels[animal.goal] || animal.goal}
                    </p>
                  </div>
                  <Link
                    href={`/animals/${animal.id}`}
                    className="shrink-0 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    {t.openAnimal} &rarr;
                  </Link>
                </div>
                <ul className="mt-3 divide-y divide-stone-200/70 text-sm">
                  <li className="flex justify-between gap-3 py-1.5">
                    <span className="text-stone-700">{t.wanda}</span>
                    <span className="font-bold text-emerald-700">
                      {animal.wandaKg} {t.kgPerDay}
                    </span>
                  </li>
                  <li className="flex justify-between gap-3 py-1.5">
                    <span className="text-stone-700">{t.greenFodder}</span>
                    <span className="font-bold text-emerald-700">
                      {animal.greenFodderKg} {t.kgPerDay}
                    </span>
                  </li>
                  <li className="flex justify-between gap-3 py-1.5">
                    <span className="text-stone-700">{t.bhusa}</span>
                    <span className="font-bold text-emerald-700">
                      {animal.bhusaKg} {t.kgPerDay}
                    </span>
                  </li>
                  <li className="flex justify-between gap-3 py-1.5">
                    <span className="text-stone-700">{t.mineral}</span>
                    <span className="font-bold text-emerald-700">
                      {animal.mineralGrams} {t.gPerDay}
                    </span>
                  </li>
                  {animal.calciumGrams != null && (
                    <li className="flex justify-between gap-3 py-1.5">
                      <span className="text-stone-700">Calcium (DCP)</span>
                      <span className="font-bold text-emerald-700">
                        {animal.calciumGrams} {t.gPerDay}
                      </span>
                    </li>
                  )}
                  {animal.vitaminGrams != null && (
                    <li className="flex justify-between gap-3 py-1.5">
                      <span className="text-stone-700">Vitamin Premix (A/D/E)</span>
                      <span className="font-bold text-emerald-700">
                        {animal.vitaminGrams} {t.gPerDay}
                      </span>
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Chart & Recent 5 Scans */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-base font-bold text-stone-900">{t.chartTitle}</h2>
          <p className="mt-0.5 text-xs text-stone-500">{t.chartSubtitle}</p>
          <div className="mt-4">
            <GoalChart goalCounts={stats.goalCounts} />
          </div>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-stone-900">
              {t.recentTitle}
            </h2>
            <Link
              href="/history"
              className="text-xs font-semibold text-emerald-700 hover:underline"
            >
              {t.seeAll}
            </Link>
          </div>

          {stats.recentScans.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-stone-200 bg-stone-50/70 p-6 text-center">
              <p className="text-sm font-medium text-stone-700">{t.noScans}</p>
              <p className="mt-1 text-xs text-stone-500">{t.noScansDesc}</p>
              <Link
                href="/scan"
                className="mt-4 inline-flex rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                {t.startFirstScan}
              </Link>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-stone-100">
              {stats.recentScans.map((scan) => (
                <li key={scan.id}>
                  <Link
                    href={`/history/${scan.id}`}
                    className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-stone-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-stone-900">
                        <span className="capitalize">{scan.species}</span> &bull;{" "}
                        {scan.breed}
                      </p>
                      <p className="text-xs text-stone-500">
                        {goalLabels[scan.goal] || scan.goal} &bull; Wanda:{" "}
                        {scan.wandaKg} kg/day
                      </p>
                    </div>
                    <span className="shrink-0 text-xs text-stone-500">
                      {new Date(scan.createdAt).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
