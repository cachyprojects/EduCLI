"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";

export async function createAnnouncement(formData: FormData) {
  const title = formData.get("title") as string;
  const content = formData.get("content") as string;
  const classIdRaw = formData.get("classId") as string | null;

  const classIdNum = classIdRaw && classIdRaw.trim() !== "" ? parseInt(classIdRaw, 10) : null;

  const res = await apiClient("/announcements", {
    method: "POST",
    body: JSON.stringify({
      title,
      content,
      classId: classIdNum,
    }),
  });

  revalidatePath("/dashboard");
  return res;
}

export async function deleteAnnouncement(id: number) {
  const res = await apiClient(`/announcements/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard");
  return res;
}
