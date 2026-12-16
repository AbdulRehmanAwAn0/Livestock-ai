import Link from "next/link";
export const metadata = { title: "Page Not Found | NutriHerd" };
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-5xl" aria-hidden="true">🌿</p>
      <h1 className="mt-4 text-2xl font-bold text-stone-900">Page nahi mila / Page Not Found</h1>
      <p className="mt-2 text-sm text-stone-600">Ye page mojood nahi hai. Home par wapas jayein.</p>
      <Link href="/" className="mt-6 inline-flex rounded-xl bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800">Home</Link>
    </div>
  );
}
