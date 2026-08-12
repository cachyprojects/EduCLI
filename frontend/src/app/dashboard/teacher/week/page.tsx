import React from "react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { schedule, classes, subjects, bellTimes, lessonTopics } from "@/db/schema";
import { eq, and, asc, inArray, gte, lte } from "drizzle-orm";
import Link from "next/link";
import Card from "@/components/ui/Card";
import { ArrowLeft, Clock, MapPin, BookOpen, Circle, CheckCircle2 } from "lucide-react";

function getWeekDays(offsetWeeks: number = 0): { date: string; dayOfWeek: number; label: string }[] {
  const now = new Date();
  const day = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + offsetWeeks * 7);
  monday.setHours(0, 0, 0, 0);
  return Array.from({ length: 5 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return {
      date: d.toISOString().split("T")[0],
      dayOfWeek: i + 1,
      label: ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek"][i],
    };
  });
}

export default async function TeacherWeekPage({
  searchParams,
}: {
  searchParams: Promise<{ week?: string }>;
}) {
  const session = await auth();
  if (!session?.user || !["teacher", "admin"].includes((session.user as any).role)) redirect("/dashboard");

  const resolved = await searchParams;
  const weekOffset = parseInt(resolved.week || "0");
  const teacherId = parseInt((session.user as any).id);

  const days = getWeekDays(weekOffset);
  const todayStr = new Date().toISOString().split("T")[0];
  const weekDayNumbers = days.map(d => d.dayOfWeek);

  // Fetch schedule for all days of week
  const allSchedule = await db.select({
    id: schedule.id,
    lessonNumber: schedule.lessonNumber,
    dayOfWeek: schedule.dayOfWeek,
    room: schedule.room,
    subjectId: schedule.subjectId,
    classId: schedule.classId,
    subjectName: subjects.name,
    className: classes.name,
  }).from(schedule)
    .leftJoin(subjects, eq(schedule.subjectId, subjects.id))
    .leftJoin(classes, eq(schedule.classId, classes.id))
    .where(eq(schedule.teacherId, teacherId))
    .orderBy(asc(schedule.lessonNumber));

  // Bell times
  const bells = await db.select().from(bellTimes).orderBy(asc(bellTimes.lessonNumber));
  const bellMap: Record<number, { startTime: string; endTime: string }> = {};
  bells.forEach(b => { bellMap[b.lessonNumber] = { startTime: b.startTime, endTime: b.endTime }; });

  // Get all lesson numbers to create the grid rows
  const allLessonNumbers = Array.from(new Set(allSchedule.map((s: any) => Number(s.lessonNumber)))).sort((a: any, b: any) => a - b);

  // Fetch topics for this week
  const schedIds = allSchedule.map(s => s.id);
  const dates = days.map(d => d.date);
  const topics = schedIds.length > 0
    ? await db.select().from(lessonTopics).where(
        and(inArray(lessonTopics.scheduleId, schedIds), inArray(lessonTopics.date, dates))
      )
    : [];
  // topicMap[scheduleId][date] = topic
  const topicMap: Record<number, Record<string, string>> = {};
  topics.forEach(t => {
    if (!topicMap[t.scheduleId]) topicMap[t.scheduleId] = {};
    topicMap[t.scheduleId][t.date] = t.topic;
  });

  const prevWeek = weekOffset - 1;
  const nextWeek = weekOffset + 1;

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Link href="/dashboard/teacher" style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "var(--accent)", textDecoration: "none", fontWeight: 600, fontSize: "0.9rem" }}>
            <ArrowLeft size={16} /> Pulpit
          </Link>
          <h1 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 800 }}>
            Plan tygodnia
          </h1>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontWeight: 500 }}>
            {days[0].date} – {days[4].date}
          </span>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Link href={`?week=${prevWeek}`}>
            <button style={{ padding: "8px 16px", borderRadius: 20, border: "1px solid var(--border)", background: "transparent", color: "var(--text-primary)", fontWeight: 600, cursor: "pointer", fontSize: "0.85rem" }}>
              ← Poprzedni tydzień
            </button>
          </Link>
          <Link href="?week=0">
            <button style={{ padding: "8px 16px", borderRadius: 20, border: "1px solid var(--accent)", background: "rgba(99,102,241,0.1)", color: "var(--accent)", fontWeight: 600, cursor: "pointer", fontSize: "0.85rem" }}>
              Ten tydzień
            </button>
          </Link>
          <Link href={`?week=${nextWeek}`}>
            <button style={{ padding: "8px 16px", borderRadius: 20, border: "1px solid var(--border)", background: "transparent", color: "var(--text-primary)", fontWeight: 600, cursor: "pointer", fontSize: "0.85rem" }}>
              Następny tydzień →
            </button>
          </Link>
        </div>
      </div>

      {/* Legenda */}
      <div style={{ display: "flex", gap: 16, fontSize: "0.78rem", color: "var(--text-muted)" }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><CheckCircle2 size={12} style={{ color: "#10b981" }} /> Temat wpisany</span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Circle size={12} style={{ color: "#f59e0b" }} /> Brak tematu</span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, background: "rgba(99,102,241,0.25)", borderRadius: 3, display: "inline-block" }} /> Dziś</span>
      </div>

      {/* Plan grid */}
      {allLessonNumbers.length === 0 ? (
        <Card style={{ padding: 48, textAlign: "center", color: "var(--text-muted)" }}>
          <p>Brak zajęć w tym tygodniu.</p>
        </Card>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: `90px repeat(5, minmax(180px, 1fr))`, gap: 0, minWidth: 700, border: "1px solid var(--border)", borderRadius: 14, overflow: "hidden" }}>
            {/* Header row */}
            <div style={{ background: "var(--overlay-light)", padding: "14px 12px", borderBottom: "2px solid var(--border)", borderRight: "1px solid var(--border)" }}>
              <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", textAlign: "center" }}>Lekcja</div>
            </div>
            {days.map(d => {
              const isToday = d.date === todayStr;
              return (
                <div key={d.date} style={{
                  background: isToday ? "rgba(99,102,241,0.08)" : "var(--overlay-light)",
                  padding: "14px 12px", borderBottom: "2px solid var(--border)",
                  borderRight: "1px solid var(--border)", borderLeft: isToday ? "3px solid var(--accent)" : "none",
                  textAlign: "center"
                }}>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem", color: isToday ? "var(--accent)" : "var(--text-primary)" }}>{d.label}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>{d.date}</div>
                  {isToday && <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--accent)", marginTop: 2 }}>DZIŚ</div>}
                </div>
              );
            })}

            {/* Lesson rows */}
            {allLessonNumbers.map((lessonNum: any, rowIdx: number) => {
              const bell = bellMap[lessonNum];
              const isLast = rowIdx === allLessonNumbers.length - 1;
              return (
                <React.Fragment key={lessonNum}>
                  {/* Time cell */}
                  <div style={{
                    padding: "12px 8px", textAlign: "center",
                    borderBottom: isLast ? "none" : "1px solid var(--overlay-light)",
                    borderRight: "1px solid var(--border)", background: "var(--overlay-light)",
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2
                  }}>
                    <div style={{ fontWeight: 800, fontSize: "1.1rem", color: "var(--text-secondary)" }}>{lessonNum}</div>
                    {bell && (
                      <>
                        <div style={{ fontSize: "0.67rem", fontWeight: 600, color: "var(--text-muted)" }}>{bell.startTime}</div>
                        <div style={{ fontSize: "0.65rem", color: "var(--text-muted)" }}>–{bell.endTime}</div>
                      </>
                    )}
                  </div>

                  {/* Day cells */}
                  {days.map(d => {
                    const lesson = allSchedule.find(s => s.dayOfWeek === d.dayOfWeek && s.lessonNumber === lessonNum);
                    const isToday = d.date === todayStr;
                    const topic = lesson ? topicMap[lesson.id]?.[d.date] : undefined;
                    return (
                      <div key={d.date} style={{
                        padding: 8, borderBottom: isLast ? "none" : "1px solid var(--overlay-light)",
                        borderRight: "1px solid var(--overlay-light)",
                        background: isToday ? "rgba(99,102,241,0.03)" : "var(--surface)",
                        borderLeft: isToday ? "2px solid rgba(99,102,241,0.2)" : "none",
                        minHeight: 90,
                      }}>
                        {lesson ? (
                          <Link href={`/dashboard/teacher/lesson/${lesson.id}?date=${d.date}`} style={{ textDecoration: "none", display: "block", height: "100%" }}>
                            <div style={{
                              height: "100%", padding: "10px 12px", borderRadius: 10,
                              background: topic ? "rgba(16,185,129,0.05)" : "var(--overlay-light)",
                              border: `1px solid ${topic ? "rgba(16,185,129,0.2)" : "var(--border)"}`,
                              display: "flex", flexDirection: "column", gap: 4, transition: "all 0.2s",
                              cursor: "pointer"
                            }} className="hoverable-row">
                              <div style={{ fontWeight: 700, fontSize: "0.83rem", color: "var(--text-primary)" }}>{lesson.subjectName}</div>
                              <div style={{ display: "flex", gap: 6, fontSize: "0.68rem", color: "var(--text-muted)" }}>
                                <span>{lesson.className}</span>
                                {lesson.room && <span>· s.{lesson.room}</span>}
                              </div>
                              {topic ? (
                                <div style={{ marginTop: 2, fontSize: "0.7rem", color: "#10b981", display: "flex", alignItems: "flex-start", gap: 3 }}>
                                  <CheckCircle2 size={9} style={{ flexShrink: 0, marginTop: 2 }} />
                                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{topic}</span>
                                </div>
                              ) : (
                                <div style={{ marginTop: 2, fontSize: "0.7rem", color: "#f59e0b", display: "flex", alignItems: "center", gap: 3 }}>
                                  <Circle size={8} /> Brak tematu
                                </div>
                              )}
                            </div>
                          </Link>
                        ) : (
                          <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", opacity: 0.4 }}>–</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </React.Fragment>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
