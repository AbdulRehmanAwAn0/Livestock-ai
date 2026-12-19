"use client";

const TEXT = {
  en: { title: "Create Account", sub: "Join NutriHerd and plan the right feed for your animals.", name: "Full Name", namePh: "e.g. Muhammad Ali", email: "Email Address", emailHint: "Use your real, official email — we will send a 6-digit verification code to it.", useSuggestion: "Use", password: "Password", ph: "At least 6 characters", btn: "Create Account", loading: "Creating account...", have: "Already have an account?", login: "Login", showPassword: "Show password", hidePassword: "Hide password" },
  ur: { title: "اکاؤنٹ بنائیں", sub: "جانوروں کے اسکین اور روزانہ خوراک کے پلان محفوظ کرنے کے لیے رجسٹر کریں۔", name: "پورا نام", namePh: "مثلاً محمد علی", email: "ای میل ایڈریس", emailHint: "اپنا اصل، سرکاری ای میل استعمال کریں — ہم اس پر 6 ہندسوں کا تصدیقی کوڈ بھیجیں گے۔", useSuggestion: "استعمال کریں", password: "پاس ورڈ", ph: "کم از کم 6 حروف", btn: "اکاؤنٹ بنائیں", loading: "اکاؤنٹ بن رہا ہے...", have: "پہلے سے اکاؤنٹ ہے؟", login: "لاگ ان", showPassword: "پاس ورڈ دکھائیں", hidePassword: "پاس ورڈ چھپائیں" },
};


import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { validateEmail } from "@/lib/email";
import PasswordField from "@/components/PasswordField";

export default function RegisterPage() {
  const router = useRouter();
  const [lang] = useState(() => (typeof document !== "undefined" && document.cookie.includes("livestock_lang=ur") ? "ur" : "en"));
  const t = TEXT[lang];
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [suggestion, setSuggestion] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    const check = validateEmail(email);
    if (!check.ok) { setError(check.error); setSuggestion(check.suggestion || ""); return; }
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.needsVerification) {
          router.push(`/verify-email?email=${encodeURIComponent(data.email || email)}`);
          return;
        }
        setError(data.error || "Registration failed.");
        return;
      }

      router.push(
        `/verify-email?email=${encodeURIComponent(data.email || email)}${data.emailConfigured === false ? "&configured=0" : ""}`
      );
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div dir={lang === "ur" ? "rtl" : "ltr"} className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-stone-900">{t.title}</h1>
        <p className="mt-1 text-sm text-stone-600">
          {t.sub}
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-stone-700">
              {t.name}
            </label>
            <input
              id="name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePh}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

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

          <p className="-mt-2 text-xs text-stone-500">{t.emailHint}</p>
          {suggestion && (
            <button type="button" onClick={() => { setEmail(suggestion); setSuggestion(""); setError(""); }} className="text-sm font-semibold text-emerald-700 hover:underline">
              {t.useSuggestion}: {suggestion}
            </button>
          )}

          <PasswordField
            id="password"
            label={t.password}
            required
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={t.ph}
            showLabel={t.showPassword}
            hideLabel={t.hidePassword}
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {loading ? t.loading : t.btn}
          </button>
        </form>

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
