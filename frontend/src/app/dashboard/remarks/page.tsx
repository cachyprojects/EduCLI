import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { remarks, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Card from "@/components/ui/Card";
import { AlertCircle, Calendar, GraduationCap } from "lucide-react";

export default async function StudentRemarksPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = parseInt((session.user as any).id);
  const userRole = (session.user as any).role;

  if (userRole !== "student") {
    return (
      <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <Card delay={0} variant="gradient">
          <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>Moduł Ucznia</h1>
          <p style={{ color: "var(--text-muted)", margin: "4px 0 0 0" }}>
            Ten widok jest przeznaczony dla uczniów. Aby zarządzać uwagami, przejdź do <a href="/dashboard/teacher" style={{color: "var(--accent)"}}>Panelu {userRole === "admin" ? "Administratora" : "Nauczyciela"}</a>.
          </p>
        </Card>
      </div>
    );
  }

  const allRemarks = await db.select().from(remarks).where(eq(remarks.studentId, userId)).orderBy(desc(remarks.date));
  const allTeachers = await db.select().from(users).where(eq(users.role, "teacher"));
  const allAdmins = await db.select().from(users).where(eq(users.role, "admin"));
  const teachers = [...allTeachers, ...allAdmins].filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>Moje Uwagi</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>{allRemarks.length} uwag na koncie</p>
          </div>
        </div>
      </Card>

      <div style={{ display: "grid", gap: 12 }}>
        {allRemarks.map((rm) => {
          const teacher = teachers.find((t) => t.id === rm.teacherId);
          const isPositive = rm.type === "pozytywna";
          const isNegative = rm.type === "negatywna";
          const iconColor = isPositive ? "var(--success)" : isNegative ? "var(--danger)" : "var(--accent)";
          const iconBg = isPositive ? "rgba(52,211,153,0.1)" : isNegative ? "rgba(248,113,113,0.1)" : "rgba(99,102,241,0.1)";
          const borderColor = isPositive ? "rgba(52,211,153,0.3)" : isNegative ? "rgba(248,113,113,0.3)" : "rgba(99,102,241,0.3)";

          return (
            <Card
              key={rm.id}
              delay={0}
              style={{ display: "flex", gap: 14, alignItems: "flex-start", borderLeft: `3px solid ${borderColor}` }}
            >
              <div className="icon-box" style={{ width: 42, height: 42, background: iconBg, color: iconColor, flexShrink: 0 }}>
                <AlertCircle size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: "0.95rem", textTransform: "capitalize" }}>Uwaga {rm.type}</h3>
                    {rm.points !== null && (
                      <span style={{
                        fontSize: "0.78rem", fontWeight: 800,
                        color: rm.points > 0 ? "var(--success)" : "var(--danger)",
                        background: rm.points > 0 ? "rgba(52,211,153,0.1)" : "rgba(248,113,113,0.1)",
                        border: `1px solid ${rm.points > 0 ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)"}`,
                        padding: "2px 8px", borderRadius: "var(--radius-full)",
                      }}>
                        {rm.points > 0 ? `+${rm.points}` : rm.points} pkt
                      </span>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    <Calendar size={12} />
                    {new Date(rm.date).toLocaleDateString("pl-PL")}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-primary)", lineHeight: 1.6 }}>{rm.content}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 8 }}>
                  <GraduationCap size={12} />
                  Wystawił(a): {teacher?.name || "Nieznany"}
                </div>
              </div>
            </Card>
          );
        })}
        
        {allRemarks.length === 0 && (
          <Card>
            <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>⭐</div>
              <p style={{ fontWeight: 700, marginBottom: 6, color: "var(--text-primary)" }}>Brak uwag</p>
              <p style={{ fontSize: "0.85rem" }}>Oby tak dalej! Nie masz żadnych uwag.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
