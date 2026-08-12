"use server";

import { db } from "@/db";
import { exams, homework, subjects } from "@/db/schema";
import { auth } from "@/auth";
import { eq, and, gte, lte } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function getClassCalendarData(classId: number) {
  const session = await auth();
  if (!session?.user) throw new Error("Brak sesji");

  const classExams = await db.select().from(exams).where(eq(exams.classId, classId));
  const classHomework = await db.select().from(homework).where(eq(homework.classId, classId));

  return { exams: classExams, homework: classHomework };
}
