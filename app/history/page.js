import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { getTranslations } from "@/lib/i18n";
import HistoryClient from "@/components/HistoryClient";

// Protected page: baghair login /login par redirect
export default async function HistoryPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const lang = await getCurrentLanguage(user);
  const t = getTranslations(lang).history;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <div
        dir={lang === "ur" ? "rtl" : "ltr"}
        className="mb-6 flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">
            {t.title}
          </h1>
          <p className="mt-1 text-sm text-stone-600">{t.subtitle}</p>
        </div>

        <Link
          href="/scan"
          className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
        >
          {t.newScan}
        </Link>
      </div>

      <HistoryClient />
    </div>
  );
}
