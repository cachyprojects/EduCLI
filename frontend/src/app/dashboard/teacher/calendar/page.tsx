import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { classes, subjects, users, schedule } from "@/db/schema";
import ClassCalendarClient from "@/components/teacher/ClassCalendarClient";
import { eq } from "drizzle-orm";

export default async function TeacherCalendarPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if ((session.user as any).role !== "teacher" && (session.user as any).role !== "admin") redirect("/dashboard");

  const allClasses = await db.select().from(classes);
  const allSubjects = await db.select().from(subjects);

  // We find which subjects this teacher teaches for which classes, just to give them quick context
  // But they can add homework/exams for any subject they teach to a class.
  const mySchedule = await db.select().from(schedule).where(eq(schedule.teacherId, parseInt((session.user as any).id)));
  const mySubjectIds = Array.from(new Set(mySchedule.map(s => s.subjectId)));
  const mySubjects = allSubjects.filter(s => mySubjectIds.includes(s.id));

  // If teacher has no schedule, allow all subjects just in case (or empty array depending on logic, let's just pass all subjects)
  const teacherSubjects = mySubjects.length > 0 ? mySubjects : allSubjects;

  return (
    <ClassCalendarClient 
      classes={allClasses} 
      subjects={teacherSubjects}
      allSubjects={allSubjects} 
    />
  );
}
