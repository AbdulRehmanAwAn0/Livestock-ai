"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const GOAL_LABELS = {
  milk: "Increase Milk",
  breeding: "Breeding",
  weight: "Weight Gain",
};

export default function HistoryClient() {
  const [scans, setScans] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [species, setSpecies] = useState("all");
  const [goal, setGoal] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function fetchScans() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "6",
          species,
          goal,
        });
        const res = await fetch(`/api/scans?${params.toString()}`);
        const data = await res.json();

        if (!active) return;

        if (!res.ok) {
          setError(data.error || "Could not load scan history.");
          return;
        }

        setScans(data.scans || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
      } catch {
        if (active) {
          setError("Network error while loading history.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchScans();
    return () => {
      active = false;
    };
  }, [page, species, goal, reloadKey]);

  function handleSpeciesChange(next) {
    setSpecies(next);
    setPage(1);
  }

  function handleGoalChange(next) {
    setGoal(next);
    setPage(1);
  }

  const hasFilters = species !== "all" || goal !== "all";

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-3">
          <div>
            <label htmlFor="filter-species" className="sr-only">
              Filter by species
            </label>
            <select
              id="filter-species"
              value={species}
              onChange={(e) => handleSpeciesChange(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-800 outline-none focus:border-emerald-600"
            >
              <option value="all">All Species</option>
              <option value="cow">Cow</option>
              <option value="buffalo">Buffalo</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-goal" className="sr-only">
              Filter by goal
            </label>
            <select
              id="filter-goal"
              value={goal}
              onChange={(e) => handleGoalChange(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm text-stone-800 outline-none focus:border-emerald-600"
            >
              <option value="all">All Goals</option>
              <option value="milk">Increase Milk</option>
              <option value="breeding">Breeding</option>
              <option value="weight">Weight Gain</option>
            </select>
          </div>
        </div>

        <p className="text-xs font-medium text-stone-500">
          Showing {scans.length} of {total} scans
        </p>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <p className="text-sm font-medium text-red-700">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="mt-3 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && scans.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center sm:p-12">
          <h2 className="text-lg font-semibold text-stone-900">
            {hasFilters ? "No scans match your filter" : "No scans yet"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
            {hasFilters
              ? "Try resetting your species or goal filter to see all scans."
              : "Upload your first cow or buffalo photo to generate a breed result and daily diet plan."}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setSpecies("all");
                setGoal("all");
                setPage(1);
              }}
              className="mt-5 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-100"
            >
              Reset Filters
            </button>
          ) : (
            <Link
              href="/scan"
              className="mt-5 inline-flex rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Start Your First Scan
            </Link>
          )}
        </div>
      )}

      {/* Scan List */}
      {!loading && !error && scans.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {scans.map((scan) => (
              <Link
                key={scan.id}
                href={`/history/${scan.id}`}
                className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm transition-colors hover:border-emerald-300"
              >
                {scan.thumbnail ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={scan.thumbnail}
                    alt={`${scan.species} scan`}
                    className="h-16 w-16 shrink-0 rounded-xl border border-stone-200 object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-xs font-bold uppercase text-emerald-700">
                    {scan.species}
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-800">
                      {scan.species}
                    </span>
                    <span className="text-xs text-stone-500">
                      {new Date(scan.createdAt).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>

                  <h3 className="mt-2 truncate text-base font-bold text-stone-900">
                    {scan.breed}
                  </h3>

                  <p className="mt-1 text-xs text-stone-600">
                    Goal: {GOAL_LABELS[scan.formData?.goal] || scan.formData?.goal} &bull;{" "}
                    Wanda: {scan.dietPlan?.wandaKg} kg/day
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-stone-200 bg-white px-4 py-3">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40"
              >
                &larr; Previous
              </button>
              <span className="text-xs font-medium text-stone-600">
                Page {page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40"
              >
                Next &rarr;
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
