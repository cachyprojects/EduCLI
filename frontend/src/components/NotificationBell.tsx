"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Bell, MessageSquare, FileText, X } from "lucide-react";
import type { NavNotifications } from "@/actions/notifications";

interface NotificationBellProps {
  notifications: NavNotifications;
}

export default function NotificationBell({ notifications }: NotificationBellProps) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const { unreadMessages, upcomingExams, total } = notifications;

  /* Close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div ref={panelRef} style={{ position: "relative" }}>
      {/* ── Bell Button ── */}
      <button
        onClick={() => setOpen((v) => !v)}
        title="Powiadomienia"
        style={{
          position: "relative",
          display: "flex", alignItems: "center", justifyContent: "center",
          width: 36, height: 36,
          background: open
            ? "rgba(99,102,241,0.14)"
            : "var(--overlay-light)",
          border: `1px solid ${open ? "rgba(99,102,241,0.35)" : "var(--border)"}`,
          borderRadius: "var(--radius-sm)",
          cursor: "pointer",
          color: total > 0 ? "var(--accent)" : "var(--text-muted)",
          transition: "all var(--transition)",
          flexShrink: 0,
        }}
        onMouseEnter={(e) => {
          if (!open) e.currentTarget.style.background = "var(--overlay-light)";
        }}
        onMouseLeave={(e) => {
          if (!open) e.currentTarget.style.background = "var(--overlay-light)";
        }}
      >
        <Bell size={16} strokeWidth={total > 0 ? 2.2 : 1.8} />

        {/* Badge */}
        {total > 0 && (
          <span
            style={{
              position: "absolute", top: -5, right: -5,
              minWidth: 17, height: 17,
              background: "var(--danger)",
              color: "#fff",
              borderRadius: "9999px",
              fontSize: "0.6rem", fontWeight: 800,
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: "0 4px",
              boxShadow: "0 0 0 2px var(--bg-surface)",
              lineHeight: 1,
              animation: "bellPulse 2s ease infinite",
            }}
          >
            {total > 99 ? "99+" : total}
          </span>
        )}
      </button>

      {/* ── Dropdown Panel ── */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 10px)",
            left: "50%",
            transform: "translateX(-50%)",
            width: 260,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-strong)",
            borderRadius: "var(--radius-md)",
            boxShadow: "0 20px 40px rgba(0,0,0,0.5), 0 0 0 1px rgba(99,102,241,0.15)",
            zIndex: 1000,
            overflow: "hidden",
            animation: "dropIn 0.18s cubic-bezier(0.34,1.56,0.64,1)",
          }}
        >
          {/* Header */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "12px 14px",
            borderBottom: "1px solid var(--border)",
          }}>
            <span style={{ fontWeight: 700, fontSize: "0.85rem" }}>Powiadomienia</span>
            <button
              onClick={() => setOpen(false)}
              style={{
                background: "transparent", border: "none",
                cursor: "pointer", color: "var(--text-muted)",
                display: "flex", alignItems: "center",
                padding: 2,
              }}
            >
              <X size={14} />
            </button>
          </div>

          {/* Items */}
          <div style={{ padding: "8px" }}>
            {/* Wiadomości */}
            <Link
              href="/dashboard/messages"
              onClick={() => setOpen(false)}
              style={{ textDecoration: "none" }}
            >
              <div style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 10px",
                borderRadius: "var(--radius-sm)",
                cursor: "pointer",
                transition: "background var(--transition)",
                background: unreadMessages > 0 ? "rgba(99,102,241,0.06)" : "transparent",
                border: unreadMessages > 0 ? "1px solid rgba(99,102,241,0.15)" : "1px solid transparent",
                marginBottom: 6,
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--overlay-light)"}
              onMouseLeave={(e) => e.currentTarget.style.background = unreadMessages > 0 ? "rgba(99,102,241,0.06)" : "transparent"}
              >
                <div style={{
                  width: 32, height: 32,
                  background: "rgba(99,102,241,0.12)",
                  borderRadius: "var(--radius-xs)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <MessageSquare size={15} color="var(--accent)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>
                    Wiadomości
                  </div>
                  <div style={{ fontSize: "0.72rem", color: unreadMessages > 0 ? "var(--accent)" : "var(--text-muted)" }}>
                    {unreadMessages > 0 ? `${unreadMessages} nieprzeczytanych` : "Wszystkie przeczytane"}
                  </div>
                </div>
                {unreadMessages > 0 && (
                  <span style={{
                    background: "var(--accent)",
                    color: "#fff",
                    borderRadius: "9999px",
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    padding: "2px 7px",
                    flexShrink: 0,
                  }}>
                    {unreadMessages}
                  </span>
                )}
              </div>
            </Link>

            {/* Sprawdziany */}
            <Link
              href="/dashboard/exams"
              onClick={() => setOpen(false)}
              style={{ textDecoration: "none" }}
            >
              <div style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 10px",
                borderRadius: "var(--radius-sm)",
                cursor: "pointer",
                transition: "background var(--transition)",
                background: upcomingExams > 0 ? "rgba(251,191,36,0.05)" : "transparent",
                border: upcomingExams > 0 ? "1px solid rgba(251,191,36,0.15)" : "1px solid transparent",
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = "var(--overlay-light)"}
              onMouseLeave={(e) => e.currentTarget.style.background = upcomingExams > 0 ? "rgba(251,191,36,0.05)" : "transparent"}
              >
                <div style={{
                  width: 32, height: 32,
                  background: "rgba(251,191,36,0.1)",
                  borderRadius: "var(--radius-xs)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <FileText size={15} color="var(--warning)" />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-primary)" }}>
                    Sprawdziany
                  </div>
                  <div style={{ fontSize: "0.72rem", color: upcomingExams > 0 ? "var(--warning)" : "var(--text-muted)" }}>
                    {upcomingExams > 0 ? `${upcomingExams} w ciągu 7 dni` : "Brak nadchodzących"}
                  </div>
                </div>
                {upcomingExams > 0 && (
                  <span style={{
                    background: "var(--warning)",
                    color: "#000",
                    borderRadius: "9999px",
                    fontSize: "0.65rem",
                    fontWeight: 800,
                    padding: "2px 7px",
                    flexShrink: 0,
                  }}>
                    {upcomingExams}
                  </span>
                )}
              </div>
            </Link>
          </div>

          {/* Footer — empty state */}
          {total === 0 && (
            <div style={{
              padding: "14px",
              textAlign: "center",
              borderTop: "1px solid var(--border)",
              fontSize: "0.78rem",
              color: "var(--text-muted)",
            }}>
              🎉 Wszystko w porządku!
            </div>
          )}
        </div>
      )}

      <style>{`
        @keyframes bellPulse {
          0%, 100% { box-shadow: 0 0 0 2px var(--bg-surface); }
          50%       { box-shadow: 0 0 0 2px var(--bg-surface), 0 0 8px rgba(248,113,113,0.5); }
        }
        @keyframes dropIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-8px) scale(0.96); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0)     scale(1); }
        }
      `}</style>
    </div>
  );
}
