import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { homework, subjects, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Card from "@/components/ui/Card";
import { BookType, Calendar, CheckCircle2 } from "lucide-react";

export default async function StudentHomeworkPage() {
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
            Ten widok jest przeznaczony dla uczniów. Aby zarządzać zadaniami domowymi, przejdź do <a href="/dashboard/teacher" style={{color: "var(--accent)"}}>Panelu {userRole === "admin" ? "Administratora" : "Nauczyciela"}</a>.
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
        <h1 style={{ fontSize: "2rem", fontWeight: 700 }}>Zadania Domowe</h1>
        <Card>Brak przypisanej klasy.</Card>
      </div>
    );
  }

  const allHomework = await db.select().from(homework).where(eq(homework.classId, classId)).orderBy(desc(homework.dueDate));
  const allSubjects = await db.select().from(subjects);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <BookType size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>Zadania Domowe</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>{allHomework.length} zadań do wykonania</p>
          </div>
        </div>
      </Card>

      <div style={{ display: "grid", gap: 14 }}>
        {allHomework.map((hw) => {
          const sub = allSubjects.find((s) => s.id === hw.subjectId);
          const dueDate = new Date(hw.dueDate);
          const isOverdue = dueDate < new Date();
          return (
            <Card key={hw.id} delay={0} style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
              <div
                className="icon-box"
                style={{
                  width: 46, height: 46,
                  background: isOverdue ? "rgba(248,113,113,0.1)" : "rgba(99,102,241,0.1)",
                  color: isOverdue ? "var(--danger)" : "var(--accent)",
                  flexShrink: 0,
                }}
              >
                <BookType size={20} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, gap: 10, flexWrap: "wrap" }}>
                  <h3 style={{ margin: 0, fontWeight: 700, fontSize: "1rem" }}>{sub?.name || "Nieznany"}</h3>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 5,
                    fontSize: "0.78rem",
                    color: isOverdue ? "var(--danger)" : "var(--text-muted)",
                    fontWeight: 600,
                    background: isOverdue ? "rgba(248,113,113,0.1)" : "var(--overlay-light)",
                    padding: "4px 10px",
                    borderRadius: "var(--radius-full)",
                    border: `1px solid ${isOverdue ? "rgba(248,113,113,0.2)" : "var(--border)"}`,
                  }}>
                    <Calendar size={12} />
                    {dueDate.toLocaleDateString("pl-PL")}
                    {isOverdue && " (po terminie)"}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{hw.description}</p>
                <p style={{ margin: "6px 0 0 0", fontSize: "0.72rem", color: "var(--text-muted)" }}>Zadano: {new Date(hw.dateAssigned).toLocaleDateString("pl-PL")}</p>
              </div>
            </Card>
          );
        })}
        
        {allHomework.length === 0 && (
          <Card>
            <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)" }}>
              <CheckCircle2 size={40} opacity={0.3} style={{ display: "block", margin: "0 auto 10px" }} />
              <p style={{ fontWeight: 700, marginBottom: 6, color: "var(--text-primary)" }}>Brak zadań domowych</p>
              <p style={{ fontSize: "0.85rem" }}>Dla Twojej klasy nie ma zadanych prac.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
