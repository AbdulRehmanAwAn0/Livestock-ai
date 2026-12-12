import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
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
  title: "Livestock AI — Dairy Herd Identification & Diet Planner",
  description:
    "Identify cow and buffalo breeds from a photo and generate a daily feeding plan for Pakistani dairy farms.",
};

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();
  const lang = await getCurrentLanguage(user);

  return (
    <html
      lang={lang}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-stone-50 text-stone-900">
        <Navbar user={user} lang={lang} />
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
