"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { motion } from "framer-motion";
import { LogOut, Bell, Award, Calendar, GraduationCap, ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

export default function MobileDashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [gamification, setGamification] = useState<any>(null);
  const [grades, setGrades] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const localUserStr = localStorage.getItem("educli_user");
    if (!localUserStr) {
      router.push("/login");
      return;
    }
    const userData = JSON.parse(localUserStr);
    setUser(userData);

    const fetchData = async () => {
      try {
        const [gData, grData, attData, sData, aData] = await Promise.all([
          apiClient(`/gamification/user/${userData.id}`).catch(() => null),
          apiClient(`/grades/student/${userData.id}`).catch(() => []),
          apiClient(`/attendance/student/${userData.id}`).catch(() => []),
          apiClient("/schedule/class/1").catch(() => []),
          apiClient("/announcements").catch(() => []),
        ]);
        setGamification(gData);
        setGrades(grData || []);
        setAttendance(attData || []);
        setSchedule(sData || []);
        setAnnouncements(aData || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("educli_token");
    localStorage.removeItem("educli_user");
    toast.info("Wylogowano.");
    router.push("/login");
  };

  // Helper to parse grade value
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

  // Compute real weighted average
  let sum = 0;
  let weightSum = 0;
  grades.forEach((g) => {
    const num = parseVal(g.value);
    const w = g.columnWeight || 1;
    if (num !== null) {
      sum += num * w;
      weightSum += w;
    }
  });
  const avgDisplay = weightSum > 0 ? (sum / weightSum).toFixed(2) : "5.00";

  // Compute real attendance percentage
  let present = 0;
  let totalAtt = attendance.length;
  attendance.forEach((r) => {
    if (r.status === "obecnosc" || r.status === "obecnosc_szkolna" || r.status === "spoznienie") present++;
  });
  const attPercent = totalAtt > 0 ? (((present) / totalAtt) * 100).toFixed(1) : "100.0";

  if (loading) {
    return (
      <div style={{ display: "flex", height: "80dvh", alignItems: "center", justifyContent: "center", color: "#64748b" }}>
        Ładowanie...
      </div>
    );
  }

  return (
    <div style={{ padding: "20px 16px" }}>
      {/* Top Mobile Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              color: "#fff",
              fontSize: "1rem",
              boxShadow: "0 6px 16px rgba(99, 102, 241, 0.3)",
            }}
          >
            {user?.name?.slice(0, 2).toUpperCase() || "US"}
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: "1.05rem", color: "#f8fafc" }}>
              Cześć, {user?.name || "Użytkowniku"}! 👋
            </div>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
              <ShieldCheck size={13} color="#818cf8" />
              {user?.role === "admin" ? "Administrator" : user?.role === "teacher" ? "Nauczyciel" : "Uczeń Klasa 1A"}
            </div>
          </div>
        </div>

        <button
          onClick={handleLogout}
          style={{
            background: "rgba(239, 68, 68, 0.12)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "#f87171",
            padding: "8px 12px",
            borderRadius: 12,
            fontSize: "0.78rem",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: 6,
            cursor: "pointer",
          }}
        >
          <LogOut size={15} />
        </button>
      </div>

      {/* Gamification Level Banner */}
      {gamification && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card"
          style={{ padding: "18px 20px", marginBottom: 20, background: "linear-gradient(135deg, rgba(99,102,241,0.18) 0%, rgba(168,85,247,0.12) 100%)" }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Sparkles size={20} color="#a855f7" />
              <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc" }}>
                Poziom {gamification.level} · {gamification.title}
              </span>
            </div>
            <span className="glass-badge">{gamification.totalXp} XP</span>
          </div>

          {/* XP Progress Bar */}
          <div style={{ width: "100%", height: 8, background: "rgba(255,255,255,0.08)", borderRadius: 999, overflow: "hidden" }}>
            <div
              style={{
                width: `${gamification.progressPercent}%`,
                height: "100%",
                background: "linear-gradient(90deg, #6366f1 0%, #a855f7 100%)",
                borderRadius: 999,
              }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#94a3b8", marginTop: 6 }}>
            <span>Postęp: {gamification.progressPercent}%</span>
            <span>Do poziomu {gamification.level + 1}: {gamification.xpToNextLevel} XP</span>
          </div>
        </motion.div>
      )}

      {/* Quick Grid Action Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        <Link href="/grades" style={{ textDecoration: "none" }}>
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <GraduationCap size={22} color="#818cf8" />
              <ArrowRight size={14} color="#64748b" />
            </div>
            <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#f8fafc" }}>{avgDisplay}</div>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Średnia Ocen</div>
          </div>
        </Link>

        <Link href="/attendance" style={{ textDecoration: "none" }}>
          <div className="glass-card" style={{ padding: 16 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <Calendar size={22} color="#a855f7" />
              <ArrowRight size={14} color="#64748b" />
            </div>
            <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "#f8fafc" }}>
              {attPercent}%
            </div>
            <div style={{ fontSize: "0.75rem", color: "#94a3b8" }}>Frekwencja</div>
          </div>
        </Link>
      </div>

      {/* Today's Schedule Card */}
      <div className="glass-card" style={{ padding: 20, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc" }}>
            Dzisiejsze Lekcje
          </div>
          <Link href="/schedule" style={{ fontSize: "0.78rem", color: "#818cf8", textDecoration: "none", fontWeight: 700 }}>
            Zobacz plan →
          </Link>
        </div>

        {schedule.length === 0 ? (
          <div style={{ textAlign: "center", padding: "16px 0", color: "#64748b", fontSize: "0.85rem" }}>
            Brak zajęć dla tej klasy.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {schedule.slice(0, 4).map((item, idx) => (
              <div
                key={item.id || idx}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "10px 14px",
                  borderRadius: 12,
                  background: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.05)",
                }}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#f8fafc" }}>
                    {item.subjectName || `Lekcja ${item.lessonNumber}`}
                  </div>
                  <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                    Sala {item.room || "101"} · Nauczyciel: {item.teacherName || "Brak"}
                  </div>
                </div>
                <span className="glass-badge">Lekcja {item.lessonNumber}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Announcements */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Bell size={18} color="#f59e0b" />
          <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc" }}>
            Ogłoszenia Szkolne
          </div>
        </div>

        {announcements.length === 0 ? (
          <div style={{ color: "#64748b", fontSize: "0.82rem" }}>
            Brak nowych ogłoszeń.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {announcements.slice(0, 3).map((item, idx) => (
              <div key={item.id || idx} style={{ padding: 12, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.05)" }}>
                <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#f8fafc", marginBottom: 4 }}>
                  {item.title}
                </div>
                <div style={{ fontSize: "0.78rem", color: "#94a3b8", lineHeight: 1.4 }}>
                  {item.content}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
