"use client";

import { useUIStore } from "@/store/ui";
import { Maximize, Minimize,  } from "lucide-react";
import KeyboardManager from "@/components/KeyboardManager";
import GlobalSearch from "@/components/GlobalSearch";
import MobileFab from "@/components/MobileFab";
import AuroraBackground from "@/components/ui/AuroraBackground";
import { useEffect, useState } from "react";

export default function DashboardLayoutClient({ children, sidebar, mobileNav }: { children: React.ReactNode, sidebar: React.ReactNode, mobileNav: React.ReactNode }) {
  const focusMode = useUIStore(s => s.focusMode);
  const toggleFocusMode = useUIStore(s => s.toggleFocusMode);
  
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, [focusMode]);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch((err) => {
        console.error("Error attempting to enable full-screen mode:", err.message);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
      };


  return (
    <div style={{ display: "flex", minHeight: "100dvh", position: "relative", zIndex: 1 }} className={focusMode ? "focus-mode-active" : ""}>
      <AuroraBackground />
      <KeyboardManager />
      
      {/* Desktop Sidebar */}
      <aside
        className="glass-sm desktop-sidebar"
        style={{
          width: focusMode ? 72 : 256,
          transition: "width 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
          flexShrink: 0,
          flexDirection: "column",
          padding: "20px 14px",
          borderRight: "1px solid var(--border)",
          borderRadius: 0,
          position: "sticky",
          top: 0,
          height: "100dvh",
          overflowY: "auto",
          
        }}
        id="sidebar"
      >
        {sidebar}
      </aside>

      {/* Main content */}
      <main
        className="z-content"
        style={{
          flex: 1,
          padding: "28px 28px 96px",
          overflowX: "hidden",
          minWidth: 0,
        }}
      >
        <div style={{ maxWidth: 1100, margin: "0 auto", position: "relative" }}>
          {/* Controls */}
          {mounted && (
            <div style={{ position: "absolute", top: 0, right: 0, zIndex: 10, display: "flex", gap: 8 }}>
              {/* Fullscreen Toggle */}
              <button
                onClick={handleToggleFullscreen}
                title="Przełącz pełny ekran"
                style={{
                  background: "var(--overlay-light)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  padding: 8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-secondary)"
                }}
                onMouseEnter={e => e.currentTarget.style.color = "var(--text-primary)"}
                onMouseLeave={e => e.currentTarget.style.color = "var(--text-secondary)"}
              >
                <Maximize size={18} />
              </button>
            </div>
          )}

          {children}
        </div>
      </main>

      {/* Mobile Tab Bar */}
      {!focusMode && (
        <div className="mobile-tab-bar">
          {mobileNav}
        </div>
      )}

      <MobileFab />
      <GlobalSearch />
    </div>
  );
}
