"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { CheckCircle2, XCircle, Clock, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function MobileAttendancePage() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const userStr = localStorage.getItem("educli_user");
        const userId = userStr ? JSON.parse(userStr).id : 3;
        const data = await apiClient(`/attendance/student/${userId}`).catch(() => []);
        setAttendance(data || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  // Compute stats
  let present = 0;
  let absent = 0;
  let late = 0;
  let excused = 0;

  attendance.forEach((r) => {
    if (r.status === "obecnosc" || r.status === "obecnosc_szkolna") present++;
    else if (r.status === "nieobecnosc") absent++;
    else if (r.status === "spoznienie") late++;
    else if (r.status === "nieobecnosc_usprawiedliwiona" || r.status === "spoznienie_usprawiedliwione" || r.status === "zwolnienie") excused++;
  });

  const total = present + absent + late + excused;
  const percent = total > 0 ? (((present + late) / total) * 100).toFixed(1) : "100.0";

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Frekwencja i Obecności</h1>
        <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Statystyki obecności na zajęciach</p>
      </div>

      {/* Overview Percentage Card */}
      <div
        className="glass-card"
        style={{
          padding: 24,
          marginBottom: 20,
          background: "linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(99, 102, 241, 0.15) 100%)",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: "0.8rem", color: "#94a3b8", fontWeight: 600 }}>Łączna Frekwencja Semestralna</div>
        <div style={{ fontSize: "3rem", fontWeight: 900, color: "#6ee7b7", margin: "8px 0" }}>
          {loading ? "..." : `${percent}%`}
        </div>

        {/* Progress Bar */}
        <div style={{ width: "100%", height: 10, background: "rgba(255,255,255,0.1)", borderRadius: 999, overflow: "hidden", marginTop: 12 }}>
          <div style={{ width: `${percent}%`, height: "100%", background: "linear-gradient(90deg, #10b981 0%, #6366f1 100%)", borderRadius: 999 }} />
        </div>
      </div>

      {/* Grid Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <div className="glass-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
          <CheckCircle2 size={24} color="#10b981" />
          <div>
            <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#f8fafc" }}>{present}</div>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Obecności</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
          <XCircle size={24} color="#ef4444" />
          <div>
            <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#f8fafc" }}>{absent}</div>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Nieobecności</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
          <Clock size={24} color="#f59e0b" />
          <div>
            <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#f8fafc" }}>{late}</div>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Spóźnienia</div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: 16, display: "flex", alignItems: "center", gap: 12 }}>
          <ShieldCheck size={24} color="#818cf8" />
          <div>
            <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "#f8fafc" }}>{excused}</div>
            <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>Usprawiedliwione</div>
          </div>
        </div>
      </div>
    </div>
  );
}
