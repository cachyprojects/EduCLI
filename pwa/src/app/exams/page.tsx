"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { FileText, Calendar, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";

export default function MobileExamsPage() {
  const [examsList, setExamsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExams = async () => {
      try {
        const data = await apiClient("/exams/class/1").catch(() => []);
        setExamsList(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchExams();
  }, []);

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Sprawdziany i Kartkówki</h1>
        <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Terminarz nadchodzących prac pisemnych</p>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Ładowanie terminarza sprawdzianów...</div>
      ) : examsList.length === 0 ? (
        <div className="glass-card" style={{ padding: 24, textAlign: "center", color: "#94a3b8", fontSize: "0.88rem" }}>
          📅 Brak zaplanowanych sprawdzianów w najbliższym czasie.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {examsList.map((item, idx) => (
            <motion.div
              key={item.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.04 }}
              className="glass-card"
              style={{
                padding: 18,
                borderLeft: item.category === "Sprawdzian" ? "4px solid #f87171" : "4px solid #fbbf24",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc", display: "flex", alignItems: "center", gap: 8 }}>
                  <FileText size={16} color={item.category === "Sprawdzian" ? "#f87171" : "#fbbf24"} />
                  {item.subjectName || "Przedmiot"}
                </div>
                <span className="glass-badge" style={{ fontSize: "0.72rem" }}>
                  {item.category || "Sprawdzian"}
                </span>
              </div>

              <div style={{ fontSize: "0.85rem", color: "#cbd5e1", lineHeight: 1.4, marginBottom: 10 }}>
                {item.description}
              </div>

              <div style={{ fontSize: "0.74rem", color: "#818cf8", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                <Calendar size={13} /> Data: {item.date}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
