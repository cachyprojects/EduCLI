"use client";

import { useEffect, useRef, useState } from "react";

interface AnimatedCounterProps {
  /** Target value to count up to */
  value: number;
  /** Duration in ms (default 1200) */
  duration?: number;
  /** Decimal places (default 0) */
  decimals?: number;
  /** Optional CSS color */
  color?: string;
  /** CSS font-size (default "1.6rem") */
  fontSize?: string;
  /** Triggered only once when element enters viewport */
  lazy?: boolean;
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export default function AnimatedCounter({
  value,
  duration = 1200,
  decimals = 0,
  color,
  fontSize = "1.6rem",
  lazy = true,
}: AnimatedCounterProps) {
  const [display, setDisplay] = useState(0);
  const [triggered, setTriggered] = useState(!lazy);
  const ref = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);

  /* Intersection Observer (only when lazy=true) */
  useEffect(() => {
    if (!lazy) return;
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [lazy]);

  /* Count-up animation */
  useEffect(() => {
    if (!triggered) return;

    const start = performance.now();
    const from = 0;
    const to = value;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutCubic(progress);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [triggered, value, duration]);

  const formatted =
    decimals > 0
      ? display.toFixed(decimals)
      : Math.round(display).toString();

  return (
    <span
      ref={ref}
      style={{
        fontSize,
        fontWeight: 800,
        letterSpacing: "-0.04em",
        lineHeight: 1,
        color: color ?? "inherit",
        display: "inline-block",
        fontVariantNumeric: "tabular-nums",
      }}
    >
      {formatted}
    </span>
  );
}
