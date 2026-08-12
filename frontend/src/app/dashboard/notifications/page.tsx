import { auth } from "@/auth";
import { db } from "@/db";
import { appNotifications } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import Card from "@/components/ui/Card";
import { Bell, CheckCircle } from "lucide-react";
import { revalidatePath } from "next/cache";

async function markAllAsRead(userId: number) {
  "use server";
  await db.update(appNotifications).set({ isRead: 1 }).where(eq(appNotifications.userId, userId));
  revalidatePath("/dashboard/notifications");
  revalidatePath("/", "layout");
}

export default async function NotificationsPage() {
  const session = await auth();
  if (!session?.user || !(session.user as any).id) return null;
  const userId = parseInt((session.user as any).id);

  const notifs = await db
    .select()
    .from(appNotifications)
    .where(eq(appNotifications.userId, userId))
    .orderBy(desc(appNotifications.createdAt))
    .limit(50);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="icon-box icon-box-yellow" style={{ width: 52, height: 52 }}>
              <Bell size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>
                Centrum Powiadomień
              </h1>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
                Pełna historia Twoich powiadomień
              </p>
            </div>
          </div>
          
          <form action={async () => {
            "use server";
            await markAllAsRead(userId);
          }}>
            <button 
              type="submit"
              style={{
                display: "flex", alignItems: "center", gap: 8,
                padding: "8px 16px", borderRadius: "var(--radius-sm)",
                background: "var(--overlay-light)", border: "1px solid var(--border)",
                color: "var(--text-primary)", fontWeight: 600, fontSize: "0.85rem",
                cursor: "pointer", transition: "all var(--transition)"
              }}
            >
              <CheckCircle size={16} /> Oznacz wszystkie jako przeczytane
            </button>
          </form>
        </div>
      </Card>

      <Card delay={0.05} style={{ padding: 0, overflow: "hidden" }}>
        {notifs.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--text-muted)" }}>
            Brak powiadomień. Jesteś na bieżąco!
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {notifs.map((n, idx) => (
              <div 
                key={n.id}
                style={{
                  padding: "16px 20px",
                  display: "flex", gap: 16, alignItems: "flex-start",
                  borderBottom: idx < notifs.length - 1 ? "1px solid var(--border)" : "none",
                  background: n.isRead === 0 ? "rgba(99,102,241,0.06)" : "transparent",
                }}
              >
                <div style={{
                  width: 10, height: 10, borderRadius: "50%",
                  background: n.isRead === 0 ? "var(--accent)" : "transparent",
                  marginTop: 6, flexShrink: 0
                }} />
                <div>
                  <h3 style={{ fontSize: "0.95rem", fontWeight: 700, margin: "0 0 4px 0", color: n.isRead === 0 ? "var(--text-primary)" : "var(--text-secondary)" }}>
                    {n.title}
                  </h3>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: "0 0 6px 0" }}>
                    {n.content}
                  </p>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    {new Date(n.createdAt).toLocaleString("pl-PL")}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
