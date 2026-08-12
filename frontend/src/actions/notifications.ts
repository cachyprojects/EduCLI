"use server";

import { db } from "@/db";
import { messages, exams, users, classes, appNotifications } from "@/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export interface NavNotifications {
  unreadAppNotifs: number;
  unreadMessages: number;
  upcomingExams: number;
  total: number;
}

/**
 * Pobiera liczniki powiadomień do paska nawigacji:
 * – nieprzeczytane wiadomości
 * – nadchodzące sprawdziany (w ciągu 7 dni)
 */
export async function getNavNotifications(userId: number, role: string): Promise<NavNotifications> {
  // Nieprzeczytane wiadomości
  const unreadRows = await db
    .select()
    .from(messages)
    .where(and(eq(messages.receiverId, userId), eq(messages.isRead, 0)));

  const unreadMessages = unreadRows.length;

  
  // Nieprzeczytane z nowej tabeli
  const unreadNotifsRows = await db
    .select()
    .from(appNotifications)
    .where(and(eq(appNotifications.userId, userId), eq(appNotifications.isRead, 0)));
  const unreadAppNotifs = unreadNotifsRows.length;

  // Nadchodzące sprawdziany (student widzi swoje, teacher swoje klasy)
  let upcomingExams = 0;

  const today = new Date().toISOString().split("T")[0];
  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);
  const in7DaysStr = in7Days.toISOString().split("T")[0];

  if (role === "student") {
    const userRow = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const classId = userRow[0]?.classId;
    if (classId) {
      const rows = await db
        .select()
        .from(exams)
        .where(and(eq(exams.classId, classId), gte(exams.date, today), lte(exams.date, in7DaysStr)));
      upcomingExams = rows.length;
    }
  } else if (role === "teacher") {
    const cls = await db
      .select({ id: classes.id })
      .from(classes)
      .where(eq(classes.supervisorId, userId));
    if (cls.length > 0) {
      const rows = await db
        .select()
        .from(exams)
        .where(and(eq(exams.classId, cls[0].id), gte(exams.date, today), lte(exams.date, in7DaysStr)));
      upcomingExams = rows.length;
    }
  }

  return {
    unreadMessages,
    upcomingExams,
    unreadAppNotifs,
    total: unreadMessages + upcomingExams + unreadAppNotifs,
  };
}
