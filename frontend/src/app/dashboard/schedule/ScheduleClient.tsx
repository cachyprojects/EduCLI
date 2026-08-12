"use client";

import React, { useState, useEffect, useRef } from "react";
import Card from "@/components/ui/Card";
import { PartyPopper, AlertTriangle, ChevronLeft, ChevronRight, Calendar } from "lucide-react";
import Link from "next/link";
import WeekPicker from "@/components/ui/WeekPicker";
import { useRouter, useSearchParams } from "next/navigation";

export default function ScheduleClient({
  days,
  weekDates,
  allHolidays,
  mySchedule,
  weekOffset,
  currentDayOfWeek,
  user,
  allSubjects,
  teachers,
  allGroups,
  allBells,
  allClasses,
  allChanges,
  allClassEvents,
  resolvedParamsDate
}: any) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isMobile, setIsMobile] = useState(false);
  const defaultDayIndex = currentDayOfWeek >= 1 && currentDayOfWeek <= 5 && weekOffset === 0 ? currentDayOfWeek - 1 : 0;
  const [selectedDay, setSelectedDay] = useState(defaultDayIndex);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  const changeWeek = (offsetDelta: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("weekOffset", (weekOffset + offsetDelta).toString());
    if (resolvedParamsDate) params.set("date", resolvedParamsDate);
    router.push(`?${params.toString()}`);
  };

  const goToCurrent = () => {
    router.push(`/dashboard/schedule`);
  };

  // Swipe detection for week change on mobile
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    
    if (isLeftSwipe) {
      if (selectedDay < 4) setSelectedDay(selectedDay + 1);
      else changeWeek(1);
    } else if (isRightSwipe) {
      if (selectedDay > 0) setSelectedDay(selectedDay - 1);
      else changeWeek(-1);
    }
  };

  // --- Task 7: Szybkie Podsumowanie Tygodnia ---
  const [weeklyStats, setWeeklyStats] = useState({ total: 0, changes: 0, gaps: 0 });

  useEffect(() => {
    let total = 0;
    let changes = 0;
    let gaps = 0;

    days.forEach((d: string, i: number) => {
      const dayNum = i + 1;
      const dateStr = weekDates[i];
      let lessons = mySchedule.filter((s: any) => s.dayOfWeek === dayNum);
      const movedToThisDay = allChanges.filter((c: any) => c.date === dateStr && c.type === "moved" && c.newLessonNumber !== null);
      
      let dayLessons = [...lessons];
      movedToThisDay.forEach((c: any) => {
         const originalLesson = mySchedule.find((s: any) => s.id === c.scheduleId);
         if (originalLesson) dayLessons.push({...originalLesson, lessonNumber: c.newLessonNumber});
      });

      // Remove canceled and moved away
      dayLessons = dayLessons.filter(l => {
         const change = allChanges.find((c: any) => c.scheduleId === l.id && c.date === dateStr);
         if (change && (change.type === 'canceled' || change.type === 'moved')) return false;
         return true;
      });

      total += dayLessons.length;
      
      const dayChanges = allChanges.filter((c: any) => c.date === dateStr);
      changes += dayChanges.length;

      if (dayLessons.length > 1) {
        dayLessons.sort((a, b) => a.lessonNumber - b.lessonNumber);
        const minL = dayLessons[0].lessonNumber;
        const maxL = dayLessons[dayLessons.length - 1].lessonNumber;
        const expected = maxL - minL + 1;
        gaps += Math.max(0, expected - dayLessons.length);
      }
    });

    setWeeklyStats({ total, changes, gaps });
  }, [weekDates, mySchedule, allChanges, days]);
  // ---------------------------------------------

  const renderDayColumn = (dayNum: number, dateStr: string, d: string, i: number) => {
    const holiday = allHolidays.find((h: any) => h.date === dateStr);
    let lessons = mySchedule.filter((s: any) => s.dayOfWeek === dayNum);
    
    const movedToThisDay = allChanges.filter((c: any) => c.date === dateStr && c.type === "moved" && c.newLessonNumber !== null);
    const movedLessonsToInject = movedToThisDay.map((c: any) => {
      const originalLesson = mySchedule.find((s: any) => s.id === c.scheduleId);
      if (!originalLesson) return null;
      return {
        ...originalLesson,
        lessonNumber: c.newLessonNumber,
        isInjectedMovedLesson: true,
        movedChange: c,
        originalLessonNumber: originalLesson.lessonNumber
      };
    }).filter(Boolean);

    lessons = [...lessons, ...movedLessonsToInject].sort((a: any, b: any) => a.lessonNumber - b.lessonNumber);

    const isToday = weekOffset === 0 && currentDayOfWeek === dayNum;

    return (
      <Card key={dayNum} delay={0.1 + (i * 0.05)} style={{ 
        borderColor: isToday ? "var(--accent)" : "var(--border)",
        boxShadow: isToday ? "0 0 0 1px var(--accent)" : "none",
        flex: 1,
        minWidth: isMobile ? "100%" : 0, // In desktop flex:1 takes equal space
        display: isMobile && selectedDay !== i ? "none" : "flex",
        flexDirection: "column",
        padding: "16px 12px"
      }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16, paddingBottom: 12, borderBottom: "1px solid var(--border)" }}>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: isToday ? "var(--accent)" : "var(--text-primary)", margin: 0, wordBreak: "break-word", lineHeight: 1.2 }}>{d}</h3>
          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>{dateStr}</span>
        </div>
        
        <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
          {holiday ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "30px 10px", background: "rgba(168,85,247,0.1)", borderRadius: "var(--radius-md)", border: "1px dashed var(--accent)", color: "var(--accent)", textAlign: "center", height: "100%" }}>
              <PartyPopper size={32} style={{ marginBottom: 12 }} />
              <span style={{ fontWeight: 800, fontSize: "1.1rem" }}>Dzień Wolny</span>
              <span style={{ fontSize: "0.85rem", marginTop: 4, fontWeight: 500 }}>{holiday.name}</span>
            </div>
          ) : lessons.length === 0 ? (
            <div style={{ padding: "30px 10px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem", display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
              Brak zaplanowanych zajęć
            </div>
          ) : (
            (() => {
              const renderedEvents = new Set();
              return lessons.map((les: any, idx: number) => {
                const event = allClassEvents?.find((e: any) => e.classId === les.classId && e.date === dateStr && les.lessonNumber >= e.startLesson && les.lessonNumber <= e.endLesson);
                
                if (event) {
                  if (renderedEvents.has(event.id)) return null;
                  renderedEvents.add(event.id);
                  const startBell = allBells.find((b: any) => b.lessonNumber === event.startLesson);
                  const endBell = allBells.find((b: any) => b.lessonNumber === event.endLesson);
                  const cls = allClasses.find((c: any) => c.id === event.classId);
                  
                  return (
                    <div key={`event-${event.id}`} style={{ 
                      background: "rgba(0,122,255,0.05)", 
                      borderRadius: "var(--radius-md)",
                      padding: 12,
                      borderLeft: `3px solid var(--accent)`,
                      position: "relative"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                        <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-secondary)" }}>
                          {startBell?.startTime} - {endBell?.endTime}
                        </span>
                      </div>
                      <div style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 4 }}>
                        {event.description}
                      </div>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                        Wydarzenie dla Klasy {cls?.name}
                      </div>
                    </div>
                  );
                }

                const sub = allSubjects.find((s: any) => s.id === les.subjectId);
              const teacher = teachers.find((t: any) => t.id === les.teacherId);
              const group = allGroups.find((g: any) => g.id === les.groupId);
              const bell = allBells.find((b: any) => b.lessonNumber === les.lessonNumber);
              const cls = allClasses.find((c: any) => c.id === les.classId);
              
              const change = les.isInjectedMovedLesson ? null : allChanges.find((c: any) => c.scheduleId === les.id && c.date === dateStr);
              let finalTeacher = teacher;
              let finalRoom = les.room;
              let isCanceled = false;
              let changeLabel = null;

              if (change) {
                if (change.type === "canceled") {
                  isCanceled = true;
                  changeLabel = "Odwołane";
                } else if (change.type === "substitution") {
                  if (change.newTeacherId) finalTeacher = teachers.find((t: any) => t.id === change.newTeacherId);
                  if (change.newRoom) finalRoom = change.newRoom;
                  changeLabel = "Zastępstwo";
                } else if (change.type === "room_change") {
                  if (change.newRoom) finalRoom = change.newRoom;
                  changeLabel = "Zmiana sali";
                } else if (change.type === "moved") {
                  if (change.newTeacherId) finalTeacher = teachers.find((t: any) => t.id === change.newTeacherId);
                  if (change.newRoom) finalRoom = change.newRoom;
                  changeLabel = `Przen. (lekcja ${change.newLessonNumber})`;
                  isCanceled = true; // The original slot is effectively canceled/freed up
                }
              } else if (les.isInjectedMovedLesson) {
                const mc = les.movedChange;
                if (mc.newTeacherId) finalTeacher = teachers.find((t: any) => t.id === mc.newTeacherId);
                if (mc.newRoom) finalRoom = mc.newRoom;
                changeLabel = `Przeniesiona z lekcji ${les.originalLessonNumber}`;
              }

              const innerContent = (
                <div style={{ 
                  display: "flex",
                  gap: 10,
                  background: isCanceled ? "rgba(239,68,68,0.05)" : "var(--bg-card)",
                  borderRadius: "var(--radius-lg)",
                  padding: "10px 12px",
                  border: `1px solid ${isCanceled ? "rgba(239,68,68,0.2)" : change ? "rgba(245,158,11,0.3)" : "var(--border)"}`,
                  position: "relative",
                  opacity: isCanceled ? 0.6 : 1,
                  boxShadow: "var(--shadow-sm)",
                  overflow: "hidden"
                }}>
                  {/* Pasek przedmiotu */}
                  <div style={{
                    position: "absolute", left: 0, top: 0, bottom: 0, width: 4,
                    background: isCanceled ? "var(--danger)" : change ? "var(--warning)" : "var(--accent)"
                  }} />

                  {/* Numer i czas lekcji */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 36, paddingRight: 8, borderRight: "1px dashed var(--border)" }}>
                     <span style={{ fontSize: "1rem", fontWeight: 800, color: "var(--text-primary)", lineHeight: 1 }}>{les.lessonNumber}</span>
                     <span style={{ fontSize: "0.65rem", fontWeight: 600, color: "var(--text-muted)", marginTop: 4 }}>
                       {bell ? bell.startTime : ""}
                     </span>
                  </div>

                  {/* Informacje o lekcji */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 2 }}>
                      <div style={{ fontSize: "0.9rem", fontWeight: 800, color: "var(--text-primary)", textDecoration: isCanceled ? "line-through" : "none", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {sub?.name || "Nieznany"}
                      </div>
                    </div>
                    
                    {changeLabel && (
                      <div style={{ display: "flex", alignItems: "flex-start", gap: 4, color: isCanceled ? "var(--danger)" : "var(--warning)", fontSize: "0.7rem", fontWeight: 700, marginBottom: 2, lineHeight: 1.3 }}>
                        {isCanceled ? <span style={{fontSize: "0.8rem"}}>❌</span> : <span style={{fontSize: "0.8rem"}}>⚠️</span>} 
                        <span style={{ wordBreak: "break-word" }}>{changeLabel}</span>
                      </div>
                    )}
                    
                    {!isCanceled && les.topic && (
                      <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontStyle: "italic", marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {les.topic}
                      </div>
                    )}
                    
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginTop: 4 }}>
                      <span title={finalTeacher?.name || "Brak nauczyciela"} style={{ fontSize: "0.7rem", color: "var(--text-secondary)", fontWeight: 700, background: "var(--overlay-light)", padding: "2px 6px", borderRadius: 4 }}>
                        {finalTeacher?.initials || finalTeacher?.name?.split(" ")?.map((n:string)=>n[0])?.join("")?.toUpperCase()?.substring(0,2) || "??"}
                      </span>
                      {finalRoom ? (
                        <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "var(--text-secondary)", flexShrink: 0, textDecoration: (change && change.newRoom) ? "underline" : "none", background: "var(--overlay-light)", padding: "2px 6px", borderRadius: 4 }}>
                          Sala {finalRoom}
                        </span>
                      ) : (
                        <span style={{ fontSize: "0.65rem", fontWeight: 600, color: "var(--text-muted)", flexShrink: 0, background: "var(--overlay-light)", padding: "2px 6px", borderRadius: 4 }}>
                          Brak sali
                        </span>
                      )}
                      {user.role !== "student" && cls && <span style={{ fontSize: "0.65rem", color: "var(--text-muted)", background: "var(--bg-base)", padding: "2px 6px", borderRadius: 4 }}>Kl. {cls.name}</span>}
                      {group && <span style={{ fontSize: "0.65rem", color: "var(--accent)", background: "rgba(99,102,241,0.1)", padding: "2px 6px", borderRadius: 4 }}>Gr. {group.name}</span>}
                    </div>
                  </div>
                </div>
              );

              if (user.role === "teacher") {
                return (
                  <Link key={idx} href={`/dashboard/teacher/lesson/${les.id}?date=${dateStr}`} style={{ textDecoration: "none", display: "block", transition: "transform 0.2s" }}>
                    {innerContent}
                  </Link>
                );
              }

              return React.cloneElement(innerContent, { key: idx });
            }).filter(Boolean);
            })()
          )}
        </div>
      </Card>
    );
  };

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20, minHeight: "100%" }}>
      <Card delay={0}>
        <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: isMobile ? "flex-start" : "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
            <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: "rgba(0,122,255,0.1)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Calendar size={22} />
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800 }}>Twój Plan Lekcji</h2>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 4, flexWrap: "wrap" }}>
                <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
                  Tydzień: {weekDates[0]} - {weekDates[4]}
                </p>
                <div style={{ display: "flex", gap: 8 }}>
                  <span style={{ fontSize: "0.75rem", fontWeight: 600, background: "rgba(99,102,241,0.1)", color: "var(--accent)", padding: "2px 8px", borderRadius: 12 }}>
                    {weeklyStats.total} lekcji
                  </span>
                  {weeklyStats.changes > 0 && (
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, background: "rgba(245,158,11,0.1)", color: "var(--warning)", padding: "2px 8px", borderRadius: 12 }}>
                      {weeklyStats.changes} zmian
                    </span>
                  )}
                  {weeklyStats.gaps > 0 && (
                    <span style={{ fontSize: "0.75rem", fontWeight: 600, background: "rgba(239,68,68,0.1)", color: "var(--danger)", padding: "2px 8px", borderRadius: 12 }}>
                      {weeklyStats.gaps} okienek
                    </span>
                  )}
                </div>
              </div>
            </div>
            {!isMobile && (
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => changeWeek(-1)} className="btn btn-outline" style={{ display: "flex", gap: 6, alignItems: "center", padding: "8px 12px" }}>
                  <ChevronLeft size={16} /> Poprzedni
                </button>
                <button onClick={goToCurrent} className="btn btn-outline" style={{ display: "flex", gap: 6, alignItems: "center", padding: "8px 12px" }}>
                  Obecny
                </button>
                <button onClick={() => changeWeek(1)} className="btn btn-outline" style={{ display: "flex", gap: 6, alignItems: "center", padding: "8px 12px" }}>
                  Następny <ChevronRight size={16} />
                </button>
                <WeekPicker initialDate={weekDates[0]} />
              </div>
            )}
          </div>
          
          {isMobile && (
            <div style={{ display: "flex", gap: 8, width: "100%", marginTop: 10, justifyContent: "space-between" }}>
              <button onClick={() => changeWeek(-1)} className="btn btn-outline" style={{ padding: "8px", display: "flex", alignItems: "center" }}>
                <ChevronLeft size={16} />
              </button>
              <WeekPicker initialDate={weekDates[0]} />
              <button onClick={goToCurrent} className="btn btn-outline" style={{ padding: "8px 12px", flex: 1, textAlign: "center" }}>
                Obecny
              </button>
              <button onClick={() => changeWeek(1)} className="btn btn-outline" style={{ padding: "8px", display: "flex", alignItems: "center" }}>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </div>
      </Card>

      {/* Mobile Days Selector */}
      {isMobile && (
        <div style={{ 
          display: "flex", 
          overflowX: "auto", 
          gap: 8, 
          paddingBottom: 8,
          scrollbarWidth: "none", // Firefox
          WebkitOverflowScrolling: "touch",
        }}>
          <style dangerouslySetInnerHTML={{__html: `
            div::-webkit-scrollbar { display: none; }
          `}} />
          {days.map((d: string, i: number) => {
            const isSelected = i === selectedDay;
            const isToday = weekOffset === 0 && currentDayOfWeek === (i + 1);
            
            return (
              <div 
                key={i}
                onClick={() => setSelectedDay(i)}
                style={{
                  padding: "10px 16px",
                  borderRadius: "var(--radius-md)",
                  background: isSelected ? "var(--accent)" : "var(--bg-card)",
                  color: isSelected ? "#fff" : "var(--text-primary)",
                  border: `1px solid ${isToday && !isSelected ? "var(--accent)" : "transparent"}`,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  minWidth: 80,
                  cursor: "pointer",
                  flexShrink: 0,
                  transition: "all 0.2s"
                }}
              >
                <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>{d.substring(0, 3)}</span>
                <span style={{ fontSize: "0.7rem", opacity: 0.8 }}>{weekDates[i].substring(5)}</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Days Container */}
      <div 
        onTouchStart={isMobile ? onTouchStart : undefined}
        onTouchMove={isMobile ? onTouchMove : undefined}
        onTouchEnd={isMobile ? onTouchEnd : undefined}
        style={{ 
          display: "flex", 
          gap: 20, 
          flexDirection: isMobile ? "column" : "row",
          flex: 1, // expands to fill height
          alignItems: "stretch"
        }}
      >
        {days.map((d: string, i: number) => {
          const dayNum = i + 1;
          const dateStr = weekDates[i];
          return renderDayColumn(dayNum, dateStr, d, i);
        })}
      </div>
    </div>
  );
}
