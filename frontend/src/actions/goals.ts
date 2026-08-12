"use server";

import { db } from "@/db";
import { goals } from "@/db/schema";
import { auth } from "@/auth";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const setGoalSchema = z.object({
  subjectId: z.number().int().positive(),
  targetAvg: z.string().min(1).max(10),
});

export async function setGoal(subjectIdRaw: number, targetAvgRaw: string) {
  const { subjectId, targetAvg } = setGoalSchema.parse({
    subjectId: subjectIdRaw,
    targetAvg: targetAvgRaw,
  });

  const session = await auth();
  if (!session?.user) throw new Error("Brak dostępu");

  const userId = Number(session.user.id);

  const existing = await db.select().from(goals).where(and(eq(goals.userId, userId), eq(goals.subjectId, subjectId)));
  
  if (targetAvg === "") {
    if (existing.length > 0) await db.delete(goals).where(eq(goals.id, existing[0].id));
  } else {
    if (existing.length > 0) {
      await db.update(goals).set({ targetAvg }).where(eq(goals.id, existing[0].id));
    } else {
      await db.insert(goals).values({
        userId,
        subjectId,
        targetAvg,
      });
    }
  }

  revalidatePath("/dashboard/grades");
}
