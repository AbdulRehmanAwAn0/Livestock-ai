// Global route-transition loading state
export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl space-y-4 px-4 py-10 sm:px-6">
      <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
        <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
        <div className="h-28 animate-pulse rounded-2xl bg-stone-200" />
      </div>
    </div>
  );
}
