import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import {
  schedule, classes, subjects, users, groupStudents,
  homework, exams, lessonTopics, attendance, remarks,
  gradeColumns, grades, bellTimes, classes as classesTable
} from "@/db/schema";
import { eq, and, inArray, asc } from "drizzle-orm";
import LessonPanel from "@/components/teacher/LessonPanel";
import Link from "next/link";
import { ChevronLeft, Clock } from "lucide-react";

export default async function TeacherLessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ scheduleId: string }>;
  searchParams: Promise<{ date?: string }>;
}) {
  const session = await auth();
  if (!session?.user || (session.user as any).role === "student") redirect("/dashboard");

  const resolvedParams = await params;
  const resolvedSearch = await searchParams;
  const scheduleId = parseInt(resolvedParams.scheduleId);
  const dateStr = resolvedSearch.date || new Date().toISOString().split("T")[0];
  const teacherId = parseInt((session.user as any).id);
  const teacherRole = (session.user as any).role as string;

  // ── Lesson record ──
  const [lessonRecord] = await db.select().from(schedule).where(eq(schedule.id, scheduleId));
  if (!lessonRecord) return <div style={{ padding: 40 }}>Nie znaleziono lekcji.</div>;

  // ── Subject & Class ──
  const [sub] = await db.select().from(subjects).where(eq(subjects.id, lessonRecord.subjectId));
  const subjectName = sub?.name || "Nieznany przedmiot";

  const [cls] = await db.select().from(classesTable).where(eq(classesTable.id, lessonRecord.classId!));
  const className = cls?.name || "";
  const isSupervisor = cls?.supervisorId === teacherId || teacherRole === "admin";

  // ── Students ──
  let studentsList: any[] = [];
  if (lessonRecord.classId) {
    const classUsers = await db.select().from(users).where(eq(users.classId, lessonRecord.classId));
    if (lessonRecord.groupId) {
      const groupRels = await db.select().from(groupStudents).where(eq(groupStudents.groupId, lessonRecord.groupId));
      const groupUserIds = groupRels.map(r => r.studentId);
      studentsList = classUsers.filter(u => groupUserIds.includes(u.id));
    } else {
      studentsList = classUsers;
    }
  }
  const studentIds = studentsList.map(s => s.id);

  // ── Topic for today ──
  const [topicRec] = await db.select().from(lessonTopics)
    .where(and(eq(lessonTopics.scheduleId, scheduleId), eq(lessonTopics.date, dateStr)));
  const topicStr = topicRec?.topic || "";

  // ── Topic history (all dates for this scheduleId) ──
  const allTopics = await db.select().from(lessonTopics)
    .where(eq(lessonTopics.scheduleId, scheduleId))
    .orderBy(asc(lessonTopics.date));

  // ── Attendance ──
  const currentAttendance = studentIds.length > 0
    ? await db.select().from(attendance).where(
        and(
          inArray(attendance.studentId, studentIds),
          eq(attendance.subjectId, lessonRecord.subjectId),
          eq(attendance.date, dateStr)
        )
      )
    : [];

  // ── Grade columns + grades ──
  const cols = lessonRecord.classId
    ? await db.select().from(gradeColumns).where(
        and(eq(gradeColumns.classId, lessonRecord.classId), eq(gradeColumns.subjectId, lessonRecord.subjectId))
      )
    : [];
  const colIds = cols.map(c => c.id);
  const studentGrades = colIds.length > 0 && studentIds.length > 0
    ? await db.select().from(grades).where(and(inArray(grades.columnId, colIds), inArray(grades.studentId, studentIds)))
    : [];

  // ── Remarks ──
  const studentRemarks = studentIds.length > 0
    ? await db.select().from(remarks).where(inArray(remarks.studentId, studentIds))
    : [];

  // ── Exams + Homework ──
  const hws = lessonRecord.classId
    ? await db.select().from(homework).where(and(eq(homework.classId, lessonRecord.classId), eq(homework.subjectId, lessonRecord.subjectId)))
    : [];
  const exs = lessonRecord.classId
    ? await db.select().from(exams).where(and(eq(exams.classId, lessonRecord.classId), eq(exams.subjectId, lessonRecord.subjectId)))
    : [];

  // ── Bell time for this lesson ──
  const [bell] = await db.select().from(bellTimes).where(eq(bellTimes.lessonNumber, lessonRecord.lessonNumber));

  const lessonData = {
    id: lessonRecord.id,
    classId: lessonRecord.classId,
    subjectId: lessonRecord.subjectId,
    subjectName,
    className,
    lessonNumber: lessonRecord.lessonNumber,
    room: lessonRecord.room,
    bellStart: bell?.startTime,
    bellEnd: bell?.endTime,
    topic: topicStr,
    topicHistory: allTopics,
    date: dateStr,
    teacherId,
    isSupervisor,
    students: studentsList.map(s => ({
      id: s.id,
      name: s.name,
      surname: s.surname,
      baseBehaviorPoints: s.baseBehaviorPoints ?? 100,
    })),
    initialAttendance: currentAttendance.map(a => ({ studentId: a.studentId, status: a.status })),
    gradeColumns: cols,
    grades: studentGrades,
    remarks: studentRemarks,
    homework: hws,
    exams: exs,
  };

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <Link href="/dashboard/teacher" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent)", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
          <ChevronLeft size={16} /> Pulpit
        </Link>
        <span style={{ color: "var(--text-muted)" }}>›</span>
        <span style={{ fontWeight: 600, color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          {subjectName} · {className} · {dateStr}
          {bell && (
            <span style={{ marginLeft: 8, fontSize: "0.8rem", color: "var(--text-muted)" }}>
              <Clock size={12} style={{ display: "inline", marginRight: 3 }} />
              {bell.startTime}–{bell.endTime}
            </span>
          )}
        </span>
      </div>

      <LessonPanel lesson={lessonData} />
    </div>
  );
}
