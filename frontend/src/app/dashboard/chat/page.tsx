import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getClassChatData } from "@/actions/classChat";
import ClassChatClient from "@/components/ClassChatClient";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function ClassChatPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = parseInt((session.user as any).id ?? "1");
  const userArr = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const currentUser = userArr[0];
  const classId = currentUser?.classId || 1;

  const chatData = await getClassChatData(classId);

  return (
    <ClassChatClient
      classId={classId}
      user={session.user}
      initialMessages={chatData.messages}
      initialPolls={chatData.polls}
    />
  );
}
