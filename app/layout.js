import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "NutriHerd — Har Janwar Ka Sahi Khana, Ek Photo Se",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
  description:
    "NutriHerd identifies cow and buffalo breeds from one photo and builds a daily diet plan (wanda, green fodder, bhusa, minerals) for Pakistani dairy farmers. The right feed for every animal, from a single photo.",
};

export const viewport = { themeColor: "#0b2e1f" };

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();
  const lang = await getCurrentLanguage(user);

  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f7f3e8] text-stone-900">
        <Navbar user={user} lang={lang} isAdmin={isAdminUser(user)} />
        <main className="flex-1">{children}</main>
        <footer dir={lang === "ur" ? "rtl" : "ltr"} className="border-t border-emerald-950 bg-[#0b2e1f] px-4 py-6 text-center text-xs text-emerald-100/80">
          {lang === "ur"
            ? "NutriHerd — ہر جانور کا صحیح کھانا، ایک تصویر سے۔ پاکستانی ڈیری کسانوں کے لیے گائے اور بھینس کی پہچان اور خوراک کا پلان۔ یہ عمومی رہنمائی ہے؛ بیمار جانور کے لیے ویٹرنری ڈاکٹر سے مشورہ کریں۔"
            : "NutriHerd — the right feed for every animal, from a single photo. Cow & buffalo identification and daily diet plans for Pakistani dairy farmers. General guidance only; consult a veterinary doctor for sick animals."}
        </footer>
      </body>
    </html>
  );
}
