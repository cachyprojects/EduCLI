import React from "react";
import Link from "next/link";
import Card from "@/components/ui/Card";
import {
  GraduationCap, Calendar, Bell, MessageSquare, ArrowRight,
  Clock, Users, MapPin, CheckCircle2, Circle, BookOpen, ChevronRight
} from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { schedule, messages, classes, subjects, bellTimes, lessonTopics, attendance } from "@/db/schema";
import { eq, and, asc, inArray } from "drizzle-orm";

export default async function TeacherPanelPage() {
  const session = await auth();
  if (!session?.user || !(session.user as any).id) redirect("/login");

  const userId = parseInt((session.user as any).id);
  const userRole = (session.user as any).role;
  if (userRole !== "teacher" && userRole !== "admin") redirect("/dashboard");

  const now = new Date();
  const todayIndex = now.getDay();
  const dayOfWeek = todayIndex === 0 ? 7 : todayIndex;
  const todayDateStr = now.toISOString().split("T")[0];
  const currentHHMM = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  // Fetch today's schedule with subject + class names
  const todaySchedule = await db.select({
    id: schedule.id,
    lessonNumber: schedule.lessonNumber,
    room: schedule.room,
    subjectId: schedule.subjectId,
    classId: schedule.classId,
    subjectName: subjects.name,
    className: classes.name,
  }).from(schedule)
    .leftJoin(subjects, eq(schedule.subjectId, subjects.id))
    .leftJoin(classes, eq(schedule.classId, classes.id))
    .where(and(eq(schedule.teacherId, userId), eq(schedule.dayOfWeek, dayOfWeek)))
    .orderBy(asc(schedule.lessonNumber));

  // Fetch bell times
  const bells = await db.select().from(bellTimes).orderBy(asc(bellTimes.lessonNumber));
  const bellMap: Record<number, { startTime: string; endTime: string }> = {};
  bells.forEach(b => { bellMap[b.lessonNumber] = { startTime: b.startTime, endTime: b.endTime }; });

  // Fetch topics for today's lessons
  const schedIds = todaySchedule.map(s => s.id);
  const topics = schedIds.length > 0
    ? await db.select().from(lessonTopics).where(and(inArray(lessonTopics.scheduleId, schedIds), eq(lessonTopics.date, todayDateStr)))
    : [];
  const topicMap: Record<number, string> = {};
  topics.forEach(t => { topicMap[t.scheduleId] = t.topic; });

  // Fetch unread messages
  const unreadRows = await db.select().from(messages).where(and(eq(messages.receiverId, userId), eq(messages.isRead, 0)));
  const unreadCount = unreadRows.length;

  // Determine current/next lesson
  const activeLessonIdx = todaySchedule.findIndex(lesson => {
    const bell = bellMap[lesson.lessonNumber];
    if (!bell) return false;
    return currentHHMM >= bell.startTime && currentHHMM <= bell.endTime;
  });
  const nextLessonIdx = activeLessonIdx >= 0 ? -1 : todaySchedule.findIndex(lesson => {
    const bell = bellMap[lesson.lessonNumber];
    return bell && currentHHMM < bell.startTime;
  });

  const dayNames = ["", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota", "Niedziela"];
  const todayName = dayNames[dayOfWeek] || "";

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 24 }}>

      {/* ── HEADER ── */}
      <Card delay={0} variant="gradient" style={{ padding: "28px 32px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "relative", zIndex: 2, display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 60, height: 60, background: "rgba(0,0,0,0.2)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", border: "2px solid rgba(255,255,255,0.1)" }}>
              <GraduationCap size={30} />
            </div>
            <div>
              <h1 style={{ fontSize: "1.7rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 2, color: "#fff" }}>
                Witaj, {(session.user as any).name?.split(" ")[0]}!
              </h1>
              <p style={{ color: "rgba(255,255,255,0.75)", fontSize: "0.9rem", margin: 0, fontWeight: 500 }}>
                {todayName} · {todayDateStr} · {todaySchedule.length} lekcji
              </p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link href="/dashboard/teacher/week" style={{ textDecoration: "none" }}>
              <button style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)", color: "#fff", padding: "9px 18px", borderRadius: 20, display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 600, backdropFilter: "blur(10px)" }}>
                <Calendar size={16} /> Pełny plan tygodnia
              </button>
            </Link>
            {unreadCount > 0 && (
              <Link href="/dashboard/messages" style={{ textDecoration: "none" }}>
                <button style={{ background: "rgba(245,158,11,0.3)", border: "1px solid rgba(245,158,11,0.5)", color: "#fff", padding: "9px 18px", borderRadius: 20, display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontWeight: 600, position: "relative" }}>
                  <Bell size={16} />
                  <span style={{ position: "absolute", top: -6, right: -6, width: 20, height: 20, background: "#f59e0b", borderRadius: "50%", fontSize: "0.7rem", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#000" }}>{unreadCount}</span>
                </button>
              </Link>
            )}
          </div>
        </div>
      </Card>

      {/* ── PLAN DNIA ── */}
      <div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, paddingLeft: 4 }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>Plan lekcji na dziś</h2>
          <span style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
            <Clock size={13} style={{ display: "inline", marginRight: 4 }} />{currentHHMM}
          </span>
        </div>

        {todaySchedule.length === 0 ? (
          <Card style={{ padding: 48, textAlign: "center", color: "var(--text-muted)", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div style={{ padding: 20, background: "var(--overlay-light)", borderRadius: "50%" }}><Calendar size={36} /></div>
            <div>
              <p style={{ margin: "0 0 6px 0", fontWeight: 700, fontSize: "1rem" }}>Dzisiaj nie masz zajęć!</p>
              <span style={{ fontSize: "0.85rem" }}>Sprawdź inny dzień w planie tygodniowym.</span>
            </div>
            <Link href="/dashboard/teacher/week" style={{ textDecoration: "none" }}>
              <button style={{ padding: "9px 20px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 20, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                <Calendar size={15} /> Pełny plan tygodnia
              </button>
            </Link>
          </Card>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {todaySchedule.map((lesson, idx) => {
              const bell = bellMap[lesson.lessonNumber];
              const topic = topicMap[lesson.id];
              const isActive = idx === activeLessonIdx;
              const isNext = idx === nextLessonIdx;
              const isPast = bell && currentHHMM > bell.endTime;

              return (
                <Link key={lesson.id} href={`/dashboard/teacher/lesson/${lesson.id}?date=${todayDateStr}`} style={{ textDecoration: "none" }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 16, padding: "16px 20px",
                    borderRadius: 14, border: `1px solid ${isActive ? "rgba(99,102,241,0.5)" : "var(--border)"}`,
                    background: isActive ? "rgba(99,102,241,0.08)" : "var(--surface)",
                    transition: "all 0.2s", cursor: "pointer",
                    boxShadow: isActive ? "0 0 0 2px rgba(99,102,241,0.2)" : "none",
                    opacity: isPast ? 0.65 : 1,
                  }} className="hoverable-row">

                    {/* Numer lekcji */}
                    <div style={{
                      width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                      background: isActive ? "var(--accent)" : "var(--overlay-light)",
                      border: `2px solid ${isActive ? "var(--accent)" : "var(--border)"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontWeight: 800, fontSize: "1.2rem",
                      color: isActive ? "#fff" : "var(--text-secondary)"
                    }}>
                      {lesson.lessonNumber}
                    </div>

                    {/* Godziny */}
                    <div style={{ width: 90, flexShrink: 0 }}>
                      {bell ? (
                        <>
                          <div style={{ fontWeight: 700, fontSize: "0.95rem", color: isActive ? "var(--accent)" : "var(--text-primary)" }}>{bell.startTime}</div>
                          <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>– {bell.endTime}</div>
                        </>
                      ) : (
                        <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>brak dzwonka</div>
                      )}
                    </div>

                    {/* Przedmiot + klasa + sala */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)" }}>{lesson.subjectName}</h3>
                        {isActive && <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: "var(--accent)", color: "#fff" }}>TERAZ</span>}
                        {isNext && <span style={{ fontSize: "0.7rem", fontWeight: 700, padding: "2px 8px", borderRadius: 20, background: "rgba(245,158,11,0.2)", color: "#f59e0b" }}>NASTĘPNA</span>}
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: 3 }}><Users size={11} /> {lesson.className}</span>
                        {lesson.room && <span style={{ display: "flex", alignItems: "center", gap: 3 }}><MapPin size={11} /> Sala {lesson.room}</span>}
                      </div>
                      {/* Temat */}
                      {topic ? (
                        <div style={{ marginTop: 5, fontSize: "0.8rem", color: "var(--text-secondary)", display: "flex", alignItems: "center", gap: 5 }}>
                          <BookOpen size={11} style={{ color: "#10b981", flexShrink: 0 }} />
                          <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{topic}</span>
                        </div>
                      ) : (
                        <div style={{ marginTop: 5, fontSize: "0.78rem", color: "#f59e0b", display: "flex", alignItems: "center", gap: 4 }}>
                          <Circle size={10} style={{ flexShrink: 0 }} />
                          <span>Brak tematu lekcji</span>
                        </div>
                      )}
                    </div>

                    {/* Status ikona + strzałka */}
                    <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
                      {topic
                        ? <CheckCircle2 size={18} style={{ color: "#10b981" }} />
                        : <Circle size={18} style={{ color: "var(--text-muted)", opacity: 0.4 }} />}
                      <ChevronRight size={18} style={{ color: "var(--text-muted)" }} />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* ── SZYBKIE AKCJE ── */}
      <div>
        <h2 style={{ fontSize: "1.1rem", fontWeight: 700, margin: "0 0 12px 4px" }}>Szybkie akcje</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
          {[
            { href: "/dashboard/teacher/classes", icon: <GraduationCap size={22} />, label: "Dziennik klas", color: "#10b981" },
            { href: "/dashboard/teacher/week", icon: <Calendar size={22} />, label: "Plan tygodnia", color: "#3b82f6" },
            { href: "/dashboard/messages", icon: <MessageSquare size={22} />, label: "Wiadomości", color: "#8b5cf6", badge: unreadCount > 0 ? unreadCount : undefined },
          ].map(item => (
            <Link key={item.href} href={item.href} style={{ textDecoration: "none" }}>
              <Card hoverable style={{ padding: "18px 14px", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center", position: "relative" }}>
                {item.badge && (
                  <span style={{ position: "absolute", top: 8, right: 8, width: 20, height: 20, background: "#f59e0b", borderRadius: "50%", fontSize: "0.7rem", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, color: "#000" }}>{item.badge}</span>
                )}
                <div style={{ padding: 12, background: `${item.color}18`, borderRadius: "50%", color: item.color }}>{item.icon}</div>
                <span style={{ fontWeight: 600, fontSize: "0.85rem", color: "var(--text-primary)" }}>{item.label}</span>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
