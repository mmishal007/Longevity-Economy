import { useEffect, useRef, useState } from "react";

const TARGET = 2_100_000_000;
const DURATION_MS = 4800;
const FIGURE_COUNT = 70;
const FIGURES = Array.from({ length: FIGURE_COUNT }, (_, index) => index);

interface PopulationInfographicProps {
  onComplete?: () => void;
}

export default function PopulationInfographic({ onComplete }: PopulationInfographicProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [population, setPopulation] = useState(0);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let started = false;
    let completed = false;
    let observer: IntersectionObserver | undefined;

    const complete = () => {
      if (completed) return;
      completed = true;
      setPopulation(TARGET);
      onCompleteRef.current?.();
    };

    const finish = () => {
      started = true;
      cancelAnimationFrame(frame);
      observer?.disconnect();
      complete();
    };

    const start = () => {
      if (started) return;
      started = true;
      observer?.disconnect();
      let startTime: number | undefined;

      const tick = (time: number) => {
        // Hold at zero briefly so the beginning is visible.
        startTime ??= time + 300;
        const elapsed = Math.max(0, time - startTime);
        const progress = Math.min(elapsed / DURATION_MS, 1);
        const eased = progress < 0.5
          ? 4 * progress ** 3
          : 1 - (-2 * progress + 2) ** 3 / 2;
        setPopulation(Math.round(TARGET * eased));
        if (progress < 1) frame = requestAnimationFrame(tick);
        else complete();
      };
      frame = requestAnimationFrame(tick);
    };

    const onMotionChange = () => {
      if (preference.matches) finish();
    };

    if (preference.matches) {
      finish();
    } else if ("IntersectionObserver" in window && containerRef.current) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
      }, { threshold: 0.15 });
      observer.observe(containerRef.current);
    } else {
      start();
    }

    preference.addEventListener("change", onMotionChange);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      preference.removeEventListener("change", onMotionChange);
    };
  }, []);

  const billions = (Math.floor(population / 10_000_000) / 100)
    .toFixed(2)
    .replace(/\.?0+$/, "");
  const filledFigures = Math.min(
    FIGURE_COUNT,
    Math.floor(population / (TARGET / FIGURE_COUNT)),
  );

  return (
    <div ref={containerRef} className="mb-6" data-testid="population-infographic">
      <span className="sr-only">
        2.1 billion people worldwide are projected to be aged 60 or older by 2050.
        Each figure represents 30 million people.
      </span>
      <div aria-hidden="true">
        <div className="flex flex-col items-center sm:items-end sm:flex-row gap-1 sm:gap-4 mb-4">
          <span
            className="pb-display text-5xl sm:text-7xl leading-none tabular-nums"
            style={{ color: "var(--home-accent)" }}
            data-testid="population-counter"
            data-population={population}
          >
            {billions} billion
          </span>
          <span className="pb-eyebrow pb-1" style={{ color: "var(--home-muted)" }}>
            people aged 60+ by 2050
          </span>
        </div>
        <div className="pb-population-grid" data-filled={filledFigures}>
          {FIGURES.map((index) => (
            <svg
              key={index}
              viewBox="0 0 20 32"
              className={`pb-population-person${index < filledFigures ? " is-visible" : ""}`}
              data-active={index < filledFigures}
              focusable="false"
            >
              <circle cx="10" cy="4" r="3.4" fill="currentColor" />
              <path
                d="M7 9h6c2 0 3.5 1.5 3.5 3.5V21h-2.8v-8h-1v17.5h-2.4V22h-.6v8.5H7.3V13h-1v8H3.5v-8.5C3.5 10.5 5 9 7 9Z"
                fill="currentColor"
              />
            </svg>
          ))}
        </div>
      </div>
    </div>
  );
}
