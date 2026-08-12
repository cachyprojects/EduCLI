"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { BookOpen, Calendar, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export default function MobileHomeworkPage() {
  const [homeworkList, setHomeworkList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomework = async () => {
      try {
        const data = await apiClient("/homework/class/1").catch(() => []);
        setHomeworkList(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchHomework();
  }, []);

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Zadania Domowe</h1>
        <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Lista przydzielonych prac i terminów</p>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Ładowanie zadań domowych...</div>
      ) : homeworkList.length === 0 ? (
        <div className="glass-card" style={{ padding: 24, textAlign: "center", color: "#94a3b8", fontSize: "0.88rem" }}>
          🎉 Brak zaległych zadań domowych dla Twojej klasy.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {homeworkList.map((item, idx) => (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="glass-card"
              style={{ padding: 18 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc", display: "flex", alignItems: "center", gap: 8 }}>
                  <BookOpen size={16} color="#fbbf24" />
                  {item.subjectName || "Przedmiot"}
                </div>
                <span className="glass-badge" style={{ fontSize: "0.72rem", color: "#fbbf24", borderColor: "rgba(251,191,36,0.3)" }}>
                  Do: {item.dueDate || "Brak terminu"}
                </span>
              </div>

              <div style={{ fontSize: "0.85rem", color: "#cbd5e1", lineHeight: 1.4, marginBottom: 10 }}>
                {item.description}
              </div>

              <div style={{ fontSize: "0.72rem", color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
                <Calendar size={12} /> Zaznaczono: {item.dateAssigned ? new Date(item.dateAssigned).toLocaleDateString("pl-PL") : "Niedawno"}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
