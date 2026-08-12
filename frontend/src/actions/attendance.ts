"use server";

import { apiClient } from "@/lib/apiClient";
import { revalidatePath } from "next/cache";
import { sendSystemNotification } from "./push";

export async function upsertAttendance(studentId: number, subjectId: number, status: string, date: string) {
  const res = await apiClient("/attendance/upsert", {
    method: "POST",
    body: JSON.stringify({
      studentId,
      subjectId,
      status,
      date,
    }),
  });

  if (status === 'nieobecnosc' || status === 'spoznienie') {
    sendSystemNotification(studentId, "Frekwencja", `Wpisano ${status === 'nieobecnosc' ? 'nieobecność' : 'spóźnienie'} w dniu ${date}`, "notifyAttendance").catch(e => console.error(e));
  }
  
  revalidatePath("/dashboard/teacher/classes/[classId]");
  return res;
}

export async function getAttendanceStats(studentId: number, subjectId: number) {
  try {
    const records = await apiClient(`/attendance/student/${studentId}`);
    const filtered = (records || []).filter((r: any) => r.subjectId === subjectId);

    const presenceKeywords = ["obecnosc", "obecnosc_szkolna", "spoznienie", "spoznienie_usprawiedliwione"];
    const absenceKeywords = ["nieobecnosc", "nieobecnosc_usprawiedliwiona"];

    let present = 0;
    let absent = 0;
    let totalCounted = 0;

    const stats = {
      obecnosc: 0,
      nieobecnosc: 0,
      nieobecnosc_usprawiedliwiona: 0,
      spoznienie: 0,
      spoznienie_usprawiedliwione: 0,
      zwolnienie: 0,
      obecnosc_szkolna: 0,
    };

    for (const r of filtered) {
      if (r.status in stats) {
        (stats as any)[r.status]++;
      }

      if (presenceKeywords.includes(r.status)) {
        present++;
        totalCounted++;
      } else if (absenceKeywords.includes(r.status)) {
        absent++;
        totalCounted++;
      }
    }

    const presencePercent = totalCounted > 0 ? Math.round((present / totalCounted) * 100) : 0;

    return {
      presencePercent,
      present,
      absent,
      totalCounted,
      stats,
    };
  } catch (e) {
    return {
      presencePercent: 0,
      present: 0,
      absent: 0,
      totalCounted: 0,
      stats: {},
    };
  }
}
