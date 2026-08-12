import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { exams, subjects, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Card from "@/components/ui/Card";
import { FileText, Calendar } from "lucide-react";

export default async function StudentExamsPage() {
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
            Ten widok jest przeznaczony dla uczniów. Aby zarządzać sprawdzianami, przejdź do <a href="/dashboard/teacher" style={{color: "var(--accent)"}}>Panelu {userRole === "admin" ? "Administratora" : "Nauczyciela"}</a>.
          </p>
        </Card>
      </div>
    );
  }

  const userRecord = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const classId = userRecord[0]?.classId;

  if (!classId) {
    return (
      <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 700 }}>Sprawdziany</h1>
        <Card>Brak przypisanej klasy.</Card>
      </div>
    );
  }

  const allExams = await db.select().from(exams).where(eq(exams.classId, classId)).orderBy(desc(exams.date));
  const allSubjects = await db.select().from(subjects);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <FileText size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>Sprawdziany</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>{allExams.length} zaplanowanych testów</p>
          </div>
        </div>
      </Card>

      <div style={{ display: "grid", gap: 14 }}>
        {allExams.map((ex) => {
          const sub = allSubjects.find((s) => s.id === ex.subjectId);
          const exDate = new Date(ex.date);
          const isPast = exDate < new Date();
          const categoryColor = ex.category === "sprawdzian" ? "var(--danger)" : "var(--warning)";
          const categoryBg = ex.category === "sprawdzian" ? "rgba(248,113,113,0.1)" : "rgba(251,191,36,0.1)";
          return (
            <Card key={ex.id} delay={0} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <div
                className="icon-box"
                style={{
                  width: 46, height: 46,
                  background: isPast ? "var(--overlay-light)" : categoryBg,
                  color: isPast ? "var(--text-muted)" : categoryColor,
                  flexShrink: 0, opacity: isPast ? 0.6 : 1,
                }}
              >
                <FileText size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 10, flexWrap: "wrap" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <h3 style={{ margin: 0, fontWeight: 700, fontSize: "1rem" }}>{sub?.name || "Nieznany"}</h3>
                    <span style={{
                      fontSize: "0.72rem", fontWeight: 700, textTransform: "capitalize",
                      background: isPast ? "var(--overlay-light)" : categoryBg,
                      color: isPast ? "var(--text-muted)" : categoryColor,
                      border: `1px solid ${isPast ? "var(--border)" : `${categoryColor}28`}`,
                      padding: "3px 8px", borderRadius: "var(--radius-full)",
                    }}>
                      {ex.category}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>
                    <Calendar size={12} />
                    {exDate.toLocaleDateString("pl-PL")}
                    {isPast && " (miniony)"}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{ex.description}</p>
              </div>
            </Card>
          );
        })}
        
        {allExams.length === 0 && (
          <Card>
            <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)" }}>
              <FileText size={40} opacity={0.3} style={{ display: "block", margin: "0 auto 10px" }} />
              <p style={{ fontWeight: 700, marginBottom: 6, color: "var(--text-primary)" }}>Brak sprawdzianów</p>
              <p style={{ fontSize: "0.85rem" }}>Brak zaplanowanych testów dla Twojej klasy.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
