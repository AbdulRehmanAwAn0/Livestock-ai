import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { getTranslations } from "@/lib/i18n";
import { PLANS } from "@/lib/plans";

// Logged-in upgrade page: current plan status + plans + manual payment tareeqa.
// Payment gateway abhi nahi hai — JazzCash/EasyPaisa par pay karke screenshot
// admin ko bhejna hai, admin dashboard se plan activate kar deta hai.
// Number env se aata hai (PAYMENT_WHATSAPP / PAYMENT_ACCOUNT), fake number nahi.
export default async function PricingPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const lang = await getCurrentLanguage(user);
  const ur = lang === "ur";
  const t = getTranslations(lang).home;
  const access = user.access;

  const whatsapp = (process.env.PAYMENT_WHATSAPP || "").replace(/[^\d]/g, "");
  // Abdul ka JazzCash number default hai; env se badla ja sakta hai.
  const paymentAccount = process.env.PAYMENT_ACCOUNT || "JazzCash 03090192096";

  const planKeys = ["basic", "farmer", "farm"];
  const statusText = access.isAdmin
    ? ur
      ? "آپ ایڈمن ہیں — Farm پلان ہمیشہ فعال ہے۔"
      : "You are admin — Farm plan is always active."
    : access.active
      ? access.isTrial
        ? ur
          ? `مفت ٹرائل فعال ہے — ${access.daysLeft} دن باقی ہیں۔`
          : `Free trial active — ${access.daysLeft} day${access.daysLeft === 1 ? "" : "s"} left.`
        : ur
          ? `${PLANS[access.plan]?.name || access.plan} پلان فعال ہے — ${access.daysLeft} دن باقی ہیں۔`
          : `${PLANS[access.plan]?.name || access.plan} plan active — ${access.daysLeft} day${access.daysLeft === 1 ? "" : "s"} left.`
      : ur
        ? "آپ کا ٹرائل/پلان ختم ہو گیا ہے۔ جاری رکھنے کے لیے پلان منتخب کریں۔ آپ کے محفوظ جانور اور ریکارڈ موجود ہیں۔"
        : "Your trial/plan has ended. Choose a plan to continue — your saved animals and history are still available.";

  return (
    <div dir={ur ? "rtl" : "ltr"} className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="nh-section-title text-center text-[#0b2e1f]">{t.pricingTitle}</h1>
      <p className="mx-auto mt-3 max-w-xl text-center text-sm text-stone-600">{t.pricingNote}</p>

      <div
        className={`mx-auto mt-6 max-w-2xl rounded-2xl border p-4 text-center text-sm font-semibold ${
          access.active
            ? "border-emerald-200 bg-emerald-50 text-emerald-900"
            : "border-red-200 bg-red-50 text-red-900"
        }`}
      >
        {statusText}
        {access.expiresAt && (
          <span className="mt-1 block text-xs font-medium opacity-80">
            {ur ? "ختم ہونے کی تاریخ" : "Ends"}:{" "}
            {new Date(access.expiresAt).toLocaleDateString(ur ? "ur-PK" : "en-GB", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        )}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {t.plans.map((plan, i) => {
          const key = planKeys[i];
          const isCurrent = access.active && !access.isTrial && access.plan === key;
          const waText = encodeURIComponent(
            `Assalam-o-Alaikum, I want the NutriHerd ${PLANS[key].name} plan (Rs ${PLANS[key].priceRs.toLocaleString()}/month). My NutriHerd email is ${user.email}. I will send the payment screenshot.`
          );
          return (
            <article
              key={key}
              className={`relative rounded-3xl p-6 ${
                i === 1
                  ? "border-2 border-[#f97316] bg-[#fff7ed] shadow-lg"
                  : "border border-stone-200 bg-white"
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 start-6 rounded-full bg-[#f97316] px-3 py-1 text-[11px] font-black uppercase tracking-wide text-white">
                  {plan.badge}
                </span>
              )}
              <h2 className="text-sm font-bold uppercase tracking-widest text-emerald-900">
                {plan.name}
              </h2>
              <p className="mt-3 text-3xl font-black text-stone-900">{plan.price}</p>
              <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                {plan.period}
              </p>
              <ul className="mt-5 space-y-2 text-sm text-stone-700">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="font-bold text-[#f97316]" aria-hidden="true">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              {isCurrent ? (
                <span className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-emerald-700 px-6 py-3 text-sm font-bold text-white">
                  {ur ? "موجودہ پلان ✓" : "Current plan ✓"}
                </span>
              ) : whatsapp ? (
                <a
                  href={`https://wa.me/${whatsapp}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition ${
                    i === 1
                      ? "bg-[#f97316] text-white hover:bg-[#ea580c]"
                      : "border border-[#f97316] text-[#ea580c] hover:bg-[#fff7ed]"
                  }`}
                >
                  {ur ? "WhatsApp پر ادائیگی کریں" : "Pay via WhatsApp"}
                </a>
              ) : (
                <a
                  href="#payment"
                  className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-6 py-3 text-sm font-bold transition ${
                    i === 1
                      ? "bg-[#f97316] text-white hover:bg-[#ea580c]"
                      : "border border-[#f97316] text-[#ea580c] hover:bg-[#fff7ed]"
                  }`}
                >
                  {ur ? "یہ پلان منتخب کریں" : "Choose this plan"}
                </a>
              )}
            </article>
          );
        })}
      </div>

      <section id="payment" className="mx-auto mt-10 max-w-2xl rounded-3xl border border-emerald-950/10 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-stone-900">
          {ur ? "ادائیگی کیسے کریں؟" : "How to pay"}
        </h2>
        <ol className="mt-3 list-decimal space-y-2 ps-5 text-sm leading-relaxed text-stone-700">
          <li>
            {ur
              ? "اپنا پلان منتخب کریں: Basic Rs 5,000 · Farmer Rs 9,000 · Farm Rs 16,000 فی مہینہ۔"
              : "Choose your plan: Basic Rs 5,000 · Farmer Rs 9,000 · Farm Rs 16,000 per month."}
          </li>
          <li>
            {paymentAccount
              ? ur
                ? `JazzCash / EasyPaisa پر اس اکاؤنٹ میں ادائیگی کریں: ${paymentAccount}`
                : `Pay via JazzCash / EasyPaisa to: ${paymentAccount}`
              : ur
                ? "JazzCash / EasyPaisa اکاؤنٹ کی تفصیل کے لیے ایڈمن سے رابطہ کریں (نمبر جلد یہاں شامل کیا جائے گا)۔"
                : "Contact the admin for the JazzCash / EasyPaisa account details (the number will be added here soon)."}
          </li>
          <li>
            {ur
              ? "ادائیگی کا اسکرین شاٹ اور اپنی NutriHerd ای میل ایڈمن کو بھیجیں۔"
              : "Send the payment screenshot and your NutriHerd email to the admin."}
          </li>
          <li>
            {ur
              ? "ایڈمن آپ کا پلان 30 دن کے لیے فعال کر دے گا — پھر اسکین اور خوراک پلان دوبارہ شروع ہو جائیں گے۔"
              : "The admin will activate your plan for 30 days — scans and diet plans will start again."}
          </li>
        </ol>
        {whatsapp && (
          <a
            href={`https://wa.me/${whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800"
          >
            {ur ? "WhatsApp پر اسکرین شاٹ بھیجیں" : "Send screenshot on WhatsApp"}
          </a>
        )}
        <p className="mt-4 text-xs text-stone-500">
          {ur
            ? "نوٹ: پلان ختم ہونے پر بھی آپ لاگ ان کر کے اپنے محفوظ جانور اور ریکارڈ دیکھ سکتے ہیں۔"
            : "Note: even after your plan ends, you can still log in and view your saved animals and history."}{" "}
          <Link href="/dashboard" className="font-semibold text-emerald-700 hover:underline">
            {ur ? "ڈیش بورڈ پر جائیں" : "Go to dashboard"}
          </Link>
        </p>
      </section>
    </div>
  );
}
