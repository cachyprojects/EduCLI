"use server";

import { db } from "@/db";
import { exams } from "@/db/schema";
import { auth } from "@/auth";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { sendSystemNotification } from "./push";
import { users } from "@/db/schema";

export async function addExam(subjectId: number, classId: number, category: string, description: string, date: string) {
  const session = await auth();
  if ((session?.user as any)?.role === "student") throw new Error("Brak uprawnień");

  await db.insert(exams).values({
    subjectId,
    classId,
    category,
    description,
    date,
  });

  const students = await db.select().from(users).where(eq(users.classId, classId));
  for (const s of students) {
    sendSystemNotification(s.id, `Nowy ${category.toLowerCase()}`, description, "notifyExams").catch(e => console.error(e));
  }

  revalidatePath("/dashboard/teacher", "layout");
  revalidatePath("/dashboard/exams");
}

export async function getExamsForSubject(subjectId: number) {
  const session = await auth();
  if (!session?.user) throw new Error("Brak sesji");

  return db.select().from(exams).where(eq(exams.subjectId, subjectId));
}

export async function deleteExam(id: number) {
  const session = await auth();
  if ((session?.user as any)?.role === "student") throw new Error("Brak uprawnień");

  await db.delete(exams).where(eq(exams.id, id));
  revalidatePath("/dashboard/teacher", "layout");
  revalidatePath("/dashboard/exams");
}
