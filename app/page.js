import Link from "next/link";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { getTranslations } from "@/lib/i18n";

export default async function HomePage() {
  const user = await getCurrentUser();
  const lang = await getCurrentLanguage(user);
  const t = getTranslations(lang).home;

  return (
    <div
      dir={lang === "ur" ? "rtl" : "ltr"}
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-16"
    >
      {/* Hero Section */}
      <section className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm sm:p-10">
        <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
          {t.badge}
        </span>

        <h1 className="mt-4 text-2xl font-bold leading-tight tracking-tight text-stone-900 sm:text-4xl">
          {t.headline}
        </h1>

        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600 sm:text-lg">
          {t.subtext}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href={user ? "/scan" : "/register"}
            className="inline-flex items-center justify-center rounded-xl bg-emerald-700 px-6 py-3 text-base font-semibold text-white shadow-sm transition-colors hover:bg-emerald-800"
          >
            {t.getStarted}
          </Link>
          {!user && (
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl border border-stone-300 bg-white px-6 py-3 text-base font-medium text-stone-700 transition-colors hover:bg-stone-100"
            >
              {t.login}
            </Link>
          )}
        </div>
      </section>

      {/* 3 Feature Cards */}
      <section className="mt-10 sm:mt-12">
        <h2 className="text-xl font-bold text-stone-900 sm:text-2xl">
          {t.howItWorks}
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {t.features.map((feature, index) => (
            <div
              key={feature.title}
              className="flex flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-sm font-bold text-emerald-800">
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-base font-bold text-stone-900">
                    {feature.title}
                  </h3>
                  <p className="text-xs font-medium text-emerald-700">
                    {feature.subtitle}
                  </p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-stone-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Scope & Disclaimer */}
      <footer className="mt-10 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs leading-relaxed text-amber-900 sm:mt-12">
        <strong>{t.noteLabel}</strong> {t.noteText}
      </footer>
    </div>
  );
}
