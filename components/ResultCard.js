"use client";

import { useState } from "react";

const GOAL_LABELS = {
  milk: "Increase Milk",
  breeding: "Breeding",
  weight: "Weight Gain",
};

export default function ResultCard({ scan }) {
  const [feedback, setFeedback] = useState(scan.feedback || null);
  const [savingFeedback, setSavingFeedback] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  async function handleFeedback(value) {
    setFeedbackError("");
    setSavingFeedback(true);
    try {
      const res = await fetch(`/api/scans/${scan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback: value }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedbackError(data.error || "Could not save feedback.");
        return;
      }
      setFeedback(data.feedback);
    } catch {
      setFeedbackError("Network error while saving feedback.");
    } finally {
      setSavingFeedback(false);
    }
  }

  const confidencePct = Math.round((scan.confidence || 0) * 100);
  const { dietPlan, formData } = scan;

  return (
    <div className="space-y-5 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-7">
      {/* Header: Species, Breed, Confidence */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-stone-100 pb-5">
        <div className="flex items-start gap-4">
          {scan.thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={scan.thumbnail}
              alt={`${scan.species} thumbnail`}
              className="h-16 w-16 shrink-0 rounded-xl border border-stone-200 object-cover"
            />
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-0.5 text-xs font-semibold capitalize text-emerald-800">
                {scan.species}
              </span>
              {scan.manualFallbackUsed ? (
                <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-800">
                  Manual Entry ({confidencePct}% AI)
                </span>
              ) : (
                <span className="rounded-full bg-stone-100 px-3 py-0.5 text-xs font-semibold text-stone-700">
                  {confidencePct}% Confidence
                </span>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-bold text-stone-900">
              {scan.breed}
            </h2>
            <p className="mt-0.5 text-xs text-stone-500 capitalize">
              {formData.gender} &bull; {formData.ageYears} yrs &bull;{" "}
              {formData.weightKg} kg
              {formData.gender === "female"
                ? ` • ${formData.milkLitresPerDay} L/day`
                : ""}
              {" • "}Goal: {GOAL_LABELS[formData.goal] || formData.goal}
            </p>
          </div>
        </div>
      </div>

      {/* Visible Features & AI Warning */}
      {scan.visibleFeatures?.length > 0 && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Observed Features
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {scan.visibleFeatures.map((feat, idx) => (
              <span
                key={idx}
                className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs text-stone-700"
              >
                {feat}
              </span>
            ))}
          </div>
        </div>
      )}

      {scan.warning && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
          <strong>Note:</strong> {scan.warning}
        </div>
      )}

      {/* Daily Diet Plan Table */}
      <div>
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-stone-900">
            Daily Diet Plan
          </h3>
          <span className="text-xs font-medium text-stone-500">
            Total Dry Matter: {dietPlan.dryMatterKg} kg/day
          </span>
        </div>

        <div className="mt-3 overflow-hidden rounded-xl border border-stone-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Feed Item</th>
                <th className="px-4 py-2.5 text-right font-semibold">
                  Daily Amount
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              <tr>
                <td className="px-4 py-3 font-medium text-stone-800">
                  Wanda (Concentrate)
                </td>
                <td className="px-4 py-3 text-right font-bold text-emerald-700">
                  {dietPlan.wandaKg} kg/day
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-800">
                  Green Fodder (Barseem / Jowar)
                </td>
                <td className="px-4 py-3 text-right font-bold text-emerald-700">
                  {dietPlan.greenFodderKg} kg/day
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-800">
                  Bhusa (Wheat Straw)
                </td>
                <td className="px-4 py-3 text-right font-bold text-emerald-700">
                  {dietPlan.bhusaKg} kg/day
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-stone-800">
                  Mineral Mixture
                </td>
                <td className="px-4 py-3 text-right font-bold text-emerald-700">
                  {dietPlan.mineralGrams} g/day
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Feeding Notes */}
      {dietPlan.notes?.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-stone-900">Feeding Notes</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-stone-600">
            {dietPlan.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Disclaimer */}
      <div className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-600">
        <strong>Disclaimer:</strong> {dietPlan.disclaimer}
      </div>

      {/* Accuracy Feedback */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
        <p className="text-sm font-medium text-stone-800">
          Was this result accurate?
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={savingFeedback}
            onClick={() => handleFeedback("yes")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              feedback === "yes"
                ? "bg-emerald-700 text-white"
                : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
            }`}
          >
            Yes
          </button>
          <button
            type="button"
            disabled={savingFeedback}
            onClick={() => handleFeedback("no")}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              feedback === "no"
                ? "bg-red-600 text-white"
                : "border border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
            }`}
          >
            No
          </button>
        </div>
      </div>

      {feedback && (
        <p className="text-xs font-medium text-emerald-700">
          Thank you! Your feedback ({feedback === "yes" ? "Yes" : "No"}) has been saved.
        </p>
      )}
      {feedbackError && (
        <p className="text-xs text-red-600">{feedbackError}</p>
      )}
    </div>
  );
}
