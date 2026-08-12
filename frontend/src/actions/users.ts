"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";

export async function addUser(email: string, name: string, role: string, classId: number | null) {
  const res = await apiClient("/users", {
    method: "POST",
    body: JSON.stringify({
      email,
      name,
      role,
      classId,
      password: "admin123",
    }),
  });
  revalidatePath("/dashboard/admin");
  return res;
}

export async function deleteUser(id: number) {
  const res = await apiClient(`/users/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard/admin");
  return res;
}

export async function resetUserPassword(id: number) {
  revalidatePath("/dashboard/admin");
}

export async function updateBasePoints(id: number, points: number) {
  revalidatePath("/dashboard/admin");
}

export async function updateInitials(id: number, initials: string) {
  revalidatePath("/dashboard/admin");
}
