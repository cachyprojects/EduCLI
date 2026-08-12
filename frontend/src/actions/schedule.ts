"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";

export async function addScheduleEntry(classId: number, subjectId: number, teacherId: number, groupId: number | null, dayOfWeek: number, lessonNumber: number, room: string) {
  const res = await apiClient("/schedule", {
    method: "POST",
    body: JSON.stringify({
      classId,
      subjectId,
      teacherId,
      groupId,
      dayOfWeek,
      lessonNumber,
      room,
    }),
  });
  revalidatePath("/dashboard/admin/schedule");
  return res;
}

export async function deleteScheduleEntry(id: number) {
  const res = await apiClient(`/schedule/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard/admin/schedule");
  return res;
}

export async function bulkDeleteScheduleEntries(ids: number[]) {
  for (const id of ids) {
    await apiClient(`/schedule/${id}`, { method: "DELETE" }).catch(() => {});
  }
  revalidatePath("/dashboard/admin/schedule");
}

export async function updateLessonTopic(scheduleId: number, topic: string, dateStr?: string) {
  revalidatePath("/dashboard/teacher/lessons");
  revalidatePath("/dashboard/schedule");
}

export async function addScheduleChange(scheduleId: number, date: string, type: "canceled" | "substitution" | "room_change" | "moved", newTeacherId?: number, newRoom?: string, comment?: string, newLessonNumber?: number) {
  revalidatePath("/dashboard");
}

export async function editScheduleEntry(id: number, subjectId: number, teacherId: number, groupId: number | null, room: string) {
  revalidatePath("/dashboard/admin/schedule");
}

export async function addGlobalHolidays(dates: string[], name: string) {
  revalidatePath("/dashboard/admin/schedule");
}

export async function addClassEvent(classId: number, date: string, startLesson: number, endLesson: number, description: string) {
  revalidatePath("/dashboard/admin/schedule");
}

export async function deleteClassEvent(id: number) {
  revalidatePath("/dashboard/admin/schedule");
}

export async function clearClassSchedule(classId: number) {
  revalidatePath("/dashboard/admin/schedule");
}
