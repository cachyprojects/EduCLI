"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Calendar, GraduationCap, CheckCircle2, Menu } from "lucide-react";
import { motion } from "framer-motion";

interface MobileBottomNavProps {
  onOpenMenu: () => void;
}

export default function MobileBottomNav({ onOpenMenu }: MobileBottomNavProps) {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  const navItems = [
    { href: "/dashboard", label: "Pulpit", icon: LayoutDashboard },
    { href: "/grades", label: "Oceny", icon: GraduationCap },
    { href: "/schedule", label: "Plan", icon: Calendar },
    { href: "/attendance", label: "Frekwencja", icon: CheckCircle2 },
  ];

  return (
    <div
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 999,
        background: "rgba(9, 13, 22, 0.88)",
        backdropFilter: "blur(20px)",
        borderTop: "1px solid rgba(255, 255, 255, 0.08)",
        padding: "8px 12px 14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-around",
      }}
    >
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 4,
              textDecoration: "none",
              color: isActive ? "#818cf8" : "#64748b",
              position: "relative",
              padding: "4px 12px",
            }}
          >
            {isActive && (
              <motion.div
                layoutId="activeTabGlow"
                style={{
                  position: "absolute",
                  inset: -2,
                  borderRadius: 12,
                  background: "rgba(99, 102, 241, 0.15)",
                  border: "1px solid rgba(99, 102, 241, 0.3)",
                }}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
            )}
            <Icon size={20} style={{ position: "relative", zIndex: 10 }} />
            <span style={{ fontSize: "0.68rem", fontWeight: isActive ? 700 : 500 }}>
              {item.label}
            </span>
          </Link>
        );
      })}

      {/* 3 Paski Menu Drawer Trigger Button */}
      <button
        onClick={onOpenMenu}
        aria-label="Otwórz menu"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          background: "none",
          border: "none",
          color: "#94a3b8",
          padding: "4px 12px",
          cursor: "pointer",
        }}
      >
        <Menu size={20} color="#a855f7" />
        <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "#c084fc" }}>Menu</span>
      </button>
    </div>
  );
}
