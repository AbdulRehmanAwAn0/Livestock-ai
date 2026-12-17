import { redirect } from "next/navigation";
import { connectDB } from "@/lib/db";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { getTranslations } from "@/lib/i18n";
import Animal from "@/models/Animal";
import ScanClient from "@/components/ScanClient";

// Protected page: baghair login /login par redirect
export default async function ScanPage({ searchParams }) {
  const params = await searchParams;
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const lang = await getCurrentLanguage(user);
  const t = getTranslations(lang).scan;

  await connectDB();
  const rawAnimals = await Animal.find({ userId: user.id })
    .sort({ createdAt: -1 })
    .lean();

  const animals = rawAnimals.map((a) => ({
    id: String(a._id),
    name: a.name,
    species: a.species,
    breed: a.breed,
    gender: a.gender,
    ageYears: a.ageYears,
    weightKg: a.weightKg,
    milkLitresPerDay: a.milkLitresPerDay,
    isPregnant: a.isPregnant,
    goal: a.goal,
  }));

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-6" dir={lang === "ur" ? "rtl" : "ltr"}>
        <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
          {t.title}
        </h1>
        <p className="mt-1 text-sm text-stone-600">{t.subtitle}</p>
      </div>

      <ScanClient animals={animals} initialManual={params?.manual === "1"} initialCamera={params?.camera === "1"} lang={lang} />
    </div>
  );
}
