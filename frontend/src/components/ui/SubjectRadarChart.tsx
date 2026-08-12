"use client";

import { useEffect, useRef, useState } from "react";

interface SubjectPoint {
  name: string;
  avg: number; // 1–6
}

interface SubjectRadarChartProps {
  subjects: SubjectPoint[];
}

function polarToXY(angle: number, r: number, cx: number, cy: number) {
  return {
    x: cx + r * Math.sin(angle),
    y: cy - r * Math.cos(angle),
  };
}

function getGradeColor(avg: number) {
  if (avg >= 4.5) return "#34d399";
  if (avg >= 3.5) return "#818cf8";
  if (avg >= 2.5) return "#fbbf24";
  return "#f87171";
}

/** Truncate long subject names for the chart labels */
function short(name: string, max = 10) {
  return name.length > max ? name.slice(0, max - 1) + "…" : name;
}

export default function SubjectRadarChart({ subjects }: SubjectRadarChartProps) {
  const [animated, setAnimated] = useState(false);
  const ref = useRef<SVGSVGElement>(null);

  // Intersection Observer — animate once visible
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setAnimated(true); obs.disconnect(); } },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (subjects.length < 3) return null;

  const SIZE = 300;
  const cx = SIZE / 2;
  const cy = SIZE / 2;
  const maxR = SIZE * 0.38;
  const MAX_GRADE = 6;
  const n = subjects.length;
  const angles = subjects.map((_, i) => (2 * Math.PI * i) / n);

  // Grid rings
  const rings = [2, 3, 4, 5, 6];

  // Data polygon
  const dataPoints = subjects.map((s, i) => {
    const r = animated ? (s.avg / MAX_GRADE) * maxR : 0;
    return polarToXY(angles[i], r, cx, cy);
  });
  const polygonPath = dataPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  // Label positions (slightly outside maxR)
  const labelR = maxR + 22;
  const labelPoints = angles.map((a) => polarToXY(a, labelR, cx, cy));

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      <svg
        ref={ref}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        style={{ width: "100%", maxWidth: 280, overflow: "visible" }}
        aria-label="Wykres radarowy średnich z przedmiotów"
      >
        <defs>
          <linearGradient id="radarFill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%"   stopColor="#6366f1" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.20" />
          </linearGradient>
          <filter id="radarGlow">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* Grid rings */}
        {rings.map((grade) => {
          const r = (grade / MAX_GRADE) * maxR;
          const pts = angles.map((a) => polarToXY(a, r, cx, cy));
          const path = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";
          return (
            <g key={grade}>
              <path
                d={path}
                fill="none"
                stroke="var(--overlay-light)"
                strokeWidth={1}
              />
              {/* Ring labels */}
              <text
                x={cx + 4}
                y={cy - r + 2}
                fill="var(--overlay-strong)"
                fontSize={8}
                fontFamily="Inter, sans-serif"
              >
                {grade}
              </text>
            </g>
          );
        })}

        {/* Spokes */}
        {angles.map((a, i) => {
          const outer = polarToXY(a, maxR, cx, cy);
          return (
            <line
              key={i}
              x1={cx} y1={cy}
              x2={outer.x} y2={outer.y}
              stroke="var(--overlay-light)"
              strokeWidth={1}
            />
          );
        })}

        {/* Data polygon fill */}
        <path
          d={polygonPath}
          fill="url(#radarFill)"
          style={{ transition: "d 1.2s cubic-bezier(0.4,0,0.2,1)" }}
        />

        {/* Data polygon stroke */}
        <path
          d={polygonPath}
          fill="none"
          stroke="#6366f1"
          strokeWidth={2}
          strokeLinejoin="round"
          filter="url(#radarGlow)"
          style={{ transition: "d 1.2s cubic-bezier(0.4,0,0.2,1)" }}
        />

        {/* Data dots */}
        {dataPoints.map((p, i) => (
          <circle
            key={i}
            cx={p.x} cy={p.y} r={4}
            fill={getGradeColor(subjects[i].avg)}
            stroke="var(--bg-surface)"
            strokeWidth={2}
            style={{ transition: `cx 1.2s ease ${i * 0.05}s, cy 1.2s ease ${i * 0.05}s` }}
          >
            <title>{subjects[i].name}: {subjects[i].avg.toFixed(2)}</title>
          </circle>
        ))}

        {/* Labels */}
        {labelPoints.map((p, i) => {
          const textAnchor =
            Math.abs(p.x - cx) < 10 ? "middle" : p.x < cx ? "end" : "start";
          return (
            <text
              key={i}
              x={p.x}
              y={p.y + 4}
              textAnchor={textAnchor}
              dominantBaseline="middle"
              fill="rgba(255,255,255,0.55)"
              fontSize={9.5}
              fontFamily="Inter, sans-serif"
              fontWeight={500}
            >
              {short(subjects[i].name, 11)}
            </text>
          );
        })}

        {/* Center avg label */}
        <text
          x={cx} y={cy - 6}
          textAnchor="middle"
          fill="var(--text-primary)"
          fontSize={16}
          fontWeight={800}
          fontFamily="Inter, sans-serif"
        >
          {(subjects.reduce((a, s) => a + s.avg, 0) / subjects.length).toFixed(2)}
        </text>
        <text
          x={cx} y={cy + 10}
          textAnchor="middle"
          fill="rgba(255,255,255,0.35)"
          fontSize={8}
          fontFamily="Inter, sans-serif"
        >
          śr. ogólna
        </text>
      </svg>
    </div>
  );
}
