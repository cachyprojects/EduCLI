"use client";

import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { playPing } from "@/lib/sounds";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import GoalSetter from "@/components/ui/GoalSetter";
import { ChevronDown, Download, FileText, ArrowUpDown, ArrowUp, ArrowDown, LayoutGrid, Table as TableIcon, BookOpen } from "lucide-react";

function getGradeColor(value: string): string {
  const num = parseFloat(value);
  if (isNaN(num)) return "var(--text-primary)";
  if (num >= 5) return "var(--success)";
  if (num >= 4) return "#818cf8";
  if (num >= 3) return "var(--warning)";
  return "var(--danger)";
}

function getGradeBackground(value: string): string {
  const num = parseFloat(value);
  if (isNaN(num)) return "var(--overlay-light)";
  if (num >= 5) return "rgba(52,211,153,0.12)";
  if (num >= 4) return "rgba(99,102,241,0.12)";
  if (num >= 3) return "rgba(251,191,36,0.1)";
  return "rgba(248,113,113,0.1)";
}

function getAvgProgressClass(avg: number) {
  if (avg >= 4.5) return "progress-green";
  if (avg >= 3.5) return "progress-indigo";
  if (avg >= 2.5) return "progress-yellow";
  return "progress-red";
}

export default function GradesClient({ subjectsWithGrades }: { subjectsWithGrades: any[] }) {
  const [searchSubject, setSearchSubject] = useState("");
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [minGrade, setMinGrade]           = useState("");
  const [sortBy, setSortBy]               = useState<"avg-desc" | "avg-asc" | "count-desc" | "alpha">("avg-desc");
  const [simGrade, setSimGrade]           = useState<number>(5);
  const [simWeight, setSimWeight]         = useState<number>(3);
  const [simSubjectId, setSimSubjectId]   = useState<number | null>(null);

  const handleSimulate = (subId: number) => {
    setSimSubjectId(subId);
    playPing();
    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#6366f1', '#06b6d4', '#34d399', '#fbbf24']
    });
  };

  useEffect(() => {
    let maxHighGradeId = 0;
    
    subjectsWithGrades.forEach(sub => {
      sub.grades.forEach((item: any) => {
        const val = parseFloat(item.grade.value);
        if (!isNaN(val) && val >= 5) {
          if (item.grade.id > maxHighGradeId) {
            maxHighGradeId = item.grade.id;
          }
        }
      });
    });

    if (maxHighGradeId > 0) {
      const lastId = parseInt(localStorage.getItem("lastConfettiGradeId") || "0", 10);
      if (maxHighGradeId > lastId) {
        // Trigger confetti!
        playPing();
        setTimeout(() => {
          confetti({
            particleCount: 150,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#10b981', '#34d399', '#fbbf24', '#fbbf24']
          });
        }, 500);
        localStorage.setItem("lastConfettiGradeId", maxHighGradeId.toString());
      }
    }
  }, [subjectsWithGrades]);


  const sortOptions: { value: typeof sortBy; label: string; icon: React.ReactNode }[] = [
    { value: "avg-desc",   label: "Śr. malejąco",  icon: <ArrowDown size={13} /> },
    { value: "avg-asc",    label: "Śr. rosnąco",   icon: <ArrowUp size={13} /> },
    { value: "count-desc", label: "Liczba ocen",   icon: <ArrowDown size={13} /> },
    { value: "alpha",      label: "Alfabetycznie",  icon: <ArrowUpDown size={13} /> },
  ];

  const filteredSubjects = subjectsWithGrades.map(sub => {
    // Filter by subject name
    if (searchSubject && !sub.name.toLowerCase().includes(searchSubject.toLowerCase())) {
      return null;
    }

    // Filter grades within subject
    const filteredGrades = sub.grades.filter((item: any) => {
      if (!minGrade) return true;
      const num = parseFloat(item.grade.value);
      return !isNaN(num) && num >= parseFloat(minGrade);
    });

    if (filteredGrades.length === 0 && minGrade) return null;

    return { ...sub, grades: minGrade ? filteredGrades : sub.grades };
  }).filter(Boolean).sort((a: any, b: any) => {
    if (sortBy === "avg-desc")   return Number(b.avg)  - Number(a.avg);
    if (sortBy === "avg-asc")    return Number(a.avg)  - Number(b.avg);
    if (sortBy === "count-desc") return b.grades.length - a.grades.length;
    if (sortBy === "alpha")      return a.name.localeCompare(b.name, "pl");
    return 0;
  });

  const exportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,Przedmiot,Ocena,Waga,Kategoria,Data\n";
    filteredSubjects.forEach((sub: any) => {
      sub.grades.forEach((item: any) => {
        const dateStr = item.grade.createdAt ? new Date(item.grade.createdAt).toLocaleDateString("pl-PL") : "";
        csvContent += `"${sub.name}","${item.grade.value}","${item.column.weight}","${item.column.name}","${dateStr}"\n`;
      });
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "oceny_educli.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPDF = () => {
    window.print();
  };

  if (subjectsWithGrades.length === 0) {
    return (
      <Card delay={0.1}>
        <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-muted)" }}>
          <div style={{
            width: 80, height: 80,
            background: "rgba(99,102,241,0.1)", borderRadius: "50%",
            display: "flex", alignItems: "center", justifyContent: "center",
            margin: "0 auto 16px",
          }}>
            <BookOpen size={36} color="var(--accent)" />
          </div>
          <p style={{ fontWeight: 700, fontSize: "1.05rem", marginBottom: 8, color: "var(--text-primary)" }}>Brak ocen</p>
          <p style={{ fontSize: "0.88rem" }}>Poczekaj na wpisanie ocen przez nauczyciela.</p>
        </div>
      </Card>
    );
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          body * { visibility: hidden; }
          .print-container, .print-container * { visibility: visible; }
          .print-container { position: absolute; left: 0; top: 0; width: 100%; }
          .no-print { display: none !important; }
        }
      `}} />
      <div className="no-print" style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap", alignItems: "center" }}>
        <input
          className="input"
          placeholder="Szukaj przedmiotu..."
          value={searchSubject}
          onChange={(e) => setSearchSubject(e.target.value)}
          style={{ flex: 1, minWidth: 160 }}
        />
        <select className="input" value={minGrade} onChange={(e) => setMinGrade(e.target.value)} style={{ width: 160 }}>
          <option value="">Wszystkie oceny</option>
          <option value="5">Oceny ≥ 5</option>
          <option value="4">Oceny ≥ 4</option>
          <option value="3">Oceny ≥ 3</option>
          <option value="2">Oceny ≥ 2</option>
        </select>

        {/* Sort buttons */}
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {sortOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setSortBy(opt.value)}
              style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "8px 12px",
                background: sortBy === opt.value ? "rgba(99,102,241,0.15)" : "var(--overlay-light)",
                border: sortBy === opt.value ? "1px solid rgba(99,102,241,0.4)" : "1px solid var(--border)",
                borderRadius: "var(--radius-sm)",
                color: sortBy === opt.value ? "var(--accent)" : "var(--text-muted)",
                cursor: "pointer", fontSize: "0.78rem", fontWeight: 600,
                fontFamily: "inherit",
                transition: "all var(--transition)",
                whiteSpace: "nowrap",
              }}
            >
              {opt.icon} {opt.label}
            </button>
          ))}
        </div>

        
        {/* View toggle */}
        <div style={{ display: "flex", gap: 4, background: "var(--overlay-light)", padding: 4, borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
          <button
            onClick={() => setViewMode("cards")}
            style={{
              padding: "6px 10px", borderRadius: "var(--radius-sm)", border: "none", cursor: "pointer",
              background: viewMode === "cards" ? "var(--accent)" : "transparent",
              color: viewMode === "cards" ? "#fff" : "var(--text-muted)",
              display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", fontWeight: 600,
              transition: "all var(--transition)"
            }}
          >
            <LayoutGrid size={15} /> Karty
          </button>
          <button
            onClick={() => setViewMode("table")}
            style={{
              padding: "6px 10px", borderRadius: "var(--radius-sm)", border: "none", cursor: "pointer",
              background: viewMode === "table" ? "var(--accent)" : "transparent",
              color: viewMode === "table" ? "#fff" : "var(--text-muted)",
              display: "flex", alignItems: "center", gap: 6, fontSize: "0.8rem", fontWeight: 600,
              transition: "all var(--transition)"
            }}
          >
            <TableIcon size={15} /> Tabela
          </button>
        </div>

        <Button variant="outline" onClick={exportCSV}><FileText size={16}/> Eksport CSV</Button>
        <Button variant="outline" onClick={exportPDF}><Download size={16}/> Wydrukuj PDF</Button>
      </div>

      <div className="print-container" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filteredSubjects.length === 0 && (
          <div style={{ padding: 20, textAlign: "center", color: "var(--text-muted)" }}>Brak ocen spełniających kryteria.</div>
        )}
        {filteredSubjects.map((sub: any, idx: number) => {
          const avgNum = Number(sub.avg);
          const avgColor = getGradeColor(avgNum.toString());
          const progressClass = getAvgProgressClass(avgNum);

          return (
            <Card
              key={sub.id}
              delay={0.1 + idx * 0.04}
              style={{ padding: 0, overflow: "hidden", pageBreakInside: "avoid" }}
            >
              <details className="no-print">
                <summary style={{
                  padding: "18px 22px",
                  display: "flex", alignItems: "center",
                  justifyContent: "space-between",
                  cursor: "pointer", listStyle: "none",
                  gap: 16,
                  transition: "background var(--transition)",
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h2 style={{
                      fontSize: "1rem", fontWeight: 700,
                      margin: "0 0 6px 0",
                      letterSpacing: "-0.01em",
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    }}>
                      {sub.name}
                    </h2>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className={`progress-bar ${progressClass}`} style={{ flex: 1, maxWidth: 200 }}>
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min((avgNum / 6) * 100, 100)}%` }}
                        />
                      </div>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                        {sub.grades.length} ocen
                      </span>
                    </div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
                    <GoalSetter subjectId={sub.id} initialGoal={sub.goal?.targetAvg || null} currentAvg={avgNum} />
                    <div style={{
                      display: "flex", flexDirection: "column", alignItems: "flex-end",
                    }}>
                      <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>
                        Średnia
                      </div>
                      <div style={{ fontSize: "1.4rem", fontWeight: 800, color: avgColor, letterSpacing: "-0.04em" }}>
                        {avgNum.toFixed(2)}
                      </div>
                    </div>
                    <div style={{
                      width: 28, height: 28, borderRadius: "var(--radius-sm)",
                      background: "var(--overlay-light)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                      <ChevronDown size={16} color="var(--text-muted)" />
                    </div>
                  </div>
                </summary>

                <div style={{
                  padding: "0 22px 22px",
                  borderTop: "1px solid var(--border)",
                  background: "rgba(0,0,0,0.15)",
                }}>
                  <div style={{
                    display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18,
                  }}>
                    {sub.grades.map((item: any) => (
                      <div
                        key={item.grade.id}
                        title={item.grade.createdAt ? `Wystawiono: ${new Date(item.grade.createdAt).toLocaleDateString("pl-PL")}` : undefined}
                        style={{
                          display: "flex", gap: 12, alignItems: "center",
                          padding: "10px 14px",
                          background: getGradeBackground(item.grade.value),
                          border: `1px solid ${getGradeColor(item.grade.value)}28`,
                          borderRadius: "var(--radius-md)",
                          minWidth: 160,
                        }}
                      >
                        <div style={{
                          width: 40, height: 40, flexShrink: 0,
                          borderRadius: "var(--radius-sm)",
                          background: getGradeBackground(item.grade.value),
                          color: getGradeColor(item.grade.value),
                          border: `1.5px solid ${getGradeColor(item.grade.value)}40`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "1.15rem", fontWeight: 800,
                        }}>
                          {item.grade.value}
                        </div>
                        <div>
                          <div style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-primary)" }}>
                            {item.column.name}
                          </div>
                          <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>
                            Waga: {item.column.weight}
                          </div>
                          {item.grade.createdAt && (
                            <div style={{ fontSize: "0.65rem", color: "var(--text-muted)", marginTop: 2 }}>
                              {new Date(item.grade.createdAt).toLocaleDateString("pl-PL")}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
              
              {/* Sekcja widoczna tylko na wydruku */}
              <div style={{ display: "none" }} className="print-only">
                <h3 style={{ borderBottom: "1px solid #ddd", paddingBottom: 8, marginBottom: 8, marginTop: 16 }}>{sub.name} (Średnia: {avgNum.toFixed(2)})</h3>
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {sub.grades.map((item: any) => (
                     <li key={item.grade.id} style={{ marginBottom: 4 }}>
                       <strong>{item.grade.value}</strong> - {item.column.name} (Waga: {item.column.weight})
                       {item.grade.createdAt && ` - dodano ${new Date(item.grade.createdAt).toLocaleDateString("pl-PL")}`}
                     </li>
                  ))}
                </ul>
              </div>
            </Card>
          );
        })}
        <style dangerouslySetInnerHTML={{__html: `
          @media print {
            .print-only { display: block !important; }
            details { display: none !important; }
          }
        `}} />
      </div>
    </>
  );
}
