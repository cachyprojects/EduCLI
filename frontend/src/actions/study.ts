"use server";

import { db } from "@/db";
import { studySessions } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function recordStudySession(userId: number, durationMinutes: number, subjectName?: string) {
  await db.insert(studySessions).values({
    userId,
    durationMinutes,
    subjectName: subjectName || "Nauka Ogólna",
    createdAt: new Date().toISOString(),
  });
}

export async function getUserStudyData(userId: number) {
  const sessions = await db.select().from(studySessions).where(eq(studySessions.userId, userId));
  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  return {
    totalMinutes,
    sessionCount: sessions.length,
    recentSessions: sessions.slice(-5),
  };
}
