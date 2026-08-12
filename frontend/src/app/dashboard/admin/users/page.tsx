import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, classes } from "@/db/schema";
import Card from "@/components/ui/Card";
import UsersManagePanel from "@/components/admin/UsersManagePanel";
import PermissionsForm from "@/components/admin/PermissionsForm";
import { Shield } from "lucide-react";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  
  const userRole = (session.user as any).role;
  const userPerms = (session.user as any).permissions || [];
  
  const isAdmin = userRole === "admin" || userPerms.includes("MANAGE_USERS");
  if (!isAdmin) redirect("/dashboard");

  const allUsers = await db.select().from(users);
  const allClasses = await db.select().from(classes);

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card delay={0}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: "rgba(239,68,68,0.1)", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Shield size={22} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: 700 }}>Zarządzanie Użytkownikami</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              Dodawaj, usuwaj konta i resetuj hasła użytkowników.
            </p>
          </div>
        </div>
      </Card>

      <Card delay={0.1}>
        <UsersManagePanel users={allUsers} classes={allClasses} />
      </Card>

      <h2 style={{ fontSize: "1.2rem", fontWeight: 700, marginTop: 24, marginBottom: -8 }}>Uprawnienia kont (Role specjalne)</h2>
      
      <div style={{ display: "grid", gap: 16 }}>
        {allUsers.map((u, i) => (
          <Card key={u.id} delay={0.2 + i * 0.05}>
            <PermissionsForm user={u} />
          </Card>
        ))}
      </div>
    </div>
  );
}
