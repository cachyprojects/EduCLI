import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { classes, subjects, schedule, users, groups, bellTimes } from "@/db/schema";
import Card from "@/components/ui/Card";
import ScheduleForm from "@/components/admin/ScheduleForm";
import { Calendar } from "lucide-react";
import { eq } from "drizzle-orm";

export default async function AdminSchedulePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  
  const userRole = (session.user as any).role;
  const userPerms = (session.user as any).permissions || [];
  
  const canEdit = userRole === "admin" || userPerms.includes("EDIT_SCHEDULE");
  if (!canEdit) redirect("/dashboard");

  const allClasses = await db.select().from(classes);
  const allSubjects = await db.select().from(subjects);
  const allSchedule = await db.select().from(schedule);
  const allTeachers = await db.select().from(users).where(eq(users.role, "teacher"));
  const allAdmins = await db.select().from(users).where(eq(users.role, "admin"));
  const teacherOptions = [...allTeachers, ...allAdmins].filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i);

  const allGroups = await db.select().from(groups);
  const allBellTimes = await db.select().from(bellTimes);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card delay={0}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: "rgba(0,122,255,0.1)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Calendar size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: 700 }}>Plan Lekcji</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              Zarządzaj planem zajęć dla poszczególnych klas.
            </p>
          </div>
        </div>
      </Card>

      <Card delay={0.1}>
        <ScheduleForm 
          classes={allClasses} 
          subjects={allSubjects} 
          initialSchedule={allSchedule} 
          teacherOptions={teacherOptions}
          groups={allGroups}
          bellTimes={allBellTimes}
        />
      </Card>
    </div>
  );
}
