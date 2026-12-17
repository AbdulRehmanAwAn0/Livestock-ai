"use client";

import { useState } from "react";
import ResultCard from "@/components/ResultCard";
import { BUFFALO_BREEDS, COW_BREEDS, GOAL_OPTIONS } from "@/lib/constants";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/png"];

// Browser mein photo ko max 1280px tak compress karna + chhoti thumbnail banana
function compressImageInBrowser(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read selected file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        // 1. Main image: max 1280px width/height
        const maxDim = 1280;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const outMime = "image/jpeg"; // hamesha JPEG: PNG base64 Vercel body limit se bara ho sakta hai
        const fullDataUrl = canvas.toDataURL(outMime, 0.82);

        // 2. Small thumbnail (max 240px) for MongoDB Scan history
        const thumbMax = 240;
        let tWidth = width;
        let tHeight = height;
        if (tWidth > thumbMax || tHeight > thumbMax) {
          if (tWidth > tHeight) {
            tHeight = Math.round((tHeight * thumbMax) / tWidth);
            tWidth = thumbMax;
          } else {
            tWidth = Math.round((tWidth * thumbMax) / tHeight);
            tHeight = thumbMax;
          }
        }
        const thumbCanvas = document.createElement("canvas");
        thumbCanvas.width = tWidth;
        thumbCanvas.height = tHeight;
        thumbCanvas.getContext("2d").drawImage(img, 0, 0, tWidth, tHeight);
        const thumbnailDataUrl = thumbCanvas.toDataURL("image/jpeg", 0.65);

        resolve({
          imageBase64: fullDataUrl.split(",")[1],
          previewUrl: fullDataUrl,
          thumbnailDataUrl,
          mimeType: outMime,
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ScanClient({ animals = [], initialManual = false }) {
  const [selectedAnimalId, setSelectedAnimalId] = useState("");
  const [fileSizeBytes, setFileSizeBytes] = useState(0);
  const [mimeType, setMimeType] = useState("image/jpeg");
  const [imageBase64, setImageBase64] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState("");

  // Step states: "upload" | "form" | "result"
  const [step, setStep] = useState(initialManual ? "form" : "upload");
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [aiResult, setAiResult] = useState(initialManual ? { species: "unknown", breed: "Mixed/Unknown", confidence: 0, visibleFeatures: [], warning: "Manual entry selected." } : null);
  const [needsManualFallback, setNeedsManualFallback] = useState(initialManual);
  const [savedScan, setSavedScan] = useState(null);

  // Animal details form state
  const [species, setSpecies] = useState("cow");
  const [breed, setBreed] = useState("Sahiwal");
  const [gender, setGender] = useState("female");
  const [ageYears, setAgeYears] = useState("");
  const [weightKg, setWeightKg] = useState("");
  const [milkLitresPerDay, setMilkLitresPerDay] = useState("0");
  const [isPregnant, setIsPregnant] = useState(false);
  const [goal, setGoal] = useState("milk");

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
    const valid =
      nextSpecies === "buffalo"
        ? [...BUFFALO_BREEDS, "Mixed/Unknown"]
        : [...COW_BREEDS, "Mixed/Unknown"];
    if (!valid.includes(breed)) {
      setBreed(valid[0]);
    }
  }

  function handleAnimalSelect(animalId) {
    setSelectedAnimalId(animalId);
    const found = animals.find((a) => a.id === animalId);
    if (found) {
      setSpecies(found.species);
      setBreed(found.breed);
      setGender(found.gender);
      setAgeYears(String(found.ageYears));
      setWeightKg(String(found.weightKg));
      setMilkLitresPerDay(
        found.gender === "male" ? "0" : String(found.milkLitresPerDay || 0)
      );
      setIsPregnant(found.gender === "male" ? false : Boolean(found.isPregnant));
      setGoal(
        found.gender === "male" && found.goal === "milk" ? "weight" : found.goal
      );
    }
  }

  async function handleFileChange(e) {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;

    // Client-side type & size check
    if (!ALLOWED_TYPES.includes(file.type)) {
      setImageBase64("");
      setPreviewUrl("");
      setError("Only JPG and PNG images are allowed.");
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setImageBase64("");
      setPreviewUrl("");
      setError("Image is too large. Maximum allowed size is 5 MB.");
      return;
    }

    try {
      const compressed = await compressImageInBrowser(file);
      setFileSizeBytes(file.size);
      setMimeType(compressed.mimeType);
      setImageBase64(compressed.imageBase64);
      setPreviewUrl(compressed.previewUrl);
      setThumbnailDataUrl(compressed.thumbnailDataUrl);
    } catch (err) {
      setError(err.message || "Could not process image.");
    }
  }

  async function handleAnalyze() {
    setError("");
    if (!imageBase64) {
      setError("Please select a JPG or PNG photo first.");
      return;
    }

    setAnalyzing(true);
    try {
      const res = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "identify",
          imageBase64,
          mimeType,
          fileSizeBytes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError((data.error || "Could not analyze photo.") + " You can continue with manual entry below.");
        return;
      }

      setAiResult(data.prediction);
      setNeedsManualFallback(Boolean(data.needsManualFallback));

      // Agar confidence >= 0.6 aur species cow/buffalo hai to AI values pre-fill karein
      if (!data.needsManualFallback && data.prediction.species !== "unknown") {
        setSpecies(data.prediction.species);
        setBreed(data.prediction.breed);
      }

      setStep("form");
    } catch {
      setError("Network error while analyzing photo. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleGenerateDiet(e) {
    e.preventDefault();
    setError("");
    if (ageYears === "" || weightKg === "" || Number(weightKg) < 20) {
      setError("Please enter age and a valid weight (at least 20 kg) to generate the diet plan.");
      return;
    }
    setSaving(true);

    try {
      const res = await fetch("/api/scans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "save",
          animalId: selectedAnimalId || null,
          thumbnail: thumbnailDataUrl,
          aiResult,
          manualFallbackUsed: needsManualFallback,
          formData: {
            species,
            breed,
            gender,
            ageYears: Number(ageYears),
            weightKg: Number(weightKg),
            milkLitresPerDay:
              gender === "female" ? Number(milkLitresPerDay || 0) : 0,
            isPregnant: gender === "female" ? isPregnant : false,
            goal: gender === "male" && goal === "milk" ? "weight" : goal,
          },
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not save scan and diet plan.");
        return;
      }

      setSavedScan(data.scan);
      setStep("result");
    } catch {
      setError("Network error while saving scan. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  function startManualEntry() {
    setError("");
    setAiResult({ species: "unknown", breed: "Mixed/Unknown", confidence: 0, visibleFeatures: [], warning: "Manual entry selected." });
    setNeedsManualFallback(true);
    setStep("form");
  }

  function handleReset() {
    setStep("upload");
    setImageBase64("");
    setPreviewUrl("");
    setThumbnailDataUrl("");
    setFileSizeBytes(0);
    setAiResult(null);
    setNeedsManualFallback(false);
    setSavedScan(null);
    setError("");
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* STEP 1: PHOTO UPLOAD */}
      {step === "upload" && (
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          {animals.length > 0 && (
            <div>
              <label
                htmlFor="saved-animal"
                className="block text-sm font-medium text-stone-700"
              >
                Link to Saved Animal (Optional)
              </label>
              <select
                id="saved-animal"
                value={selectedAnimalId}
                onChange={(e) => handleAnimalSelect(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
              >
                <option value="">-- New / Unlinked Animal --</option>
                {animals.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name} ({a.species} &bull; {a.breed})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label
              htmlFor="animal-photo"
              className="block text-sm font-medium text-stone-700"
            >
              Upload Cow or Buffalo Photo (JPG or PNG, max 5 MB)
            </label>
            <input
              id="animal-photo"
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileChange}
              className="mt-2 block w-full cursor-pointer rounded-xl border border-stone-300 bg-stone-50 p-3 text-sm text-stone-700 file:mr-4 file:rounded-lg file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-emerald-800"
            />
          </div>

          {previewUrl && (
            <div className="overflow-hidden rounded-xl border border-stone-200 bg-stone-50 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl}
                alt="Selected animal preview"
                className="mx-auto max-h-72 rounded-lg object-contain"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={!imageBase64 || analyzing}
            className="w-full rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-60"
          >
            {analyzing ? "Analyzing photo with AI..." : "Analyze Photo"}
          </button>
          <button type="button" onClick={startManualEntry} className="w-full rounded-xl border border-emerald-700 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">
            No photo? Enter details manually & get diet plan
          </button>
        </div>
      )}

      {/* STEP 2: AI RESULT + FORM (OR MANUAL FALLBACK FORM) */}
      {step === "form" && aiResult && (
        <div className="space-y-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          {needsManualFallback ? (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
              <p className="font-bold">Manual Entry Required</p>
              <p className="mt-1 text-xs leading-relaxed">
                The photo was unclear or AI confidence was below 60% (
                {Math.round(aiResult.confidence * 100)}%). We will not guess —
                please select the species, breed, and animal details manually
                below.
              </p>
              {aiResult.warning && (
                <p className="mt-1 text-xs font-medium">
                  AI Note: {aiResult.warning}
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-950">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold capitalize">
                  AI Detected: {aiResult.species} &bull; {aiResult.breed}
                </span>
                <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-semibold text-white">
                  {Math.round(aiResult.confidence * 100)}% Confidence
                </span>
              </div>
              {aiResult.visibleFeatures?.length > 0 && (
                <p className="mt-1.5 text-xs text-emerald-800">
                  Features: {aiResult.visibleFeatures.join(", ")}
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleGenerateDiet} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="scan-species"
                  className="block text-sm font-medium text-stone-700"
                >
                  Species {needsManualFallback ? "*" : "(Editable)"}
                </label>
                <select
                  id="scan-species"
                  value={species}
                  onChange={(e) => handleSpeciesChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
                >
                  <option value="cow">Cow</option>
                  <option value="buffalo">Buffalo</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="scan-breed"
                  className="block text-sm font-medium text-stone-700"
                >
                  Breed {needsManualFallback ? "*" : "(Editable)"}
                </label>
                <select
                  id="scan-breed"
                  value={breed}
                  onChange={(e) => setBreed(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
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
                <label
                  htmlFor="scan-gender"
                  className="block text-sm font-medium text-stone-700"
                >
                  Gender
                </label>
                <select
                  id="scan-gender"
                  value={gender}
                  onChange={(e) => handleGenderChange(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="scan-age"
                  className="block text-sm font-medium text-stone-700"
                >
                  Age (Years)
                </label>
                <input
                  id="scan-age"
                  type="number"
                  step="0.5"
                  min="0"
                  max="30"
                  required
                  value={ageYears}
                  onChange={(e) => setAgeYears(e.target.value)}
                  placeholder="e.g. 4"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label
                  htmlFor="scan-weight"
                  className="block text-sm font-medium text-stone-700"
                >
                  Weight (kg)
                </label>
                <input
                  id="scan-weight"
                  type="number"
                  min="20"
                  max="1500"
                  required
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  placeholder="e.g. 420"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            {gender === "female" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:items-center">
                <div>
                  <label
                    htmlFor="scan-milk"
                    className="block text-sm font-medium text-stone-700"
                  >
                    Daily Milk Yield (Litres/day)
                  </label>
                  <input
                    id="scan-milk"
                    type="number"
                    step="0.5"
                    min="0"
                    max="80"
                    value={milkLitresPerDay}
                    onChange={(e) => setMilkLitresPerDay(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
                  />
                </div>

                <label className="mt-2 flex items-center gap-2.5 text-sm font-medium text-stone-700 sm:mt-6">
                  <input
                    type="checkbox"
                    checked={isPregnant}
                    onChange={(e) => setIsPregnant(e.target.checked)}
                    className="h-4 w-4 rounded border-stone-300 text-emerald-700"
                  />
                  Currently Pregnant
                </label>
              </div>
            )}

            <div>
              <label
                htmlFor="scan-goal"
                className="block text-sm font-medium text-stone-700"
              >
                Feeding Goal
              </label>
              <select
                id="scan-goal"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 outline-none focus:border-emerald-600"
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
                disabled={saving}
                className="flex-1 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
              >
                {saving ? "Generating & Saving..." : "Generate Diet Plan"}
              </button>
              <button
                type="button"
                onClick={handleReset}
                disabled={saving}
                className="rounded-xl border border-stone-300 bg-white px-4 py-3 text-sm font-medium text-stone-700 hover:bg-stone-100"
              >
                Upload Different Photo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* STEP 3: RESULT CARD */}
      {step === "result" && savedScan && (
        <div className="space-y-4">
          <ResultCard scan={savedScan} />
          <button
            type="button"
            onClick={handleReset}
            className="w-full rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100"
          >
            Scan Another Animal
          </button>
        </div>
      )}
    </div>
  );
}
