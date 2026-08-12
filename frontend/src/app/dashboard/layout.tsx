import { auth } from "@/auth";
import { redirect } from "next/navigation";
import DashboardNav from "@/components/DashboardNav";
import GlobalSearch from "@/components/GlobalSearch";
import KeyboardManager from "@/components/KeyboardManager";
import { getNavNotifications } from "@/actions/notifications";
import DashboardLayoutClient from "@/components/DashboardLayoutClient";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = parseInt((session.user as any).id ?? "1");
  const role   = (session.user as any).role ?? "student";
  const isTeacher = ["teacher", "admin"].includes(role);

  const notifications = await getNavNotifications(userId, role);

  return (
    <DashboardLayoutClient
      sidebar={<DashboardNav isTeacher={isTeacher} user={session.user as any} notifications={notifications} />}
      mobileNav={<DashboardNav isTeacher={isTeacher} user={session.user as any} mobile />}
    >
      {children}
    </DashboardLayoutClient>
  );
}
