"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import {
  Search, X, Home, BookOpen, Calendar, MessageSquare,
  GraduationCap, Building2, Settings, FileText, Clock,
  AlertCircle, BookType, ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { searchEntities } from "@/actions/search";
import { User } from "lucide-react";

const LINKS = [
  { href: "/dashboard",            label: "Strona główna",       icon: Home,          group: "Główne" },
  { href: "/dashboard/schedule",   label: "Plan Lekcji",         icon: Calendar,      group: "Główne" },
  { href: "/dashboard/grades",     label: "Oceny",               icon: BookOpen,      group: "Główne" },
  { href: "/dashboard/exams",      label: "Sprawdziany",         icon: FileText,      group: "Główne" },
  { href: "/dashboard/homework",   label: "Zadania domowe",      icon: BookType,      group: "Główne" },
  { href: "/dashboard/attendance", label: "Frekwencja",          icon: Clock,         group: "Główne" },
  { href: "/dashboard/remarks",    label: "Uwagi",               icon: AlertCircle,   group: "Główne" },
  { href: "/dashboard/messages",   label: "Wiadomości",          icon: MessageSquare, group: "Główne" },
  { href: "/dashboard/settings",   label: "Ustawienia",          icon: Settings,      group: "Inne" },
  { href: "/dashboard/teacher",    label: "Panel Nauczyciela",   icon: GraduationCap, group: "Inne" },
  { href: "/dashboard/admin",      label: "Panel Administratora",icon: Building2,     group: "Inne" },
];

