import Link from "next/link";

// Plan tier badge: Basic / Farmer Advanced / Farm + Calcium & Vitamins
export function PlanTierBadge({ tier }) {
  const label =
    tier === "farm"
      ? "Farm Plan · Calcium & Vitamins"
      : tier === "farmer"
        ? "Farmer Plan · Advanced Formula"
        : "Basic Formula";
  const cls =
    tier === "farm"
      ? "bg-[#f97316] text-white"
      : tier === "farmer"
        ? "bg-emerald-700 text-white"
        : "bg-stone-100 text-stone-700";
  return (
    <span className={`rounded-full px-3 py-0.5 text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}

// Diet table ke extra rows: Farm par calcium/vitamin/salt ki asal values,
// Basic/Farmer par locked preview rows upgrade hint ke sath.
export function DietExtraRows({ dietPlan }) {
  const rows = [];
  if (dietPlan.calciumGrams != null) {
    rows.push(
      <tr key="calcium">
        <td className="px-4 py-3 font-medium text-stone-800">Calcium (DCP Supplement)</td>
        <td className="px-4 py-3 text-right font-bold text-emerald-700">
          {dietPlan.calciumGrams} g/day
        </td>
      </tr>
    );
  }
  if (dietPlan.vitaminGrams != null) {
    rows.push(
      <tr key="vitamin">
        <td className="px-4 py-3 font-medium text-stone-800">Vitamin Premix (A/D/E)</td>
        <td className="px-4 py-3 text-right font-bold text-emerald-700">
          {dietPlan.vitaminGrams} g/day
        </td>
      </tr>
    );
  }
  if (dietPlan.saltGrams != null) {
    rows.push(
      <tr key="salt">
        <td className="px-4 py-3 font-medium text-stone-800">Salt (Namak)</td>
        <td className="px-4 py-3 text-right font-bold text-emerald-700">
          {dietPlan.saltGrams} g/day
        </td>
      </tr>
    );
  }
  for (const locked of dietPlan.lockedFeatures || []) {
    rows.push(
      <tr key={locked.key} className="bg-stone-50/70">
        <td className="px-4 py-3 font-medium text-stone-500">
          🔒 {locked.label}
        </td>
        <td className="px-4 py-3 text-right text-xs font-semibold">
          <Link href="/pricing" className="text-[#ea580c] hover:underline">
            Upgrade: {locked.requiredPlan}
          </Link>
        </td>
      </tr>
    );
  }
  return <>{rows}</>;
}
