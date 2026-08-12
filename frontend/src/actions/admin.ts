"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";

export async function updateUserPermissions(userId: number, role: string, permissions: string[]) {
  const res = await apiClient(`/users/${userId}/permissions`, {
    method: "PUT",
    body: JSON.stringify({ role, permissions }),
  });
  revalidatePath("/dashboard/admin/users");
  return res;
}
