"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BREED_SLIDES } from "@/components/breedImages";

// Real breed photos (embedded data URIs), auto-swiping.
// Seamless infinite loop: clones of the last/first slide sit at both ends,
// so moving last -> first (or first -> last) keeps sliding in the same
// direction; once the clone is reached we snap (no transition) to the
// real slide. Swipe/drag, arrows and dots supported.
const SLIDES = BREED_SLIDES;
const EXTENDED = [SLIDES[SLIDES.length - 1], ...SLIDES, SLIDES[0]];

export default function BreedCarousel({ t, loggedIn }) {
  // position in EXTENDED; real slides live at 1..SLIDES.length
  const [pos, setPos] = useState(1);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchX = useRef(null);
  const mouseX = useRef(null);
  const animating = useRef(false);

  const active = (pos - 1 + SLIDES.length) % SLIDES.length;

  const go = useCallback((dir) => {
    if (animating.current) return;
    animating.current = true;
    setAnimate(true);
    setPos((p) => p + dir);
  }, []);

  const goTo = useCallback((i) => {
    if (animating.current || i + 1 === pos) return;
    animating.current = true;
    setAnimate(true);
    setPos(i + 1);
  }, [pos]);

  // After sliding onto a clone, snap to the matching real slide with no
  // transition so the loop continues forward seamlessly.
  const normalize = useCallback(() => {
    animating.current = false;
    if (pos === 0) {
      setAnimate(false);
      setPos(SLIDES.length);
    } else if (pos === SLIDES.length + 1) {
      setAnimate(false);
      setPos(1);
    }
  }, [pos]);

  // Re-enable transition after a snap (double rAF so the snap paints first)
  useEffect(() => {
    if (animate) return undefined;
    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setAnimate(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, [animate]);

  // Fallback if transitionend never fires (e.g. tab hidden mid-slide)
  useEffect(() => {
    if (pos !== 0 && pos !== SLIDES.length + 1) return undefined;
    const id = setTimeout(normalize, 800);
    return () => clearTimeout(id);
  }, [pos, normalize]);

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
  function onMouseDown(e) {
    mouseX.current = e.clientX;
  }
  function onMouseUp(e) {
    if (mouseX.current === null) return;
    const dx = e.clientX - mouseX.current;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    mouseX.current = null;
  }

  const slide = SLIDES[active];

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-black/40"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => {
        setPaused(false);
        mouseX.current = null;
      }}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      role="region"
      aria-label={t.carouselLabel}
    >
      <div
        className={`flex ${animate ? "transition-transform duration-700 ease-out" : ""}`}
        style={{ transform: `translateX(-${pos * 100}%)` }}
        onTransitionEnd={normalize}
        dir="ltr"
      >
        {EXTENDED.map((s, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={`${s.breed}-${i}`}
            src={s.src}
            alt={i === 0 || i === EXTENDED.length - 1 ? "" : `${s.breed} ${s.speciesKey}`}
            aria-hidden={i === 0 || i === EXTENDED.length - 1}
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
            onClick={() => goTo(i)}
            aria-label={s.breed}
            className={`h-2 rounded-full transition-all ${i === active ? "w-6 bg-[#f97316]" : "w-2 bg-white/60 hover:bg-white"}`}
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
