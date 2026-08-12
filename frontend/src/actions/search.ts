"use server";

import { db } from "@/db";
import { subjects, users, exams, messages } from "@/db/schema";
import { like, or } from "drizzle-orm";
import { eq, desc } from "drizzle-orm";
import { auth } from "@/auth";

export async function searchEntities(query: string) {
  const session = await auth();
  if (!session?.user) return [];
  const userId = parseInt((session.user as any).id ?? "1");

  if (!query || query.length < 2) return [];

  const searchPattern = `%${query}%`;
  const results: any[] = [];

  // Search subjects
  const foundSubjects = await db.select().from(subjects).where(like(subjects.name, searchPattern)).limit(3);
  foundSubjects.forEach(s => {
    results.push({
      href: "/dashboard/grades", // Link to grades
      label: s.name,
      description: "Przedmiot",
      group: "Przedmioty",
      icon: "BookOpen"
    });
  });

  // Search teachers (users with role = teacher)
  const foundTeachers = await db.select().from(users).where(
    or(
      like(users.name, searchPattern)
    )
  ).limit(3);
  foundTeachers.filter(u => u.role === "teacher").forEach(t => {
    results.push({
      href: `/dashboard/messages?to=${t.id}`,
      label: t.name,
      description: "Nauczyciel",
      group: "Nauczyciele",
      icon: "User"
    });
  });

  // Search exams
  const foundExams = await db.select().from(exams).where(like(exams.description, searchPattern)).limit(3);
  foundExams.forEach(e => {
    results.push({
      href: "/dashboard/exams",
      label: e.description,
      description: `Sprawdzian - ${e.date}`,
      group: "Sprawdziany",
      icon: "FileText"
    });
  });

  return results;
}
