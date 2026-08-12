"use client";

import { useState, useEffect, useTransition } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, X, BookOpen } from "lucide-react";
import { toast } from "sonner";
import { getClassCalendarData } from "@/actions/calendar";
import { addExam, deleteExam } from "@/actions/exams";
import { addHomework, deleteHomework } from "@/actions/homework";

export default function ClassCalendarClient({ classes, subjects, allSubjects }: { classes: any[], subjects: any[], allSubjects: any[] }) {
  const [selectedClassId, setSelectedClassId] = useState<number | "">("");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [isPending, startTransition] = useTransition();
  const [data, setData] = useState<{ exams: any[], homework: any[] }>({ exams: [], homework: [] });
  
  const [showModal, setShowModal] = useState(false);
  const [modalDate, setModalDate] = useState<string>("");
  const [modalType, setModalType] = useState<"exam" | "homework">("exam");
  
  const [subjectId, setSubjectId] = useState<string>(subjects[0]?.id?.toString() || "");
  const [category, setCategory] = useState<string>("Sprawdzian");
  const [description, setDescription] = useState<string>("");

  useEffect(() => {
    if (selectedClassId) {
      loadData(Number(selectedClassId));
    }
  }, [selectedClassId]);

  const loadData = async (cId: number) => {
    try {
      const res = await getClassCalendarData(cId);
      setData(res);
    } catch (e) {
      toast.error("Błąd pobierania danych kalendarza");
    }
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => {
    let day = new Date(year, month, 1).getDay();
    return day === 0 ? 7 : day;
  };

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

  const handleOpenModal = (dateStr: string) => {
    setModalDate(dateStr);
    setDescription("");
    setShowModal(true);
  };

  const handleAdd = () => {
    if (!description || !subjectId) return toast.error("Wypełnij wymagane pola");
    
    startTransition(async () => {
      try {
        if (modalType === "exam") {
          await addExam(Number(subjectId), Number(selectedClassId), category, description, modalDate);
        } else {
          await addHomework(Number(subjectId), Number(selectedClassId), description, modalDate);
        }
        toast.success("Dodano pomyślnie");
        setShowModal(false);
        loadData(Number(selectedClassId));
      } catch (e) {
        toast.error("Błąd dodawania");
      }
    });
  };

  const handleDeleteExam = (id: number) => {
    startTransition(async () => {
      try {
        await deleteExam(id);
        toast.success("Usunięto sprawdzian");
        loadData(Number(selectedClassId));
      } catch (e) {
        toast.error("Błąd usuwania");
      }
    });
  };

  const handleDeleteHomework = (id: number) => {
    startTransition(async () => {
      try {
        await deleteHomework(id);
        toast.success("Usunięto zadanie");
        loadData(Number(selectedClassId));
      } catch (e) {
        toast.error("Błąd usuwania");
      }
    });
  };

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card delay={0}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: "rgba(99,102,241,0.1)", color: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <CalendarIcon size={22} />
            </div>
            <div>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800 }}>Kalendarz Klasy</h2>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: 2 }}>Zarządzaj sprawdzianami i zadaniami domowymi.</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 700 }}>Klasa:</span>
            <select className="input" value={selectedClassId} onChange={e => setSelectedClassId(e.target.value ? Number(e.target.value) : "")} style={{ minWidth: 150 }}>
              <option value="">Wybierz klasę...</option>
              {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
      </Card>

      {!selectedClassId ? (
        <Card delay={0.1}>
          <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)" }}>
            <BookOpen size={48} style={{ margin: "0 auto 16px", opacity: 0.2 }} />
            <h3>Wybierz klasę z menu powyżej</h3>
            <p style={{ fontSize: "0.85rem", marginTop: 8 }}>Aby zobaczyć i dodawać terminy sprawdzianów lub zadań.</p>
          </div>
        </Card>
      ) : (
        <Card delay={0.1}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, textTransform: "capitalize" }}>
              {currentDate.toLocaleDateString("pl-PL", { month: "long", year: "numeric" })}
            </h3>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="btn btn-outline" onClick={prevMonth} style={{ padding: "8px 12px" }}><ChevronLeft size={16} /></button>
              <button className="btn btn-outline" onClick={() => setCurrentDate(new Date())} style={{ padding: "8px 16px", fontSize: "0.85rem", fontWeight: 600 }}>Dziś</button>
              <button className="btn btn-outline" onClick={nextMonth} style={{ padding: "8px 12px" }}><ChevronRight size={16} /></button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 1, background: "var(--border)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
            {["Pon", "Wto", "Śro", "Czw", "Pią", "Sob", "Nie"].map((d, i) => (
              <div key={d} style={{ background: "rgba(0,0,0,0.2)", padding: "12px 8px", textAlign: "center", fontSize: "0.75rem", fontWeight: 700, color: i >= 5 ? "var(--danger)" : "var(--text-muted)" }}>
                {d}
              </div>
            ))}
            
            {Array.from({ length: firstDay - 1 }).map((_, i) => (
              <div key={`empty-${i}`} style={{ background: "var(--bg-base)", minHeight: 120 }}></div>
            ))}
            
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${year}-${(month + 1).toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
              const isToday = dateStr === new Date().toISOString().split("T")[0];
              const dayOfWeek = (firstDay - 1 + i) % 7;
              const isWeekend = dayOfWeek >= 5;

              const dayExams = data.exams.filter(e => e.date.startsWith(dateStr));
              const dayHomework = data.homework.filter(h => h.dueDate.startsWith(dateStr));

              return (
                <div key={day} style={{ background: isToday ? "rgba(99,102,241,0.05)" : "var(--glass-bg)", minHeight: 120, padding: 8, display: "flex", flexDirection: "column", gap: 4, position: "relative", border: isToday ? "1px solid var(--accent)" : "none" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <span style={{ fontSize: "0.85rem", fontWeight: 700, color: isWeekend ? "var(--danger)" : (isToday ? "var(--accent)" : "var(--text-primary)") }}>{day}</span>
                    <button 
                      onClick={() => handleOpenModal(dateStr)}
                      style={{ background: "var(--bg-base)", border: "1px solid var(--border)", borderRadius: 4, color: "var(--text-primary)", cursor: "pointer", display: "flex", padding: 2 }}
                      title="Dodaj"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, marginTop: 4, overflowY: "auto", flex: 1 }}>
                    {dayExams.map(ex => (
                      <div key={`ex-${ex.id}`} style={{ background: "rgba(220,38,38,0.1)", border: "1px solid rgba(220,38,38,0.2)", borderRadius: 4, padding: "4px 6px", fontSize: "0.7rem", position: "relative" }} className="group">
                        <div style={{ fontWeight: 800, color: "#ef4444" }}>{ex.category}</div>
                        <div style={{ color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{allSubjects.find(s => s.id === ex.subjectId)?.name}</div>
                        <div style={{ color: "var(--text-secondary)", fontSize: "0.65rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{ex.description}</div>
                        <button onClick={() => handleDeleteExam(ex.id)} style={{ position: "absolute", top: 2, right: 2, background: "none", border: "none", color: "#ef4444", cursor: "pointer" }}><X size={12} /></button>
                      </div>
                    ))}
                    {dayHomework.map(hw => (
                      <div key={`hw-${hw.id}`} style={{ background: "rgba(37,99,235,0.1)", border: "1px solid rgba(37,99,235,0.2)", borderRadius: 4, padding: "4px 6px", fontSize: "0.7rem", position: "relative" }}>
                        <div style={{ fontWeight: 800, color: "#3b82f6" }}>Zadanie</div>
                        <div style={{ color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{allSubjects.find(s => s.id === hw.subjectId)?.name}</div>
                        <div style={{ color: "var(--text-secondary)", fontSize: "0.65rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{hw.description}</div>
                        <button onClick={() => handleDeleteHomework(hw.id)} style={{ position: "absolute", top: 2, right: 2, background: "none", border: "none", color: "#3b82f6", cursor: "pointer" }}><X size={12} /></button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {showModal && (
        <div style={{ position: "fixed", inset: 0, zIndex: 9999, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div className="glass" style={{ width: "100%", maxWidth: 400, padding: 24, borderRadius: "var(--radius-lg)", position: "relative", boxShadow: "0 20px 40px rgba(0,0,0,0.5)" }}>
            <button onClick={() => setShowModal(false)} style={{ position: "absolute", top: 16, right: 16, background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}><X size={20}/></button>
            
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: 16 }}>Dodaj dla klasy ({modalDate})</h3>
            
            <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
              <Button variant={modalType === "exam" ? "primary" : "outline"} onClick={() => setModalType("exam")} style={{ flex: 1, justifyContent: "center" }}>Sprawdzian</Button>
              <Button variant={modalType === "homework" ? "primary" : "outline"} onClick={() => setModalType("homework")} style={{ flex: 1, justifyContent: "center" }}>Zadanie dom.</Button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Przedmiot (Twój)</label>
                <select className="input" value={subjectId} onChange={e => setSubjectId(e.target.value)} style={{ width: "100%" }}>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>

              {modalType === "exam" && (
                <div>
                  <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Kategoria</label>
                  <select className="input" value={category} onChange={e => setCategory(e.target.value)} style={{ width: "100%" }}>
                    <option value="Sprawdzian">Sprawdzian</option>
                    <option value="Kartkówka">Kartkówka</option>
                    <option value="Projekt">Projekt</option>
                    <option value="Odpowiedź">Odpowiedź</option>
                  </select>
                </div>
              )}

              <div>
                <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Opis / Zagadnienia</label>
                <input type="text" className="input" value={description} onChange={e => setDescription(e.target.value)} placeholder="Wpisz opis..." style={{ width: "100%" }} />
              </div>
            </div>

            <Button variant="primary" onClick={handleAdd} disabled={isPending || !description || !subjectId} style={{ width: "100%", justifyContent: "center", marginTop: 24, padding: "12px" }}>
              Dodaj
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
