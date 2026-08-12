"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X, Calendar, Clock, BookOpen, FileText, BookType, AlertCircle,
  Settings, LogOut, GraduationCap, Building2, User, Sparkles
} from "lucide-react";

interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: any;
  isTeacher: boolean;
}

export default function MobileDrawer({ isOpen, onClose, user, isTeacher }: MobileDrawerProps) {
  const pathname = usePathname();

  const links = [
    { href: "/dashboard/calendar", label: "Kalendarz Szkolny", icon: Calendar },
    { href: "/dashboard/exams", label: "Terminy Sprawdzianów", icon: FileText },
    { href: "/dashboard/homework", label: "Zadania Domowe", icon: BookType },
    { href: "/dashboard/attendance", label: "Frekwencja & Obecność", icon: Clock },
    { href: "/dashboard/remarks", label: "Uwagi & Zachowanie", icon: AlertCircle },
    { href: "/dashboard/settings", label: "Ustawienia Konta", icon: Settings },
  ];

  if (isTeacher) {
    links.unshift({ href: "/dashboard/teacher", label: "Panel Nauczyciela", icon: GraduationCap });
  }

  if (user?.role === "admin") {
    links.unshift({ href: "/dashboard/admin", label: "Panel Administratora", icon: Building2 });
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[99990] md:hidden"
            onClick={onClose}
          />

          {/* Sliding Bottom Sheet Drawer */}
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 350, damping: 32 }}
            className="fixed bottom-0 left-0 right-0 max-h-[85vh] bg-slate-900 border-t border-indigo-500/30 rounded-t-3xl p-5 z-[99999] md:hidden overflow-y-auto flex flex-col shadow-2xl"
            style={{
              boxShadow: "0 -15px 40px rgba(0,0,0,0.8), 0 0 30px rgba(99,102,241,0.2)",
            }}
          >
            {/* Sheet Drag Indicator Bar */}
            <div className="w-12 h-1.5 bg-slate-700 rounded-full mx-auto mb-4 opacity-80" />

            {/* Header */}
            <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center font-bold text-white text-sm shadow-md">
                  {user?.name ? user.name.substring(0, 2).toUpperCase() : "U"}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white truncate max-w-[180px]">
                    {user?.name || "Profil Użytkownika"}
                  </h3>
                  <span className="text-[0.7rem] text-cyan-400 font-mono font-medium">
                    {user?.role === "admin" ? "Administrator" : isTeacher ? "Nauczyciel" : "Uczeń"}
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800/80"
              >
                <X size={18} />
              </button>
            </div>

            {/* Navigation Grid */}
            <div className="grid grid-cols-2 gap-2.5 my-2">
              {links.map((link) => {
                const IconComp = link.icon;
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    className={`p-3 rounded-xl border flex items-center gap-2.5 text-xs font-semibold transition ${
                      active
                        ? "bg-indigo-600/30 border-indigo-500/50 text-cyan-300 shadow-md"
                        : "bg-slate-950/50 border-white/5 text-slate-300 hover:bg-slate-800/50"
                    }`}
                  >
                    <IconComp size={16} className={active ? "text-cyan-400" : "text-slate-400"} />
                    <span className="truncate">{link.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Footer Actions */}
            <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between">
              <button
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="w-full py-2.5 px-4 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 rounded-xl text-xs font-bold text-rose-400 flex items-center justify-center gap-2 transition"
              >
                <LogOut size={16} />
                <span>Wyloguj z systemu</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
