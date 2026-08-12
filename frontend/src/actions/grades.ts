"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";

export async function getStudentGradesWithColumns(studentId: number) {
  try {
    return await apiClient(`/grades/student/${studentId}`);
  } catch (error) {
    console.error("Error fetching grades from API:", error);
    return [];
  }
}

export async function addGradeColumn(
  subjectId: number,
  classId: number,
  name: string,
  weight: number,
  description?: string,
  category?: string
) {
  try {
    const res = await apiClient("/grades/column", {
      method: "POST",
      body: JSON.stringify({
        subjectId,
        classId,
        name,
        weight,
        description,
        category,
      }),
    });
    revalidatePath("/dashboard/teacher/classes/[classId]");
    return res;
  } catch (error) {
    console.error("Error adding grade column:", error);
  }
}

export async function deleteGradeColumn(columnId: number) {
  try {
    const res = await apiClient(`/grades/column/${columnId}`, {
      method: "DELETE",
    });
    revalidatePath("/dashboard/teacher/classes/[classId]");
    return res;
  } catch (error) {
    console.error("Error deleting grade column:", error);
  }
}

export async function upsertGrade(
  studentIdRaw: number,
  columnIdRaw: number,
  valueRaw: string
) {
  try {
    const res = await apiClient("/grades", {
      method: "POST",
      body: JSON.stringify({
        studentId: studentIdRaw,
        columnId: columnIdRaw,
        value: valueRaw,
      }),
    });
    revalidatePath("/dashboard/teacher/classes/[classId]");
    return res;
  } catch (error) {
    console.error("Error upserting grade:", error);
  }
}

export async function calculateWeightedAverage(studentId: number, subjectId: number) {
  try {
    const gradesData = await apiClient(`/grades/student/${studentId}`);
    const filtered = (gradesData || []).filter((g: any) => g.subjectId === subjectId);
    let sum = 0;
    let weightSum = 0;

    for (const g of filtered) {
      const val = parseFloat(g.value);
      const w = g.columnWeight || 1;
      if (!isNaN(val)) {
        sum += val * w;
        weightSum += w;
      }
    }

    return weightSum > 0 ? Number((sum / weightSum).toFixed(2)) : 0;
  } catch (e) {
    return 0;
  }
}
