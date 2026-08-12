"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Calendar, BookOpen, MessageSquare, Menu } from "lucide-react";
import MobileDrawer from "@/components/MobileDrawer";

export default function MobileBottomBar({ user, isTeacher }: { user: any; isTeacher: boolean }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const pathname = usePathname();

  const mainTabs = [
    { href: "/dashboard", label: "Główna", icon: Home },
    { href: "/dashboard/chat", label: "Czat Klasowy", icon: MessageSquare },
    { href: "/dashboard/schedule", label: "Plan", icon: Calendar },
    { href: "/dashboard/grades", label: "Oceny", icon: BookOpen },
  ];

  return (
    <>
      <MobileDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={user}
        isTeacher={isTeacher}
      />

      {/* PWA Bottom Navigation Bar */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-[9990] md:hidden bg-slate-950/90 backdrop-blur-xl border-t border-indigo-500/25 px-2 py-2 flex items-center justify-around shadow-2xl"
        style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}
      >
        {mainTabs.map((tab) => {
          const IconComp = tab.icon;
          const active = pathname === tab.href || (tab.href !== "/dashboard" && pathname.startsWith(tab.href));
          return (
            <Link
              key={linkKey(tab.href)}
              href={tab.href}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
                active
                  ? "text-cyan-400 font-bold bg-indigo-600/25 border border-indigo-500/30"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <IconComp size={18} strokeWidth={active ? 2.4 : 1.8} />
              <span className="text-[0.65rem] tracking-tight">{tab.label}</span>
            </Link>
          );
        })}

        {/* More Menu Drawer Trigger */}
        <button
          onClick={() => setIsDrawerOpen(true)}
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition ${
            isDrawerOpen
              ? "text-cyan-400 font-bold bg-indigo-600/25 border border-indigo-500/30"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          <Menu size={18} strokeWidth={1.8} />
          <span className="text-[0.65rem] tracking-tight">Więcej</span>
        </button>
      </nav>
    </>
  );
}

function linkKey(href: string) {
  return href;
}
