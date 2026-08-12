"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";

export async function addClass(name: string) {
  const res = await apiClient("/school/classes", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function deleteClass(id: number) {
  const res = await apiClient(`/school/classes/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function assignSupervisor(classId: number, teacherId: number | null) {
  revalidatePath("/dashboard/admin/school");
}

export async function addSubject(name: string) {
  const res = await apiClient("/school/subjects", {
    method: "POST",
    body: JSON.stringify({ name }),
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function deleteSubject(id: number) {
  const res = await apiClient(`/school/subjects/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function assignStudentToClass(studentId: number, classId: number | null) {
  revalidatePath("/dashboard/admin/school");
}

export async function addGroup(classId: number, name: string) {
  revalidatePath("/dashboard/admin/school");
}

export async function deleteGroup(id: number) {
  revalidatePath("/dashboard/admin/school");
}

export async function toggleStudentInGroup(groupId: number, studentId: number, isMember: boolean) {
  revalidatePath("/dashboard/admin/school");
}

export async function addBellTime(lessonNumber: number, startTime: string, endTime: string) {
  const res = await apiClient("/schedule/bells", {
    method: "POST",
    body: JSON.stringify({ lessonNumber, startTime, endTime }),
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function updateBellTime(id: number, startTime: string, endTime: string) {
  const res = await apiClient(`/schedule/bells/${id}`, {
    method: "PUT",
    body: JSON.stringify({ startTime, endTime }),
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function deleteBellTime(id: number) {
  const res = await apiClient(`/schedule/bells/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function addHoliday(date: string, name: string) {
  const res = await apiClient("/school/holidays", {
    method: "POST",
    body: JSON.stringify({ date, name }),
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}

export async function deleteHoliday(id: number) {
  const res = await apiClient(`/school/holidays/${id}`, {
    method: "DELETE",
  });
  revalidatePath("/dashboard/admin/school");
  return res;
}
