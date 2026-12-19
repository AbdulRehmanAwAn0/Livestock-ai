"use client";

const TEXT = {
  en: {
    title: "Verify Your Email",
    sub: "We sent a 6-digit code to your email. Enter it below to activate your account.",
    email: "Email Address",
    code: "6-Digit Code",
    btn: "Verify & Continue",
    loading: "Verifying...",
    resend: "Resend code",
    resendIn: (s) => `Resend code in ${s}s`,
    resending: "Sending...",
    sent: "A new code has been sent to your email.",
    notConfigured:
      "Email service is not configured yet, so the code could not be sent. Please contact the admin to verify your account.",
    spam: "Didn't get it? Check your spam/junk folder. The code expires in 10 minutes.",
    have: "Already verified?",
    login: "Login",
  },
  ur: {
    title: "اپنا ای میل تصدیق کریں",
    sub: "ہم نے آپ کے ای میل پر 6 ہندسوں کا کوڈ بھیجا ہے۔ اکاؤنٹ فعال کرنے کے لیے وہ کوڈ نیچے لکھیں۔",
    email: "ای میل ایڈریس",
    code: "6 ہندسوں کا کوڈ",
    btn: "تصدیق کریں اور آگے بڑھیں",
    loading: "تصدیق ہو رہی ہے...",
    resend: "کوڈ دوبارہ بھیجیں",
    resendIn: (s) => `${s} سیکنڈ میں کوڈ دوبارہ بھیجیں`,
    resending: "بھیجا جا رہا ہے...",
    sent: "نیا کوڈ آپ کے ای میل پر بھیج دیا گیا ہے۔",
    notConfigured:
      "ای میل سروس ابھی ترتیب نہیں دی گئی، اس لیے کوڈ نہیں بھیجا جا سکا۔ اکاؤنٹ کی تصدیق کے لیے ایڈمن سے رابطہ کریں۔",
    spam: "کوڈ نہیں ملا؟ اسپام/جنک فولڈر چیک کریں۔ کوڈ 10 منٹ میں ختم ہو جاتا ہے۔",
    have: "پہلے سے تصدیق شدہ ہے؟",
    login: "لاگ ان",
  },
};

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

function VerifyEmailForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [lang] = useState(() =>
    typeof document !== "undefined" && document.cookie.includes("livestock_lang=ur")
      ? "ur"
      : "en"
  );
  const t = TEXT[lang];
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  // Register/login se aate hi code bheja gaya hota hai, is liye 60s cooldown se shuru
  const [cooldown, setCooldown] = useState(60);
  const [notConfigured, setNotConfigured] = useState(
    searchParams.get("configured") === "0"
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Verification failed.");
        return;
      }
      if (data.alreadyVerified) {
        router.push("/login");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (cooldown > 0 || resending) return;
    setError("");
    setMessage("");
    setResending(true);
    try {
      const res = await fetch("/api/auth/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not send a new code.");
        if (data.retryAfterSeconds) {
          setCooldown(Math.min(data.retryAfterSeconds, 3600));
        }
        return;
      }
      if (data.emailConfigured === false) {
        setNotConfigured(true);
      } else {
        setNotConfigured(false);
        setMessage(t.sent);
      }
      setCooldown(60);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setResending(false);
    }
  }

  return (
    <div dir={lang === "ur" ? "rtl" : "ltr"} className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-stone-900">{t.title}</h1>
        <p className="mt-1 text-sm text-stone-600">{t.sub}</p>

        {notConfigured && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {t.notConfigured}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-stone-700">
              {t.email}
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@gmail.com"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label htmlFor="code" className="block text-sm font-medium text-stone-700">
              {t.code}
            </label>
            <input
              id="code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              required
              minLength={6}
              maxLength={6}
              pattern="[0-9]{6}"
              dir="ltr"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="123456"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-3 text-center text-2xl font-bold tracking-[0.5em] text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? t.loading : t.btn}
          </button>
        </form>

        <div className="mt-5 text-center">
          <button
            type="button"
            onClick={handleResend}
            disabled={cooldown > 0 || resending}
            className="text-sm font-semibold text-emerald-700 hover:underline disabled:cursor-not-allowed disabled:text-stone-400 disabled:no-underline"
          >
            {resending ? t.resending : cooldown > 0 ? t.resendIn(cooldown) : t.resend}
          </button>
          <p className="mt-2 text-xs text-stone-500">{t.spam}</p>
        </div>

        <p className="mt-5 text-center text-sm text-stone-600">
          {t.have}{" "}
          <Link href="/login" className="font-semibold text-emerald-700 hover:underline">
            {t.login}
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense>
      <VerifyEmailForm />
    </Suspense>
  );
}
