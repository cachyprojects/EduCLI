"use client";

import { useState, useMemo } from "react";
import { Calculator, ChevronDown, ChevronUp, Zap } from "lucide-react";

interface WhatIfSubject {
  id: number;
  name: string;
  avg: number;    // current weighted avg (number)
  grades: {
    grade: { value: string };
    column: { weight: number };
  }[];
}

function parseGradeValue(val: string): number | null {
  const match = val.match(/^([1-6])([+-])?$/);
  if (!match) return null;
  let num = parseInt(match[1]);
  if (match[2] === "+") num += 0.5;
  if (match[2] === "-") num -= 0.25;
  return num;
}

function calcWeightedAvg(grades: { value: number; weight: number }[]) {
  const totalW = grades.reduce((a, g) => a + g.weight, 0);
  const weighted = grades.reduce((a, g) => a + g.value * g.weight, 0);
  return totalW > 0 ? weighted / totalW : 0;
}

function gradeColor(avg: number) {
  if (avg >= 4.5) return "var(--success)";
  if (avg >= 3.5) return "#818cf8";
  if (avg >= 2.5) return "var(--warning)";
  return "var(--danger)";
}

interface WhatIfCalculatorProps {
  subjects: WhatIfSubject[];
}

const GRADE_OPTIONS = ["1", "1+", "2-", "2", "2+", "3-", "3", "3+", "4-", "4", "4+", "5-", "5", "5+", "6"];
const WEIGHT_OPTIONS = [1, 2, 3, 4, 5];

export default function WhatIfCalculator({ subjects }: WhatIfCalculatorProps) {
  const [open, setOpen]           = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<number>(subjects[0]?.id ?? 0);
  const [newGrade, setNewGrade]   = useState("5");
  const [newWeight, setNewWeight] = useState(1);

  const subject = subjects.find(s => s.id === selectedSubject);

  const result = useMemo(() => {
    if (!subject) return null;

    // Current grades as numeric values
    const currentGrades = subject.grades
      .map(g => {
        const v = parseGradeValue(g.grade.value);
        return v !== null ? { value: v, weight: g.column.weight } : null;
      })
      .filter(Boolean) as { value: number; weight: number }[];

    const currentAvg = calcWeightedAvg(currentGrades);

    // After adding new grade
    const newVal = parseGradeValue(newGrade);
    if (newVal === null) return null;

    const projectedGrades = [...currentGrades, { value: newVal, weight: newWeight }];
    const projectedAvg = calcWeightedAvg(projectedGrades);
    const delta = projectedAvg - currentAvg;

    return { currentAvg, projectedAvg, delta };
  }, [subject, newGrade, newWeight]);

  if (subjects.length === 0) return null;

  return (
    <div style={{
      border: "1px solid rgba(99,102,241,0.25)",
      borderRadius: "var(--radius-md)",
      background: "rgba(99,102,241,0.04)",
      overflow: "hidden",
    }}>
      {/* Toggle header */}
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: "100%",
          display: "flex", alignItems: "center", gap: 10,
          padding: "14px 18px",
          background: "transparent", border: "none",
          cursor: "pointer", fontFamily: "inherit",
          color: "var(--text-primary)",
          textAlign: "left",
        }}
      >
        <div style={{
          width: 32, height: 32, borderRadius: "var(--radius-xs)",
          background: "rgba(99,102,241,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center",
          flexShrink: 0,
        }}>
          <Calculator size={16} color="var(--accent)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>Kalkulator „Co jeśli?"</div>
          <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
            Sprawdź jak nowa ocena wpłynie na Twoją średnią
          </div>
        </div>
        {open ? <ChevronUp size={16} color="var(--text-muted)" /> : <ChevronDown size={16} color="var(--text-muted)" />}
      </button>

      {/* Body */}
      {open && (
        <div style={{
          padding: "0 18px 20px",
          borderTop: "1px solid var(--border)",
          animation: "staggerIn 0.2s ease forwards",
        }}>
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 12,
            marginTop: 16,
          }}>
            {/* Subject selector */}
            <div>
              <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>
                Przedmiot
              </label>
              <select
                className="input"
                value={selectedSubject}
                onChange={e => setSelectedSubject(Number(e.target.value))}
                style={{ fontSize: "0.88rem" }}
              >
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* New grade selector */}
            <div>
              <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>
                Nowa ocena
              </label>
              <select
                className="input"
                value={newGrade}
                onChange={e => setNewGrade(e.target.value)}
                style={{ fontSize: "0.88rem" }}
              >
                {GRADE_OPTIONS.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {/* Weight selector */}
            <div>
              <label style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", display: "block", marginBottom: 6 }}>
                Waga
              </label>
              <div style={{ display: "flex", gap: 6 }}>
                {WEIGHT_OPTIONS.map(w => (
                  <button
                    key={w}
                    onClick={() => setNewWeight(w)}
                    style={{
                      flex: 1,
                      padding: "10px 4px",
                      background: newWeight === w ? "rgba(99,102,241,0.2)" : "var(--overlay-light)",
                      border: newWeight === w ? "1px solid rgba(99,102,241,0.5)" : "1px solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                      color: newWeight === w ? "var(--accent)" : "var(--text-muted)",
                      fontWeight: 700, fontSize: "0.85rem",
                      cursor: "pointer", fontFamily: "inherit",
                      transition: "all var(--transition)",
                    }}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Result */}
          {result && (
            <div style={{
              display: "flex", gap: 16, flexWrap: "wrap",
              marginTop: 18,
              padding: "16px",
              background: "rgba(0,0,0,0.2)",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border)",
              alignItems: "center",
            }}>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>
                  Aktualna średnia
                </div>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: gradeColor(result.currentAvg), letterSpacing: "-0.04em" }}>
                  {result.currentAvg.toFixed(2)}
                </div>
              </div>

              <div style={{
                display: "flex", alignItems: "center", justifyContent: "center",
                width: 36, height: 36,
                background: result.delta >= 0 ? "rgba(52,211,153,0.12)" : "rgba(248,113,113,0.12)",
                borderRadius: "50%",
                flexShrink: 0,
              }}>
                <Zap size={16} color={result.delta >= 0 ? "var(--success)" : "var(--danger)"} />
              </div>

              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: "0.68rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>
                  Nowa średnia
                </div>
                <div style={{ fontSize: "1.5rem", fontWeight: 800, color: gradeColor(result.projectedAvg), letterSpacing: "-0.04em" }}>
                  {result.projectedAvg.toFixed(2)}
                </div>
              </div>

              <div style={{
                padding: "8px 14px",
                borderRadius: "var(--radius-sm)",
                background: result.delta >= 0 ? "rgba(52,211,153,0.1)" : "rgba(248,113,113,0.1)",
                border: `1px solid ${result.delta >= 0 ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)"}`,
                color: result.delta >= 0 ? "var(--success)" : "var(--danger)",
                fontWeight: 800,
                fontSize: "1rem",
                letterSpacing: "-0.03em",
                flexShrink: 0,
              }}>
                {result.delta >= 0 ? "+" : ""}{result.delta.toFixed(2)}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
