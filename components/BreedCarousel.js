"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BREED_SLIDES } from "@/components/breedImages";

// Real breed photos (embedded data URIs), auto-swiping.
// Swipe/drag, arrows and dots supported.
const SLIDES = BREED_SLIDES;

export default function BreedCarousel({ t, loggedIn }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);

  const go = useCallback((dir) => {
    setIndex((i) => (i + dir + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (paused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = setInterval(() => go(1), 3500);
    return () => clearInterval(id);
  }, [paused, go]);

  function onTouchStart(e) {
    touchX.current = e.touches[0].clientX;
    setPaused(true);
  }
  function onTouchEnd(e) {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    touchX.current = null;
    setPaused(false);
  }

  const slide = SLIDES[index];

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/40"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-label={t.carouselLabel}
    >
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${index * 100}%)` }}
        dir="ltr"
      >
        {SLIDES.map((s) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={s.breed}
            src={s.src}
            alt={`${s.breed} ${s.speciesKey}`}
            className="aspect-[16/9] w-full shrink-0 object-cover"
            draggable={false}
          />
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 pt-14">
        <p className="text-2xl font-black text-white sm:text-3xl">{slide.breed}</p>
        <p className="text-sm font-semibold text-orange-200">
          {slide.speciesKey === "cow" ? t.carouselCow : t.carouselBuffalo} · {t.carouselCaption}
        </p>
      </div>

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label="Previous breed"
        className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-xl font-bold text-white backdrop-blur transition hover:bg-black/65"
      >
        ‹
      </button>
      <button
        type="button"
        onClick={() => go(1)}
        aria-label="Next breed"
        className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-xl font-bold text-white backdrop-blur transition hover:bg-black/65"
      >
        ›
      </button>

      <div className="absolute bottom-4 right-5 flex gap-1.5" dir="ltr">
        {SLIDES.map((s, i) => (
          <button
            key={s.breed}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={s.breed}
            className={`h-2 rounded-full transition-all ${i === index ? "w-6 bg-[#f97316]" : "w-2 bg-white/60 hover:bg-white"}`}
          />
        ))}
      </div>

      <Link
        href={loggedIn ? "/scan?manual=1" : "/register"}
        className="absolute right-4 top-4 rounded-full bg-[#f97316] px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-[#ea580c] sm:text-sm"
      >
        {t.manualButton}
      </Link>
    </div>
  );
}
