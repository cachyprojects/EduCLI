import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, subjects, schedule, gradeColumns, grades, remarks, attendance, exams, homework, classes } from "@/db/schema";
import { eq, and, inArray } from "drizzle-orm";
import ClassPanel from "@/components/teacher/ClassPanel";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function TeacherClassPage({ params }: { params: Promise<{ classId: string }> }) {
  const session = await auth();
  if (!session?.user || !["teacher", "admin"].includes((session.user as any).role)) redirect("/login");

  const { classId: rawClassId } = await params;
  const classId = parseInt(rawClassId);
  const teacherId = parseInt((session.user as any).id);

  const cls = await db.select().from(classes).where(eq(classes.id, classId)).limit(1);
  if (!cls[0]) return <div>Klasa nie znaleziona</div>;

  // Schedule taught by this teacher in this class
  const teacherSchedule = await db.select().from(schedule).where(and(eq(schedule.teacherId, teacherId), eq(schedule.classId, classId)));
  let subjectIds: number[] = Array.from(new Set(teacherSchedule.map(s => Number(s.subjectId))));

  let allSubjects: any[] = [];
  if (subjectIds.length > 0) {
    allSubjects = await db.select().from(subjects).where(inArray(subjects.id, subjectIds));
  } else {
    // If teacher doesn't teach this class directly, allow full access to all subjects in the school
    allSubjects = await db.select().from(subjects);
    subjectIds = allSubjects.map(s => Number(s.id));
  }

  // Fetch students
  const studentsList = await db.select().from(users).where(eq(users.classId, classId));
  const studentIds: number[] = studentsList.map(s => Number(s.id));

  // Fetch grade columns
  const cols = subjectIds.length > 0
    ? await db.select().from(gradeColumns).where(and(eq(gradeColumns.classId, classId), inArray(gradeColumns.subjectId, subjectIds)))
    : [];
  const colIds: number[] = cols.map(c => Number(c.id));

  // Fetch grades
  const studentGrades = colIds.length > 0 && studentIds.length > 0
    ? await db.select().from(grades).where(and(inArray(grades.columnId, colIds), inArray(grades.studentId, studentIds)))
    : [];

  // Fetch attendance
  const att = studentIds.length > 0 && subjectIds.length > 0
    ? await db.select().from(attendance).where(and(inArray(attendance.studentId, studentIds), inArray(attendance.subjectId, subjectIds)))
    : [];

  // Fetch remarks
  const studentRemarks = studentIds.length > 0 
    ? await db.select().from(remarks).where(inArray(remarks.studentId, studentIds))
    : [];

  // Fetch exams and homework
  const ex = subjectIds.length > 0
    ? await db.select().from(exams).where(and(eq(exams.classId, classId), inArray(exams.subjectId, subjectIds)))
    : [];
  const hw = subjectIds.length > 0
    ? await db.select().from(homework).where(and(eq(homework.classId, classId), inArray(homework.subjectId, subjectIds)))
    : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Link href="/dashboard/teacher/classes" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "var(--accent)", textDecoration: "none", fontWeight: 600 }}>
        <ArrowLeft size={16} /> Powrót do Oddziałów
      </Link>
      
      <h1 style={{ margin: 0, fontSize: "2rem", fontWeight: 700 }}>Oddział: {cls[0].name}</h1>
      
      <ClassPanel 
        classId={classId}
        teacherId={teacherId}
        students={studentsList}
        subjects={allSubjects}
        gradeColumns={cols}
        grades={studentGrades}
        attendance={att}
        remarks={studentRemarks}
        exams={ex}
        homework={hw}
        scheduleForClass={teacherSchedule}
      />
    </div>
  );
}
