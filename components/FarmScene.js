"use client";
// Halki CSS/SVG farm animation — koi heavy 3D library nahi, saste phone par bhi smooth.
import { useState } from "react";
import Link from "next/link";

const ANIMALS = [
  { breed: "Sahiwal", species: "Cow", gender: "Female", age: "5 years", weight: "400 kg", color: "#b45309", x: "8%" },
  { breed: "Friesian", species: "Cow", gender: "Female", age: "4 years", weight: "500 kg", color: "#292524", x: "34%" },
  { breed: "Nili-Ravi", species: "Buffalo", gender: "Female", age: "6 years", weight: "550 kg", color: "#44403c", x: "60%" },
  { breed: "Kundi", species: "Buffalo", gender: "Male", age: "3 years", weight: "420 kg", color: "#57534e", x: "82%" },
];

function AnimalSvg({ color }) {
  return (
    <svg viewBox="0 0 120 80" className="h-full w-full" aria-hidden="true">
      <ellipse cx="58" cy="42" rx="38" ry="20" fill={color} />
      <circle cx="96" cy="34" r="13" fill={color} />
      <path d="M88 24 q-8-12-18-10 M104 24 q8-12 18-10" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
      <rect x="34" y="56" width="7" height="20" rx="3" fill={color} />
      <rect x="74" y="56" width="7" height="20" rx="3" fill={color} />
      <path d="M20 36 q-8 14-4 28" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="32" r="2.4" fill="#fff" />
    </svg>
  );
}

export default function FarmScene({ t, lang, loggedIn }) {
  const [selected, setSelected] = useState(ANIMALS[0]);
  const [goal, setGoal] = useState("milk");
  const [showManual, setShowManual] = useState(false);
  const ur = lang === "ur";
  const scanHref = loggedIn ? "/scan" : "/register";
  const manualHref = loggedIn ? "/scan?manual=1" : "/register";

  return (
    <section className="farm-scene overflow-hidden rounded-[2rem] border border-white/20 shadow-2xl" aria-label={t.farmTitle}>
      <div className="relative h-[340px] sm:h-[400px]" dir="ltr">
        <div className="farm-sun" />
        <div className="farm-cloud farm-cloud-a" />
        <div className="farm-cloud farm-cloud-b" />
        <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-b from-emerald-300 to-emerald-500" />
        <div className="farm-fence" />
        {/* Farmer walk-in */}
        <div className="farm-farmer" aria-hidden="true">
          <svg viewBox="0 0 60 100" className="h-full w-full">
            <circle cx="30" cy="14" r="10" fill="#92400e" />
            <path d="M12 12 q18-14 36 0 l-4 6 H16 Z" fill="#f59e0b" />
            <rect x="20" y="26" width="20" height="34" rx="6" fill="#047857" />
            <path className="farm-leg-a" d="M26 60 L20 92" stroke="#44403c" strokeWidth="8" strokeLinecap="round" />
            <path className="farm-leg-b" d="M36 60 L44 92" stroke="#44403c" strokeWidth="8" strokeLinecap="round" />
          </svg>
        </div>
        {ANIMALS.map((a, i) => (
          <button
            key={a.breed}
            type="button"
            onClick={() => { setSelected(a); setShowManual(false); }}
            className={`farm-animal ${selected.breed === a.breed && !showManual ? "farm-animal-active" : ""}`}
            style={{ left: a.x, animationDelay: `${i * 0.7}s` }}
            aria-label={`${a.breed} ${a.species}`}
          >
            <AnimalSvg color={a.color} />
            <span className="farm-label">{a.breed}</span>
          </button>
        ))}
        {/* Manual-entry room */}
        <button type="button" onClick={() => setShowManual(true)} className="farm-room" aria-label={t.manualTitle}>
          <span className="farm-room-roof" />
          <span className="text-2xl" aria-hidden="true">🧑‍💼</span>
          <span className="farm-label">{t.manualTitle}</span>
        </button>
      </div>

      <div className="bg-white p-5 sm:p-6" dir={ur ? "rtl" : "ltr"}>
        {showManual ? (
          <div className="farm-card-in">
            <h3 className="text-lg font-bold text-stone-900">{t.manualTitle}</h3>
            <p className="mt-1 text-sm text-stone-600">{t.manualText}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              {[t.fSpecies, t.fGender, t.fAge, t.fWeight].map((f) => (
                <span key={f} className="rounded-lg bg-stone-100 px-3 py-2 text-stone-700">{f}: ____</span>
              ))}
            </div>
            <Link href={manualHref} className="mt-4 inline-flex rounded-full bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ea580c]">
              {t.manualButton}
            </Link>
          </div>
        ) : (
          <div className="farm-card-in" key={selected.breed}>
            <h3 className="text-lg font-bold text-stone-900">{selected.breed} · {selected.species}</h3>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
              <span className="rounded-lg bg-stone-100 px-3 py-2">{t.fGender}: <b>{selected.gender}</b></span>
              <span className="rounded-lg bg-stone-100 px-3 py-2">{t.fAge}: <b>{selected.age}</b></span>
              <span className="rounded-lg bg-stone-100 px-3 py-2">{t.fWeight}: <b>{selected.weight}</b></span>
              <span className="rounded-lg bg-stone-100 px-3 py-2">{t.fSpecies}: <b>{selected.species}</b></span>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-stone-700">{t.fGoal}:</span>
              {[["milk", t.goalMilk], ["weight", t.goalMeat], ["breeding", t.goalBreeding]].map(([v, label]) => (
                <button key={v} type="button" onClick={() => setGoal(v)}
                  className={`rounded-full px-4 py-1.5 text-sm font-semibold ${goal === v ? "bg-[#0b2e1f] text-white" : "bg-emerald-50 text-emerald-800"}`}>
                  {label}
                </button>
              ))}
              <Link href={scanHref} className="ms-auto inline-flex rounded-full bg-[#f97316] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#ea580c]">
                {t.dietButton}
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
