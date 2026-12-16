"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AnimalForm from "@/components/AnimalForm";

const GOAL_LABELS = {
  milk: "Increase Milk",
  breeding: "Breeding",
  weight: "Weight Gain",
};

export default function AnimalDetailClient({ animal }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function handleDelete() {
    setError("");
    setDeleting(true);
    try {
      const res = await fetch(`/api/animals/${animal.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Could not delete animal.");
        return;
      }
      router.push("/animals");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/animals"
          className="text-sm font-medium text-emerald-700 hover:underline"
        >
          &larr; Back to Animals
        </Link>

        {!editing && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100"
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {confirmDelete && !editing && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <p className="text-sm font-semibold text-red-900">
            Are you sure you want to delete &ldquo;{animal.name}&rdquo;?
          </p>
          <p className="mt-1 text-xs text-red-700">
            This action cannot be undone.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
            >
              {deleting ? "Deleting..." : "Confirm Delete"}
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              disabled={deleting}
              className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {editing ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h1 className="mb-4 text-xl font-bold text-stone-900">
            Edit {animal.name}
          </h1>
          <AnimalForm
            mode="edit"
            initialData={animal}
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-emerald-800">
                {animal.species} &bull; {animal.breed}
              </span>
              <h1 className="mt-3 text-2xl font-bold text-stone-900">
                {animal.name}
              </h1>
            </div>
            <span className="rounded-xl bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-700">
              Goal: {GOAL_LABELS[animal.goal] || animal.goal}
            </span>
          </div>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-stone-100 pt-6 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-medium text-stone-500">Gender</dt>
              <dd className="mt-1 text-sm font-semibold capitalize text-stone-900">
                {animal.gender}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Age</dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                {animal.ageYears} years
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Weight</dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                {animal.weightKg} kg
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Daily Milk</dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                {animal.gender === "female"
                  ? `${animal.milkLitresPerDay} L/day`
                  : "N/A"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-stone-500">Pregnant</dt>
              <dd className="mt-1 text-sm font-semibold text-stone-900">
                {animal.gender === "female"
                  ? animal.isPregnant
                    ? "Yes"
                    : "No"
                  : "N/A"}
              </dd>
            </div>
          </dl>
        </div>
      )}
    </div>
  );
}
