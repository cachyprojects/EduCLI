import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { schedule, classes, users } from "@/db/schema";
import { eq } from "drizzle-orm";
import Card from "@/components/ui/Card";
import Link from "next/link";
import { Users } from "lucide-react";
import DemoDataControls from "@/components/admin/DemoDataControls";

export default async function TeacherClassesPage() {
  const session = await auth();
  if (!session?.user || !["teacher", "admin"].includes((session.user as any).role)) redirect("/login");

  const teacherId = parseInt((session.user as any).id);

  // Find schedule taught by teacher
  const teacherSchedule = await db.select().from(schedule).where(eq(schedule.teacherId, teacherId));

  const allClasses = await db.select().from(classes);
  const allUsers = await db.select().from(users);
  const studentsList = allUsers.filter(u => u.role === "student");
  
  // Sort classes: supervisor classes first
  const sortedClasses = allClasses.sort((a, b) => {
    if (a.supervisorId === teacherId && b.supervisorId !== teacherId) return -1;
    if (a.supervisorId !== teacherId && b.supervisorId === teacherId) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 8px 0" }}>Wszystkie Oddziały Szkolne</h1>
          <p style={{ color: "var(--text-secondary)", margin: 0 }}>Dostęp do wszystkich klas w szkole (przeglądanie, oceny, frekwencja).</p>
        </div>

        <DemoDataControls />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
        {sortedClasses.map(cls => {
          const classStudents = studentsList.filter(s => s.classId === cls.id).length;
          const classSubjects = new Set(teacherSchedule.filter(s => s.classId === cls.id).map(s => s.subjectId)).size;
          
          return (
          <Link href={`/dashboard/teacher/classes/${cls.id}`} key={cls.id} style={{ textDecoration: "none", color: "inherit" }}>
            <Card hoverable style={{ display: "flex", alignItems: "center", gap: 16, padding: 24, transition: "transform 0.2s", border: cls.supervisorId === teacherId ? "1px solid rgba(245,158,11,0.5)" : undefined }}>
              <div style={{ width: 48, height: 48, borderRadius: "50%", background: cls.supervisorId === teacherId ? "rgba(245,158,11,0.15)" : "rgba(168,85,247,0.1)", color: cls.supervisorId === teacherId ? "var(--warning)" : "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Users size={24} />
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <h3 style={{ margin: 0, fontSize: "1.25rem", fontWeight: 700 }}>
                    Klasa {cls.name}
                  </h3>
                  {cls.supervisorId === teacherId && (
                    <span style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.05em", background: "var(--warning)", color: "#000", padding: "2px 8px", borderRadius: 12, fontWeight: 800 }}>
                      Wychowawca
                    </span>
                  )}
                </div>
                <p style={{ margin: 0, color: "var(--text-secondary)", fontSize: "0.85rem", fontWeight: 500 }}>
                  {classStudents} {classStudents === 1 ? 'uczeń' : (classStudents % 10 >= 2 && classStudents % 10 <= 4 && (classStudents % 100 < 10 || classStudents % 100 >= 20)) ? 'uczniowie' : 'uczniów'} · {classSubjects} {classSubjects === 1 ? 'przedmiot' : (classSubjects % 10 >= 2 && classSubjects % 10 <= 4 && (classSubjects % 100 < 10 || classSubjects % 100 >= 20)) ? 'przedmioty' : 'przedmiotów'}
                </p>
              </div>
            </Card>
          </Link>
        )})}
        {sortedClasses.length === 0 && (
          <p style={{ color: "var(--text-muted)" }}>Brak zarejestrowanych klas w systemie.</p>
        )}
      </div>
    </div>
  );
}
