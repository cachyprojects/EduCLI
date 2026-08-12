"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";
import { sendSystemNotification } from "./push";

export async function addRemark(studentId: number, type: "pozytywna" | "negatywna", content: string, points?: number) {
  const res = await apiClient("/remarks", {
    method: "POST",
    body: JSON.stringify({
      studentId,
      type,
      content,
      points,
    }),
  });

  sendSystemNotification(studentId, `Nowa uwaga ${type}`, content, "notifyRemarks").catch(e => console.error(e));
  revalidatePath("/dashboard/teacher");
  return res;
}

export async function deleteRemark(id: number) {
  const res = await apiClient(`/remarks/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard/teacher");
  return res;
}

export async function voidRemark(remarkId: number, reason: string) {
  const res = await apiClient(`/remarks/${remarkId}/void`, {
    method: "PUT",
    body: JSON.stringify({ reason }),
  });

  revalidatePath("/dashboard/teacher");
  return res;
}

export async function setBaseBehaviorPoints(studentId: number, points: number) {
  revalidatePath("/dashboard/teacher");
}

export async function calculateBehaviorPoints(studentId: number) {
  try {
    const remarksData = await apiClient(`/remarks/student/${studentId}`);
    let sum = 100;
    for (const r of (remarksData || [])) {
      if (r.voidedBy) continue;
      if (r.points) sum += r.points;
    }
    return sum;
  } catch (e) {
    return 100;
  }
}

export async function upsertBehaviorEvaluation(studentId: number, term: string, grade: string) {
  const res = await apiClient("/remarks/evaluations", {
    method: "POST",
    body: JSON.stringify({
      studentId,
      term,
      grade,
    }),
  });
  revalidatePath("/dashboard/teacher");
  return res;
}
