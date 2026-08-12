"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { AlertCircle, ThumbsUp, ThumbsDown, Award, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function MobileRemarksPage() {
  const [remarksList, setRemarksList] = useState<any[]>([]);
  const [behaviorEvals, setBehaviorEvals] = useState<any>(null);
  const [settings, setSettings] = useState<any>({ showBehaviorPoints: 1 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRemarksData = async () => {
      try {
        const userStr = localStorage.getItem("educli_user");
        let userId = 3;
        if (userStr) {
          try {
            const u = JSON.parse(userStr);
            if (u && u.id) userId = u.id;
          } catch (e) {}
        }

        const [rData, bEvals, uSettings] = await Promise.all([
          apiClient(`/remarks/student/${userId}`).catch(() => []),
          apiClient(`/remarks/evaluations/${userId}`).catch(() => ({})),
          apiClient(`/settings/user/${userId}`).catch(() => ({ showBehaviorPoints: 1 })),
        ]);

        setRemarksList(rData || []);
        setBehaviorEvals(bEvals || {});
        setSettings(uSettings || { showBehaviorPoints: 1 });
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchRemarksData();
  }, []);

  // Compute behavior points strictly from real remarks
  let behaviorPoints = 100;
  let hasRemarks = remarksList.length > 0;
  remarksList.forEach((r) => {
    if (r.type === "pozytywna") behaviorPoints += r.points || 10;
    else if (r.type === "negatywna") behaviorPoints -= r.points || 10;
  });

  const getProposedRating = (pts: number) => {
    if (pts >= 140) return "Wzorowe";
    if (pts >= 120) return "Bardzo Dobre";
    if (pts >= 100) return "Dobre";
    if (pts >= 80) return "Poprawne";
    if (pts >= 60) return "Nieodpowiednie";
    return "Naganne";
  };

  const calculatedRating = getProposedRating(behaviorPoints);

  // Strictly no hardcoded placeholder defaults! If no evaluations exist, show "—"
  const midtermProposed = behaviorEvals?.midtermProposed || (hasRemarks ? calculatedRating : "—");
  const midtermFinal = behaviorEvals?.midtermFinal || "—";
  const annualProposed = behaviorEvals?.annualProposed || (hasRemarks ? calculatedRating : "—");
  const annualFinal = behaviorEvals?.annualFinal || "—";

  const showPoints = settings?.showBehaviorPoints !== 0;

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Uwagi i Zachowanie</h1>
        <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Rejestr uwag nauczycielskich i oceny z zachowania</p>
      </div>

      {/* Behavior Evaluations Card (Śródroczne & Roczne) */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card"
        style={{
          padding: 20,
          marginBottom: 20,
          background: "linear-gradient(135deg, rgba(251,146,60,0.18) 0%, rgba(99,102,241,0.12) 100%)",
          border: "1px solid rgba(251,146,60,0.3)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <ShieldCheck size={24} color="#fb923c" />
            <div>
              <div style={{ fontWeight: 800, fontSize: "1.05rem", color: "#f8fafc" }}>Klasyfikacja z Zachowania</div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Śródroczne i roczne propozycje oraz oceny ostateczne</div>
            </div>
          </div>
        </div>

        {/* Display behavior points if toggle is enabled and remarks exist */}
        {showPoints && (
          <div style={{ padding: "12px 14px", background: "rgba(255,255,255,0.04)", borderRadius: 14, marginBottom: 14, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8", fontWeight: 600 }}>Suma Punktów Zachowania</div>
              <div style={{ fontSize: "1.8rem", fontWeight: 900, color: "#f8fafc" }}>{behaviorPoints} pkt</div>
            </div>
            <span className="glass-badge" style={{ color: "#fb923c", borderColor: "rgba(251,146,60,0.3)" }}>
              Wyliczona: {calculatedRating}
            </span>
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ padding: "10px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>Śródroczna Prop.</div>
            <div style={{ fontWeight: 800, fontSize: "0.95rem", color: midtermProposed === "—" ? "#64748b" : "#fb923c", marginTop: 2 }}>
              {midtermProposed}
            </div>
          </div>

          <div style={{ padding: "10px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>Śródroczna Ostat.</div>
            <div style={{ fontWeight: 800, fontSize: "0.95rem", color: midtermFinal === "—" ? "#64748b" : "#34d399", marginTop: 2 }}>
              {midtermFinal}
            </div>
          </div>

          <div style={{ padding: "10px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>Roczna Prop.</div>
            <div style={{ fontWeight: 800, fontSize: "0.95rem", color: annualProposed === "—" ? "#64748b" : "#c084fc", marginTop: 2 }}>
              {annualProposed}
            </div>
          </div>

          <div style={{ padding: "10px 12px", background: "rgba(255,255,255,0.04)", borderRadius: 12, border: "1px solid rgba(255,255,255,0.06)" }}>
            <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>Roczna Ostat.</div>
            <div style={{ fontWeight: 800, fontSize: "0.95rem", color: annualFinal === "—" ? "#64748b" : "#38bdf8", marginTop: 2 }}>
              {annualFinal}
            </div>
          </div>
        </div>
      </motion.div>

      <h2 style={{ fontSize: "1.05rem", fontWeight: 800, color: "#f8fafc", marginBottom: 12 }}>
        Dziennik Uwagi i Wpisów
      </h2>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Ładowanie uwag...</div>
      ) : remarksList.length === 0 ? (
        <div className="glass-card" style={{ padding: 24, textAlign: "center", color: "#94a3b8", fontSize: "0.88rem" }}>
          ✨ Brak zarejestrowanych uwag w dzienniku.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {remarksList.map((item, idx) => (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="glass-card"
              style={{
                padding: 18,
                borderLeft: item.type === "pozytywna" ? "4px solid #34d399" : "4px solid #f87171",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontWeight: 800, fontSize: "0.92rem", color: "#f8fafc", display: "flex", alignItems: "center", gap: 8 }}>
                  {item.type === "pozytywna" ? (
                    <ThumbsUp size={16} color="#34d399" />
                  ) : (
                    <ThumbsDown size={16} color="#f87171" />
                  )}
                  Uwaga {item.type === "pozytywna" ? "Pozytywna" : "Negatywna"}
                </div>

                {showPoints && (
                  <span
                    className="glass-badge"
                    style={{
                      fontSize: "0.72rem",
                      color: item.type === "pozytywna" ? "#34d399" : "#f87171",
                    }}
                  >
                    {item.type === "pozytywna" ? `+${item.points || 10} pkt` : `-${item.points || 10} pkt`}
                  </span>
                )}
              </div>

              <div style={{ fontSize: "0.85rem", color: "#cbd5e1", lineHeight: 1.4, marginBottom: 8 }}>
                {item.content}
              </div>

              <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                Wpisał(a): {item.teacherName || "Nauczyciel"} · {item.date}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
