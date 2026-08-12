"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import { useUIStore } from "@/store/ui";
import {
  Home, BookOpen, Clock, Calendar as CalendarIcon, GraduationCap, Settings,
  LogOut, Building2, MessageSquare, FileText, BookType,
  AlertCircle, ChevronRight, Search, PanelLeftClose, PanelLeftOpen, Users
} from "lucide-react";
import Logo from "@/components/ui/Logo";
import NotificationBell from "@/components/NotificationBell";
import type { NavNotifications } from "@/actions/notifications";
import { avatarColorsFromName, nameInitials } from "@/lib/avatar";
import MobileBottomBar from "@/components/MobileBottomBar";

interface NavUser {
  name?: string | null;
  role?: string;
  permissions?: string[];
  avatarBase64?: string | null;
}

interface DashboardNavProps {
  isTeacher: boolean;
  user: NavUser;
  mobile?: boolean;
  notifications?: NavNotifications;
}

const studentLinks = [
  { href: "/dashboard",            label: "Strona główna",    icon: Home },
  { href: "/dashboard/schedule",   label: "Plan Lekcji",      icon: CalendarIcon },
  { href: "/dashboard/calendar",   label: "Kalendarz",        icon: CalendarIcon },
  { href: "/dashboard/messages",   label: "Wiadomości",       icon: MessageSquare },
  { href: "/dashboard/grades",     label: "Oceny",            icon: BookOpen },
  { href: "/dashboard/exams",      label: "Sprawdziany",      icon: FileText },
  { href: "/dashboard/homework",   label: "Zadania",          icon: BookType },
  { href: "/dashboard/attendance", label: "Frekwencja",       icon: Clock },
  { href: "/dashboard/remarks",    label: "Uwagi",            icon: AlertCircle },
  { href: "/dashboard/study",      label: "Pokój Nauki",      icon: Users },
  { href: "/dashboard/chat",       label: "Czat Klasowy",     icon: MessageSquare },
  { href: "/dashboard/settings",   label: "Ustawienia",       icon: Settings },
];

const teacherLinks = [
  { href: "/dashboard/teacher", label: "Panel Nauczyciela", icon: GraduationCap },
];

const adminLinks = [
  { href: "/dashboard/admin", label: "Panel Administratora", icon: Building2 },
];

function NavItem({
  href, label, icon: Icon, mobile,
}: {
  href: string; label: string; icon: any; mobile?: boolean;
}) {
  const pathname = usePathname();
  const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(href));
  const focusMode = useUIStore(s => s.focusMode);

  if (mobile) {
    return (
      <Link href={href} prefetch={false} className={`tab-item ${active ? "active" : ""}`}>
        <Icon size={20} strokeWidth={active ? 2.4 : 1.8} />
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      prefetch={false}
      className={`nav-item ${active ? "active" : ""}`}
      style={{
        justifyContent: focusMode ? "center" : "flex-start",
        padding: focusMode ? "10px 0" : "10px 14px",
        height: focusMode ? 42 : undefined,
        width: "100%",
        position: "relative",
        isolation: "isolate",
      }}
      title={focusMode ? label : undefined}
    >
      {active && (
        <motion.div
          layoutId="nav-indicator"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "var(--radius-sm)",
            background: "rgba(99, 102, 241, 0.18)",
            border: "1px solid rgba(99, 102, 241, 0.35)",
            boxShadow: "0 0 12px rgba(99, 102, 241, 0.15)",
            zIndex: 0,
            pointerEvents: "none",
          }}
          transition={{ type: "spring", stiffness: 380, damping: 35 }}
        />
      )}
      <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon
          size={19}
          strokeWidth={active ? 2.4 : 1.8}
          style={{
            color: active ? "var(--accent)" : "var(--text-secondary)",
            transition: "color 0.2s"
          }}
        />
      </div>
      {!focusMode && (
        <span style={{ position: "relative", zIndex: 1 }}>{label}</span>
      )}
      {!focusMode && active && (
        <span style={{ marginLeft: "auto", display: "flex", position: "relative", zIndex: 1 }}>
          <ChevronRight size={13} color="var(--accent)" opacity={0.7} />
        </span>
      )}
    </Link>
  );
}

function SectionLabel({ label }: { label: string }) {
  const focusMode = useUIStore(s => s.focusMode);
  if (focusMode) return <div className="divider" style={{ margin: "10px 4px" }} />;
  return (
    <div style={{
      fontSize: "0.65rem",
      fontWeight: 800,
      color: "var(--text-muted)",
      textTransform: "uppercase",
      letterSpacing: "0.06em",
      padding: "0 14px",
      marginBottom: 6,
    }}>
      {label}
    </div>
  );
}

