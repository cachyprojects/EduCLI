import { auth } from "@/auth";
import { db } from "@/db";
import { exams, homework, classEvents, holidays, users, subjects } from "@/db/schema";
import { eq, and, gte, lte } from "drizzle-orm";
import Card from "@/components/ui/Card";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import CalendarClient from "./CalendarClient";

export default async function CalendarPage({ searchParams }: { searchParams: { month?: string } }) {
  const session = await auth();
  if (!session?.user || !(session.user as any).id) return null;
  const userId = parseInt((session.user as any).id);

  // Get user's class
  const userRows = await db.select().from(users).where(eq(users.id, userId));
  const classId = userRows[0]?.classId;

  if (!classId) {
    return (
      <div className="page-enter">
        <Card>Brak przypisanej klasy. Kalendarz jest niedostępny.</Card>
      </div>
    );
  }

  // Parse target month or use current
  const targetDate = searchParams?.month ? new Date(searchParams.month) : new Date();
  if (isNaN(targetDate.getTime())) targetDate.setTime(Date.now());
  
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const startDateStr = firstDay.toISOString().split("T")[0];
  const endDateStr = lastDay.toISOString().split("T")[0];

  // Fetch events
  const monthExams = await db.select({
    id: exams.id, date: exams.date, description: exams.description, category: exams.category,
    subjectName: subjects.name
  }).from(exams).leftJoin(subjects, eq(exams.subjectId, subjects.id))
    .where(and(eq(exams.classId, classId), gte(exams.date, startDateStr), lte(exams.date, endDateStr)));

  const monthHomework = await db.select({
    id: homework.id, dueDate: homework.dueDate, description: homework.description,
    subjectName: subjects.name
  }).from(homework).leftJoin(subjects, eq(homework.subjectId, subjects.id))
    .where(and(eq(homework.classId, classId), gte(homework.dueDate, startDateStr), lte(homework.dueDate, endDateStr)));

  const monthEvents = await db.select().from(classEvents)
    .where(and(eq(classEvents.classId, classId), gte(classEvents.date, startDateStr), lte(classEvents.date, endDateStr)));

  const monthHolidays = await db.select().from(holidays)
    .where(and(gte(holidays.date, startDateStr), lte(holidays.date, endDateStr)));

  // Group by day
  const eventsByDay: Record<string, any[]> = {};

  const addEvent = (date: string, ev: any) => {
    const d = date.split("T")[0];
    if (!eventsByDay[d]) eventsByDay[d] = [];
    eventsByDay[d].push(ev);
  };

  monthExams.forEach(e => addEvent(e.date, { type: "exam", title: `${e.subjectName}: ${e.category}`, desc: e.description }));
  monthHomework.forEach(h => addEvent(h.dueDate, { type: "homework", title: `${h.subjectName} (Zad. dom.)`, desc: h.description }));
  monthEvents.forEach(c => addEvent(c.date, { type: "event", title: c.description }));
  monthHolidays.forEach(h => addEvent(h.date, { type: "holiday", title: h.name }));

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-cyan" style={{ width: 52, height: 52 }}>
            <CalendarIcon size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>
              Kalendarz Miesięczny
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
              Sprawdziany, zadania domowe i wydarzenia
            </p>
          </div>
        </div>
      </Card>

      <Card delay={0.05} style={{ padding: 0, overflow: "hidden" }}>
        <CalendarClient initialYear={year} initialMonth={month} eventsByDay={eventsByDay} />
      </Card>
    </div>
  );
}
