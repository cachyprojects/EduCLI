"use client";

import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";
import { addScheduleEntry, deleteScheduleEntry, clearClassSchedule, editScheduleEntry, addScheduleChange, addGlobalHolidays, addClassEvent, bulkDeleteScheduleEntries } from "@/actions/schedule";
import { toast } from "sonner";
import { Plus, Trash2, CalendarX2, Edit2, CalendarPlus, CheckSquare, Square, ChevronLeft, ChevronRight } from "lucide-react";
import Modal from "@/components/ui/Modal";
import MultiDatePicker from "@/components/ui/MultiDatePicker";
import WeekPicker from "@/components/ui/WeekPicker";

export default function ScheduleForm({ classes, subjects, initialSchedule, teacherOptions, groups, bellTimes }: { classes: any[], subjects: any[], initialSchedule: any[], teacherOptions: any[], groups: any[], bellTimes: any[] }) {
  const [selectedClass, setSelectedClass] = useState(classes[0]?.id || "");
  const [day, setDay] = useState(1);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || "");
  const [teacherId, setTeacherId] = useState(teacherOptions[0]?.id || "");
  const [groupId, setGroupId] = useState("");
  const [lessonNumber, setLessonNumber] = useState(bellTimes[0]?.lessonNumber || 1);
  const [room, setRoom] = useState("");
  const [isPending, startTransition] = useTransition();

  const [weekOffset, setWeekOffset] = useState(0);
  const [selectedLessons, setSelectedLessons] = useState<number[]>([]);

  // Modals state
  const [showHolidaysModal, setShowHolidaysModal] = useState(false);
  const [holidayDates, setHolidayDates] = useState<string[]>([]);
  const [holidayName, setHolidayName] = useState("");

  const [showEventModal, setShowEventModal] = useState(false);
  const [eventDate, setEventDate] = useState("");
  const [eventStart, setEventStart] = useState(1);
  const [eventEnd, setEventEnd] = useState(1);
  const [eventDesc, setEventDesc] = useState("");

  const [editingLesson, setEditingLesson] = useState<any>(null);
  const [editTab, setEditTab] = useState<"permanent" | "temporary">("permanent");
  const [pSubject, setPSubject] = useState("");
  const [pTeacher, setPTeacher] = useState("");
  const [pGroup, setPGroup] = useState("");
  const [pRoom, setPRoom] = useState("");
  const [tDate, setTDate] = useState("");
  const [tType, setTType] = useState<"canceled" | "substitution" | "room_change" | "moved">("canceled");
  const [tTeacher, setTTeacher] = useState("");
  const [tRoom, setTRoom] = useState("");
  const [tComment, setTComment] = useState("");
  const [tNewLessonNumber, setTNewLessonNumber] = useState("");

  const handleAdd = () => {
    if (!selectedClass || !subjectId || !teacherId || !lessonNumber) { toast.error("Wypełnij wymagane pola"); return; }
    startTransition(async () => {
      try {
        await addScheduleEntry(Number(selectedClass), Number(subjectId), Number(teacherId), groupId ? Number(groupId) : null, day, Number(lessonNumber), room);
        toast.success("Dodano do planu");
      } catch (e) {
        toast.error("Błąd");
      }
    });
  };

  const handleClear = () => {
    if (!selectedClass) return;
    if (!confirm("Czy na pewno chcesz usunąć CAŁY plan dla wybranej klasy?")) return;
    startTransition(async () => {
      try {
        await clearClassSchedule(Number(selectedClass));
        toast.success("Plan został wyczyszczony");
      } catch (e) {
        toast.error("Błąd");
      }
    });
  };

  const toggleSelection = (id: number) => {
    setSelectedLessons(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleBulkDelete = () => {
    if (selectedLessons.length === 0) return;
    if (!confirm(`Czy usunąć ${selectedLessons.length} zaznaczonych lekcji?`)) return;
    startTransition(async () => {
      try {
        await bulkDeleteScheduleEntries(selectedLessons);
        toast.success("Usunięto zaznaczone lekcje");
        setSelectedLessons([]);
      } catch (e) {
        toast.error("Błąd");
      }
    });
  };

  const handleAddGlobalHolidays = () => {
    if (holidayDates.length === 0 || !holidayName) { toast.error("Wybierz dni i podaj opis"); return; }
    startTransition(async () => {
      try {
        await addGlobalHolidays(holidayDates, holidayName);
        toast.success("Dodano globalne dni wolne");
        setShowHolidaysModal(false);
        setHolidayDates([]);
        setHolidayName("");
      } catch (e) {
        toast.error("Błąd zapisu");
      }
    });
  };

  const handleAddClassEvent = () => {
    if (!eventDate || !eventDesc) { toast.error("Uzupełnij datę i opis"); return; }
    startTransition(async () => {
      try {
        await addClassEvent(Number(selectedClass), eventDate, Number(eventStart), Number(eventEnd), eventDesc);
        toast.success("Dodano wydarzenie klasowe");
        setShowEventModal(false);
        setEventDate("");
        setEventDesc("");
      } catch (e) {
        toast.error("Błąd zapisu");
      }
    });
  };

  const handleOpenEdit = (les: any, dateStr?: string) => {
    setEditingLesson(les);
    setEditTab("permanent");
    setPSubject(String(les.subjectId));
    setPTeacher(String(les.teacherId));
    setPGroup(les.groupId ? String(les.groupId) : "");
    setPRoom(les.room || "");

    setTDate(dateStr || "");
    setTType("canceled");
    setTTeacher("");
    setTRoom("");
    setTComment("");
    setTNewLessonNumber("");
  };

  const handleEditLesson = () => {
    if (!editingLesson) return;
    startTransition(async () => {
      try {
        if (editTab === "permanent") {
          await editScheduleEntry(editingLesson.id, Number(pSubject), Number(pTeacher), pGroup ? Number(pGroup) : null, pRoom);
          toast.success("Zaktualizowano szablon lekcji");
        } else {
          if (!tDate) { toast.error("Wybierz datę zmiany"); return; }
          if (tType === "moved" && !tNewLessonNumber) { toast.error("Wybierz godzinę, na którą przenosisz lekcję"); return; }
          await addScheduleChange(
            editingLesson.id, tDate, tType,
            tTeacher ? Number(tTeacher) : undefined,
            tRoom || undefined,
            tComment,
            tNewLessonNumber ? Number(tNewLessonNumber) : undefined
          );
          toast.success("Dodano jednorazową zmianę");
        }
        setEditingLesson(null);
      } catch (e) {
        toast.error("Błąd zapisu");
      }
    });
  };

  const classSchedule = initialSchedule.filter(s => s.classId === Number(selectedClass));
  const classGroups = groups.filter(g => g.classId === Number(selectedClass));
  const days = ["Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek"];
  const sortedBells = [...bellTimes].sort((a,b)=>a.lessonNumber - b.lessonNumber);

  const today = new Date();
  const currentDayOfWeek = today.getDay();
  const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() + mondayOffset + (weekOffset * 7));

  const weekDates = days.map((_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return d.toISOString().split("T")[0]; // YYYY-MM-DD
  });

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 16 }}>
        <div>
          <label style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--text-muted)", display: "block", marginBottom: 6 }}>Wybierz klasę do edycji planu</label>
          <select className="input" value={selectedClass} onChange={e => setSelectedClass(e.target.value)} style={{ width: "100%", minWidth: 200 }}>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <Button variant="outline" onClick={() => setShowHolidaysModal(true)} style={{ color: "var(--accent)" }}>
            <CalendarPlus size={16} /> Globalne Dni Wolne
          </Button>
          <Button variant="ghost" onClick={handleClear} disabled={isPending || classSchedule.length === 0} style={{ color: "var(--danger)" }}>
            <CalendarX2 size={16} /> Wyczyść plan klasy
          </Button>
        </div>
      </div>

      <div className="divider" style={{ margin: "20px 0" }} />

      <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Dodaj Lekcję (Szablon Tygodniowy)</h3>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, marginBottom: 16 }}>
        <div>
          <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Dzień</label>
          <select className="input" value={day} onChange={e => setDay(Number(e.target.value))}>
            {days.map((d, i) => <option key={i} value={i + 1}>{d}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Godzina lekcyjna</label>
          <select className="input" value={lessonNumber} onChange={e => setLessonNumber(e.target.value)}>
            {sortedBells.map(b => <option key={b.id} value={b.lessonNumber}>Lekcja {b.lessonNumber} ({b.startTime}-{b.endTime})</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Przedmiot</label>
          <select className="input" value={subjectId} onChange={e => setSubjectId(e.target.value)}>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Nauczyciel</label>
          <select className="input" style={{ width: "100%" }} value={teacherId} onChange={e => setTeacherId(e.target.value)}>
            {teacherOptions.map(t => <option key={t.id} value={t.id}>{t.name} {t.surname}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Grupa (opcjonalnie)</label>
          <select className="input" value={groupId} onChange={e => setGroupId(e.target.value)}>
            <option value="">Cała Klasa</option>
            {classGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
        <div>
          <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Sala</label>
          <input type="text" className="input" placeholder="np. Sala 101" value={room} onChange={e => setRoom(e.target.value)} />
        </div>
      </div>
      <Button onClick={handleAdd} disabled={isPending} size="sm"><Plus size={16}/> Dodaj Lekcję do Szablonu</Button>
      
      <div className="divider" style={{ margin: "30px 0" }} />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 12 }}>
        <h3 style={{ fontWeight: 700 }}>Podgląd planu na wybrany tydzień</h3>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Button variant="outline" onClick={() => setWeekOffset(weekOffset - 1)} size="sm">
            <ChevronLeft size={16} /> Poprzedni
          </Button>
          <Button variant="outline" onClick={() => setWeekOffset(0)} size="sm">
            Obecny
          </Button>
          <Button variant="outline" onClick={() => setWeekOffset(weekOffset + 1)} size="sm">
            Następny <ChevronRight size={16} />
          </Button>
          {selectedLessons.length > 0 && (
            <Button variant="outline" onClick={handleBulkDelete} disabled={isPending} style={{ color: "var(--danger)", borderColor: "var(--danger)", marginLeft: 8 }} size="sm">
              <Trash2 size={14}/> Usuń zaznaczone ({selectedLessons.length})
            </Button>
          )}
        </div>
      </div>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        {days.map((d, i) => {
          const dayNum = i + 1;
          const dateStr = weekDates[i];
          const lessons = classSchedule.filter(s => s.dayOfWeek === dayNum).sort((a, b) => a.lessonNumber - b.lessonNumber);

          return (
            <div key={dayNum} style={{ background: "var(--bg-base)", padding: 16, borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12, borderBottom: "1px solid var(--border)", paddingBottom: 8 }}>
                <div>
                  <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)" }}>{d}</h4>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{dateStr}</span>
                </div>
                <button onClick={() => setShowEventModal(true)} title="Dodaj wydarzenie dla klasy" style={{ background: "rgba(0,122,255,0.1)", border: "none", color: "var(--accent)", width: 24, height: 24, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Plus size={14}/></button>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {lessons.length === 0 ? (
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "center", padding: "20px 0" }}>Brak zajęć w szablonie</div>
                ) : (
                  lessons.map(les => {
                    const sub = subjects.find(s => s.id === les.subjectId);
                    const teacher = teacherOptions.find(t => t.id === les.teacherId);
                    const group = groups.find(g => g.id === les.groupId);
                    const bell = bellTimes.find(b => b.lessonNumber === les.lessonNumber);
                    const isSelected = selectedLessons.includes(les.id);
                    
                    return (
                      <div key={les.id} style={{ 
                        position: "relative", padding: "10px", 
                        background: isSelected ? "rgba(0,122,255,0.05)" : "var(--bg-surface)", 
                        borderRadius: "var(--radius-sm)", 
                        border: `1px solid ${isSelected ? "var(--accent)" : "var(--overlay-light)"}`,
                        cursor: "pointer"
                      }} onClick={() => toggleSelection(les.id)}>
                        
                        <div style={{ position: "absolute", top: 8, right: 8, display: "flex", gap: 6 }}>
                          <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(les, dateStr); }} style={{ background: "none", border: "none", color: "var(--text-secondary)", cursor: "pointer" }}><Edit2 size={14}/></button>
                          <div style={{ color: isSelected ? "var(--accent)" : "var(--border)" }}>
                            {isSelected ? <CheckSquare size={16} /> : <Square size={16} />}
                          </div>
                        </div>

                        <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent)" }}>{bell ? `${bell.startTime} - ${bell.endTime}` : `Lekcja ${les.lessonNumber}`}</div>
                        <div style={{ fontSize: "0.9rem", fontWeight: 600, marginTop: 4, paddingRight: 40 }}>
                          {sub?.name}
                          {group && <span style={{ marginLeft: 6, fontSize: "0.75rem", background: "var(--overlay-strong)", padding: "2px 6px", borderRadius: 4 }}>{group.name}</span>}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: 4 }}>{teacher?.name}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: 2 }}>{les.room}</div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Global Holidays Modal */}
      <Modal isOpen={showHolidaysModal} onClose={() => setShowHolidaysModal(false)} title="Globalne Dni Wolne">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Zaznacz dni w kalendarzu, które mają być dniami wolnymi dla całej szkoły.</p>
          <div style={{ display: "flex", justifyContent: "center" }}>
            <MultiDatePicker selectedDates={holidayDates} onChange={setHolidayDates} />
          </div>
          <div>
            <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Opis (np. Święto Niepodległości)</label>
            <input type="text" className="input" style={{ width: "100%" }} value={holidayName} onChange={e => setHolidayName(e.target.value)} />
          </div>
          <Button onClick={handleAddGlobalHolidays} disabled={isPending || holidayDates.length === 0 || !holidayName}>Zapisz dni wolne</Button>
        </div>
      </Modal>

      {/* Class Event Modal */}
      <Modal isOpen={showEventModal} onClose={() => setShowEventModal(false)} title="Wydarzenie dla Klasy">
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Dodaj wydarzenie (np. Wycieczka), które przykryje normalny plan lekcji w wybranym dniu.</p>
          <div>
            <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Data Wydarzenia</label>
            <input type="date" className="input" style={{ width: "100%" }} value={eventDate} onChange={e => setEventDate(e.target.value)} />
          </div>
          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Od Lekcji</label>
              <select className="input" style={{ width: "100%" }} value={eventStart} onChange={e => setEventStart(Number(e.target.value))}>
                {sortedBells.map(b => <option key={b.id} value={b.lessonNumber}>{b.lessonNumber}</option>)}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Do Lekcji włącznie</label>
              <select className="input" style={{ width: "100%" }} value={eventEnd} onChange={e => setEventEnd(Number(e.target.value))}>
                {sortedBells.map(b => <option key={b.id} value={b.lessonNumber}>{b.lessonNumber}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: 6, display: "block" }}>Opis (np. Wycieczka do kina)</label>
            <input type="text" className="input" style={{ width: "100%" }} value={eventDesc} onChange={e => setEventDesc(e.target.value)} />
          </div>
          <Button onClick={handleAddClassEvent} disabled={isPending}>Zapisz Wydarzenie</Button>
        </div>
      </Modal>

      {/* Edit Lesson Modal */}
      <Modal isOpen={!!editingLesson} onClose={() => setEditingLesson(null)} title="Edytuj Lekcję">
        {editingLesson && (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ display: "flex", gap: 8, background: "var(--bg-base)", padding: 4, borderRadius: "var(--radius-md)" }}>
              <button 
                onClick={() => setEditTab("permanent")} 
                style={{ flex: 1, padding: "8px 0", borderRadius: "var(--radius-sm)", border: "none", background: editTab === "permanent" ? "var(--bg-card)" : "transparent", color: editTab === "permanent" ? "var(--text-primary)" : "var(--text-muted)", fontWeight: editTab === "permanent" ? 700 : 500, cursor: "pointer", transition: "all 0.2s" }}>
                Zmiana Stała (Szablon)
              </button>
              <button 
                onClick={() => setEditTab("temporary")} 
                style={{ flex: 1, padding: "8px 0", borderRadius: "var(--radius-sm)", border: "none", background: editTab === "temporary" ? "var(--bg-card)" : "transparent", color: editTab === "temporary" ? "var(--text-primary)" : "var(--text-muted)", fontWeight: editTab === "temporary" ? 700 : 500, cursor: "pointer", transition: "all 0.2s" }}>
                Zmiana Chwilowa
              </button>
            </div>

            {editTab === "permanent" ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 4 }}>Nadpiszesz bazowy plan dla wszystkich tygodni.</p>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Przedmiot</label>
                  <select className="input" style={{ width: "100%" }} value={pSubject} onChange={e => setPSubject(e.target.value)}>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Nauczyciel</label>
                  <select className="input" style={{ width: "100%" }} value={pTeacher} onChange={e => setPTeacher(e.target.value)}>
                    {teacherOptions.map(t => <option key={t.id} value={t.id}>{t.name} {t.surname}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Sala</label>
                  <input type="text" className="input" style={{ width: "100%" }} value={pRoom} onChange={e => setPRoom(e.target.value)} />
                </div>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Grupa</label>
                  <select className="input" style={{ width: "100%" }} value={pGroup} onChange={e => setPGroup(e.target.value)}>
                    <option value="">Cała Klasa</option>
                    {classGroups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                  </select>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: 4 }}>Wprowadź jednorazową zmianę w planie na dzień <strong>{tDate}</strong>.</p>
                <div>
                  <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Typ Zmiany</label>
                  <select className="input" style={{ width: "100%" }} value={tType} onChange={(e: any) => setTType(e.target.value)}>
                    <option value="canceled">Odwołane</option>
                    <option value="substitution">Zastępstwo</option>
                    <option value="room_change">Zmiana sali</option>
                    <option value="moved">Przeniesienie</option>
                  </select>
                </div>

                {tType === "substitution" && (
                  <div>
                    <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Nauczyciel zastępujący</label>
                    <select className="input" style={{ width: "100%" }} value={tTeacher} onChange={e => setTTeacher(e.target.value)}>
                      <option value="">Wybierz...</option>
                      {teacherOptions.map(t => <option key={t.id} value={t.id}>{t.name} {t.surname}</option>)}
                    </select>
                  </div>
                )}
                
                {(tType === "substitution" || tType === "room_change") && (
                  <div>
                    <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Nowa Sala</label>
                    <input type="text" className="input" style={{ width: "100%" }} value={tRoom} onChange={e => setTRoom(e.target.value)} />
                  </div>
                )}

                {tType === "moved" && (
                  <div>
                    <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Przenieś na (Wybierz godzinę na podaną wyżej datę)</label>
                    <select className="input" style={{ width: "100%" }} value={tNewLessonNumber} onChange={e => setTNewLessonNumber(e.target.value)}>
                      <option value="">Wybierz...</option>
                      {sortedBells.map(b => {
                        const tDayOfWeek = tDate ? new Date(tDate).getDay() || 7 : 0;
                        const existing = classSchedule.find(l => l.dayOfWeek === tDayOfWeek && l.lessonNumber === b.lessonNumber);
                        const subName = existing ? subjects.find(s => s.id === existing.subjectId)?.name || "Zajęte" : "Wolne";
                        return (
                          <option key={b.id} value={b.lessonNumber}>Lekcja {b.lessonNumber} ({b.startTime}-{b.endTime}) - {subName}</option>
                        );
                      })}
                    </select>
                  </div>
                )}
                
                <div>
                  <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Powód (Komentarz)</label>
                  <input type="text" className="input" style={{ width: "100%" }} placeholder="Np. choroba nauczyciela, wycieczka" value={tComment} onChange={e => setTComment(e.target.value)} />
                </div>
              </div>
            )}
            <Button onClick={handleEditLesson} disabled={isPending}>Zapisz Zmiany</Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
