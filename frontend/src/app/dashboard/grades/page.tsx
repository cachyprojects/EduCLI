import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getStudentGradesWithColumns, calculateWeightedAverage } from "@/actions/grades";
import { db } from "@/db";
import { subjects, goals } from "@/db/schema";
import { eq } from "drizzle-orm";
import Card from "@/components/ui/Card";
import WhatIfCalculator from "@/components/ui/WhatIfCalculator";
import GradesTrendChart from "@/components/ui/GradesTrendChart";
import GradesDistributionChart from "@/components/ui/GradesDistributionChart";
import { BookOpen } from "lucide-react";
import GradesClient from "./GradesClient";

function getGradeColor(value: string): string {
  const num = parseFloat(value);
  if (isNaN(num)) return "var(--text-primary)";
  if (num >= 5) return "var(--success)";
  if (num >= 4) return "#818cf8";
  if (num >= 3) return "var(--warning)";
  return "var(--danger)";
}

export default async function GradesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = parseInt((session.user as any).id ?? "1");

  const gradesData = await getStudentGradesWithColumns(userId);
  const allSubjects = await db.select().from(subjects);
  const userGoals = await db.select().from(goals).where(eq(goals.userId, userId));

  const subjectData = await Promise.all(
    allSubjects.map(async (sub) => {
      const avg = await calculateWeightedAverage(userId, sub.id);
      const subGrades = gradesData.filter((g) => g.column.subjectId === sub.id);
      const goal = userGoals.find((g) => g.subjectId === sub.id) || null;
      return { ...sub, avg, grades: subGrades, goal };
    })
  );

  const subjectsWithGrades = subjectData.filter((s) => s.grades.length > 0 || s.goal);

  const overallAvg = subjectsWithGrades.length > 0
    ? (subjectsWithGrades.reduce((a, s) => a + Number(s.avg), 0) / subjectsWithGrades.length).toFixed(2)
    : null;

  // WhatIf data — numeric avg + grades array
  const whatIfSubjects = subjectsWithGrades.map(s => ({
    id: s.id,
    name: s.name,
    avg: Number(s.avg),
    grades: s.grades,
  }));

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <BookOpen size={24} />
          </div>
          <div style={{ flex: 1 }}>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>
              Oceny
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
              {gradesData.length} ocen · {subjectsWithGrades.length} przedmiotów
            </p>
          </div>
          {overallAvg && (
            <div style={{
              display: "flex", flexDirection: "column", alignItems: "flex-end",
              padding: "12px 18px",
              background: "rgba(99,102,241,0.08)",
              border: "1px solid rgba(99,102,241,0.18)",
              borderRadius: "var(--radius-md)",
            }}>
              <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 2 }}>
                Średnia ogólna
              </div>
              <div style={{
                fontSize: "1.8rem", fontWeight: 800,
                letterSpacing: "-0.04em",
                color: getGradeColor(overallAvg),
              }}>
                {overallAvg}
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* What-If Calculator */}
      {whatIfSubjects.length > 0 && (
        <WhatIfCalculator subjects={whatIfSubjects} />
      )}

      {/* Charts Row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 20 }}>
        <GradesTrendChart grades={gradesData} />
        <GradesDistributionChart grades={gradesData} />
      </div>

      {/* Client-side filtering & sorting + List */}
      <GradesClient subjectsWithGrades={subjectsWithGrades} />
    </div>
  );
}
