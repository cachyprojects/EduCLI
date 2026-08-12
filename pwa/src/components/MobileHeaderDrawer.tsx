"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  LayoutDashboard,
  GraduationCap,
  Calendar,
  CheckCircle2,
  BookOpen,
  FileText,
  MessageSquare,
  Award,
  Settings,
  LogOut,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface MobileHeaderDrawerProps {
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export default function MobileHeaderDrawer({ isOpen, onToggle, onClose }: MobileHeaderDrawerProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const localUserStr = localStorage.getItem("educli_user");
    if (localUserStr) {
      try {
        setUser(JSON.parse(localUserStr));
      } catch (e) {
        setUser(null);
      }
    }
  }, [pathname]);

  if (pathname === "/login") return null;

  const handleLogout = () => {
    localStorage.removeItem("educli_token");
    localStorage.removeItem("educli_user");
    toast.info("Wylogowano.");
    onClose();
    router.push("/login");
  };

  const menuItems = [
    { href: "/dashboard", label: "Pulpit Główny", icon: LayoutDashboard, color: "#818cf8" },
    { href: "/grades", label: "Oceny i Klasyfikacja", icon: GraduationCap, color: "#38bdf8" },
    { href: "/schedule", label: "Plan Lekcji", icon: Calendar, color: "#a855f7" },
    { href: "/attendance", label: "Frekwencja", icon: CheckCircle2, color: "#34d399" },
    { href: "/homework", label: "Zadania Domowe", icon: BookOpen, color: "#fbbf24" },
    { href: "/exams", label: "Sprawdziany i Kartkówki", icon: FileText, color: "#f87171" },
    { href: "/remarks", label: "Uwagi i Zachowanie", icon: AlertCircle, color: "#fb923c" },
    { href: "/messages", label: "Skrzynka Wiadomości", icon: MessageSquare, color: "#818cf8" },
    { href: "/achievements", label: "Odznaki i Osiągnięcia", icon: Award, color: "#c084fc" },
    { href: "/settings", label: "Ustawienia Aplikacji", icon: Settings, color: "#94a3b8" },
  ];

  return (
    <>
      {/* Top Glass Sticky Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 998,
          background: "rgba(9, 13, 22, 0.82)",
          backdropFilter: "blur(18px)",
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          padding: "12px 16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link href="/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 900,
              color: "#fff",
              fontSize: "0.9rem",
              boxShadow: "0 4px 12px rgba(99, 102, 241, 0.3)",
            }}
          >
            E
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: "1rem", color: "#f8fafc", lineHeight: 1.1 }}>
              EduCLI Mobile
            </div>
            <div style={{ fontSize: "0.68rem", color: "#818cf8" }}>Dziennik Elektroniczny</div>
          </div>
        </Link>

        {/* 3 Paski Button (Hamburger) */}
        <button
          onClick={onToggle}
          aria-label="Menu nawigacji"
          style={{
            width: 40,
            height: 40,
            borderRadius: 12,
            background: isOpen ? "rgba(99, 102, 241, 0.2)" : "rgba(255, 255, 255, 0.05)",
            border: isOpen ? "1px solid rgba(99, 102, 241, 0.4)" : "1px solid rgba(255, 255, 255, 0.1)",
            color: isOpen ? "#818cf8" : "#f8fafc",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
        >
          {isOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Slide-out Navigation Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 9998,
                background: "rgba(0, 0, 0, 0.7)",
                backdropFilter: "blur(6px)",
              }}
            />

            {/* Right Drawer Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 280 }}
              style={{
                position: "fixed",
                top: 0,
                right: 0,
                bottom: 0,
                width: "82%",
                maxWidth: 320,
                zIndex: 9999,
                background: "#090d16",
                borderLeft: "1px solid rgba(255, 255, 255, 0.1)",
                display: "flex",
                flexDirection: "column",
                boxShadow: "-10px 0 30px rgba(0,0,0,0.8)",
                overflowY: "auto",
              }}
            >
              {/* Drawer Header with User Profile */}
              <div
                style={{
                  padding: "24px 20px",
                  borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
                  background: "linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(168,85,247,0.1) 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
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
                      fontSize: "1.1rem",
                    }}
                  >
                    {user?.name?.slice(0, 2).toUpperCase() || "US"}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: "0.95rem", color: "#f8fafc" }}>
                      {user?.name || "Użytkownik"}
                    </div>
                    <div style={{ fontSize: "0.72rem", color: "#94a3b8", display: "flex", alignItems: "center", gap: 4 }}>
                      <ShieldCheck size={12} color="#818cf8" />
                      {user?.role === "admin" ? "Administrator" : user?.role === "teacher" ? "Nauczyciel" : "Uczeń Klasa 1A"}
                    </div>
                  </div>
                </div>

                <button
                  onClick={onClose}
                  style={{
                    background: "rgba(255,255,255,0.05)",
                    border: "none",
                    color: "#94a3b8",
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Navigation Items List */}
              <div style={{ padding: "16px 12px", display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
                <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#64748b", textTransform: "uppercase", padding: "4px 8px", letterSpacing: 1 }}>
                  Menu Nawigacji
                </div>

                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        padding: "12px 14px",
                        borderRadius: 12,
                        textDecoration: "none",
                        background: isActive ? "rgba(99, 102, 241, 0.18)" : "transparent",
                        border: isActive ? "1px solid rgba(99, 102, 241, 0.35)" : "1px solid transparent",
                        color: isActive ? "#ffffff" : "#cbd5e1",
                        fontWeight: isActive ? 700 : 500,
                        fontSize: "0.88rem",
                        transition: "all 0.15s ease",
                      }}
                    >
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 8,
                          background: isActive ? "rgba(99, 102, 241, 0.25)" : "rgba(255, 255, 255, 0.04)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon size={18} color={item.color} />
                      </div>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>

              {/* Drawer Footer with Logout Button */}
              <div style={{ padding: 16, borderTop: "1px solid rgba(255, 255, 255, 0.08)" }}>
                <button
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    padding: "12px",
                    borderRadius: 12,
                    background: "rgba(239, 68, 68, 0.12)",
                    border: "1px solid rgba(239, 68, 68, 0.3)",
                    color: "#f87171",
                    fontWeight: 700,
                    fontSize: "0.85rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    cursor: "pointer",
                  }}
                >
                  <LogOut size={16} />
                  Wyloguj Się
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
