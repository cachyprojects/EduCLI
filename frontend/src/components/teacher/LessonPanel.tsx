"use client";

import { useState, useTransition, useMemo, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { toast } from "sonner";
import {
  Check, X, Clock, CheckSquare, GraduationCap, BookOpen, AlertTriangle,
  Plus, Trash2, TrendingUp, Edit3, ChevronLeft, ChevronRight, Zap,
  BarChart2, User, ChevronRight as ChevRight, ShieldOff, ShieldCheck, Pencil,
  History, FileText, Activity, ClipboardList, Target, Mic, Pin, MapPin
} from "lucide-react";
import { upsertAttendance } from "@/actions/attendance";
import { addHomework, deleteHomework } from "@/actions/homework";
import { addExam, deleteExam } from "@/actions/exams";
import { updateLessonTopic } from "@/actions/schedule";
import { addGradeColumn, deleteGradeColumn, upsertGrade } from "@/actions/grades";
import { addRemark, deleteRemark, voidRemark, setBaseBehaviorPoints } from "@/actions/remarks";
import { parseGradeValue } from "@/lib/gradeUtils";

// ── Types ──────────────────────────────────────────────────────────────────────
interface Student {
  id: number; name: string; surname: string; baseBehaviorPoints?: number;
}

interface LessonData {
  id: number;
  classId: number | null;
  subjectId: number;
  subjectName: string;
  className?: string;
  lessonNumber?: number;
  room?: string | null;
  bellStart?: string;
  bellEnd?: string;
  topic: string;
  topicHistory?: { id: number; scheduleId: number; date: string; topic: string }[];
  date: string;
  teacherId: number;
  isSupervisor: boolean;
  students: Student[];
  initialAttendance: { studentId: number; status: string }[];
  gradeColumns: any[];
  grades: any[];
  remarks: any[];
  homework: any[];
  exams: any[];
}

// ── Helpers ────────────────────────────────────────────────────────────────────
const COL_CATEGORIES: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  sprawdzian:   { label: "Sprawdzian",   color: "#ef4444", bg: "rgba(239,68,68,0.12)",   icon: FileText },
  kartkowka:    { label: "Kartkówka",    color: "#f97316", bg: "rgba(249,115,22,0.12)",  icon: ClipboardList },
  praca_domowa: { label: "Praca domowa", color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  icon: BookOpen },
  aktywnosc:    { label: "Aktywność",    color: "#10b981", bg: "rgba(16,185,129,0.12)",  icon: Zap },
  projekt:      { label: "Projekt",      color: "#8b5cf6", bg: "rgba(139,92,246,0.12)",  icon: Target },
  odp_ustna:    { label: "Odp. ustna",   color: "#06b6d4", bg: "rgba(6,182,212,0.12)",   icon: Mic },
  inne:         { label: "Inne",         color: "#6b7280", bg: "rgba(107,114,128,0.12)", icon: Pin },
};

function gradeColor(val: string): string {
  const n = parseGradeValue(val);
  if (n === null) return "#8b5cf6";
  if (n >= 5.5) return "#10b981";
  if (n >= 4.5) return "#22c55e";
  if (n >= 3.5) return "#3b82f6";
  if (n >= 2.75) return "#f59e0b";
  if (n >= 1.75) return "#f97316";
  return "#ef4444";
}

function calcWeightedAvg(studentId: number, cols: any[], grades: any[]): string {
  let sum = 0, wsum = 0;
  for (const c of cols) {
    const g = grades.find((g: any) => g.studentId === studentId && g.columnId === c.id);
    if (!g) continue;
    const n = parseGradeValue(g.value);
    if (n !== null) { sum += n * c.weight; wsum += c.weight; }
  }
  return wsum === 0 ? "–" : (sum / wsum).toFixed(2);
}

const ATT_LABELS: Record<string, { label: string; color: string }> = {
  obecnosc:                    { label: "Obecny",       color: "#10b981" },
  nieobecnosc:                 { label: "Nieobecny",    color: "#ef4444" },
  spoznienie:                  { label: "Spóźnienie",   color: "#f59e0b" },
  nieobecnosc_usprawiedliwiona:{ label: "Nieob. Uspr.", color: "#8b5cf6" },
  spoznienie_usprawiedliwione: { label: "Spóź. Uspr.",  color: "#3b82f6" },
  zwolnienie:                  { label: "Zwolnienie",   color: "#06b6d4" },
  obecnosc_szkolna:            { label: "Ob. Szkolna",  color: "#10b981" },
};

