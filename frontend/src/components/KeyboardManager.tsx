"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { X, Command } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

export default function KeyboardManager() {
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if typing in an input, textarea, or contenteditable
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      // Modifier keys ignored
      if (e.ctrlKey || e.altKey || e.metaKey) return;

      const key = e.key.toLowerCase();

      if (e.key === "?") {
        e.preventDefault();
        setShowModal((prev) => !prev);
      } else if (key === "g") {
        e.preventDefault();
        router.push("/dashboard/grades");
      } else if (key === "s") {
        e.preventDefault();
        router.push("/dashboard/schedule");
      } else if (key === "m") {
        e.preventDefault();
        router.push("/dashboard/messages");
      } else if (key === "a") {
        e.preventDefault();
        router.push("/dashboard/attendance");
      } else if (e.key === "Escape") {
        setShowModal(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [router]);

  return (
    <>
      <AnimatePresence>
        {showModal && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.7)",
                backdropFilter: "blur(6px)",
                zIndex: 9998,
              }}
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              style={{
                position: "fixed",
                top: "50%",
                left: "50%",
                x: "-50%",
                y: "-50%",
                background: "#0b1329",
                border: "1px solid rgba(56, 189, 248, 0.3)",
                borderRadius: "var(--radius-lg)",
                padding: 32,
                width: "90%",
                maxWidth: 460,
                zIndex: 9999,
                boxShadow:
                  "0 20px 40px rgba(0,0,0,0.6), 0 0 30px rgba(56,189,248,0.15)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 24,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 10,
                      background: "rgba(56,189,248,0.15)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#38bdf8",
                    }}
                  >
                    <Command size={20} />
                  </div>
                  <div>
                    <h2
                      style={{
                        fontSize: "1.2rem",
                        fontWeight: 800,
                        margin: 0,
                        fontFamily: "monospace",
                      }}
                    >
                      Skróty klawiszowe
                    </h2>
                    <p
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-muted)",
                        margin: 0,
                      }}
                    >
                      Szybka nawigacja w EduCLI
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-muted)",
                    cursor: "pointer",
                    padding: 4,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: "50%",
                    transition: "background 0.2s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--overlay-light)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <X size={20} />
                </button>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {[
                  { key: "G", label: "Oceny" },
                  { key: "S", label: "Plan lekcji" },
                  { key: "M", label: "Wiadomości" },
                  { key: "A", label: "Frekwencja" },
                  { key: "Ctrl + K", label: "Wyszukiwarka komend" },
                  { key: "?", label: "Pokaż to menu skrótów" },
                ].map((shortcut, i) => (
                  <div
                    key={i}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      paddingBottom: 10,
                      borderBottom:
                        i < 5 ? "1px solid var(--border)" : "none",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "0.9rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                      }}
                    >
                      {shortcut.label}
                    </span>
                    <kbd
                      style={{
                        background: "rgba(56,189,248,0.1)",
                        border: "1px solid rgba(56,189,248,0.3)",
                        padding: "3px 8px",
                        borderRadius: 6,
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        fontFamily: "monospace",
                        color: "#38bdf8",
                      }}
                    >
                      {shortcut.key}
                    </kbd>
                  </div>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

