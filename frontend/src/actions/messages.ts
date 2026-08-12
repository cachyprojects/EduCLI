"use server";

import { db } from "@/db";
import { messages } from "@/db/schema";
import { auth } from "@/auth";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { sendSystemNotification } from "./push";

import { z } from "zod";

const sendMessageSchema = z.object({
  receiverIds: z.array(z.number().int().positive()).min(1),
  subject: z.string().min(1).max(255),
  content: z.string().min(1).max(5000),
  parentId: z.number().int().positive().nullable().optional(),
});

export async function sendMessage(receiverIdsRaw: number[], subjectRaw: string, contentRaw: string, parentIdRaw: number | null = null) {
  const { receiverIds, subject, content, parentId } = sendMessageSchema.parse({
    receiverIds: receiverIdsRaw,
    subject: subjectRaw,
    content: contentRaw,
    parentId: parentIdRaw,
  });

  const session = await auth();
  if (!session?.user) throw new Error("Brak dostępu");

  const senderId = Number(session.user.id);
  const senderName = session.user.name || "Ktoś";
  const date = new Date().toISOString();

  const values = receiverIds.map(rid => ({
    senderId,
    receiverId: rid,
    subject,
    content,
    parentId: parentId ?? null,
    createdAt: date,
    isRead: 0,
  }));

  if (values.length > 0) {
    await db.insert(messages).values(values);
    for (const rid of receiverIds) {
      sendSystemNotification(rid, "Nowa wiadomość", `Otrzymałeś wiadomość od ${senderName}`, "notifyMessages").catch(e => console.error(e));
    }
  }

  revalidatePath("/dashboard/messages");
}

export async function markAsRead(messageId: number) {
  const session = await auth();
  if (!session?.user) throw new Error("Brak sesji");

  await db.update(messages)
    .set({ isRead: 1 })
    .where(
      and(
        eq(messages.id, messageId),
        eq(messages.receiverId, parseInt((session.user as any).id))
      )
    );

  revalidatePath("/dashboard/messages");
}
