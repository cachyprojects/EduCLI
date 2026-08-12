"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { Award, CheckCircle2, Lock } from "lucide-react";
import confetti from "canvas-confetti";
import { motion } from "framer-motion";

export default function MobileAchievementsPage() {
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userStr = localStorage.getItem("educli_user");
        const userId = userStr ? JSON.parse(userStr).id : 3;
        const res = await apiClient(`/gamification/user/${userId}`).catch(() => null);
        setData(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const triggerConfetti = () => {
    confetti({
      particleCount: 90,
      spread: 80,
      origin: { y: 0.6 },
    });
  };

  const badges = data?.badges || [];
  const filteredBadges = activeTab === "all" ? badges : badges.filter((b: any) => b.category === activeTab);

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Odznaki i Osiągnięcia</h1>
          <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Silnik grywalizacji i zdobywanie punktów XP</p>
        </div>

        <button onClick={triggerConfetti} className="glass-badge" style={{ cursor: "pointer", padding: "8px 12px" }}>
          🎉 Confetti
        </button>
      </div>

      {/* Level Header */}
      <div
        className="glass-card"
        style={{
          padding: 20,
          marginBottom: 20,
          background: "linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(99,102,241,0.15) 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Award size={28} color="#a855f7" />
            <div>
              <div style={{ fontWeight: 900, fontSize: "1.1rem", color: "#f8fafc" }}>
                Poziom {data?.level || 1} · {data?.title || "Nowicjusz"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "#c084fc" }}>
                Łącznie zgromadzono {data?.totalXp || 0} XP
              </div>
            </div>
          </div>

          <span className="glass-badge" style={{ fontSize: "0.85rem", padding: "6px 12px" }}>
            {data?.unlockedCount || 0} / {data?.totalCount || 9} Odznak
          </span>
        </div>

        <div style={{ width: "100%", height: 8, background: "rgba(255,255,255,0.1)", borderRadius: 999, overflow: "hidden" }}>
          <div style={{ width: `${data?.progressPercent || 0}%`, height: "100%", background: "linear-gradient(90deg, #a855f7 0%, #6366f1 100%)", borderRadius: 999 }} />
        </div>
      </div>

      {/* Filter Tabs */}
      <div style={{ display: "flex", gap: 8, marginBottom: 16, overflowX: "auto", paddingBottom: 4 }}>
        {[
          { id: "all", label: "Wszystkie" },
          { id: "oceny", label: "Oceny" },
          { id: "frekwencja", label: "Frekwencja" },
          { id: "nauka", label: "Nauka" },
          { id: "zachowanie", label: "Zachowanie" },
          { id: "specjalne", label: "Specjalne" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "8px 14px",
              borderRadius: 12,
              background: activeTab === tab.id ? "#6366f1" : "rgba(15,23,42,0.6)",
              border: activeTab === tab.id ? "1px solid #818cf8" : "1px solid rgba(255,255,255,0.08)",
              color: "#fff",
              fontSize: "0.8rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Badges Grid */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Pobieranie odznak...</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filteredBadges.map((badge: any, idx: number) => (
            <motion.div
              key={badge.key || idx}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card"
              style={{
                padding: 16,
                display: "flex",
                alignItems: "center",
                gap: 14,
                opacity: badge.unlocked ? 1 : 0.65,
                border: badge.unlocked ? "1px solid rgba(168,85,247,0.3)" : "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 16,
                  background: badge.unlocked ? "rgba(168,85,247,0.2)" : "rgba(255,255,255,0.05)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.5rem",
                }}
              >
                {badge.icon}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc" }}>{badge.title}</div>
                  <span className="glass-badge" style={{ fontSize: "0.68rem" }}>+{badge.xp} XP</span>
                </div>
                <div style={{ fontSize: "0.76rem", color: "#94a3b8", marginTop: 2 }}>{badge.description}</div>
              </div>

              {badge.unlocked ? (
                <CheckCircle2 size={22} color="#10b981" />
              ) : (
                <Lock size={20} color="#64748b" />
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