// ── Main Component ─────────────────────────────────────────────────────────────
export default function LessonPanel({ lesson }: { lesson: LessonData }) {
  const router = useRouter();
  const [tab, setTab] = useState<"journal" | "grades" | "remarks" | "exams" | "homework">("journal");
  const [isPending, startTransition] = useTransition();

  // ─── TEMAT ────────────────────────────────────────────────────────────────
  const [topicInput, setTopicInput] = useState(lesson.topic);
  const [topicSaved, setTopicSaved] = useState(!!lesson.topic);
  const [showHistory, setShowHistory] = useState(false);

  const saveTopic = async () => {
    startTransition(async () => {
      try {
        await updateLessonTopic(lesson.id, topicInput, lesson.date);
        setTopicSaved(true);
        toast.success("Temat lekcji zapisany");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // ─── NAWIGACJA DAT ────────────────────────────────────────────────────────
  const navigateDate = (offset: number) => {
    const d = new Date(lesson.date);
    d.setDate(d.getDate() + offset);
    const newDate = d.toISOString().split("T")[0];
    router.push(`/dashboard/teacher/lesson/${lesson.id}?date=${newDate}`);
  };

  // ─── FREKWENCJA ───────────────────────────────────────────────────────────
  const [attState, setAttState] = useState<{ studentId: number; status: string }[]>(lesson.initialAttendance);

  const getAtt = (sid: number) => attState.find(a => a.studentId === sid)?.status || "";

  const handleAtt = (studentId: number, status: string) => {
    setAttState(prev => [...prev.filter(a => a.studentId !== studentId), { studentId, status }]);
    startTransition(async () => {
      try {
        await upsertAttendance(studentId, lesson.subjectId, status, lesson.date);
        toast.success("Zapisano");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleMarkAllPresent = () => {
    lesson.students.forEach(s => { if (!getAtt(s.id)) handleAtt(s.id, "obecnosc"); });
  };

  const presentCount = useMemo(() => attState.filter(a => ["obecnosc", "spoznienie", "obecnosc_szkolna", "spoznienie_usprawiedliwione"].includes(a.status)).length, [attState]);
  const absentCount = useMemo(() => attState.filter(a => ["nieobecnosc", "nieobecnosc_usprawiedliwiona"].includes(a.status)).length, [attState]);
  const unmarkedCount = lesson.students.length - attState.length;

  // ─── OCENY ────────────────────────────────────────────────────────────────
  const [cols, setCols] = useState<any[]>(lesson.gradeColumns);
  const [gradesState, setGradesState] = useState<any[]>(lesson.grades);
  const [showAddCol, setShowAddCol] = useState(false);
  const [colName, setColName] = useState("");
  const [colDesc, setColDesc] = useState("");
  const [colWeight, setColWeight] = useState(1);
  const [colDate, setColDate] = useState(lesson.date);
  const [colCategory, setColCategory] = useState("inne");

  const [editingCell, setEditingCell] = useState<{ studentId: number; columnId: number; studentName: string; colName: string; existing: string } | null>(null);
  const [gradeInput, setGradeInput] = useState("");

  // Quick fill
  const [quickFillCol, setQuickFillCol] = useState<number | null>(null);
  const [quickFillValues, setQuickFillValues] = useState<Record<number, string>>({});
  const quickFillRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const saveGrade = (studentId?: number, columnId?: number, val?: string) => {
    const sId = studentId ?? editingCell?.studentId;
    const cId = columnId ?? editingCell?.columnId;
    const value = (val ?? gradeInput).trim();
    if (!sId || !cId) return;
    startTransition(async () => {
      try {
        await upsertGrade(sId, cId, value);
        setGradesState(prev => {
          const without = prev.filter((g: any) => !(g.studentId === sId && g.columnId === cId));
          return value === "" ? without : [...without, { studentId: sId, columnId: cId, value, date: new Date().toISOString() }];
        });
        if (!studentId) toast.success(value === "" ? "Usunięto ocenę" : "Zapisano ocenę");
      } catch (e: any) { toast.error(e.message); }
    });
    if (!studentId) setEditingCell(null);
  };

  const saveQuickFill = useCallback(() => {
    const entries = Object.entries(quickFillValues).filter(([, v]) => v.trim() !== "");
    if (entries.length === 0) { setQuickFillCol(null); return; }
    startTransition(async () => {
      try {
        for (const [sid, val] of entries) {
          await upsertGrade(parseInt(sid), quickFillCol!, val.trim());
          setGradesState(prev => {
            const without = prev.filter((g: any) => !(g.studentId === parseInt(sid) && g.columnId === quickFillCol));
            return [...without, { studentId: parseInt(sid), columnId: quickFillCol, value: val.trim(), date: new Date().toISOString() }];
          });
        }
        toast.success(`Zapisano ${entries.length} ocen`);
      } catch (e: any) { toast.error(e.message); }
    });
    setQuickFillCol(null);
    setQuickFillValues({});
  }, [quickFillValues, quickFillCol]);

  const handleAddCol = () => {
    if (!colName) { toast.error("Podaj nazwę rubryki"); return; }
    startTransition(async () => {
      try {
        await addGradeColumn(lesson.subjectId, lesson.classId!, colName, colWeight, colDesc, colCategory);
        setCols(prev => [...prev, { id: Date.now(), subjectId: lesson.subjectId, classId: lesson.classId, name: colName, description: colDesc, weight: colWeight, date: colDate, category: colCategory }]);
        setShowAddCol(false); setColName(""); setColDesc(""); setColWeight(1); setColCategory("inne");
        toast.success("Dodano rubrykę");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleDeleteCol = (id: number) => {
    if (!confirm("Usunąć rubrykę z wszystkimi ocenami?")) return;
    startTransition(async () => {
      try {
        await deleteGradeColumn(id);
        setCols(prev => prev.filter((c: any) => c.id !== id));
        setGradesState(prev => prev.filter((g: any) => g.columnId !== id));
        toast.success("Usunięto rubrykę");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // ─── UWAGI ────────────────────────────────────────────────────────────────
  const [remarksState, setRemarksState] = useState<any[]>(lesson.remarks);
  const [remarkStudent, setRemarkStudent] = useState(lesson.students[0]?.id ?? 0);
  const [remarkType, setRemarkType] = useState("negatywna");
  const [remarkPoints, setRemarkPoints] = useState("");
  const [remarkContent, setRemarkContent] = useState("");
  const [remarkFilter, setRemarkFilter] = useState<number | "">("");
  const [remarkTypeFilter, setRemarkTypeFilter] = useState("");

  // Void remark dialog
  const [voidingId, setVoidingId] = useState<number | null>(null);
  const [voidReason, setVoidReason] = useState("");

  // Edit base points
  const [editingPoints, setEditingPoints] = useState<{ studentId: number; current: number } | null>(null);
  const [pointsInput, setPointsInput] = useState("");
  const [studentsState, setStudentsState] = useState<Student[]>(lesson.students);

  const filteredRemarks = useMemo(() =>
    remarksState.filter(r => {
      if (remarkFilter !== "" && r.studentId !== remarkFilter) return false;
      if (remarkTypeFilter && r.type !== remarkTypeFilter) return false;
      return true;
    }).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [remarksState, remarkFilter, remarkTypeFilter]);

  const handleAddRemark = (overrideSid?: number) => {
    const sid = overrideSid ?? remarkStudent;
    if (!remarkContent) { toast.error("Wpisz treść uwagi"); return; }
    startTransition(async () => {
      try {
        await addRemark(sid, remarkType as any, remarkContent, remarkPoints ? parseInt(remarkPoints) : undefined);
        setRemarksState(prev => [...prev, { id: Date.now(), studentId: sid, teacherId: lesson.teacherId, type: remarkType, content: remarkContent, points: remarkPoints ? parseInt(remarkPoints) : null, date: new Date().toISOString() }]);
        setRemarkContent(""); setRemarkPoints("");
        toast.success("Dodano uwagę");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleDeleteRemark = (id: number) => {
    if (!confirm("Usunąć uwagę?")) return;
    startTransition(async () => {
      try {
        await deleteRemark(id);
        setRemarksState(prev => prev.filter(r => r.id !== id));
        toast.success("Usunięto uwagę");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleVoidRemark = () => {
    if (!voidingId || !voidReason.trim()) { toast.error("Podaj powód unieważnienia"); return; }
    startTransition(async () => {
      try {
        await voidRemark(voidingId, voidReason.trim());
        setRemarksState(prev => prev.map(r => r.id === voidingId ? { ...r, voidedBy: lesson.teacherId, voidReason: voidReason.trim(), voidedAt: new Date().toISOString() } : r));
        toast.success("Uwaga unieważniona");
        setVoidingId(null); setVoidReason("");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleSetBasePoints = () => {
    if (!editingPoints) return;
    const pts = parseInt(pointsInput);
    if (isNaN(pts)) { toast.error("Podaj prawidłową liczbę"); return; }
    startTransition(async () => {
      try {
        await setBaseBehaviorPoints(editingPoints.studentId, pts);
        setStudentsState(prev => prev.map(s => s.id === editingPoints.studentId ? { ...s, baseBehaviorPoints: pts } : s));
        toast.success("Zaktualizowano punkty startowe");
        setEditingPoints(null); setPointsInput("");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const calcBehaviorPoints = (studentId: number) => {
    const s = studentsState.find(s => s.id === studentId);
    const base = s?.baseBehaviorPoints ?? 100;
    let sum = base;
    for (const r of remarksState) {
      if (r.studentId !== studentId) continue;
      if (r.voidedBy) continue;
      if (r.points) sum += r.points;
    }
    return sum;
  };

  // ─── SPRAWDZIANY ──────────────────────────────────────────────────────────
  const [examList, setExamList] = useState<any[]>(lesson.exams);
  const [examDate, setExamDate] = useState(lesson.date);
  const [examDesc, setExamDesc] = useState("");
  const [examCategory, setExamCategory] = useState("Sprawdzian");

  const handleAddExam = () => {
    if (!examDate || !examDesc) { toast.error("Uzupełnij datę i opis"); return; }
    startTransition(async () => {
      try {
        await addExam(lesson.subjectId, lesson.classId!, examCategory, examDesc, examDate);
        setExamList(prev => [...prev, { id: Date.now(), subjectId: lesson.subjectId, classId: lesson.classId, category: examCategory, description: examDesc, date: examDate }]);
        setExamDate(lesson.date); setExamDesc("");
        toast.success("Dodano sprawdzian");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // ─── ZADANIA DOMOWE ───────────────────────────────────────────────────────
  const [hwList, setHwList] = useState<any[]>(lesson.homework);
  const [hwDate, setHwDate] = useState(lesson.date);
  const [hwDesc, setHwDesc] = useState("");

  const handleAddHomework = () => {
    if (!hwDate || !hwDesc) { toast.error("Uzupełnij datę i treść"); return; }
    startTransition(async () => {
      try {
        await addHomework(lesson.subjectId, lesson.classId!, hwDesc, hwDate);
        setHwList(prev => [...prev, { id: Date.now(), subjectId: lesson.subjectId, classId: lesson.classId, description: hwDesc, dueDate: hwDate, dateAssigned: new Date().toISOString() }]);
        setHwDate(lesson.date); setHwDesc("");
        toast.success("Dodano zadanie domowe");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // ─── STYLE ────────────────────────────────────────────────────────────────
  const tabBtn = (t: string) => ({
    padding: "8px 16px", borderRadius: 20,
    border: tab === t ? "none" : "1px solid var(--border)",
    background: tab === t ? "var(--accent)" : "transparent",
    color: tab === t ? "#fff" : "var(--text-secondary)",
    fontWeight: 600, fontSize: "0.83rem", cursor: "pointer",
    display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s",
  } as React.CSSProperties);

  const attBtn = (active: boolean, color: string) => ({
    padding: "5px 11px", borderRadius: 20,
    border: active ? "none" : `1px solid ${color}60`,
    background: active ? color : "transparent",
    color: active ? "#fff" : color,
    fontWeight: 600, fontSize: "0.78rem", cursor: "pointer",
    display: "flex", alignItems: "center", gap: 4, transition: "all 0.2s",
  } as React.CSSProperties);

  const dangerBtn: React.CSSProperties = {
    padding: 7, borderRadius: 8, border: "1px solid rgba(239,68,68,0.3)",
    background: "rgba(239,68,68,0.08)", color: "#ef4444", cursor: "pointer", display: "flex",
  };

  // ── RENDER ─────────────────────────────────────────────────────────────────
  return (
    <div>
      {/* ── Header karta lekcji ── */}
      <Card style={{ padding: "18px 24px", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <span style={{ fontSize: "1.4rem", fontWeight: 800 }}>{lesson.subjectName}</span>
              {lesson.className && (
                <span style={{ fontSize: "0.78rem", padding: "3px 10px", borderRadius: 20, background: "var(--overlay-light)", fontWeight: 700, color: "var(--text-secondary)" }}>
                  Klasa {lesson.className}
                </span>
              )}
              {lesson.room && (
                <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: 3 }}>
                  <MapPin size={12} /> Sala {lesson.room}
                </span>
              )}
            </div>
            <div style={{ fontSize: "0.83rem", color: "var(--text-muted)" }}>
              {lesson.bellStart && lesson.bellEnd
                ? <><Clock size={12} style={{ display: "inline", marginRight: 4 }} />{lesson.bellStart}–{lesson.bellEnd} · {lesson.date}</>
                : lesson.date}
            </div>
          </div>
          {/* Nawigacja dat */}
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <button onClick={() => navigateDate(-7)} style={{ ...attBtn(false, "var(--text-muted)"), border: "1px solid var(--border)" }}>
              <ChevronLeft size={13} /> –7d
            </button>
            <button onClick={() => navigateDate(-1)} style={{ ...attBtn(false, "var(--text-muted)"), border: "1px solid var(--border)" }}>
              <ChevronLeft size={13} /> Poprzednia
            </button>
            <button onClick={() => router.push(`/dashboard/teacher/lesson/${lesson.id}?date=${new Date().toISOString().split("T")[0]}`)}
              style={{ padding: "5px 12px", borderRadius: 20, border: "1px solid var(--accent)", background: "rgba(99,102,241,0.1)", color: "var(--accent)", fontWeight: 700, fontSize: "0.78rem", cursor: "pointer" }}>
              Dziś
            </button>
            <button onClick={() => navigateDate(1)} style={{ ...attBtn(false, "var(--text-muted)"), border: "1px solid var(--border)" }}>
              Następna <ChevronRight size={13} />
            </button>
            <button onClick={() => navigateDate(7)} style={{ ...attBtn(false, "var(--text-muted)"), border: "1px solid var(--border)" }}>
              +7d <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </Card>

      {/* ── Tabs ── */}
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <button style={tabBtn("journal")} onClick={() => setTab("journal")}>
          <Edit3 size={14} /> Dziennik
          {!topicSaved && <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#f59e0b", display: "inline-block" }} />}
        </button>
        <button style={tabBtn("grades")} onClick={() => setTab("grades")}>
          <GraduationCap size={14} /> Oceny <span style={{ opacity: 0.6, fontSize: "0.72rem" }}>({cols.length})</span>
        </button>
        <button style={tabBtn("remarks")} onClick={() => setTab("remarks")}>
          <AlertTriangle size={14} /> Uwagi
          {remarksState.length > 0 && <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "1px 6px", fontSize: "0.72rem" }}>{remarksState.length}</span>}
        </button>
        <button style={tabBtn("exams")} onClick={() => setTab("exams")}>
          <FileText size={14} /> Sprawdziany
          {examList.length > 0 && <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "1px 6px", fontSize: "0.72rem" }}>{examList.length}</span>}
        </button>
        <button style={tabBtn("homework")} onClick={() => setTab("homework")}>
          <BookOpen size={14} /> Zad. domowe
          {hwList.length > 0 && <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "1px 6px", fontSize: "0.72rem" }}>{hwList.length}</span>}
        </button>
      </div>

      {/* ════════════════════════════════════════════
          ── DZIENNIK (Temat + Frekwencja) ──
          ════════════════════════════════════════════ */}
      {tab === "journal" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          {/* Temat lekcji */}
          <Card style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <h3 style={{ margin: 0, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                <Edit3 size={16} style={{ color: "var(--accent)" }} /> Temat lekcji
                <span style={{ fontSize: "0.75rem", fontWeight: 500, color: "var(--text-muted)" }}>{lesson.date}</span>
              </h3>
              <button onClick={() => setShowHistory(!showHistory)}
                style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 20, background: "var(--overlay-light)", border: "1px solid var(--border)", fontSize: "0.78rem", fontWeight: 600, cursor: "pointer", color: "var(--text-secondary)" }}>
                <History size={13} /> Historia ({lesson.topicHistory?.length || 0})
              </button>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input className="input" style={{ flex: 1, fontSize: "1rem" }}
                placeholder="Wpisz temat lekcji..."
                value={topicInput}
                onChange={e => { setTopicInput(e.target.value); setTopicSaved(false); }}
                onKeyDown={e => { if (e.key === "Enter") saveTopic(); }} />
              <Button onClick={saveTopic} disabled={isPending || !topicInput.trim() || topicSaved}>
                {topicSaved ? "✓ Zapisano" : "Zapisz"}
              </Button>
            </div>

            {/* Historia tematów */}
            {showHistory && (lesson.topicHistory?.length || 0) > 0 && (
              <div style={{ marginTop: 14, borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                <h4 style={{ margin: "0 0 8px 0", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-muted)" }}>Historia tematów</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 200, overflowY: "auto" }}>
                  {lesson.topicHistory?.map(t => (
                    <div key={t.id} style={{ display: "flex", gap: 12, padding: "6px 10px", background: "var(--overlay-light)", borderRadius: 8, alignItems: "flex-start" }}>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", whiteSpace: "nowrap", fontWeight: 600 }}>{t.date}</span>
                      <span style={{ fontSize: "0.85rem" }}>{t.topic}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Frekwencja */}
          <Card style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
              <h3 style={{ margin: 0, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
                <CheckSquare size={16} style={{ color: "var(--accent)" }} /> Frekwencja
              </h3>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <div style={{ display: "flex", gap: 10, background: "var(--overlay-light)", padding: "7px 14px", borderRadius: 10, fontSize: "0.82rem" }}>
                  <span><strong style={{ color: "#10b981" }}>{presentCount}</strong> obecnych</span>
                  <span><strong style={{ color: "#ef4444" }}>{absentCount}</strong> nieobecnych</span>
                  {unmarkedCount > 0 && <span><strong style={{ color: "#f59e0b" }}>{unmarkedCount}</strong> nieoznaczonych</span>}
                </div>
                <button onClick={handleMarkAllPresent} disabled={isPending}
                  style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 16px", background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 20, fontWeight: 600, fontSize: "0.82rem", cursor: "pointer" }}>
                  <CheckSquare size={14} /> Wszyscy obecni
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {lesson.students.map(s => {
                const status = getAtt(s.id);
                const meta = ATT_LABELS[status];
                return (
                  <div key={s.id} style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "10px 14px", borderRadius: 10,
                    background: meta ? `${meta.color}10` : "var(--overlay-light)",
                    border: `1px solid ${meta ? meta.color + "28" : "var(--border)"}`,
                    transition: "all 0.2s"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 34, height: 34, borderRadius: "50%", background: meta ? `${meta.color}20` : "var(--overlay-light)", border: `2px solid ${meta ? meta.color : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.8rem", color: meta ? meta.color : "var(--text-muted)" }}>
                        {s.name?.[0]}{s.surname?.[0]}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{s.name} {s.surname}</div>
                        {meta && <div style={{ fontSize: "0.7rem", color: meta.color, fontWeight: 600 }}>{meta.label}</div>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end" }}>
                      <button style={attBtn(status === "obecnosc", "#10b981")} onClick={() => handleAtt(s.id, "obecnosc")} disabled={isPending}><Check size={12} /> Obecny</button>
                      <button style={attBtn(status === "nieobecnosc", "#ef4444")} onClick={() => handleAtt(s.id, "nieobecnosc")} disabled={isPending}><X size={12} /> Nieobecny</button>
                      <button style={attBtn(status === "spoznienie", "#f59e0b")} onClick={() => handleAtt(s.id, "spoznienie")} disabled={isPending}><Clock size={12} /> Spóź.</button>
                      <select value={["nieobecnosc_usprawiedliwiona", "spoznienie_usprawiedliwione", "zwolnienie", "obecnosc_szkolna"].includes(status) ? status : ""}
                        onChange={e => { if (e.target.value) handleAtt(s.id, e.target.value); }} disabled={isPending}
                        style={{ padding: "4px 8px", borderRadius: 20, border: "1px solid var(--border)", background: "var(--overlay-light)", color: "var(--text-secondary)", fontSize: "0.76rem", cursor: "pointer" }}>
                        <option value="">Więcej...</option>
                        <option value="nieobecnosc_usprawiedliwiona">Nieob. Uspr.</option>
                        <option value="spoznienie_usprawiedliwione">Spóź. Uspr.</option>
                        <option value="zwolnienie">Zwolnienie</option>
                        <option value="obecnosc_szkolna">Ob. Szkolna</option>
                      </select>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════════════════
          ── OCENY ──
          ════════════════════════════════════════════ */}
      {tab === "grades" && (
        <Card style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18, alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "1.1rem" }}>Arkusz Ocen – {lesson.subjectName}</h3>
              <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--text-muted)" }}>
                Kliknij komórkę · <Zap size={11} style={{ display: "inline" }} /> Kliknij nagłówek kolumny = szybkie wpisywanie
              </p>
            </div>
            <button onClick={() => setShowAddCol(!showAddCol)}
              style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", borderRadius: 20, border: "1px solid var(--border)", background: showAddCol ? "var(--accent)" : "transparent", color: showAddCol ? "#fff" : "var(--text-primary)", fontWeight: 600, fontSize: "0.83rem", cursor: "pointer", transition: "all 0.2s" }}>
              <Plus size={14} /> Nowa rubryka
            </button>
          </div>

          {showAddCol && (
            <div style={{ marginBottom: 18, background: "var(--overlay-light)", padding: 16, borderRadius: 12, border: "1px solid var(--border)" }}>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <input className="input" placeholder="Nazwa *" value={colName} onChange={e => setColName(e.target.value)} style={{ flex: 2, minWidth: 160 }} />
                <select className="input" value={colCategory} onChange={e => setColCategory(e.target.value)} style={{ flex: 1, minWidth: 140 }}>
                  {Object.entries(COL_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <input type="date" className="input" value={colDate} onChange={e => setColDate(e.target.value)} style={{ width: 160 }} />
                <input type="number" className="input" placeholder="Waga" value={isNaN(colWeight) ? "" : colWeight} onChange={e => setColWeight(parseInt(e.target.value))} style={{ width: 80 }} min={1} max={10} />
                <input className="input" placeholder="Opis (opcjonalnie)" value={colDesc} onChange={e => setColDesc(e.target.value)} style={{ flex: 2, minWidth: 120 }} />
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <Button onClick={handleAddCol} disabled={isPending}>Dodaj rubrykę</Button>
                <Button variant="outline" onClick={() => setShowAddCol(false)}>Anuluj</Button>
              </div>
            </div>
          )}

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 500 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border)" }}>
                  <th style={{ padding: "8px 12px", textAlign: "left", minWidth: 180, fontWeight: 700, fontSize: "0.82rem", color: "var(--text-secondary)", position: "sticky", left: 0, background: "var(--surface)" }}>
                    Uczeń ({lesson.students.length})
                  </th>
                  {cols.map(c => {
                    const cat = COL_CATEGORIES[c.category || "inne"] || COL_CATEGORIES.inne;
                    return (
                      <th key={c.id} style={{ padding: "6px 8px", textAlign: "center", minWidth: 85, cursor: "pointer" }}
                        onClick={() => {
                          const existing: Record<number, string> = {};
                          lesson.students.forEach(s => {
                            const g = gradesState.find((g: any) => g.studentId === s.id && g.columnId === c.id);
                            if (g) existing[s.id] = g.value;
                          });
                          setQuickFillValues(existing);
                          setQuickFillCol(c.id);
                          setTimeout(() => quickFillRefs.current[lesson.students[0]?.id]?.focus(), 50);
                        }}
                        title="Kliknij dla szybkiego wpisywania (⚡)"
                        onMouseEnter={e => (e.currentTarget.style.background = "var(--overlay-light)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 3, marginBottom: 2 }}>
                          <span style={{ fontSize: "0.63rem", fontWeight: 700, padding: "1px 6px", borderRadius: 20, background: cat.bg, color: cat.color, display: "inline-flex", alignItems: "center", gap: 3 }}>
                            <cat.icon size={10} /> {cat.label}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.78rem", fontWeight: 700 }}>{c.name}</div>
                        <div style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>w:{c.weight}</div>
                        <button onClick={e => { e.stopPropagation(); handleDeleteCol(c.id); }} style={{ background: "transparent", border: "none", color: "var(--danger)", cursor: "pointer", opacity: 0.5, marginTop: 2 }}><Trash2 size={10} /></button>
                      </th>
                    );
                  })}
                  {cols.length > 0 && <th style={{ padding: "8px 10px", textAlign: "center", fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600 }}><TrendingUp size={12} style={{ display: "inline" }} /> Śr.</th>}
                </tr>
              </thead>
              <tbody>
                {lesson.students.map(s => {
                  const avg = calcWeightedAvg(s.id, cols, gradesState);
                  return (
                    <tr key={s.id} style={{ borderBottom: "1px solid var(--overlay-light)" }}>
                      <td style={{ padding: "9px 12px", fontWeight: 600, fontSize: "0.88rem", position: "sticky", left: 0, background: "var(--surface)" }}>{s.name} {s.surname}</td>
                      {cols.map(c => {
                        const grade = gradesState.find((g: any) => g.studentId === s.id && g.columnId === c.id);
                        return (
                          <td key={c.id} style={{ padding: "9px 8px", textAlign: "center", borderLeft: "1px solid var(--overlay-light)" }}>
                            <button onClick={() => { setEditingCell({ studentId: s.id, columnId: c.id, studentName: `${s.name} ${s.surname}`, colName: c.name, existing: grade?.value || "" }); setGradeInput(grade?.value || ""); }}
                              style={{ minWidth: 40, height: 32, padding: "0 6px", borderRadius: 7, background: grade ? "var(--overlay-light)" : "transparent", border: grade ? "1px solid var(--border)" : "1px dashed var(--border)", color: grade ? gradeColor(grade.value) : "var(--text-muted)", fontWeight: 800, fontSize: "0.9rem", cursor: "pointer" }}>
                              {grade?.value || <Plus size={10} opacity={0.3} />}
                            </button>
                          </td>
                        );
                      })}
                      {cols.length > 0 && (
                        <td style={{ padding: "9px 10px", textAlign: "center", borderLeft: "1px solid var(--overlay-light)" }}>
                          <span style={{ fontWeight: 700, fontSize: "0.88rem", color: avg === "–" ? "var(--text-muted)" : parseFloat(avg) >= 4.5 ? "#10b981" : parseFloat(avg) >= 3.5 ? "#3b82f6" : "#f59e0b" }}>{avg}</span>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {cols.length === 0 && (
              <div style={{ textAlign: "center", padding: "30px 20px", color: "var(--text-muted)" }}>
                <GraduationCap size={36} opacity={0.3} style={{ display: "block", margin: "0 auto 10px" }} />
                <p style={{ margin: "0 0 8px 0" }}>Brak rubryk ocen dla tego przedmiotu.</p>
                <button onClick={() => setShowAddCol(true)} style={{ color: "var(--accent)", background: "transparent", border: "none", fontWeight: 600, cursor: "pointer" }}>+ Dodaj pierwszą rubrykę</button>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* ════════════════════════════════════════════
          ── UWAGI ──
          ════════════════════════════════════════════ */}
      {tab === "remarks" && (
        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {/* Dodaj uwagę */}
            <Card style={{ padding: 20 }}>
              <h3 style={{ margin: "0 0 14px 0", fontSize: "1rem", fontWeight: 700 }}>Dodaj uwagę</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <select className="input" value={remarkStudent} onChange={e => setRemarkStudent(parseInt(e.target.value))}>
                  {lesson.students.map(s => <option key={s.id} value={s.id}>{s.name} {s.surname}</option>)}
                </select>
                <select className="input" value={remarkType} onChange={e => setRemarkType(e.target.value)}>
                  <option value="negatywna">Negatywna (-)</option>
                  <option value="pozytywna">Pozytywna (+)</option>
                </select>
                <textarea className="input" placeholder="Treść uwagi..." value={remarkContent} onChange={e => setRemarkContent(e.target.value)} rows={3} style={{ resize: "vertical" }} />
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input type="number" className="input" placeholder="Punkty (np. -10, +5)" value={remarkPoints} onChange={e => setRemarkPoints(e.target.value)} />
                </div>
                <Button onClick={() => handleAddRemark()} disabled={isPending}>Zapisz uwagę</Button>
              </div>
            </Card>

            {/* Punkty zachowania */}
            <Card style={{ padding: 20 }}>
              <h3 style={{ margin: "0 0 12px 0", fontSize: "1rem", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
                <Activity size={15} style={{ color: "var(--accent)" }} /> Punkty zachowania
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {lesson.students.map(s => {
                  const pts = calcBehaviorPoints(s.id);
                  const base = studentsState.find(st => st.id === s.id)?.baseBehaviorPoints ?? 100;
                  return (
                    <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", background: "var(--overlay-light)", borderRadius: 8 }}>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: "0.83rem" }}>{s.name} {s.surname}</div>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>bazowe: {base}</div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span style={{ fontWeight: 800, fontSize: "1rem", color: pts >= 80 ? "#10b981" : pts >= 50 ? "#f59e0b" : "#ef4444" }}>{pts} pkt</span>
                        {lesson.isSupervisor && (
                          <button onClick={() => { setEditingPoints({ studentId: s.id, current: base }); setPointsInput(String(base)); }}
                            style={{ background: "transparent", border: "1px solid var(--border)", borderRadius: 6, padding: "3px 6px", cursor: "pointer", color: "var(--text-muted)" }}>
                            <Pencil size={11} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {!lesson.isSupervisor && <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0 }}>Tylko wychowawca może edytować punkty startowe.</p>}
              </div>
            </Card>
          </div>

          {/* Lista uwag */}
          <Card style={{ padding: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 8 }}>
              <h3 style={{ margin: 0, fontSize: "1rem", fontWeight: 700 }}>Uwagi klasy ({filteredRemarks.length})</h3>
              <div style={{ display: "flex", gap: 6 }}>
                <select className="input" style={{ width: 140, padding: "5px 8px", fontSize: "0.8rem" }} value={remarkFilter} onChange={e => setRemarkFilter(e.target.value ? parseInt(e.target.value) : "")}>
                  <option value="">Wszyscy</option>
                  {lesson.students.map(s => <option key={s.id} value={s.id}>{s.name} {s.surname}</option>)}
                </select>
                <select className="input" style={{ width: 120, padding: "5px 8px", fontSize: "0.8rem" }} value={remarkTypeFilter} onChange={e => setRemarkTypeFilter(e.target.value)}>
                  <option value="">Wszystkie</option>
                  <option value="pozytywna">Pozytywne</option>
                  <option value="negatywna">Negatywne</option>
                </select>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 540, overflowY: "auto" }}>
              {filteredRemarks.length === 0 && (
                <div style={{ textAlign: "center", padding: 32, color: "var(--text-muted)" }}>
                  <AlertTriangle size={32} opacity={0.3} style={{ display: "block", margin: "0 auto 8px" }} />Brak uwag
                </div>
              )}
              {filteredRemarks.map(r => {
                const s = lesson.students.find(st => st.id === r.studentId);
                const isVoided = !!r.voidedBy;
                return (
                  <div key={r.id} style={{
                    padding: 14, background: isVoided ? "var(--overlay-light)" : "var(--surface)",
                    borderRadius: 10, borderLeft: `4px solid ${isVoided ? "#6b7280" : r.type === "pozytywna" ? "#10b981" : "#ef4444"}`,
                    border: "1px solid var(--border)", opacity: isVoided ? 0.65 : 1
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 5 }}>
                          <span style={{ fontWeight: 700, fontSize: "0.88rem" }}>{s?.name} {s?.surname}</span>
                          <span style={{ fontSize: "0.7rem", padding: "1px 6px", borderRadius: 20, background: r.type === "pozytywna" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: r.type === "pozytywna" ? "#10b981" : "#ef4444", fontWeight: 600 }}>
                            {r.type === "pozytywna" ? "Pozytywna" : "Negatywna"}
                          </span>
                          {isVoided && (
                            <span style={{ fontSize: "0.7rem", padding: "1px 6px", borderRadius: 20, background: "rgba(107,114,128,0.15)", color: "#6b7280", fontWeight: 700, display: "flex", alignItems: "center", gap: 3 }}>
                              <ShieldOff size={10} /> Unieważniona
                            </span>
                          )}
                          {r.points && !isVoided && (
                            <span style={{ fontSize: "0.7rem", fontWeight: 700, color: r.points > 0 ? "#10b981" : "#ef4444" }}>
                              {r.points > 0 ? `+${r.points}` : r.points} pkt
                            </span>
                          )}
                          <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginLeft: "auto" }}>{new Date(r.date).toLocaleDateString("pl-PL")}</span>
                        </div>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{r.content}</div>
                        {isVoided && r.voidReason && (
                          <div style={{ marginTop: 6, fontSize: "0.75rem", color: "#6b7280", fontStyle: "italic" }}>
                            Powód unieważnienia: {r.voidReason}
                          </div>
                        )}
                      </div>
                      <div style={{ display: "flex", gap: 5, marginLeft: 10, flexShrink: 0 }}>
                        {lesson.isSupervisor && !isVoided && (
                          <button onClick={() => { setVoidingId(r.id); setVoidReason(""); }}
                            style={{ padding: 7, borderRadius: 8, border: "1px solid rgba(107,114,128,0.3)", background: "rgba(107,114,128,0.08)", color: "#6b7280", cursor: "pointer", display: "flex" }}
                            title="Unieważnij uwagę">
                            <ShieldOff size={13} />
                          </button>
                        )}
                        <button onClick={() => handleDeleteRemark(r.id)} disabled={isPending} style={dangerBtn}><Trash2 size={13} /></button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════════════════
          ── SPRAWDZIANY ──
          ════════════════════════════════════════════ */}
      {tab === "exams" && (
        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 18px 0" }}>Sprawdziany – {lesson.subjectName}</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 16, padding: 14, background: "var(--overlay-light)", borderRadius: 10, flexWrap: "wrap" }}>
            <select className="input" style={{ width: 150 }} value={examCategory} onChange={e => setExamCategory(e.target.value)}>
              <option>Sprawdzian</option><option>Kartkówka</option><option>Praca klasowa</option><option>Test</option>
            </select>
            <input type="date" className="input" style={{ width: 160 }} value={examDate} onChange={e => setExamDate(e.target.value)} />
            <input className="input" placeholder="Opis sprawdzianu..." style={{ flex: 1, minWidth: 200 }} value={examDesc} onChange={e => setExamDesc(e.target.value)} onKeyDown={e => { if (e.key === "Enter") handleAddExam(); }} />
            <Button onClick={handleAddExam} disabled={isPending}><Plus size={14} /> Dodaj</Button>
          </div>
          {examList.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "var(--text-muted)" }}><GraduationCap size={32} opacity={0.3} style={{ display: "block", margin: "0 auto 8px" }} />Brak sprawdzianów.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {examList.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(e => (
              <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10, border: "1px solid var(--border)" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 700, background: "rgba(99,102,241,0.15)", color: "var(--accent)", padding: "2px 6px", borderRadius: 20 }}>{e.category || "Sprawdzian"}</span>
                    <span style={{ fontWeight: 600 }}>{e.description}</span>
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>{new Date(e.date).toLocaleDateString("pl-PL")}</span>
                </div>
                <button onClick={async () => { if (!confirm("Usunąć?")) return; startTransition(async () => { try { await deleteExam(e.id); setExamList(prev => prev.filter(x => x.id !== e.id)); toast.success("Usunięto"); } catch (err: any) { toast.error(err.message); } }); }} disabled={isPending} style={dangerBtn}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ════════════════════════════════════════════
          ── ZADANIA DOMOWE ──
          ════════════════════════════════════════════ */}
      {tab === "homework" && (
        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 18px 0" }}>Zadania domowe – {lesson.subjectName}</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 16, padding: 14, background: "var(--overlay-light)", borderRadius: 10, flexWrap: "wrap" }}>
            <input type="date" className="input" style={{ width: 160 }} value={hwDate} onChange={e => setHwDate(e.target.value)} />
            <input className="input" placeholder="Treść zadania domowego..." style={{ flex: 1, minWidth: 200 }} value={hwDesc} onChange={e => setHwDesc(e.target.value)} onKeyDown={e => { if (e.key === "Enter") handleAddHomework(); }} />
            <Button onClick={handleAddHomework} disabled={isPending}><Plus size={14} /> Dodaj</Button>
          </div>
          {hwList.length === 0 && <div style={{ textAlign: "center", padding: 32, color: "var(--text-muted)" }}><BookOpen size={32} opacity={0.3} style={{ display: "block", margin: "0 auto 8px" }} />Brak zadań domowych.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {hwList.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map(h => (
              <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10, border: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 3 }}>{h.description}</div>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Na: {new Date(h.dueDate).toLocaleDateString("pl-PL")}</span>
                </div>
                <button onClick={async () => { if (!confirm("Usunąć?")) return; startTransition(async () => { try { await deleteHomework(h.id); setHwList(prev => prev.filter(x => x.id !== h.id)); toast.success("Usunięto"); } catch (err: any) { toast.error(err.message); } }); }} disabled={isPending} style={dangerBtn}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ════════════════════════════════════════════
          ── MODAL: Edycja oceny ──
          ════════════════════════════════════════════ */}
      {editingCell && (
        <div onClick={() => setEditingCell(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 28, width: 340, display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>
            <div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "1.1rem", fontWeight: 700 }}>Wpisz ocenę</h3>
              <p style={{ margin: "0 0 2px 0", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-primary)" }}>{editingCell.studentName}</strong> · {editingCell.colName}
              </p>
              <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--text-muted)" }}>
                Dozwolone: <code style={{ background: "var(--overlay-light)", padding: "1px 4px", borderRadius: 3 }}>5</code>{" "}
                <code style={{ background: "var(--overlay-light)", padding: "1px 4px", borderRadius: 3 }}>4+</code>{" "}
                <code style={{ background: "var(--overlay-light)", padding: "1px 4px", borderRadius: 3 }}>15/20</code>{" "}
                <code style={{ background: "var(--overlay-light)", padding: "1px 4px", borderRadius: 3 }}>85%</code>{" "}
                <code style={{ background: "var(--overlay-light)", padding: "1px 4px", borderRadius: 3 }}>bdb</code>{" "}
                lub cokolwiek innego
              </p>
            </div>
            <input autoFocus className="input" placeholder="Wpisz wartość..." value={gradeInput} onChange={e => setGradeInput(e.target.value)}
              style={{ textAlign: "center", fontSize: "1.8rem", fontWeight: 800, height: 60 }}
              onKeyDown={e => { if (e.key === "Enter") saveGrade(); if (e.key === "Escape") setEditingCell(null); }} />
            {gradeInput && (
              <div style={{ textAlign: "center", fontSize: "0.78rem", color: "var(--text-muted)" }}>
                {parseGradeValue(gradeInput) !== null
                  ? <>Wartość: <strong style={{ color: gradeColor(gradeInput) }}>{parseGradeValue(gradeInput)?.toFixed(2)}</strong></>
                  : <span style={{ color: "#8b5cf6" }}>Wartość niestandardowa</span>}
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <Button style={{ flex: 1 }} onClick={() => saveGrade()} disabled={isPending}>Zapisz</Button>
              {editingCell.existing && <Button variant="danger" onClick={() => { setGradeInput(""); saveGrade(editingCell.studentId, editingCell.columnId, ""); setEditingCell(null); }} disabled={isPending}>Usuń</Button>}
              <Button variant="outline" onClick={() => setEditingCell(null)}>Anuluj</Button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════
          ── DRAWER: Szybkie wpisywanie ──
          ════════════════════════════════════════════ */}
      {quickFillCol !== null && (
        <>
          <div onClick={saveQuickFill} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 999, backdropFilter: "blur(2px)" }} />
          <div style={{ position: "fixed", right: 0, top: 0, bottom: 0, width: 340, background: "var(--surface)", borderLeft: "1px solid var(--border)", zIndex: 1000, display: "flex", flexDirection: "column", boxShadow: "-20px 0 60px rgba(0,0,0,0.3)" }}>
            <div style={{ padding: "18px 22px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 7, marginBottom: 3 }}>
                  <Zap size={15} style={{ color: "#f59e0b" }} />
                  <h3 style={{ margin: 0, fontWeight: 700 }}>Szybkie wpisywanie</h3>
                </div>
                <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--text-muted)" }}>
                  {cols.find(c => c.id === quickFillCol)?.name} · Enter = następny
                </p>
              </div>
              <button onClick={saveQuickFill} style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 14px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 20, fontWeight: 600, cursor: "pointer", fontSize: "0.83rem" }}>
                <Check size={13} /> Zapisz wszystkie
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: 14 }}>
              {lesson.students.map((s, idx) => {
                const val = quickFillValues[s.id] || "";
                return (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 2px", borderBottom: "1px solid var(--overlay-light)" }}>
                    <span style={{ fontWeight: 600, flex: 1, fontSize: "0.86rem" }}>{s.name} {s.surname}</span>
                    <input
                      ref={el => { quickFillRefs.current[s.id] = el; }}
                      className="input"
                      value={val}
                      placeholder="–"
                      onChange={e => setQuickFillValues(prev => ({ ...prev, [s.id]: e.target.value }))}
                      onKeyDown={e => {
                        if (e.key === "Enter" || e.key === "ArrowDown") { e.preventDefault(); const next = lesson.students[idx + 1]; if (next) quickFillRefs.current[next.id]?.focus(); }
                        if (e.key === "ArrowUp") { e.preventDefault(); const prev = lesson.students[idx - 1]; if (prev) quickFillRefs.current[prev.id]?.focus(); }
                        if (e.key === "Escape") saveQuickFill();
                      }}
                      style={{ width: 80, textAlign: "center", fontWeight: 800, fontSize: "1rem", color: val ? gradeColor(val) : "var(--text-muted)" }}
                    />
                  </div>
                );
              })}
            </div>
            <div style={{ padding: 12, borderTop: "1px solid var(--border)", fontSize: "0.74rem", color: "var(--text-muted)", textAlign: "center" }}>
              ↑↓ / Enter – nawigacja · Esc – zapisz i zamknij
            </div>
          </div>
        </>
      )}

      {/* ════════════════════════════════════════════
          ── MODAL: Unieważnienie uwagi ──
          ════════════════════════════════════════════ */}
      {voidingId !== null && (
        <div onClick={() => setVoidingId(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 28, width: 360, display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ padding: 10, background: "rgba(107,114,128,0.1)", borderRadius: "50%", color: "#6b7280" }}><ShieldOff size={20} /></div>
              <div>
                <h3 style={{ margin: 0, fontWeight: 700 }}>Unieważnij uwagę</h3>
                <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>Uwaga zostanie oznaczona jako unieważniona i nie będzie wliczana do punktów.</p>
              </div>
            </div>
            <div>
              <label style={{ fontSize: "0.82rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 6 }}>Powód unieważnienia *</label>
              <textarea className="input" placeholder="Np. uwaga wystawiona omyłkowo, uczeń złożył wyjaśnienia..." value={voidReason} onChange={e => setVoidReason(e.target.value)} rows={3} style={{ resize: "none" }} autoFocus />
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <Button style={{ flex: 1, background: "#6b7280", borderColor: "#6b7280" }} onClick={handleVoidRemark} disabled={isPending || !voidReason.trim()}>
                <ShieldOff size={14} /> Unieważnij
              </Button>
              <Button variant="outline" onClick={() => setVoidingId(null)}>Anuluj</Button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════
          ── MODAL: Edycja punktów startowych ──
          ════════════════════════════════════════════ */}
      {editingPoints !== null && (
        <div onClick={() => setEditingPoints(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 28, width: 320, display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>
            <div>
              <h3 style={{ margin: "0 0 4px 0", fontWeight: 700 }}>Punkty startowe</h3>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Ustaw bazową liczbę punktów zachowania dla ucznia. Aktualnie: <strong>{editingPoints.current}</strong>
              </p>
            </div>
            <input autoFocus type="number" className="input" placeholder="np. 100" value={pointsInput} onChange={e => setPointsInput(e.target.value)}
              style={{ textAlign: "center", fontSize: "1.5rem", fontWeight: 800 }}
              onKeyDown={e => { if (e.key === "Enter") handleSetBasePoints(); if (e.key === "Escape") setEditingPoints(null); }} />
            <div style={{ display: "flex", gap: 8 }}>
              <Button style={{ flex: 1 }} onClick={handleSetBasePoints} disabled={isPending}>Zapisz</Button>
              <Button variant="outline" onClick={() => setEditingPoints(null)}>Anuluj</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
