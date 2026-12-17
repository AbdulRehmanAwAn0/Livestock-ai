import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentLanguage, getCurrentUser } from "@/lib/auth";
import AnimalForm from "@/components/AnimalForm";

export default async function NewAnimalPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  const lang = await getCurrentLanguage(user);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <Link
        href="/animals"
        className="text-sm font-medium text-emerald-700 hover:underline"
      >
        &larr; Back to Animals
      </Link>

      <div className="mt-4 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-stone-900">Add New Animal</h1>
        <p className="mt-1 text-sm text-stone-600">
          Enter your cow or buffalo details below.
        </p>

        <div className="mt-6">
          <AnimalForm mode="create" lang={lang} />
        </div>
      </div>
    </div>
  );
}
