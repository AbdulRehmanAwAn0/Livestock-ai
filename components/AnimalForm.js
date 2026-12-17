"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "@/lib/i18n";
import {
  BUFFALO_BREEDS,
  COW_BREEDS,
  GOAL_OPTIONS,
} from "@/lib/constants";

export default function AnimalForm({ mode = "create", initialData = null, onCancel, lang = "en" }) {
  const t = getTranslations(lang).scan;
  const router = useRouter();
  const isEdit = mode === "edit" && initialData;

  const [name, setName] = useState(initialData?.name || "");
  const [species, setSpecies] = useState(initialData?.species || "cow");
  const [breed, setBreed] = useState(initialData?.breed || "Sahiwal");
  const [gender, setGender] = useState(initialData?.gender || "female");
  const [ageYears, setAgeYears] = useState(
    initialData?.ageYears !== undefined ? String(initialData.ageYears) : ""
  );
  const [weightKg, setWeightKg] = useState(
    initialData?.weightKg !== undefined ? String(initialData.weightKg) : ""
  );
  const [milkLitresPerDay, setMilkLitresPerDay] = useState(
    initialData?.milkLitresPerDay !== undefined
      ? String(initialData.milkLitresPerDay)
      : "0"
  );
  const [isPregnant, setIsPregnant] = useState(Boolean(initialData?.isPregnant));
  const [goal, setGoal] = useState(
    initialData?.gender === "male" && initialData?.goal === "milk"
      ? "weight"
      : initialData?.goal || "milk"
  );
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const breedChoices =
    species === "buffalo"
      ? [...BUFFALO_BREEDS, "Mixed/Unknown"]
      : [...COW_BREEDS, "Mixed/Unknown"];

  // "Increase Milk" is only for female animals
  const goalChoices =
    gender === "male"
      ? GOAL_OPTIONS.filter((g) => g.value !== "milk")
      : GOAL_OPTIONS;

  function handleGenderChange(nextGender) {
    setGender(nextGender);
    if (nextGender === "male") {
      if (goal === "milk") setGoal("weight");
      setMilkLitresPerDay("0");
      setIsPregnant(false);
    }
  }

  function handleSpeciesChange(nextSpecies) {
    setSpecies(nextSpecies);
    const validBreeds =
      nextSpecies === "buffalo"
        ? [...BUFFALO_BREEDS, "Mixed/Unknown"]
        : [...COW_BREEDS, "Mixed/Unknown"];
    if (!validBreeds.includes(breed)) {
      setBreed(validBreeds[0]);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const payload = {
      name,
      species,
      breed,
      gender,
      ageYears: Number(ageYears),
      weightKg: Number(weightKg),
      milkLitresPerDay: gender === "female" ? Number(milkLitresPerDay || 0) : 0,
      isPregnant: gender === "female" ? isPregnant : false,
      goal: gender === "male" && goal === "milk" ? "weight" : goal,
    };

    try {
      const url = isEdit ? `/api/animals/${initialData.id}` : "/api/animals";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not save animal.");
        return;
      }

      if (isEdit) {
        router.refresh();
        if (onCancel) onCancel();
      } else {
        const newId = data.animal?._id || data.animal?.id;
        router.push(newId ? `/animals/${newId}` : "/animals");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!isEdit && (
        <div dir={lang === "ur" ? "rtl" : "ltr"}>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            <Link
              href="/scan?camera=1"
              className="flex flex-col items-center gap-1 rounded-xl bg-[#f97316] px-2 py-4 text-center text-sm font-bold text-white transition hover:bg-[#ea580c]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>
              {t.takePhoto}
              <span className="text-[11px] font-medium opacity-90">{t.takePhotoHint}</span>
            </Link>
            <Link
              href="/scan"
              className="flex flex-col items-center gap-1 rounded-xl bg-emerald-700 px-2 py-4 text-center text-sm font-bold text-white transition hover:bg-emerald-800"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
              {t.chooseFile}
              <span className="text-[11px] font-medium opacity-90">{t.chooseFileHint}</span>
            </Link>
            <div className="flex flex-col items-center gap-1 rounded-xl border-2 border-emerald-700 bg-emerald-50 px-2 py-4 text-center text-sm font-bold text-emerald-800">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6" aria-hidden="true"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
              {t.manualEntry}
              <span className="text-[11px] font-medium opacity-80">{t.manualHint}</span>
            </div>
          </div>
          <p className="mt-2 text-xs text-stone-500">
            {lang === "ur"
              ? "تصویر سے AI نسل پہچانے گا؛ یا نیچے دستی فارم بھریں۔"
              : "Photo options let AI identify the breed; or fill the manual form below."}
          </p>
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="animal-name" className="block text-sm font-medium text-stone-700">
          Animal Name / Tag
        </label>
        <input
          id="animal-name"
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Bhuri, Cow #1"
          className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="species" className="block text-sm font-medium text-stone-700">
            Species
          </label>
          <select
            id="species"
            value={species}
            onChange={(e) => handleSpeciesChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          >
            <option value="cow">Cow</option>
            <option value="buffalo">Buffalo</option>
          </select>
        </div>

        <div>
          <label htmlFor="breed" className="block text-sm font-medium text-stone-700">
            Breed
          </label>
          <select
            id="breed"
            value={breed}
            onChange={(e) => setBreed(e.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          >
            {breedChoices.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="gender" className="block text-sm font-medium text-stone-700">
            Gender
          </label>
          <select
            id="gender"
            value={gender}
            onChange={(e) => handleGenderChange(e.target.value)}
            className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          >
            <option value="female">Female</option>
            <option value="male">Male</option>
          </select>
        </div>

        <div>
          <label htmlFor="ageYears" className="block text-sm font-medium text-stone-700">
            Age (Years)
          </label>
          <input
            id="ageYears"
            type="number"
            step="0.5"
            min="0"
            max="30"
            required
            value={ageYears}
            onChange={(e) => setAgeYears(e.target.value)}
            placeholder="e.g. 4"
            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>

        <div>
          <label htmlFor="weightKg" className="block text-sm font-medium text-stone-700">
            Weight (kg)
          </label>
          <input
            id="weightKg"
            type="number"
            min="20"
            max="1500"
            required
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="e.g. 420"
            className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
          />
        </div>
      </div>

      {gender === "female" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
          <div>
            <label
              htmlFor="milkLitresPerDay"
              className="block text-sm font-medium text-stone-700"
            >
              Daily Milk Yield (Litres/day)
            </label>
            <input
              id="milkLitresPerDay"
              type="number"
              step="0.5"
              min="0"
              max="80"
              value={milkLitresPerDay}
              onChange={(e) => setMilkLitresPerDay(e.target.value)}
              placeholder="e.g. 12"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <label className="mt-2 flex items-center gap-2.5 text-sm font-medium text-stone-700 sm:mt-6">
            <input
              type="checkbox"
              checked={isPregnant}
              onChange={(e) => setIsPregnant(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-emerald-700 focus:ring-emerald-600"
            />
            Currently Pregnant
          </label>
        </div>
      )}

      <div>
        <label htmlFor="goal" className="block text-sm font-medium text-stone-700">
          Primary Goal
        </label>
        <select
          id="goal"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
        >
          {goalChoices.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-3 pt-2 sm:flex-row">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
        >
          {loading
            ? "Saving..."
            : isEdit
              ? "Save Changes"
              : "Add Animal"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
