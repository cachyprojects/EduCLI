import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, messages } from "@/db/schema";
import MessagePanel from "@/components/MessagePanel";
import { eq, desc } from "drizzle-orm";
import Card from "@/components/ui/Card";
import { MessageSquare } from "lucide-react";

export default async function MessagesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  
  const currentUserId = parseInt((session.user as any).id);

  const allUsers = await db.select().from(users);
  
  const inbox = await db.select()
    .from(messages)
    .where(eq(messages.receiverId, currentUserId))
    .orderBy(desc(messages.createdAt));

  const outbox = await db.select()
    .from(messages)
    .where(eq(messages.senderId, currentUserId))
    .orderBy(desc(messages.createdAt));

  const unreadCount = inbox.filter((m) => !m.isRead).length;

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <MessageSquare size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>
              Wiadomości
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
              Skrzynka odbiorcza i komunikacja w szkole
            </p>
          </div>
          {unreadCount > 0 && (
            <span style={{
              background: "var(--gradient-primary)",
              color: "#fff",
              fontWeight: 800,
              fontSize: "0.8rem",
              padding: "4px 12px",
              borderRadius: "var(--radius-full)",
              boxShadow: "var(--shadow-accent)",
            }}>
              {unreadCount} nowych
            </span>
          )}
        </div>
      </Card>

      {/* MessagePanel — standalone, no extra Card wrapper */}
      <MessagePanel
        users={allUsers.filter((u) => u.id !== currentUserId)}
        inbox={inbox}
        outbox={outbox}
      />
    </div>
  );
}
