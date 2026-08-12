import React from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import { Building2, Users, Calendar, ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";

const modules = [
  {
    href: "/dashboard/admin/school",
    icon: Building2,
    title: "Szkoła (Oddziały)",
    description: "Zarządzaj strukturą szkoły, semestrami, klasami i dzwonkami.",
    colorClass: "icon-box-indigo",
    gradient: "rgba(99,102,241,0.12)",
    border: "rgba(99,102,241,0.2)",
    iconColor: "#818cf8",
  },
  {
    href: "/dashboard/admin/users",
    icon: Users,
    title: "Uprawnienia (Użytkownicy)",
    description: "Zarządzaj kontami, uprawnieniami ról i przypisaniami.",
    colorClass: "icon-box-green",
    gradient: "rgba(52,211,153,0.1)",
    border: "rgba(52,211,153,0.2)",
    iconColor: "var(--success)",
  },
  {
    href: "/dashboard/admin/schedule",
    icon: Calendar,
    title: "Edycja planu",
    description: "Zarządzaj globalnym planem lekcji i przypisuj zajęcia.",
    colorClass: "icon-box-purple",
    gradient: "rgba(167,139,250,0.1)",
    border: "rgba(167,139,250,0.2)",
    iconColor: "var(--purple)",
  },
];

export default async function AdminPanelPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userRole = (session.user as any).role;
  const userPerms = (session.user as any).permissions || [];
  const isAdmin = userRole === "admin" || userPerms.includes("MANAGE_USERS");

  if (!isAdmin) redirect("/dashboard");

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <Building2 size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>
              Panel Administratora
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
              Wybierz moduł, którym chcesz zarządzać
            </p>
          </div>
        </div>
      </Card>

      {/* Module cards */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        gap: 16,
      }}>
        {modules.map((mod, i) => (
          <Link
            key={mod.href}
            href={mod.href}
            id={`admin-module-${mod.href.split("/").pop()}`}
            style={{ textDecoration: "none" }}
          >
            <Card
              delay={0.08 + i * 0.07}
              hoverable
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                gap: 18,
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Background glow */}
              <div style={{
                position: "absolute", top: -30, right: -30,
                width: 140, height: 140, borderRadius: "50%",
                background: `radial-gradient(circle, ${mod.gradient} 0%, transparent 70%)`,
                pointerEvents: "none",
              }} />

              <div style={{
                width: 56, height: 56,
                borderRadius: "var(--radius-md)",
                background: mod.gradient,
                border: `1px solid ${mod.border}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: mod.iconColor,
              }}>
                <mod.icon size={26} />
              </div>

              <div style={{ flex: 1 }}>
                <h2 style={{
                  fontSize: "1.05rem", fontWeight: 700,
                  letterSpacing: "-0.02em", marginBottom: 8,
                  color: "var(--text-primary)",
                }}>
                  {mod.title}
                </h2>
                <p style={{
                  color: "var(--text-secondary)",
                  fontSize: "0.875rem",
                  lineHeight: 1.6,
                  margin: 0,
                }}>
                  {mod.description}
                </p>
              </div>

              <div style={{
                display: "flex", alignItems: "center", gap: 6,
                color: mod.iconColor, fontSize: "0.82rem", fontWeight: 700,
              }}>
                Otwórz <ArrowRight size={14} />
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
