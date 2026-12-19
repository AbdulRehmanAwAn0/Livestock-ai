"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Bar({ label, count, max }) {
  const pct = max > 0 ? Math.round((count / max) * 100) : 0;
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium capitalize text-stone-700">{label}</span>
        <span className="font-bold text-stone-900">{count}</span>
      </div>
      <div className="mt-1 h-2 overflow-hidden rounded-full bg-stone-100">
        <div
          className="h-full rounded-full bg-gradient-to-r from-emerald-700 to-[#f97316]"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-base font-bold text-stone-900">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default function AdminDashboardClient({ data, adminEmail }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [users, setUsers] = useState(data.users);
  const [planChoice, setPlanChoice] = useState({});
  const [scans, setScans] = useState(data.scans);
  const [animals, setAnimals] = useState(data.animals);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
  }, [users, query]);

  async function handleDelete(kind, id, label) {
    const warning =
      kind === "users"
        ? `Delete user "${label}" and ALL their animals and diet plans? This cannot be undone.`
        : `Delete this ${kind === "scans" ? "scan/diet plan" : "animal"} (${label})? This cannot be undone.`;
    if (!window.confirm(warning)) return;

    setBusyId(id);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/${kind}/${id}`, { method: "DELETE" });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Delete failed. Please try again.");
        return;
      }
      if (kind === "users") setUsers((prev) => prev.filter((u) => u.id !== id));
      if (kind === "scans") setScans((prev) => prev.filter((s) => s.id !== id));
      if (kind === "animals") setAnimals((prev) => prev.filter((a) => a.id !== id));
      setMessage("Deleted successfully. Refreshing totals…");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId("");
    }
  }

  async function handleSetPlan(user) {
    const plan = planChoice[user.id] || "basic";
    const label =
      plan === "trial"
        ? `Reset FREE trial (3 days) for ${user.email}?`
        : `Activate ${plan.toUpperCase()} plan (+30 days) for ${user.email}? Only do this after receiving payment.`;
    if (!window.confirm(label)) return;
    setBusyId(user.id);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Plan update failed. Please try again.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, ...body.user } : u))
      );
      setMessage(`Plan updated for ${user.email}: ${body.user.plan.toUpperCase()} (${body.user.planDaysLeft} days left).`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId("");
    }
  }


  async function handleVerifyUser(user) {
    if (!window.confirm(`Manually verify email for ${user.email}? Only do this if you are sure this is their real email.`)) return;
    setBusyId(user.id);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify" }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Verify failed. Please try again.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, emailVerified: true } : u))
      );
      setMessage(`Email verified for ${user.email}. They can login now.`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setBusyId("");
    }
  }

  const t = data.totals;
  const cards = [
    { label: "Total Users", value: t.totalUsers },
    { label: "Total Animals", value: t.totalAnimals },
    { label: "Diet Plans / Scans", value: t.totalScans },
    { label: "Scans Today", value: t.scansToday },
    { label: "New Users (7 days)", value: t.newUsers7Days },
  ];

  const speciesMax = Math.max(data.bySpecies.cow, data.bySpecies.buffalo, 1);
  const goalMax = Math.max(data.byGoal.milk, data.byGoal.breeding, data.byGoal.weight, 1);
  const breedMax = Math.max(...data.byBreed.map((b) => b.count), 1);

  const deleteBtn =
    "rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#0b2e1f] p-5 text-[#f7f3e8] shadow-sm sm:p-8">
        <span className="inline-block rounded-full bg-[#f97316] px-3 py-1 text-xs font-bold text-white">
          ADMIN
        </span>
        <h1 className="mt-3 text-2xl font-black uppercase tracking-tight sm:text-3xl">
          NutriHerd Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-emerald-100/80">
          Signed in as {adminEmail}. Whole-platform view — all users, animals and diet plans.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"
          >
            <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
              {card.label}
            </p>
            <p className="mt-1 text-3xl font-black text-[#0b2e1f]">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Section title="Scans by Species">
          <div className="space-y-3">
            <Bar label="Cow" count={data.bySpecies.cow} max={speciesMax} />
            <Bar label="Buffalo" count={data.bySpecies.buffalo} max={speciesMax} />
          </div>
        </Section>
        <Section title="Scans by Goal">
          <div className="space-y-3">
            <Bar label="Increase Milk" count={data.byGoal.milk} max={goalMax} />
            <Bar label="Breeding" count={data.byGoal.breeding} max={goalMax} />
            <Bar label="Weight Gain" count={data.byGoal.weight} max={goalMax} />
          </div>
        </Section>
        <Section title="Top Breeds">
          {data.byBreed.length === 0 ? (
            <p className="text-sm text-stone-500">No scans yet.</p>
          ) : (
            <div className="space-y-3">
              {data.byBreed.map((b) => (
                <Bar key={b.breed} label={b.breed} count={b.count} max={breedMax} />
              ))}
            </div>
          )}
        </Section>
      </div>

      <Section title={`Users (${filteredUsers.length} shown, latest 50)`}>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or email…"
          className="mb-4 w-full rounded-xl border border-stone-300 px-4 py-2.5 text-sm outline-none focus:border-emerald-600 sm:max-w-sm"
        />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
                <th className="py-2 pr-3">Name</th>
                <th className="py-2 pr-3">Email</th>
                <th className="py-2 pr-3">Joined</th>
                <th className="py-2 pr-3">Animals</th>
                <th className="py-2 pr-3">Scans</th>
                <th className="py-2 pr-3">Plan</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u.id} className="border-b border-stone-100">
                  <td className="py-2.5 pr-3 font-medium text-stone-900">
                    {u.name}
                    {u.isAdmin && (
                      <span className="ml-2 rounded-full bg-[#f97316] px-2 py-0.5 text-[10px] font-bold text-white">
                        ADMIN
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-stone-600">
                    {u.email}
                    <span className={`ml-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${u.emailVerified ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                      {u.emailVerified ? "Verified" : "Unverified"}
                    </span>
                    {!u.emailVerified && (
                      <button
                        type="button"
                        disabled={busyId === u.id}
                        onClick={() => handleVerifyUser(u)}
                        className="ml-2 rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                      >
                        {busyId === u.id ? "Verifying…" : "Verify"}
                      </button>
                    )}
                  </td>
                  <td className="py-2.5 pr-3 text-stone-600">{formatDate(u.createdAt)}</td>
                  <td className="py-2.5 pr-3">{u.animalsCount}</td>
                  <td className="py-2.5 pr-3">{u.scansCount}</td>
                  <td className="py-2.5 pr-3">
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold uppercase ${u.planActive ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700"}`}>
                      {u.isAdmin ? "Admin · Farm" : u.isTrial ? "Trial" : u.plan}
                    </span>
                    <span className="block text-xs text-stone-500">
                      {u.isAdmin
                        ? "always active"
                        : u.planActive
                          ? `${u.planDaysLeft} days left · ends ${formatDate(u.planExpiresAt)}`
                          : `expired ${formatDate(u.planExpiresAt)}`}
                    </span>
                    {!u.isAdmin && (
                      <span className="mt-1.5 flex items-center gap-1.5">
                        <select
                          value={planChoice[u.id] || "basic"}
                          onChange={(e) => setPlanChoice((prev) => ({ ...prev, [u.id]: e.target.value }))}
                          className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs font-medium"
                          aria-label={`Plan for ${u.email}`}
                        >
                          <option value="basic">Basic Rs 5,000 +30d</option>
                          <option value="farmer">Farmer Rs 9,000 +30d</option>
                          <option value="farm">Farm Rs 16,000 +30d</option>
                          <option value="trial">Reset trial 3d</option>
                        </select>
                        <button
                          type="button"
                          disabled={busyId === u.id}
                          onClick={() => handleSetPlan(u)}
                          className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                        >
                          {busyId === u.id ? "Saving…" : "Set plan"}
                        </button>
                      </span>
                    )}
                  </td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      disabled={busyId === u.id}
                      onClick={() => handleDelete("users", u.id, u.email)}
                      className={deleteBtn}
                    >
                      {busyId === u.id ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-4 text-center text-stone-500">
                    No users match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Recent Scans / Diet Plans">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
                <th className="py-2 pr-3">User</th>
                <th className="py-2 pr-3">Animal</th>
                <th className="py-2 pr-3">Goal</th>
                <th className="py-2 pr-3">Wanda</th>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {scans.map((s) => (
                <tr key={s.id} className="border-b border-stone-100">
                  <td className="py-2.5 pr-3">
                    <span className="font-medium text-stone-900">{s.userName}</span>
                    <span className="block text-xs text-stone-500">{s.userEmail}</span>
                  </td>
                  <td className="py-2.5 pr-3 capitalize">
                    {s.species} · {s.breed}
                  </td>
                  <td className="py-2.5 pr-3 capitalize">{s.goal}</td>
                  <td className="py-2.5 pr-3">{s.wandaKg != null ? `${s.wandaKg} kg/day` : "—"}</td>
                  <td className="py-2.5 pr-3 text-stone-600">{formatDate(s.createdAt)}</td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() => handleDelete("scans", s.id, `${s.breed} scan`)}
                      className={deleteBtn}
                    >
                      {busyId === s.id ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
              {scans.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-stone-500">
                    No scans yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Recent Animals">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">
                <th className="py-2 pr-3">Animal</th>
                <th className="py-2 pr-3">Owner</th>
                <th className="py-2 pr-3">Weight</th>
                <th className="py-2 pr-3">Goal</th>
                <th className="py-2 pr-3">Added</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {animals.map((a) => (
                <tr key={a.id} className="border-b border-stone-100">
                  <td className="py-2.5 pr-3">
                    <span className="font-medium text-stone-900">{a.name}</span>
                    <span className="block text-xs capitalize text-stone-500">
                      {a.species} · {a.breed}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3">
                    {a.userName}
                    <span className="block text-xs text-stone-500">{a.userEmail}</span>
                  </td>
                  <td className="py-2.5 pr-3">{a.weightKg} kg</td>
                  <td className="py-2.5 pr-3 capitalize">{a.goal}</td>
                  <td className="py-2.5 pr-3 text-stone-600">{formatDate(a.createdAt)}</td>
                  <td className="py-2.5">
                    <button
                      type="button"
                      disabled={busyId === a.id}
                      onClick={() => handleDelete("animals", a.id, a.name)}
                      className={deleteBtn}
                    >
                      {busyId === a.id ? "Deleting…" : "Delete"}
                    </button>
                  </td>
                </tr>
              ))}
              {animals.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-stone-500">
                    No animals yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Section>
    </div>
  );
}
