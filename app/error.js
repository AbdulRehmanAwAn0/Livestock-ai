"use client";

import Link from "next/link";

// Global error boundary: stack trace kabhi user ko nahi dikhata
export default function Error({ reset }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center shadow-sm">
        <h1 className="text-xl font-bold text-stone-900">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          We could not load this page right now. Please try again.
        </p>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
