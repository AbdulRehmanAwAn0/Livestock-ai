import Link from "next/link";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { getTranslations } from "@/lib/i18n";
import BreedCarousel from "@/components/BreedCarousel";

const BREEDS = [
  "Sahiwal", "Cholistani", "Dhani", "Friesian", "Friesian Cross",
  "Brahman", "Kankrej", "Tharparkar", "Nili-Ravi", "Kundi", "Murrah", "Surti",
];

export default async function HomePage() {
  const user = await getCurrentUser();
  const lang = await getCurrentLanguage(user);
  const t = getTranslations(lang).home;
  const ur = lang === "ur";
  const startHref = user ? "/scan" : "/register";

  return (
    <div dir={ur ? "rtl" : "ltr"} className="overflow-x-hidden">
      <section className="nh-hero relative">
        <div className="mx-auto max-w-6xl px-4 pb-14 pt-12 sm:px-6 sm:pt-20">
          <p className="nh-kicker">{t.heroKicker}</p>
          <h1 className="nh-display mt-4 text-[#f7f3e8]">
            <span className="block">{t.heroLine1}</span>
            <span className="block text-[#fb923c]">{t.heroLine2}</span>
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-emerald-50/85 sm:text-lg">
            {t.headline}. {t.subtext}
          </p>
          <p className="mt-3 text-sm font-semibold text-[#fdba74]">{t.tagline}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link href={startHref} className="inline-flex items-center justify-center rounded-full bg-[#f97316] px-8 py-3.5 text-base font-bold text-white shadow-lg shadow-orange-950/40 transition hover:bg-[#ea580c]">
              {t.getStarted} →
            </Link>
            <Link href={user ? "/scan?manual=1" : "/login"} className="inline-flex items-center justify-center rounded-full border border-white/30 px-8 py-3.5 text-base font-semibold text-emerald-50 transition hover:bg-white/10">
              {user ? t.manualButton : t.login}
            </Link>
          </div>
          <p className="mt-4 text-xs font-medium uppercase tracking-widest text-emerald-100/60">
            {t.badge} · Cow &amp; Buffalo · English / اردو
          </p>
          <div className="mt-10">
            <BreedCarousel t={t} loggedIn={Boolean(user)} />
          </div>
        </div>
      </section>

      <section className="border-y border-emerald-950/10 bg-[#f7f3e8] py-5" aria-label={t.breedsTitle}>
        <p className="text-center text-xs font-bold uppercase tracking-[0.25em] text-emerald-900/60">{t.breedsTitle}</p>
        <div className="nh-marquee-wrap mt-3" dir="ltr">
          <div className="nh-marquee">
            {[...BREEDS, ...BREEDS].map((breed, i) => (
              <span key={`${breed}-${i}`} className="nh-breed-chip">{breed}</span>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#0b2e1f] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <p className="nh-kicker">NutriHerd</p>
          <h2 className="nh-section-title text-[#f7f3e8]">{t.stepsTitle}</h2>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.steps.map((step, i) => (
              <article key={step.title} className="farm-reveal rounded-3xl border border-white/10 bg-white/[0.04] p-6" style={{ animationDelay: `${i * 0.15}s` }}>
                <span className="font-mono text-5xl font-black text-[#f97316]/90">0{i + 1}</span>
                <h3 className="mt-4 text-xl font-bold text-[#f7f3e8]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-emerald-50/75">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f7f3e8] py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="nh-section-title text-[#0b2e1f]">{t.howItWorks}</h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
            {t.features.map((feature, i) => (
              <article key={feature.title} className="farm-reveal rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm" style={{ animationDelay: `${i * 0.15}s` }}>
                <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-800">{feature.subtitle}</span>
                <h3 className="mt-4 text-lg font-bold text-stone-900">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="nh-section-title text-center text-[#0b2e1f]">{t.pricingTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-center text-sm text-stone-600">{t.pricingNote}</p>
          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.plans.map((plan, i) => (
              <article key={plan.name} className={`relative rounded-3xl p-6 ${i === 1 ? "border-2 border-[#f97316] bg-[#fff7ed] shadow-lg" : "border border-stone-200 bg-[#f7f3e8]/60"}`}>
                {plan.badge && (
                  <span className="absolute -top-3 start-6 rounded-full bg-[#f97316] px-3 py-1 text-[11px] font-black uppercase tracking-wide text-white">{plan.badge}</span>
                )}
                <h3 className="text-sm font-bold uppercase tracking-widest text-emerald-900">{plan.name}</h3>
                <p className="mt-3 text-3xl font-black text-stone-900">{plan.price}</p>
                <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{plan.period}</p>
                <ul className="mt-5 space-y-2 text-sm text-stone-700">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <span className="font-bold text-[#f97316]" aria-hidden="true">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Link href={user ? "/pricing" : "/register"} className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition ${i === 1 ? "bg-[#f97316] text-white hover:bg-[#ea580c]" : "border border-[#f97316] text-[#ea580c] hover:bg-[#fff7ed]"}`}>
                  {user ? plan.price + " — " + (lang === "ur" ? "پلان منتخب کریں" : "Choose plan") : t.ctaButton}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f7f3e8] py-16 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="nh-section-title text-[#0b2e1f]">{t.faqTitle}</h2>
          <div className="mt-8 space-y-3">
            {t.faqs.map((faq) => (
              <details key={faq.q} className="rounded-2xl border border-emerald-950/10 bg-white p-5">
                <summary className="cursor-pointer list-none font-bold text-stone-900">{faq.q}</summary>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">{faq.a}</p>
              </details>
            ))}
          </div>
          <div className="mt-10 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900">
            <strong>{t.noteLabel}</strong> {t.noteText}
          </div>
        </div>
      </section>

      <section className="nh-hero py-16 text-center sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="nh-section-title text-[#f7f3e8]">{t.ctaTitle}</h2>
          <p className="mt-3 text-sm font-semibold text-[#fdba74]">{t.tagline}</p>
          <Link href={startHref} className="mt-8 inline-flex items-center justify-center rounded-full bg-[#f97316] px-10 py-4 text-base font-bold text-white shadow-lg shadow-orange-950/40 transition hover:bg-[#ea580c]">
            {t.ctaButton} →
          </Link>
        </div>
      </section>
    </div>
  );
}