export default function DashboardNav({
  isTeacher, user, mobile, notifications
}: DashboardNavProps) {
  const focusMode = useUIStore(s => s.focusMode);
  const toggleFocusMode = useUIStore(s => s.toggleFocusMode);

  const roleLabel = user.role === "admin" ? "Administrator" : isTeacher ? "Nauczyciel" : "Uczeń";
  const roleColor = user.role === "admin" ? "var(--danger)" : isTeacher ? "var(--warning)" : "var(--accent)";
  const avatarColors = avatarColorsFromName(user.name || "?");
  const initials = nameInitials(user.name || "?");

  if (mobile) {
    return <MobileBottomBar user={user} isTeacher={isTeacher} />;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      
      {/* Sidebar Top: Logo & Collapse Button */}
      <div style={{ display: "flex", flexDirection: focusMode ? "column" : "row", alignItems: "center", justifyContent: focusMode ? "center" : "space-between", marginBottom: 14, gap: focusMode ? 10 : 0 }}>
        {!focusMode ? (
          <div style={{ flex: 1, display: "flex", justifyContent: "flex-start" }}>
            <Link href="/dashboard" style={{ textDecoration: "none", display: "flex" }}>
              <Logo style={{ width: "100%", maxWidth: 140, height: "auto" }} />
            </Link>
          </div>
        ) : (
          <Link href="/dashboard" title="Strona główna" style={{ textDecoration: "none" }}>
            <div className="icon-box icon-box-gradient" style={{ width: 34, height: 34, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <GraduationCap size={20} color="#fff" />
            </div>
          </Link>
        )}
        {!mobile && (
          <button 
            onClick={toggleFocusMode}
            title={focusMode ? "Rozwiń panel" : "Zwiń panel"}
            style={{ 
              background: "var(--overlay-light)", border: "1px solid var(--border)", color: "var(--text-secondary)", cursor: "pointer",
              padding: 6, borderRadius: "var(--radius-sm)", display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s"
            }}
          >
            {focusMode ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
        )}
      </div>

      {/* User Profile Card */}
      <div style={{
        display: "flex", alignItems: "center", gap: 10,
        marginBottom: 10,
        justifyContent: focusMode ? "center" : "flex-start"
      }}>
        <div style={{
          display: "flex", alignItems: "center", gap: 10,
          padding: focusMode ? "4px" : "10px 12px",
          flex: focusMode ? "0 0 auto" : 1, minWidth: 0,
          background: focusMode ? "transparent" : "rgba(8,15,30,0.7)",
          border: focusMode ? "none" : "1px solid rgba(56,189,248,0.25)",
          borderRadius: "var(--radius-md)",
          justifyContent: focusMode ? "center" : "flex-start",
        }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: avatarColors.bg,
            border: `1.5px solid ${avatarColors.border}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "0.75rem", fontWeight: 800, color: avatarColors.text,
            flexShrink: 0, overflow: "hidden", position: "relative",
            boxShadow: avatarColors.shadow,
            letterSpacing: "-0.02em",
          }} title={focusMode ? user.name || "Profil" : undefined}>
            {user.avatarBase64 ? (
              <Image src={user.avatarBase64} alt={user.name || "Avatar"} fill style={{ objectFit: "cover" }} />
            ) : (
              initials
            )}
          </div>
          {!focusMode && (
            <div style={{ overflow: "hidden", flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: "0.85rem", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{user.name}</div>
              <div style={{ fontSize: "0.68rem", color: roleColor, fontWeight: 600 }}>{roleLabel}</div>
            </div>
          )}
        </div>

        {!focusMode && notifications && (
          <NotificationBell notifications={notifications} />
        )}
      </div>



      {/* Nav Items */}
      <nav style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3, position: "relative" }}>
        {studentLinks.map((link) => <NavItem key={link.href} {...link} />)}

        {isTeacher && (
          <>
            {!focusMode && <div className="divider" style={{ margin: "10px 0 6px" }} />}
            <SectionLabel label="Nauczyciel" />
            {teacherLinks.map((link) => <NavItem key={link.href} {...link} />)}
          </>
        )}

        {(user.role === "admin" || (user.permissions && user.permissions.includes("MANAGE_USERS"))) && (
          <>
            {!focusMode && <div className="divider" style={{ margin: "10px 0 6px" }} />}
            <SectionLabel label="Administracja" />
            {adminLinks.map((link) => <NavItem key={link.href} {...link} />)}
          </>
        )}
      </nav>

      {/* Logout */}
      <div style={{ paddingTop: 12, borderTop: "1px solid var(--border)" }}>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="nav-item"
          style={{
            width: "100%",
            color: "var(--danger)",
            border: "none",
            background: "none",
            cursor: "pointer",
            fontFamily: "inherit",
            textAlign: "left",
            marginTop: 4,
            justifyContent: focusMode ? "center" : "flex-start",
            padding: focusMode ? "10px 0" : "10px 14px",
            height: focusMode ? 42 : undefined,
            display: "flex",
            alignItems: "center",
          }}
          title={focusMode ? "Wyloguj się" : undefined}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: focusMode ? 24 : "auto" }}>
            <LogOut size={18} style={{ color: "var(--danger)", flexShrink: 0 }} />
          </div>
          {!focusMode && <span>Wyloguj się</span>}
        </button>
      </div>
    </div>
  );
}
