"use client";

const TEXT = {
  en: { title: "Welcome Back", sub: "Login to see your farm dashboard and saved records.", email: "Email Address", password: "Password", ph: "Enter your password", btn: "Login", loading: "Signing in...", noAccount: "Don't have an account?", register: "Register", showPassword: "Show password", hidePassword: "Hide password" },
  ur: { title: "خوش آمدید", sub: "اپنا فارم ڈیش بورڈ اور محفوظ ریکارڈ دیکھنے کے لیے لاگ ان کریں۔", email: "ای میل ایڈریس", password: "پاس ورڈ", ph: "اپنا پاس ورڈ لکھیں", btn: "لاگ ان", loading: "لاگ ان ہو رہا ہے...", noAccount: "اکاؤنٹ نہیں ہے؟", register: "رجسٹر کریں", showPassword: "پاس ورڈ دکھائیں", hidePassword: "پاس ورڈ چھپائیں" },
};


import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PasswordField from "@/components/PasswordField";

export default function LoginPage() {
  const router = useRouter();
  const [lang] = useState(() => (typeof document !== "undefined" && document.cookie.includes("livestock_lang=ur") ? "ur" : "en"));
  const t = TEXT[lang];
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (data.needsVerification) {
          router.push(
            `/verify-email?email=${encodeURIComponent(data.email || email)}${data.emailConfigured === false ? "&configured=0" : ""}`
          );
          return;
        }
        setError(data.error || "Login failed.");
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
            <label htmlFor="email" className="block text-sm font-medium text-stone-700">
              {t.email}
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <PasswordField
            id="password"
            label={t.password}
            required
            autoComplete="current-password"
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
          {t.noAccount}{" "}
          <Link href="/register" className="font-semibold text-emerald-700 hover:underline">
            {t.register}
          </Link>
        </p>
      </div>
    </div>
  );
}
