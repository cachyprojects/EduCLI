import React from 'react';
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { schedule, classes, subjects, users, bellTimes, holidays, groups, groupStudents, scheduleChanges, classEvents } from "@/db/schema";
import { eq, inArray, or } from "drizzle-orm";
import ScheduleClient from "./ScheduleClient";

export default async function SchedulePage({ searchParams }: { searchParams: Promise<{ weekOffset?: string; date?: string }> }) {
  const session = await auth();
  const resolvedParams = await searchParams;
  if (!session?.user) redirect("/login");
  
  const user = session.user as any;
  let mySchedule: any[] = [];
  let userGroupIds: number[] = [];
  
  const allSubjects = await db.select().from(subjects);
  const allClasses = await db.select().from(classes);
  const allTeachers = await db.select().from(users).where(eq(users.role, "teacher"));
  const allAdmins = await db.select().from(users).where(eq(users.role, "admin"));
  const teachers = [...allTeachers, ...allAdmins].filter((v,i,a)=>a.findIndex(t=>(t.id === v.id))===i);

  const allBells = await db.select().from(bellTimes);
  const allHolidays = await db.select().from(holidays);
  const allGroups = await db.select().from(groups);
  const allChanges = await db.select().from(scheduleChanges);

  if (user.role === "student") {
    const userRecord = await db.select().from(users).where(eq(users.id, parseInt(user.id))).limit(1);
    const classId = userRecord[0]?.classId;
    if (classId) {
      const myGroupRows = await db.select().from(groupStudents).where(eq(groupStudents.studentId, parseInt(user.id)));
      userGroupIds = myGroupRows.map(g => g.groupId);
      
      const rawSchedule = await db.select().from(schedule).where(eq(schedule.classId, classId));
      mySchedule = rawSchedule.filter(s => s.groupId === null || userGroupIds.includes(s.groupId));
    }
  } else if (user.role === "teacher" || user.role === "admin") {
    mySchedule = await db.select().from(schedule).where(eq(schedule.teacherId, parseInt(user.id)));
  }

  const days = ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek"];
  
  const weekOffset = parseInt(resolvedParams.weekOffset || "0") || 0;
  let today = new Date();
  
  if (resolvedParams.date) {
    today = new Date(resolvedParams.date);
  }

  // Calculate dates for the current week (Monday to Friday)
  const currentDayOfWeek = today.getDay(); // 0 is Sunday, 1 is Monday...
  const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() + mondayOffset + (weekOffset * 7));
  
  const weekDates = days.map((_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d.toISOString().split("T")[0]; // YYYY-MM-DD
  });

  // Fetch class events for the user's class (if student) or for all classes in schedule (if teacher)
  const classIdsInSchedule = [...new Set(mySchedule.map(s => s.classId))];
  const allClassEvents = classIdsInSchedule.length > 0 ? await db.select().from(classEvents).where(inArray(classEvents.classId, classIdsInSchedule)) : [];

  return (
    <ScheduleClient
      days={days}
      weekDates={weekDates}
      allHolidays={allHolidays}
      mySchedule={mySchedule}
      weekOffset={weekOffset}
      currentDayOfWeek={currentDayOfWeek}
      user={user}
      allSubjects={allSubjects}
      teachers={teachers}
      allGroups={allGroups}
      allBells={allBells}
      allClasses={allClasses}
      allChanges={allChanges}
      allClassEvents={allClassEvents}
      resolvedParamsDate={resolvedParams.date}
    />
  );
}
