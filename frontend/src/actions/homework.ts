"use server";

import { db } from "@/db";
import { homework, schedule } from "@/db/schema";
import { auth } from "@/auth";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { sendSystemNotification } from "./push";
import { users } from "@/db/schema";

export async function addHomework(subjectId: number, classId: number, description: string, dueDate: string) {
  const session = await auth();
  if ((session?.user as any)?.role === "student") throw new Error("Brak uprawnień");

  await db.insert(homework).values({
    subjectId,
    classId,
    description,
    dueDate,
    dateAssigned: new Date().toISOString(),
  });

  const students = await db.select().from(users).where(eq(users.classId, classId));
  for (const s of students) {
    sendSystemNotification(s.id, "Nowe zadanie domowe", description, "notifyHomework").catch(e => console.error(e));
  }

  revalidatePath("/dashboard/teacher", "layout");
  revalidatePath("/dashboard/homework");
}

export async function getHomeworkForSubject(subjectId: number) {
  const session = await auth();
  if (!session?.user) throw new Error("Brak sesji");

  return db.select().from(homework).where(eq(homework.subjectId, subjectId));
}

export async function deleteHomework(id: number) {
  const session = await auth();
  if ((session?.user as any)?.role === "student") throw new Error("Brak uprawnień");

  await db.delete(homework).where(eq(homework.id, id));
  revalidatePath("/dashboard/teacher", "layout");
  revalidatePath("/dashboard/homework");
}
