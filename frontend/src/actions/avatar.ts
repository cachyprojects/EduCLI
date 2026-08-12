"use server";

import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function uploadAvatar(base64: string) {
  const session = await auth();
  if (!session?.user || !(session.user as any).id) throw new Error("Unauthorized");
  const userId = parseInt((session.user as any).id);

  // basic validation
  if (!base64.startsWith("data:image/")) {
    throw new Error("Invalid image format");
  }

  await db.update(users).set({ avatarBase64: base64 }).where(eq(users.id, userId));
  revalidatePath("/", "layout");
  return true;
}
