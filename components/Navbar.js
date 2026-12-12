"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getTranslations } from "@/lib/i18n";

// Mobile-first Navbar: login state aur language preference (EN/UR) ke hisab se
export default function Navbar({ user, lang = "en" }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [switchingLang, setSwitchingLang] = useState(false);

  const t = getTranslations(lang).nav;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setMenuOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleLanguageToggle() {
    const nextLang = lang === "en" ? "ur" : "en";
    setSwitchingLang(true);
    try {
      await fetch("/api/auth/preferences", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferredLanguage: nextLang }),
      });
      router.refresh();
    } finally {
      setSwitchingLang(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
      <nav className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-3 sm:px-6">
        {/* Brand Logo / Name */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-emerald-800 sm:text-lg"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-xs font-bold text-white sm:text-sm">
            LA
          </span>
          <span>Livestock AI</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-5 sm:flex">
          <Link
            href="/"
            className="text-sm font-medium text-stone-700 transition-colors hover:text-emerald-700"
          >
            {t.home}
          </Link>

          {user ? (
            <>
              <Link
                href="/dashboard"
                className="text-sm font-medium text-stone-700 transition-colors hover:text-emerald-700"
              >
                {t.dashboard}
              </Link>
              <Link
                href="/scan"
                className="text-sm font-medium text-stone-700 transition-colors hover:text-emerald-700"
              >
                {t.scan}
              </Link>
              <Link
                href="/history"
                className="text-sm font-medium text-stone-700 transition-colors hover:text-emerald-700"
              >
                {t.history}
              </Link>
              <Link
                href="/animals"
                className="text-sm font-medium text-stone-700 transition-colors hover:text-emerald-700"
              >
                {t.animals}
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-lg border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-100 disabled:opacity-60"
              >
                {loggingOut ? t.loggingOut : t.logout}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-stone-700 transition-colors hover:text-emerald-700"
              >
                {t.login}
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
              >
                {t.register}
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={handleLanguageToggle}
            disabled={switchingLang}
            title="Switch Language"
            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-60"
          >
            {lang === "en" ? "اردو" : "EN"}
          </button>
        </div>

        {/* Mobile Right Controls (Language toggle + Hamburger) */}
        <div className="flex items-center gap-2 sm:hidden">
          <button
            type="button"
            onClick={handleLanguageToggle}
            disabled={switchingLang}
            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-60"
          >
            {lang === "en" ? "اردو" : "EN"}
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="inline-flex items-center justify-center rounded-lg border border-stone-200 p-2 text-stone-700 hover:bg-stone-100"
          >
            {menuOpen ? (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 sm:hidden">
          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              {t.home}
            </Link>

            {user ? (
              <>
                <Link
                  href="/dashboard"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  {t.dashboard}
                </Link>
                <Link
                  href="/scan"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  {t.scan}
                </Link>
                <Link
                  href="/history"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  {t.history}
                </Link>
                <Link
                  href="/animals"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  {t.animals}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-left text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-60"
                >
                  {loggingOut ? t.loggingOut : t.logout}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                >
                  {t.login}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg bg-emerald-700 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-emerald-800"
                >
                  {t.register}
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
