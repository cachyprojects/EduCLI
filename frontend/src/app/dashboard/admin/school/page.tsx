import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { classes, subjects, users, bellTimes, holidays, groups, groupStudents } from "@/db/schema";
import Card from "@/components/ui/Card";
import { ClassForm, SubjectForm } from "@/components/admin/SchoolForms";
import { BellTimesForm, HolidaysForm } from "@/components/admin/BellHolidaysForms";
import { Building2 } from "lucide-react";
import { eq } from "drizzle-orm";

export default async function AdminSchoolPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  
  const userRole = (session.user as any).role;
  const userPerms = (session.user as any).permissions || [];
  
  const isAdmin = userRole === "admin" || userPerms.includes("MANAGE_USERS");
  if (!isAdmin) redirect("/dashboard");

  const allClasses = await db.select().from(classes);
  const allSubjects = await db.select().from(subjects);
  
  // Nauczyciele to ci, którzy mają rolę 'teacher' lub 'admin', ew. uprawnienia
  const allTeachers = await db.select().from(users).where(eq(users.role, "teacher"));
  const allAdmins = await db.select().from(users).where(eq(users.role, "admin"));
  const teacherOptions = [...allTeachers, ...allAdmins].filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i);

  const students = await db.select().from(users).where(eq(users.role, "student"));
  
  const allBells = await db.select().from(bellTimes);
  const allHolidays = await db.select().from(holidays);
  const allGroups = await db.select().from(groups);
  const allGroupStudents = await db.select().from(groupStudents);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card delay={0}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: "rgba(16,185,129,0.1)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Building2 size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: 700 }}>Zarządzanie Szkołą</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              Zarządzaj klasami (oddziałami) oraz przedmiotami.
            </p>
          </div>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: 20 }}>
        <Card delay={0.1}>
          <ClassForm classes={allClasses} allStudents={students} classGroups={allGroups} groupStudents={allGroupStudents} teachers={teacherOptions} />
        </Card>
        
        <Card delay={0.15}>
          <SubjectForm subjects={allSubjects} />
        </Card>
        
        <Card delay={0.2} style={{ gridColumn: "1 / -1", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          <BellTimesForm bellTimes={allBells} />
          <HolidaysForm holidays={allHolidays} />
        </Card>
      </div>
    </div>
  );
}
