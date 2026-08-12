"use server";

import { db } from "@/db";
import { classMessages, classPolls, classPollVotes, users } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function getClassChatData(classId: number) {
  const messages = await db
    .select({
      id: classMessages.id,
      content: classMessages.content,
      createdAt: classMessages.createdAt,
      senderId: classMessages.senderId,
      senderName: users.name,
      senderRole: users.role,
      senderInitials: users.initials,
      senderAvatar: users.avatarBase64,
    })
    .from(classMessages)
    .innerJoin(users, eq(classMessages.senderId, users.id))
    .where(eq(classMessages.classId, classId))
    .orderBy(desc(classMessages.createdAt))
    .limit(50);

  const polls = await db
    .select()
    .from(classPolls)
    .where(eq(classPolls.classId, classId))
    .orderBy(desc(classPolls.createdAt))
    .limit(5);

  const pollsWithVotes = await Promise.all(
    polls.map(async (p) => {
      const votes = await db
        .select()
        .from(classPollVotes)
        .where(eq(classPollVotes.pollId, p.id));
      
      const author = await db.select({ name: users.name }).from(users).where(eq(users.id, p.authorId)).limit(1);

      return {
        ...p,
        authorName: author[0]?.name || "Nauczyciel/Uczeń",
        options: JSON.parse(p.optionsJson),
        votes,
      };
    })
  );

  return {
    messages: messages.reverse(),
    polls: pollsWithVotes,
  };
}

export async function sendClassChatMessage(classId: number, senderId: number, content: string) {
  if (!content.trim()) return;
  await db.insert(classMessages).values({
    classId,
    senderId,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  });
  revalidatePath("/dashboard/chat");
}

export async function createClassPoll(classId: number, authorId: number, question: string, options: string[]) {
  if (!question.trim() || options.length < 2) return;
  await db.insert(classPolls).values({
    classId,
    authorId,
    question: question.trim(),
    optionsJson: JSON.stringify(options.map((o) => o.trim())),
    createdAt: new Date().toISOString(),
  });
  revalidatePath("/dashboard/chat");
}

export async function voteOnClassPoll(pollId: number, userId: number, optionIndex: number) {
  const existing = await db
    .select()
    .from(classPollVotes)
    .where(and(eq(classPollVotes.pollId, pollId), eq(classPollVotes.userId, userId)))
    .limit(1);

  if (existing.length > 0) {
    await db
      .update(classPollVotes)
      .set({ optionIndex, votedAt: new Date().toISOString() })
      .where(eq(classPollVotes.id, existing[0].id));
  } else {
    await db.insert(classPollVotes).values({
      pollId,
      userId,
      optionIndex,
      votedAt: new Date().toISOString(),
    });
  }
  revalidatePath("/dashboard/chat");
}
