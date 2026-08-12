"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { GraduationCap, Calculator, X, Award, FileText } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function MobileGradesPage() {
  const [activeTab, setActiveTab] = useState<"partial" | "final">("partial");
  const [finalFilter, setFinalFilter] = useState<"all" | "midterm" | "annual">("all");

  const [gradesData, setGradesData] = useState<any[]>([]);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [whatIfGrades, setWhatIfGrades] = useState<number[]>([5, 4]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userStr = localStorage.getItem("educli_user");
        let userId = 3;
        if (userStr) {
          try {
            const u = JSON.parse(userStr);
            if (u && u.id) userId = u.id;
          } catch (e) {}
        }

        const [gData, sData] = await Promise.all([
          apiClient(`/grades/student/${userId}`).catch(() => []),
          apiClient("/school/subjects").catch(() => []),
        ]);

        setGradesData(gData || []);
        setSubjects(sData || []);
      } catch (e) {
        console.error("Error loading grades:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Helper to parse numerical grade value
  const parseVal = (v: string): number | null => {
    if (!v) return null;
    const clean = v.trim();
    if (clean === "6") return 6;
    if (clean === "5+" || clean === "+5") return 5.5;
    if (clean === "5") return 5;
    if (clean === "5-" || clean === "-5") return 4.75;
    if (clean === "4+" || clean === "+4") return 4.5;
    if (clean === "4") return 4;
    if (clean === "4-" || clean === "-4") return 3.75;
    if (clean === "3+" || clean === "+3") return 3.5;
    if (clean === "3") return 3;
    if (clean === "3-" || clean === "-3") return 2.75;
    if (clean === "2+" || clean === "+2") return 2.5;
    if (clean === "2") return 2;
    if (clean === "1") return 1;
    const num = parseFloat(clean);
    return isNaN(num) ? null : num;
  };

  // Compute proposal from average strictly without hardcoded fallback strings
  const calcProposal = (avgNum: number): string => {
    if (isNaN(avgNum) || avgNum === 0) return "—";
    if (avgNum >= 5.5) return "6";
    if (avgNum >= 4.6) return "5";
    if (avgNum >= 3.6) return "4";
    if (avgNum >= 2.6) return "3";
    if (avgNum >= 1.6) return "2";
    return "1";
  };

  // Group grades by subject
  const subjectGradesMap: Record<number, any[]> = {};
  gradesData.forEach((g) => {
    if (!subjectGradesMap[g.subjectId]) subjectGradesMap[g.subjectId] = [];
    subjectGradesMap[g.subjectId].push(g);
  });

  // Calculate subject partial averages and final classification grades (filter out subjects with 0 grades)
  const processedSubjects = subjects
    .map((sub) => {
      const subGrades = subjectGradesMap[sub.id] || [];

      const midtermPropCol = subGrades.find((g) => g.columnCategory === "srodroczna_prop");
      const midtermFinalCol = subGrades.find((g) => g.columnCategory === "srodroczna");
      const annualPropCol = subGrades.find((g) => g.columnCategory === "roczna_prop");
      const annualFinalCol = subGrades.find((g) => g.columnCategory === "roczna");

      const partialGrades = subGrades.filter(
        (g) => !["srodroczna_prop", "srodroczna", "roczna_prop", "roczna"].includes(g.columnCategory)
      );

      let sum = 0;
      let weightSum = 0;
      partialGrades.forEach((g) => {
        const num = parseVal(g.value);
        const w = g.columnWeight || 1;
        if (num !== null) {
          sum += num * w;
          weightSum += w;
        }
      });

      const avgNum = weightSum > 0 ? sum / weightSum : 0;
      const avg = weightSum > 0 ? avgNum.toFixed(2) : "—";

      const srodrocznaProp = midtermPropCol ? midtermPropCol.value : calcProposal(avgNum);
      const srodrocznaFinal = midtermFinalCol ? midtermFinalCol.value : "—";
      const rocznaProp = annualPropCol ? annualPropCol.value : calcProposal(avgNum);
      const rocznaFinal = annualFinalCol ? annualFinalCol.value : "—";

      return {
        ...sub,
        hasGrades: subGrades.length > 0,
        partialGrades,
        avgNum,
        avg,
        weightSum,
        sum,
        srodrocznaProp,
        srodrocznaFinal,
        rocznaProp,
        rocznaFinal,
      };
    })
    .filter((sub) => sub.hasGrades);

  // Calculate overall Partial Average
  let totalSum = 0;
  let totalWeight = 0;
  processedSubjects.forEach((s) => {
    if (s.weightSum > 0) {
      totalSum += s.sum;
      totalWeight += s.weightSum;
    }
  });
  const overallAvg = totalWeight > 0 ? (totalSum / totalWeight).toFixed(2) : "—";

  // Calculate Średnia Śródroczna (Midterm Average) from real midterm values
  let midtermSum = 0;
  let midtermCount = 0;
  processedSubjects.forEach((s) => {
    const valStr = s.srodrocznaFinal !== "—" ? s.srodrocznaFinal : s.srodrocznaProp;
    const valNum = parseVal(valStr);
    if (valNum !== null) {
      midtermSum += valNum;
      midtermCount++;
    }
  });
  const midtermAvg = midtermCount > 0 ? (midtermSum / midtermCount).toFixed(2) : "—";

  // Calculate Średnia Roczna (Annual Average) from real annual values
  let annualSum = 0;
  let annualCount = 0;
  processedSubjects.forEach((s) => {
    const valStr = s.rocznaFinal !== "—" ? s.rocznaFinal : s.rocznaProp;
    const valNum = parseVal(valStr);
    if (valNum !== null) {
      annualSum += valNum;
      annualCount++;
    }
  });
  const annualAvg = annualCount > 0 ? (annualSum / annualCount).toFixed(2) : "—";

  return (
    <div style={{ padding: "20px 16px" }}>
      {/* Page Title Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div>
          <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Dziennik Ocen</h1>
          <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Oceny cząstkowe, końcowe i klasyfikacja</p>
        </div>

        {activeTab === "partial" && (
          <button
            onClick={() => setShowWhatIf(true)}
            className="glass-badge"
            style={{ cursor: "pointer", padding: "8px 12px", display: "flex", alignItems: "center", gap: 6 }}
          >
            <Calculator size={16} />
            Co jeśli?
          </button>
        )}
      </div>

      {/* Main Mode View Selector (Oceny Cząstkowe vs Oceny Klasyfikacyjne) */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, padding: 4, background: "rgba(15, 23, 42, 0.7)", borderRadius: 16, border: "1px solid rgba(255, 255, 255, 0.08)" }}>
        <button
          onClick={() => setActiveTab("partial")}
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: 12,
            border: activeTab === "partial" ? "1px solid #6366f1" : "none",
            background: activeTab === "partial" ? "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" : "transparent",
            color: activeTab === "partial" ? "#fff" : "#94a3b8",
            fontWeight: 800,
            fontSize: "0.82rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
        >
          <FileText size={16} />
          Oceny Cząstkowe
        </button>

        <button
          onClick={() => setActiveTab("final")}
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: 12,
            border: activeTab === "final" ? "1px solid #a855f7" : "none",
            background: activeTab === "final" ? "linear-gradient(135deg, #a855f7 0%, #7e22ce 100%)" : "transparent",
            color: activeTab === "final" ? "#fff" : "#94a3b8",
            fontWeight: 800,
            fontSize: "0.82rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
        >
          <Award size={16} />
          Oceny Klasyfikacyjne
        </button>
      </div>

      {/* VIEW 1: OCENY CZĄSTKOWE */}
      {activeTab === "partial" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {/* Partial Overall Stats Card */}
          <div
            className="glass-card"
            style={{
              padding: 20,
              marginBottom: 20,
              background: "linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(168,85,247,0.15) 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div>
              <div style={{ fontSize: "0.78rem", color: "#94a3b8", fontWeight: 600 }}>Średnia Ogólna Cząstkowa</div>
              <div style={{ fontSize: "2.4rem", fontWeight: 900, color: "#f8fafc", lineHeight: 1.1, marginTop: 4 }}>
                {loading ? "..." : overallAvg}
              </div>
            </div>

            <div
              style={{
                width: 60,
                height: 60,
                borderRadius: 20,
                background: "rgba(99, 102, 241, 0.25)",
                border: "1px solid rgba(99, 102, 241, 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#818cf8",
              }}
            >
              <GraduationCap size={32} />
            </div>
          </div>

          {/* Subjects Partial List */}
          {loading ? (
            <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Ładowanie ocen...</div>
          ) : processedSubjects.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Brak zarejestrowanych przedmiotów.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {processedSubjects.map((sub, idx) => (
                <div key={sub.id} className="glass-card" style={{ padding: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: "1rem", color: "#f8fafc" }}>{sub.name}</div>
                      <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                        {sub.partialGrades.length} {sub.partialGrades.length === 1 ? "ocena cząstkowa" : "ocen cząstkowych"}
                      </div>
                    </div>
                    <span className="glass-badge" style={{ fontSize: "0.9rem", padding: "6px 12px" }}>
                      Średnia {sub.avg}
                    </span>
                  </div>

                  {sub.partialGrades.length === 0 ? (
                    <div style={{ fontSize: "0.76rem", color: "#64748b", fontStyle: "italic" }}>Brak ocen z tego przedmiotu</div>
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {sub.partialGrades.map((g: any, gIdx: number) => (
                        <div
                          key={g.id || gIdx}
                          style={{
                            padding: "6px 12px",
                            borderRadius: 12,
                            background: "rgba(255, 255, 255, 0.05)",
                            border: "1px solid rgba(255, 255, 255, 0.1)",
                            display: "flex",
                            alignItems: "center",
                            gap: 6,
                          }}
                        >
                          <span style={{ fontWeight: 900, fontSize: "0.95rem", color: "#818cf8" }}>{g.value}</span>
                          <span style={{ fontSize: "0.65rem", color: "#64748b" }}>waga {g.columnWeight || 1}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* VIEW 2: OCENY KLASYFIKACYJNE I ŚREDNIE */}
      {activeTab === "final" && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          {/* Sub-Filter Selector (Wszystkie / Śródroczne / Roczne) */}
          <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
            {[
              { id: "all", label: "Wszystkie" },
              { id: "midterm", label: "Śródroczne" },
              { id: "annual", label: "Roczne" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFinalFilter(tab.id as any)}
                style={{
                  flex: 1,
                  padding: "8px 12px",
                  borderRadius: 12,
                  border: finalFilter === tab.id ? "1px solid #c084fc" : "1px solid rgba(255,255,255,0.08)",
                  background: finalFilter === tab.id ? "rgba(168, 85, 247, 0.25)" : "rgba(15, 23, 42, 0.6)",
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: "0.8rem",
                  cursor: "pointer",
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Average Cards (Średnia Śródroczna & Średnia Roczna) */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            <div
              className="glass-card"
              style={{
                padding: 16,
                background: "linear-gradient(135deg, rgba(251,146,60,0.18) 0%, rgba(99,102,241,0.1) 100%)",
                border: "1px solid rgba(251,146,60,0.3)",
              }}
            >
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontWeight: 700 }}>ŚREDNIA ŚRÓDROCZNA</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "#fb923c", marginTop: 4 }}>
                {midtermAvg}
              </div>
            </div>

            <div
              className="glass-card"
              style={{
                padding: 16,
                background: "linear-gradient(135deg, rgba(168,85,247,0.18) 0%, rgba(56,189,248,0.1) 100%)",
                border: "1px solid rgba(168,85,247,0.3)",
              }}
            >
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontWeight: 700 }}>ŚREDNIA ROCZNA</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "#c084fc", marginTop: 4 }}>
                {annualAvg}
              </div>
            </div>
          </div>

          {/* Classification Subject Cards */}
          {loading ? (
            <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Ładowanie ocen...</div>
          ) : processedSubjects.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Brak zarejestrowanych przedmiotów.</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {processedSubjects.map((sub) => (
                <div key={sub.id} className="glass-card" style={{ padding: 18 }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                    <div style={{ fontWeight: 800, fontSize: "1.05rem", color: "#f8fafc" }}>{sub.name}</div>
                    <span className="glass-badge" style={{ fontSize: "0.8rem" }}>Śr. {sub.avg}</span>
                  </div>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: finalFilter === "all" ? "1fr 1fr 1fr 1fr" : "1fr 1fr",
                      gap: 8,
                      padding: 12,
                      borderRadius: 14,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.06)",
                      textAlign: "center",
                    }}
                  >
                    {(finalFilter === "all" || finalFilter === "midterm") && (
                      <>
                        <div>
                          <div style={{ fontSize: "0.62rem", color: "#94a3b8", fontWeight: 700 }}>ŚR. PROP.</div>
                          <div style={{ fontSize: "1.15rem", fontWeight: 900, color: sub.srodrocznaProp === "—" ? "#64748b" : "#fb923c", marginTop: 2 }}>
                            {sub.srodrocznaProp}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: "0.62rem", color: "#94a3b8", fontWeight: 700 }}>ŚRÓDROCZNA</div>
                          <div style={{ fontSize: "1.15rem", fontWeight: 900, color: sub.srodrocznaFinal === "—" ? "#64748b" : "#34d399", marginTop: 2 }}>
                            {sub.srodrocznaFinal}
                          </div>
                        </div>
                      </>
                    )}

                    {(finalFilter === "all" || finalFilter === "annual") && (
                      <>
                        <div>
                          <div style={{ fontSize: "0.62rem", color: "#94a3b8", fontWeight: 700 }}>ROCZ. PROP.</div>
                          <div style={{ fontSize: "1.15rem", fontWeight: 900, color: sub.rocznaProp === "—" ? "#64748b" : "#c084fc", marginTop: 2 }}>
                            {sub.rocznaProp}
                          </div>
                        </div>

                        <div>
                          <div style={{ fontSize: "0.62rem", color: "#94a3b8", fontWeight: 700 }}>ROCZNA</div>
                          <div style={{ fontSize: "1.15rem", fontWeight: 900, color: sub.rocznaFinal === "—" ? "#64748b" : "#38bdf8", marginTop: 2 }}>
                            {sub.rocznaFinal}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* What-If Calculator Modal */}
      <AnimatePresence>
        {showWhatIf && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 10000,
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(12px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 20,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card"
              style={{ width: "100%", maxWidth: 420, padding: 24 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ fontWeight: 800, fontSize: "1.1rem", color: "#f8fafc", display: "flex", alignItems: "center", gap: 8 }}>
                  <Calculator size={20} color="#818cf8" />
                  Kalkulator "Co Jeśli?"
                </div>
                <button onClick={() => setShowWhatIf(false)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                  <X size={20} />
                </button>
              </div>

              <p style={{ fontSize: "0.82rem", color: "#94a3b8", marginBottom: 16 }}>
                Dodaj symulowane oceny, aby obliczyć szacowaną średnią:
              </p>

              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                {[5, 4, 6, 3].map((val) => (
                  <button
                    key={val}
                    onClick={() => setWhatIfGrades([...whatIfGrades, val])}
                    style={{
                      flex: 1,
                      padding: "10px",
                      borderRadius: 10,
                      background: "rgba(99,102,241,0.2)",
                      border: "1px solid rgba(99,102,241,0.4)",
                      color: "#fff",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    +{val}
                  </button>
                ))}
              </div>

              <div style={{ fontSize: "0.85rem", color: "#cbd5e1", marginBottom: 16 }}>
                Dodane oceny: <strong>{whatIfGrades.join(", ") || "brak"}</strong>
              </div>

              <div style={{ padding: 16, borderRadius: 14, background: "rgba(16, 185, 129, 0.15)", border: "1px solid rgba(16, 185, 129, 0.3)", textAlign: "center" }}>
                <div style={{ fontSize: "0.78rem", color: "#6ee7b7" }}>Przewidywana Średnia z Symulacją</div>
                <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "#fff", marginTop: 2 }}>
                  {((totalSum + whatIfGrades.reduce((a, b) => a + b, 0)) / (totalWeight + whatIfGrades.length || 1)).toFixed(2)}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
