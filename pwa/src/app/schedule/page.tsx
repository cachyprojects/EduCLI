"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { Clock, MapPin } from "lucide-react";
import { motion } from "framer-motion";

export default function MobileSchedulePage() {
  const [selectedDay, setSelectedDay] = useState(1);
  const [scheduleData, setScheduleData] = useState<any[]>([]);
  const [bells, setBells] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const days = [
    { id: 1, label: "Pon", full: "Poniedziałek" },
    { id: 2, label: "Wt", full: "Wtorek" },
    { id: 3, label: "Śr", full: "Środa" },
    { id: 4, label: "Czw", full: "Czwartek" },
    { id: 5, label: "Pt", full: "Piątek" },
  ];

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const [sData, bData] = await Promise.all([
          apiClient("/schedule/class/1").catch(() => []),
          apiClient("/schedule/bells").catch(() => []),
        ]);
        setScheduleData(sData || []);
        setBells(bData || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchSchedule();
  }, []);

  const bellMap: Record<number, { startTime: string; endTime: string }> = {};
  bells.forEach((b) => {
    bellMap[b.lessonNumber] = { startTime: b.startTime, endTime: b.endTime };
  });

  const daySchedule = scheduleData
    .filter((s) => s.dayOfWeek === selectedDay)
    .sort((a, b) => a.lessonNumber - b.lessonNumber);

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Plan Lekcji</h1>
        <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Tygodniowa siatka zajęć z dzwonkami</p>
      </div>

      {/* Day Selector Pills */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, overflowX: "auto", paddingBottom: 4 }}>
        {days.map((d) => (
          <button
            key={d.id}
            onClick={() => setSelectedDay(d.id)}
            style={{
              flex: 1,
              minWidth: 58,
              padding: "10px 12px",
              borderRadius: 14,
              border: selectedDay === d.id ? "1px solid #6366f1" : "1px solid rgba(255,255,255,0.08)",
              background: selectedDay === d.id ? "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" : "rgba(15, 23, 42, 0.6)",
              color: "#fff",
              fontWeight: 800,
              fontSize: "0.88rem",
              cursor: "pointer",
            }}
          >
            {d.label}
          </button>
        ))}
      </div>

      {/* Schedule Items */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Ładowanie planu lekcji...</div>
      ) : daySchedule.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>
          Brak zaplanowanych zajęć w tym dniu ({days.find((d) => d.id === selectedDay)?.full}).
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {daySchedule.map((item, idx) => {
            const bell = bellMap[item.lessonNumber] || { startTime: "08:00", endTime: "08:45" };

            return (
              <motion.div
                key={item.id || idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="glass-card"
                style={{ padding: 18, display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: 14,
                      background: "rgba(99,102,241,0.18)",
                      border: "1px solid rgba(99,102,241,0.3)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 900,
                      color: "#818cf8",
                      fontSize: "1.05rem",
                    }}
                  >
                    {item.lessonNumber}
                  </div>

                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc" }}>
                      {item.subjectName || "Przedmiot"}
                    </div>
                    <div style={{ fontSize: "0.74rem", color: "#94a3b8", display: "flex", alignItems: "center", gap: 10, marginTop: 4 }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Clock size={13} color="#818cf8" /> {bell.startTime} - {bell.endTime}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <MapPin size={13} color="#a855f7" /> Sala {item.room || "101"}
                      </span>
                    </div>
                  </div>
                </div>

                <span className="glass-badge" style={{ fontSize: "0.68rem" }}>
                  {item.teacherName || "Nauczyciel"}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
