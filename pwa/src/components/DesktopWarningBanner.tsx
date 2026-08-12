"use client";

import { useState, useEffect } from "react";
import { Smartphone, Monitor, X, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function DesktopWarningBanner() {
  const [isDesktop, setIsDesktop] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const checkScreen = () => {
      if (window.innerWidth > 768) {
        setIsDesktop(true);
      } else {
        setIsDesktop(false);
      }
    };
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  if (!isDesktop || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        style={{
          position: "fixed",
          top: 16,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9999,
          width: "90%",
          maxWidth: 560,
          padding: "16px 20px",
          borderRadius: 16,
          background: "rgba(15, 23, 42, 0.88)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(99, 102, 241, 0.4)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.5), 0 0 30px rgba(99,102,241,0.2)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: "linear-gradient(135deg, #6366f1, #a855f7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <Smartphone size={24} color="#fff" />
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc" }}>
                Aplikacja Mobilna EduCLI PWA
              </span>
              <span
                style={{
                  fontSize: "0.65rem",
                  padding: "2px 8px",
                  borderRadius: 20,
                  background: "rgba(99,102,241,0.25)",
                  color: "#818cf8",
                  border: "1px solid rgba(99,102,241,0.3)",
                  fontWeight: 700,
                  textTransform: "uppercase",
                }}
              >
                Port 3001
              </span>
            </div>

            <p style={{ fontSize: "0.82rem", color: "#94a3b8", lineHeight: 1.4, margin: 0 }}>
              Wykryto ekran komputera (<Monitor size={14} style={{ display: "inline", verticalAlign: "middle" }} />). Ta wersja została stworzona specjalnie dla smartfonów i ekranów dotykowych.
            </p>

            <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
              <button
                onClick={() => setDismissed(true)}
                style={{
                  background: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)",
                  border: "none",
                  borderRadius: 10,
                  padding: "8px 16px",
                  color: "#fff",
                  fontSize: "0.8rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <Check size={14} />
                Rozumiem, kontynuuj
              </button>

              <a
                href="http://localhost:3000"
                style={{
                  background: "rgba(255,255,255,0.08)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 10,
                  padding: "8px 16px",
                  color: "#cbd5e1",
                  fontSize: "0.8rem",
                  fontWeight: 600,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                Przejdź do wersji Desktop (3000)
              </a>
            </div>
          </div>

          <button
            onClick={() => setDismissed(true)}
            style={{
              background: "none",
              border: "none",
              color: "#64748b",
              cursor: "pointer",
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
