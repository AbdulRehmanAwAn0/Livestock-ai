import Link from "next/link";
import { redirect } from "next/navigation";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import Animal from "@/models/Animal";
import AnimalDetailClient from "@/components/AnimalDetailClient";

export default async function AnimalDetailPage({ params }) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const { id } = await params;

  let animal = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    await connectDB();
    // userId filter lazmi: doosre user ka animal ID se bhi nahi khulega
    animal = await Animal.findOne({ _id: id, userId: user.id }).lean();
  }

  if (!animal) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-stone-900">Animal Not Found</h1>
          <p className="mt-2 text-sm text-stone-600">
            This animal profile does not exist or does not belong to your account.
          </p>
          <Link
            href="/animals"
            className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Back to Animals
          </Link>
        </div>
      </div>
    );
  }

  const serializedAnimal = {
    id: String(animal._id),
    name: animal.name,
    species: animal.species,
    breed: animal.breed,
    gender: animal.gender,
    ageYears: animal.ageYears,
    weightKg: animal.weightKg,
    milkLitresPerDay: animal.milkLitresPerDay,
    isPregnant: animal.isPregnant,
    goal: animal.goal,
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <AnimalDetailClient animal={serializedAnimal} />
    </div>
  );
}
