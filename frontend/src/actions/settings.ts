"use server";

import { apiClient } from "@/lib/apiClient";
import { auth } from "../auth";
import { revalidatePath } from "next/cache";

export async function getUserSettings() {
  const session = await auth();
  if (!session?.user || !(session.user as any).id) return null;
  const userId = parseInt((session.user as any).id);

  try {
    const res = await apiClient(`/settings/user/${userId}`);
    return {
      ...res,
      name: session.user.name,
    };
  } catch (e) {
    return {
      userId,
      theme: "system",
      notifyGrades: 1,
      notifyExams: 1,
      notifyHomework: 1,
      notifyAttendance: 1,
      notifySchedule: 1,
      notifyMessages: 1,
      notifyRemarks: 1,
      accentColor: "emerald",
      soundsEnabled: 0,
    };
  }
}

export async function updateUserSettings(data: any) {
  const session = await auth();
  if (!session?.user || !(session.user as any).id) throw new Error("Unauthorized");
  const userId = parseInt((session.user as any).id);

  const res = await apiClient(`/settings/user/${userId}`, {
    method: "PUT",
    body: JSON.stringify(data),
  });

  revalidatePath("/", "layout");
  return res;
}
