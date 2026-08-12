"use client";

import { useState } from "react";
import { Plus, MessageSquare, Calendar, BookOpen, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MobileFab() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  // Hide FAB if not on mobile, or not in dashboard (handled by css media query in globals)
  // We'll just rely on a CSS class to hide on desktop
  
  const actions = [
    { icon: MessageSquare, label: "Wiadomość", href: "/dashboard/messages" },
    { icon: Calendar, label: "Plan", href: "/dashboard/schedule" },
    { icon: BookOpen, label: "Oceny", href: "/dashboard/grades" },
  ];

  return (
    <div className="mobile-fab-container" style={{ position: "fixed", bottom: 80, right: 20, zIndex: 100 }}>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.8 }}
            style={{
              position: "absolute",
              bottom: 60,
              right: 0,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              alignItems: "flex-end",
            }}
          >
            {actions.map((action, i) => (
              <Link
                key={i}
                href={action.href}
                onClick={() => setIsOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: "var(--bg-elevated)",
                  padding: "8px 16px",
                  borderRadius: 24,
                  boxShadow: "var(--shadow-card)",
                  color: "var(--text-primary)",
                  textDecoration: "none",
                  fontWeight: 600,
                  fontSize: "0.85rem",
                  border: "1px solid var(--border)",
                  whiteSpace: "nowrap"
                }}
              >
                {action.label}
                <div style={{ background: "var(--accent)", padding: 6, borderRadius: "50%", color: "#fff", display: "flex" }}>
                  <action.icon size={16} />
                </div>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: 50,
          height: 50,
          borderRadius: "50%",
          background: "var(--gradient-primary)",
          color: "#fff",
          border: "none",
          boxShadow: "var(--shadow-glow)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
          transition: "transform 0.2s",
          transform: isOpen ? "rotate(45deg)" : "rotate(0deg)"
        }}
      >
        <Plus size={24} />
      </button>
    </div>
  );
}