export default function GlobalSearch() {
  const [open, setOpen]           = useState(false);
  const [query, setQuery]         = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const router                    = useRouter();
  const inputRef                  = useRef<HTMLInputElement>(null);
  const listRef                   = useRef<HTMLDivElement>(null);
  const itemRefs                  = useRef<(HTMLButtonElement | null)[]>([]);

  /* ── Open / close with Ctrl+K ── */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);


  const [serverResults, setServerResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    if (query.length < 2) {
      setServerResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const res = await searchEntities(query);
      setServerResults(res);
      setIsSearching(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const combinedFiltered = [
    ...LINKS.filter((l) => l.label.toLowerCase().includes(query.toLowerCase())).map(l => ({ ...l, type: 'link' })),
    ...serverResults.map(r => ({ ...r, type: 'db' }))
  ];

  /* ── Close with Escape ── */
  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setActiveIdx(0);
  }, []);

  /* ── Filtered list ── */
  const filtered = combinedFiltered; // LINKS.filter((l) =>
    // l.label.toLowerCase().includes(query.toLowerCase())
  // );

  /* ── Reset active index on query change ── */
  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  /* ── Scroll active item into view ── */
  useEffect(() => {
    itemRefs.current[activeIdx]?.scrollIntoView({ block: "nearest" });
  }, [activeIdx]);

  /* ── Keyboard navigation inside the palette ── */
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIdx((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIdx((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filtered[activeIdx]) {
        router.push(filtered[activeIdx].href);
        close();
      }
    } else if (e.key === "Escape") {
      close();
    }
  };

  /* ── Navigate on click ── */
  const navigate = (href: string) => {
    router.push(href);
    close();
  };

  if (!open) return null;

  /* ── Group rendering ── */
  const groups = Array.from(new Set(filtered.map((l) => l.group)));
  let globalIndex = 0;

  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        display: "flex", alignItems: "flex-start", justifyContent: "center",
        paddingTop: "12vh",
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        animation: "fadeIn 0.15s ease",
      }}
      onClick={close}
    >
      <style>{`
        @keyframes fadeIn  { from { opacity:0; } to { opacity:1; } }
        @keyframes slideUp { from { opacity:0; transform: translateY(10px) scale(0.98); } to { opacity:1; transform: translateY(0) scale(1); } }
      `}</style>

      <div
        style={{
          background: "var(--bg-surface)",
          width: "100%", maxWidth: 520,
          borderRadius: "var(--radius-lg)",
          boxShadow: "0 32px 64px -12px rgba(0,0,0,0.7), 0 0 0 1px var(--border-accent)",
          border: "1px solid var(--border-strong)",
          overflow: "hidden",
          animation: "slideUp 0.18s cubic-bezier(0.34,1.56,0.64,1)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Search Input ── */}
        <div style={{
          display: "flex", alignItems: "center", gap: 12,
          padding: "0 16px",
          borderBottom: "1px solid var(--border)",
        }}>
          <Search size={18} color="var(--accent)" style={{ flexShrink: 0 }} />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Szukaj modułu..."
            style={{
              flex: 1, padding: "16px 0", background: "transparent",
              border: "none", outline: "none",
              color: "var(--text-primary)", fontSize: "1rem",
              fontFamily: "inherit",
            }}
          />
          <button
            onClick={close}
            style={{
              background: "var(--overlay-light)", border: "1px solid var(--border)",
              borderRadius: "var(--radius-xs)", cursor: "pointer",
              color: "var(--text-muted)", padding: "3px 7px",
              fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.05em",
            }}
          >
            ESC
          </button>
        </div>

        {/* ── Results ── */}
        <div
          ref={listRef}
          style={{ padding: "8px", maxHeight: 380, overflowY: "auto" }}
        >
          {filtered.length === 0 ? (
            <div style={{
              padding: "28px 16px", textAlign: "center",
              color: "var(--text-muted)", fontSize: "0.9rem",
            }}>
              Brak wyników dla &ldquo;<strong style={{ color: "var(--text-secondary)" }}>{query}</strong>&rdquo;
            </div>
          ) : (
            groups.map((group) => {
              const items = filtered.filter((l) => l.group === group);
              return (
                <div key={group}>
                  {/* Section header */}
                  <div style={{
                    padding: "6px 12px 4px",
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    color: "var(--text-muted)",
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                  }}>
                    {group}
                  </div>

                  {items.map((l) => {
                    const idx = globalIndex++;
                    const isActive = idx === activeIdx;

                    return (
                      <button
                        key={l.href}
                        ref={(el) => { itemRefs.current[idx] = el; }}
                        onClick={() => navigate(l.href)}
                        onMouseEnter={() => setActiveIdx(idx)}
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          display: "flex", alignItems: "center", gap: 12,
                          background: isActive
                            ? "rgba(99,102,241,0.12)"
                            : "transparent",
                          border: isActive
                            ? "1px solid rgba(99,102,241,0.25)"
                            : "1px solid transparent",
                          cursor: "pointer",
                          borderRadius: "var(--radius-sm)",
                          color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                          textAlign: "left",
                          fontSize: "0.92rem",
                          fontWeight: isActive ? 600 : 400,
                          fontFamily: "inherit",
                          transition: "all 0.1s ease",
                          marginBottom: 2,
                        }}
                      >
                        {/* Icon */}
                        <div style={{
                          width: 32, height: 32, borderRadius: "var(--radius-xs)",
                          background: isActive
                            ? "rgba(99,102,241,0.2)"
                            : "var(--overlay-light)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                          flexShrink: 0,
                          transition: "background 0.1s ease",
                        }}>
                          <l.icon
                            size={16}
                            color={isActive ? "var(--accent)" : "var(--text-muted)"}
                          />
                        </div>

                        <span style={{ flex: 1 }}>{l.label}</span>

                        {isActive && (
                          <ArrowRight size={14} color="var(--accent)" style={{ opacity: 0.7 }} />
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* ── Footer hint ── */}
        <div style={{
          display: "flex", gap: 16, alignItems: "center",
          padding: "8px 16px",
          borderTop: "1px solid var(--border)",
          fontSize: "0.7rem",
          color: "var(--text-muted)",
        }}>
          {[
            ["↑↓", "nawigacja"],
            ["↵ Enter", "otwórz"],
            ["Esc", "zamknij"],
          ].map(([key, desc]) => (
            <span key={key} style={{ display: "flex", gap: 5, alignItems: "center" }}>
              <kbd style={{
                background: "var(--overlay-light)",
                border: "1px solid var(--border-strong)",
                borderRadius: 4,
                padding: "1px 5px",
                fontSize: "0.68rem",
                fontFamily: "inherit",
                color: "var(--text-secondary)",
              }}>{key}</kbd>
              {desc}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
