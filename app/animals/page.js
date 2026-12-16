import Link from "next/link";
import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { getTranslations } from "@/lib/i18n";
import Animal from "@/models/Animal";

const GOAL_LABELS = {
  milk: "Increase Milk",
  breeding: "Breeding",
  weight: "Weight Gain",
};

export default async function AnimalsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const lang = await getCurrentLanguage(user);
  const t = getTranslations(lang).animals;

  await connectDB();
  // Sirf current user ke animals fetch karein
  const animals = await Animal.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div
        dir={lang === "ur" ? "rtl" : "ltr"}
        className="flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-stone-600">{t.subtitle}</p>
        </div>

        <Link
          href="/animals/new"
          className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800"
        >
          {t.addAnimal}
        </Link>
      </div>

      {/* Empty State */}
      {animals.length === 0 ? (
        <div
          dir={lang === "ur" ? "rtl" : "ltr"}
          className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center sm:p-12"
        >
          <h2 className="text-lg font-semibold text-stone-900">
            {t.emptyTitle}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            {t.emptyDesc}
          </p>
          <Link
            href="/animals/new"
            className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            {t.addFirst}
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {animals.map((animal) => (
            <Link
              key={String(animal._id)}
              href={`/animals/${String(animal._id)}`}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition-colors hover:border-emerald-300"
            >
              <div>
                <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-800">
                  {animal.species} &bull; {animal.breed}
                </span>
                <h2 className="mt-3 text-lg font-bold text-stone-900">
                  {animal.name}
                </h2>
                <p className="mt-1 text-xs text-stone-500 capitalize">
                  {animal.gender} &bull; {animal.ageYears} yrs &bull;{" "}
                  {animal.weightKg} kg
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 text-xs">
                <span className="font-medium text-stone-700">
                  {animal.gender === "female"
                    ? `${animal.milkLitresPerDay} L/day`
                    : "Male"}
                </span>
                <span className="font-medium text-stone-500">
                  {GOAL_LABELS[animal.goal] || animal.goal}
                </span>
              </div>
              <span className="mt-3 inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">
                {t.getDietPlan || "Get Diet Plan"} &rarr;
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
