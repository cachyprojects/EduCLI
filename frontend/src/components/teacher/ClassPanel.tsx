"use client";

import { useState, useTransition, useMemo, useRef, useEffect, useCallback } from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { toast } from "sonner";
import {
  Plus, Trash2, Check, X, Clock, CheckSquare,
  GraduationCap, BookOpen, AlertTriangle,
  TrendingUp, BarChart2, User, ChevronRight,
  Zap, Edit3, FileText, Activity, ClipboardList, Target, Mic, Pin, ShieldCheck, Award
} from "lucide-react";
import { addGradeColumn, deleteGradeColumn, upsertGrade } from "@/actions/grades";
import { upsertAttendance } from "@/actions/attendance";
import { addRemark, deleteRemark, upsertBehaviorEvaluation } from "@/actions/remarks";
import { addExam, deleteExam } from "@/actions/exams";
import { addHomework, deleteHomework } from "@/actions/homework";
import { updateLessonTopic } from "@/actions/schedule";

// ── Kategorie kolumn ocen ───────────────────────────────────────────────────
const COL_CATEGORIES: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  sprawdzian:      { label: "Sprawdzian",       color: "#ef4444", bg: "rgba(239,68,68,0.12)",   icon: FileText },
  kartkowka:       { label: "Kartkówka",        color: "#f97316", bg: "rgba(249,115,22,0.12)",  icon: ClipboardList },
  praca_domowa:    { label: "Praca domowa",     color: "#3b82f6", bg: "rgba(59,130,246,0.12)",  icon: BookOpen },
  aktywnosc:       { label: "Aktywność",        color: "#10b981", bg: "rgba(16,185,129,0.12)",  icon: Zap },
  projekt:         { label: "Projekt",          color: "#8b5cf6", bg: "rgba(139,92,246,0.12)",  icon: Target },
  odp_ustna:       { label: "Odp. ustna",       color: "#06b6d4", bg: "rgba(6,182,212,0.12)",   icon: Mic },
  srodroczna_prop: { label: "Śr. Proponowana",  color: "#fb923c", bg: "rgba(251,146,60,0.15)",  icon: Award },
  srodroczna:      { label: "Śródroczna",       color: "#34d399", bg: "rgba(52,211,153,0.15)",  icon: ShieldCheck },
  roczna_prop:     { label: "Rocz. Proponowana",color: "#c084fc", bg: "rgba(192,132,252,0.15)", icon: Award },
  roczna:          { label: "Roczna",            color: "#38bdf8", bg: "rgba(56,189,248,0.15)",  icon: ShieldCheck },
  inne:            { label: "Inne",             color: "#6b7280", bg: "rgba(107,114,128,0.12)", icon: Pin },
};

// ── Parsowanie wartości oceny do liczby ──────────────────────────────────────
function parseGradeValue(val: string): number | null {
  if (!val) return null;
  const v = val.trim();

  // Standard 1-6 with +/-
  const stdMatch = v.match(/^([1-6])([+-])?$/);
  if (stdMatch) {
    let n = parseInt(stdMatch[1]);
    if (stdMatch[2] === "+") n += 0.5;
    if (stdMatch[2] === "-") n -= 0.25;
    return n;
  }

  // Percentage: 85% → (85/100)*6
  const pctMatch = v.match(/^(\d+(?:\.\d+)?)%$/);
  if (pctMatch) return (parseFloat(pctMatch[1]) / 100) * 6;

  // Points: 15/20 → (15/20)*6
  const ptMatch = v.match(/^(\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (ptMatch) {
    const denom = parseFloat(ptMatch[2]);
    if (denom === 0) return null;
    return (parseFloat(ptMatch[1]) / denom) * 6;
  }

  // Descriptive grades
  const descMap: Record<string, number> = {
    celujacy: 6, cel: 6,
    bdb: 5, "bardzo dobry": 5, "bardzo dobra": 5,
    db: 4, dobry: 4, dobra: 4,
    dst: 3, dostateczny: 3, dostateczna: 3,
    dop: 2, dopuszczajacy: 2, dopuszczajaca: 2,
    ndst: 1, niedostateczny: 1, niedostateczna: 1,
  };
  const lower = v.toLowerCase();
  if (descMap[lower] !== undefined) return descMap[lower];

  return null;
}

function calcWeightedAvg(studentId: number, columns: any[], grades: any[]): string {
  let sum = 0, weightSum = 0;
  for (const col of columns) {
    const g = grades.find((g: any) => g.studentId === studentId && g.columnId === col.id);
    if (!g) continue;
    const num = parseGradeValue(g.value);
    if (num !== null) { sum += num * col.weight; weightSum += col.weight; }
  }
  if (weightSum === 0) return "–";
  return (sum / weightSum).toFixed(2);
}

function gradeColor(val: string): string {
  const n = parseGradeValue(val);
  if (n === null) return "#8b5cf6"; // purple for non-numeric (custom values)
  if (n >= 5.5) return "#10b981";
  if (n >= 4.5) return "#22c55e";
  if (n >= 3.5) return "#3b82f6";
  if (n >= 2.75) return "#f59e0b";
  if (n >= 1.75) return "#f97316";
  return "#ef4444";
}

const ATT_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  obecnosc:                    { label: "Obecny",        color: "#10b981" },
  nieobecnosc:                 { label: "Nieobecny",     color: "#ef4444" },
  spoznienie:                  { label: "Spóźnienie",    color: "#f59e0b" },
  nieobecnosc_usprawiedliwiona:{ label: "Nieob. Uspr.",  color: "#8b5cf6" },
  spoznienie_usprawiedliwione: { label: "Spóź. Uspr.",   color: "#3b82f6" },
  zwolnienie:                  { label: "Zwolnienie",    color: "#06b6d4" },
  obecnosc_szkolna:            { label: "Ob. Szkolna",   color: "#10b981" },
};

export default function ClassPanel({
  classId, teacherId, students, subjects, gradeColumns: initialCols, grades: initialGrades,
  attendance: initialAttendance, remarks: initialRemarks, exams: initialExams, homework: initialHomework,
  scheduleForClass,
}: any) {
  const [tab, setTab] = useState("grades");
  const [subjectId, setSubjectId] = useState<number>(subjects[0]?.id ?? 0);
  const [isPending, startTransition] = useTransition();

  // ─── OCENY ────────────────────────────────────────────────────────────────
  const [cols, setCols] = useState<any[]>(initialCols);
  const [gradesState, setGradesState] = useState<any[]>(initialGrades);
  const [showAddCol, setShowAddCol] = useState(false);
  const [colName, setColName] = useState("");
  const [colDesc, setColDesc] = useState("");
  const [colWeight, setColWeight] = useState(1);
  const [colDate, setColDate] = useState(new Date().toISOString().split("T")[0]);
  const [colCategory, setColCategory] = useState("inne");

  // Grade editing modal
  const [editingCell, setEditingCell] = useState<{ studentId: number; columnId: number; value: string; studentName: string; colName: string } | null>(null);
  const [gradeInput, setGradeInput] = useState("");

  // Quick-fill mode (UONET+ style – click column header)
  const [quickFillCol, setQuickFillCol] = useState<number | null>(null);
  const [quickFillValues, setQuickFillValues] = useState<Record<number, string>>({});
  const quickFillRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // Student profile drawer
  const [profileStudent, setProfileStudent] = useState<any | null>(null);

  // Behavior evaluation modal state
  const [showBehaviorModal, setShowBehaviorModal] = useState(false);
  const [behStudentId, setBehStudentId] = useState<number>(students[0]?.id ?? 0);
  const [behTerm, setBehTerm] = useState("srodroczna_prop");
  const [behGrade, setBehGrade] = useState("Wzorowe");

  const handleSaveBehaviorEval = () => {
    if (!behStudentId) return;
    startTransition(async () => {
      try {
        await upsertBehaviorEvaluation(behStudentId, behTerm, behGrade);
        toast.success("Zapisano ocenę z zachowania!");
        setShowBehaviorModal(false);
      } catch (e: any) {
        toast.error("Błąd zapisu oceny z zachowania");
      }
    });
  };

  const currentCols = useMemo(() => cols.filter((c: any) => c.subjectId === subjectId), [cols, subjectId]);

  const openEditCell = (studentId: number, columnId: number, studentName: string, colName: string) => {
    const existing = gradesState.find((g: any) => g.studentId === studentId && g.columnId === columnId);
    setEditingCell({ studentId, columnId, value: existing?.value || "", studentName, colName });
    setGradeInput(existing?.value || "");
  };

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
          if (value === "") return without;
          return [...without, { studentId: sId, columnId: cId, value, date: new Date().toISOString() }];
        });
        if (!studentId) toast.success(value === "" ? "Usunięto ocenę" : "Zapisano ocenę");
      } catch (e: any) { toast.error(e.message); }
    });
    if (!studentId) setEditingCell(null);
  };

  // Quick fill: save all and close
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

  const openQuickFill = (colId: number) => {
    const existing: Record<number, string> = {};
    students.forEach((s: any) => {
      const g = gradesState.find((g: any) => g.studentId === s.id && g.columnId === colId);
      if (g) existing[s.id] = g.value;
    });
    setQuickFillValues(existing);
    setQuickFillCol(colId);
    setTimeout(() => quickFillRefs.current[students[0]?.id]?.focus(), 50);
  };

  const handleAddCol = () => {
    if (!colName) { toast.error("Podaj nazwę rubryki"); return; }
    startTransition(async () => {
      try {
        await addGradeColumn(subjectId, classId, colName, colWeight, colDesc, colCategory);
        const tempCol = { id: Date.now(), subjectId, classId, name: colName, description: colDesc, weight: colWeight, date: colDate, category: colCategory };
        setCols(prev => [...prev, tempCol]);
        setShowAddCol(false);
        setColName(""); setColDesc(""); setColWeight(1); setColDate(new Date().toISOString().split("T")[0]); setColCategory("inne");
        toast.success("Dodano rubrykę ocen");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleDeleteCol = (id: number) => {
    if (!confirm("Na pewno usunąć rubrykę wraz ze wszystkimi ocenami uczniów?")) return;
    startTransition(async () => {
      try {
        await deleteGradeColumn(id);
        setCols(prev => prev.filter((c: any) => c.id !== id));
        setGradesState(prev => prev.filter((g: any) => g.columnId !== id));
        toast.success("Usunięto rubrykę");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // Averages
  const colAvg = useMemo(() => {
    const result: Record<number, string> = {};
    for (const col of currentCols) {
      const vals = gradesState.filter((g: any) => g.columnId === col.id).map((g: any) => parseGradeValue(g.value)).filter((v): v is number => v !== null);
      result[col.id] = vals.length > 0 ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : "–";
    }
    return result;
  }, [gradesState, currentCols]);

  // ─── FREKWENCJA ───────────────────────────────────────────────────────────
  const todayStr = new Date().toISOString().split("T")[0];
  const [attDate, setAttDate] = useState(todayStr);
  const [attState, setAttState] = useState<any[]>(initialAttendance);
  const [lessonTopic, setLessonTopic] = useState("");
  const [savingTopic, setSavingTopic] = useState(false);

  const todayAtt = useMemo(() => attState.filter((a: any) => a.date === attDate && a.subjectId === subjectId), [attState, attDate, subjectId]);
  const presentCount = todayAtt.filter((a: any) => ["obecnosc", "spoznienie", "obecnosc_szkolna", "spoznienie_usprawiedliwione"].includes(a.status)).length;
  const absentCount = todayAtt.filter((a: any) => ["nieobecnosc", "nieobecnosc_usprawiedliwiona"].includes(a.status)).length;
  const unmarkedCount = students.length - todayAtt.length;

  const handleAtt = (studentId: number, status: string) => {
    setAttState(prev => {
      const without = prev.filter((a: any) => !(a.studentId === studentId && a.subjectId === subjectId && a.date === attDate));
      return [...without, { studentId, subjectId, status, date: attDate }];
    });
    startTransition(async () => {
      try {
        await upsertAttendance(studentId, subjectId, status, attDate);
        toast.success("Zapisano obecność");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleMarkAllPresent = () => {
    students.forEach((s: any) => {
      if (!todayAtt.find((a: any) => a.studentId === s.id)) handleAtt(s.id, "obecnosc");
    });
  };

  // Attendance % per student (all time, this subject)
  const attPercent = useMemo(() => {
    const result: Record<number, number | null> = {};
    for (const s of students) {
      const recs = attState.filter((a: any) => a.studentId === s.id && a.subjectId === subjectId);
      const counted = recs.filter((a: any) => !["zwolnienie"].includes(a.status));
      const present = counted.filter((a: any) => ["obecnosc", "spoznienie", "obecnosc_szkolna", "spoznienie_usprawiedliwione"].includes(a.status)).length;
      result[s.id] = counted.length > 0 ? Math.round((present / counted.length) * 100) : null;
    }
    return result;
  }, [attState, students, subjectId]);

  // ─── UWAGI ────────────────────────────────────────────────────────────────
  const [remarksState, setRemarksState] = useState<any[]>(initialRemarks);
  const [remarkStudent, setRemarkStudent] = useState<number>(students[0]?.id ?? 0);
  const [remarkType, setRemarkType] = useState("negatywna");
  const [remarkPoints, setRemarkPoints] = useState("");
  const [remarkContent, setRemarkContent] = useState("");
  const [remarkFilterStudent, setRemarkFilterStudent] = useState<number | "">("");
  const [remarkFilterType, setRemarkFilterType] = useState<string>("");

  const filteredRemarks = useMemo(() => {
    return remarksState.filter((r: any) => {
      if (remarkFilterStudent !== "" && r.studentId !== remarkFilterStudent) return false;
      if (remarkFilterType && r.type !== remarkFilterType) return false;
      return true;
    }).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [remarksState, remarkFilterStudent, remarkFilterType]);

  const handleAddRemark = (overrideStudent?: number) => {
    const sid = overrideStudent ?? remarkStudent;
    if (!remarkContent) { toast.error("Wpisz treść uwagi"); return; }
    startTransition(async () => {
      try {
        await addRemark(sid, remarkType as any, remarkContent, remarkPoints ? parseInt(remarkPoints) : undefined);
        const tempRemark = { id: Date.now(), studentId: sid, teacherId, type: remarkType, content: remarkContent, points: remarkPoints ? parseInt(remarkPoints) : null, date: new Date().toISOString() };
        setRemarksState(prev => [...prev, tempRemark]);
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
        setRemarksState(prev => prev.filter((r: any) => r.id !== id));
        toast.success("Usunięto uwagę");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // ─── SPRAWDZIANY ──────────────────────────────────────────────────────────
  const [examList, setExamList] = useState<any[]>(initialExams);
  const [examDate, setExamDate] = useState("");
  const [examDesc, setExamDesc] = useState("");
  const [examCategory, setExamCategory] = useState("Sprawdzian");

  const handleAddExam = () => {
    if (!examDate || !examDesc) { toast.error("Uzupełnij datę i opis"); return; }
    startTransition(async () => {
      try {
        await addExam(subjectId, classId, examCategory, examDesc, examDate);
        setExamList(prev => [...prev, { id: Date.now(), subjectId, classId, category: examCategory, description: examDesc, date: examDate }]);
        setExamDate(""); setExamDesc("");
        toast.success("Dodano sprawdzian");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleDeleteExam = (id: number) => {
    if (!confirm("Usunąć sprawdzian?")) return;
    startTransition(async () => {
      try {
        await deleteExam(id);
        setExamList(prev => prev.filter((e: any) => e.id !== id));
        toast.success("Usunięto sprawdzian");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // ─── ZADANIA DOMOWE ───────────────────────────────────────────────────────
  const [hwList, setHwList] = useState<any[]>(initialHomework);
  const [hwDate, setHwDate] = useState("");
  const [hwDesc, setHwDesc] = useState("");

  const handleAddHomework = () => {
    if (!hwDate || !hwDesc) { toast.error("Uzupełnij datę i treść"); return; }
    startTransition(async () => {
      try {
        await addHomework(subjectId, classId, hwDesc, hwDate);
        setHwList(prev => [...prev, { id: Date.now(), subjectId, classId, description: hwDesc, dueDate: hwDate, dateAssigned: new Date().toISOString() }]);
        setHwDate(""); setHwDesc("");
        toast.success("Dodano zadanie domowe");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  const handleDeleteHomework = (id: number) => {
    if (!confirm("Usunąć zadanie domowe?")) return;
    startTransition(async () => {
      try {
        await deleteHomework(id);
        setHwList(prev => prev.filter((h: any) => h.id !== id));
        toast.success("Usunięto zadanie");
      } catch (e: any) { toast.error(e.message); }
    });
  };

  // ─── STATYSTYKI ───────────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const dist: Record<string, number> = { "6": 0, "5": 0, "4": 0, "3": 0, "2": 0, "1": 0, "inne": 0 };
    const allGrades = gradesState.filter((g: any) => currentCols.some((c: any) => c.id === g.columnId));
    let numericCount = 0;
    let numericSum = 0;
    for (const g of allGrades) {
      const n = parseGradeValue(g.value);
      if (n !== null) {
        numericCount++;
        numericSum += n;
        const bucket = Math.round(n).toString();
        if (dist[bucket] !== undefined) dist[bucket]++;
        else dist["inne"]++;
      } else {
        dist["inne"]++;
      }
    }
    const avg = numericCount > 0 ? (numericSum / numericCount).toFixed(2) : "–";
    const attAll = attState.filter((a: any) => a.subjectId === subjectId);
    const attCountable = attAll.filter((a: any) => a.status !== "zwolnienie");
    const attPresent = attCountable.filter((a: any) => ["obecnosc", "spoznienie", "obecnosc_szkolna", "spoznienie_usprawiedliwione"].includes(a.status)).length;
    const attPct = attCountable.length > 0 ? Math.round((attPresent / attCountable.length) * 100) : null;
    return { dist, avg, total: allGrades.length, attPct };
  }, [gradesState, currentCols, attState, subjectId]);

  // ─── TAB STYLE ────────────────────────────────────────────────────────────
  const tabBtn = (t: string) => ({
    padding: "8px 16px", borderRadius: 20, border: tab === t ? "none" : "1px solid var(--border)",
    background: tab === t ? "var(--accent)" : "transparent",
    color: tab === t ? "#fff" : "var(--text-secondary)",
    fontWeight: 600, fontSize: "0.85rem", cursor: "pointer",
    display: "flex", alignItems: "center", gap: 6, transition: "all 0.2s",
  } as React.CSSProperties);

  const attBtnStyle = (active: boolean, color: string) => ({
    padding: "6px 12px", borderRadius: 20,
    border: active ? "none" : `1px solid ${color}60`,
    background: active ? color : "transparent",
    color: active ? "#fff" : color,
    fontWeight: 600, fontSize: "0.8rem", cursor: "pointer",
    display: "flex", alignItems: "center", gap: 5, transition: "all 0.2s",
  } as React.CSSProperties);

  const dangerBtnStyle: React.CSSProperties = {
    padding: 8, borderRadius: 8, border: "1px solid rgba(239,68,68,0.3)",
    background: "rgba(239,68,68,0.08)", color: "#ef4444", cursor: "pointer", display: "flex",
  };

  return (
    <div>
      {/* ── Subject selector + Tabs ── */}
      <div style={{ display: "flex", gap: 10, marginBottom: 24, flexWrap: "wrap", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)", whiteSpace: "nowrap" }}>Przedmiot:</label>
          <select className="input" value={subjectId} onChange={e => setSubjectId(parseInt(e.target.value))} style={{ width: 180 }}>
            {subjects.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button style={tabBtn("grades")} onClick={() => setTab("grades")}><GraduationCap size={15} /> Oceny <span style={{ opacity: 0.6, fontSize: "0.75rem" }}>({currentCols.length})</span></button>
          <button style={tabBtn("attendance")} onClick={() => setTab("attendance")}>
            <Check size={15} /> Frekwencja
            {unmarkedCount > 0 && tab !== "attendance" && <span style={{ background: "rgba(245,158,11,0.2)", color: "#f59e0b", borderRadius: 20, padding: "1px 7px", fontSize: "0.75rem" }}>{unmarkedCount}</span>}
          </button>
          <button style={tabBtn("remarks")} onClick={() => setTab("remarks")}><AlertTriangle size={15} /> Uwagi {remarksState.length > 0 && <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "1px 7px", fontSize: "0.75rem" }}>{remarksState.length}</span>}</button>
          <button style={tabBtn("exams")} onClick={() => setTab("exams")}><FileText size={15} /> Sprawdziany {examList.filter((e: any) => e.subjectId === subjectId).length > 0 && <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "1px 7px", fontSize: "0.75rem" }}>{examList.filter((e: any) => e.subjectId === subjectId).length}</span>}</button>
          <button style={tabBtn("homework")} onClick={() => setTab("homework")}><BookOpen size={15} /> Zad. domowe {hwList.filter((h: any) => h.subjectId === subjectId).length > 0 && <span style={{ background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "1px 7px", fontSize: "0.75rem" }}>{hwList.filter((h: any) => h.subjectId === subjectId).length}</span>}</button>
          <button style={tabBtn("stats")} onClick={() => setTab("stats")}><BarChart2 size={15} /> Statystyki</button>
        </div>
      </div>

      {/* ════════════════════════════════════════════════
          ── OCENY ──
          ════════════════════════════════════════════════ */}
      {tab === "grades" && (
        <Card style={{ padding: 24 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, alignItems: "center", flexWrap: "wrap", gap: 10 }}>
            <div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "1.2rem" }}>Arkusz Ocen</h3>
              <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                Kliknij komórkę aby edytować · <Zap size={11} style={{ display: "inline", verticalAlign: "middle" }} /> Kliknij nagłówek kolumny aby wejść w tryb szybkiego wpisywania
              </p>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => setShowBehaviorModal(!showBehaviorModal)}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 20, border: "1px solid rgba(251,146,60,0.4)", background: showBehaviorModal ? "rgba(251,146,60,0.2)" : "rgba(251,146,60,0.08)", color: "#fb923c", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer" }}>
                <ShieldCheck size={15} /> Ocena z Zachowania
              </button>
              <button onClick={() => setShowAddCol(!showAddCol)}
                style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", borderRadius: 20, border: "1px solid var(--border)", background: showAddCol ? "var(--accent)" : "transparent", color: showAddCol ? "#fff" : "var(--text-primary)", fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", transition: "all 0.2s" }}>
                <Plus size={15} /> Nowa rubryka
              </button>
            </div>
          </div>

          {showBehaviorModal && (
            <div style={{ marginBottom: 20, background: "linear-gradient(135deg, rgba(251,146,60,0.12) 0%, rgba(99,102,241,0.08) 100%)", padding: 18, borderRadius: 12, border: "1px solid rgba(251,146,60,0.3)" }}>
              <h4 style={{ margin: "0 0 14px 0", fontSize: "0.95rem", fontWeight: 700, color: "#fb923c", display: "flex", alignItems: "center", gap: 8 }}>
                <ShieldCheck size={18} /> Wystawianie Oceny z Zachowania
              </h4>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
                <div style={{ flex: 2, minWidth: 180 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Uczeń</label>
                  <select className="input" value={behStudentId} onChange={e => setBehStudentId(parseInt(e.target.value))}>
                    {students.map((s: any) => <option key={s.id} value={s.id}>{s.name || `${s.firstName || ''} ${s.lastName || ''}`.trim() || `Uczeń #${s.id}`}</option>)}
                  </select>
                </div>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Okres / Typ Oceny</label>
                  <select className="input" value={behTerm} onChange={e => setBehTerm(e.target.value)}>
                    <option value="srodroczna_prop">Śródroczna Proponowana</option>
                    <option value="srodroczna">Śródroczna Ostateczna</option>
                    <option value="roczna_prop">Roczna Proponowana</option>
                    <option value="roczna">Roczna Ostateczna</option>
                  </select>
                </div>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Ocena</label>
                  <select className="input" value={behGrade} onChange={e => setBehGrade(e.target.value)}>
                    <option value="Wzorowe">Wzorowe</option>
                    <option value="Bardzo dobre">Bardzo dobre</option>
                    <option value="Dobre">Dobre</option>
                    <option value="Poprawne">Poprawne</option>
                    <option value="Nieodpowiednie">Nieodpowiednie</option>
                    <option value="Naganne">Naganne</option>
                  </select>
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <Button onClick={handleSaveBehaviorEval} disabled={isPending}>Zapisz ocenę</Button>
                  <Button variant="outline" onClick={() => setShowBehaviorModal(false)}>Anuluj</Button>
                </div>
              </div>
            </div>
          )}

          {showAddCol && (
            <div style={{ marginBottom: 20, background: "var(--overlay-light)", padding: 18, borderRadius: 12, border: "1px solid var(--border)" }}>
              <h4 style={{ margin: "0 0 14px 0", fontSize: "0.9rem", fontWeight: 700 }}>Nowa rubryka ocen</h4>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <div style={{ flex: 2, minWidth: 160 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Nazwa *</label>
                  <input className="input" placeholder="np. Sprawdzian – Rozdział 3" value={colName} onChange={e => setColName(e.target.value)} />
                </div>
                <div style={{ flex: 1, minWidth: 140 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Kategoria</label>
                  <select className="input" value={colCategory} onChange={e => setColCategory(e.target.value)}>
                    {Object.entries(COL_CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
                <div style={{ width: 160 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Data</label>
                  <input type="date" className="input" value={colDate} onChange={e => setColDate(e.target.value)} />
                </div>
                <div style={{ width: 80 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Waga</label>
                  <input type="number" className="input" value={isNaN(colWeight) ? "" : colWeight} onChange={e => setColWeight(parseInt(e.target.value))} min={1} max={10} />
                </div>
                <div style={{ flex: 2, minWidth: 140 }}>
                  <label style={{ fontSize: "0.75rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Opis (opcjonalnie)</label>
                  <input className="input" placeholder="Zakres materiału..." value={colDesc} onChange={e => setColDesc(e.target.value)} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <Button onClick={handleAddCol} disabled={isPending}>Dodaj rubrykę</Button>
                <Button variant="outline" onClick={() => setShowAddCol(false)}>Anuluj</Button>
              </div>
            </div>
          )}

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 600 }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border)" }}>
                  <th style={{ padding: "10px 14px", textAlign: "left", minWidth: 200, fontWeight: 700, fontSize: "0.85rem", color: "var(--text-secondary)", position: "sticky", left: 0, background: "var(--surface)", zIndex: 1 }}>
                    Uczeń <span style={{ fontWeight: 400, fontSize: "0.75rem" }}>({students.length})</span>
                  </th>
                  {currentCols.map((c: any) => {
                    const cat = COL_CATEGORIES[c.category || "inne"] || COL_CATEGORIES.inne;
                    return (
                      <th key={c.id} style={{ padding: "8px 10px", textAlign: "center", minWidth: 90, cursor: "pointer", transition: "background 0.2s" }}
                        onClick={() => openQuickFill(c.id)}
                        title="Kliknij aby wejść w tryb szybkiego wpisywania (⚡)"
                        onMouseEnter={e => (e.currentTarget.style.background = "var(--overlay-light)")}
                        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 4, marginBottom: 3 }}>
                          <span style={{ fontSize: "0.65rem", fontWeight: 700, padding: "1px 6px", borderRadius: 20, background: cat.bg, color: cat.color, whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 3 }}>
                            <cat.icon size={10} /> {cat.label}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: 2 }} title={c.description || ""}>{c.name}</div>
                        <div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 400 }}>
                          waga: {c.weight}{c.date ? ` · ${new Date(c.date).toLocaleDateString("pl-PL")}` : ""}
                        </div>
                        <button onClick={e => { e.stopPropagation(); handleDeleteCol(c.id); }} disabled={isPending}
                          style={{ background: "transparent", border: "none", color: "var(--danger)", cursor: "pointer", marginTop: 4, padding: 4, borderRadius: 4, opacity: 0.5, transition: "opacity 0.2s" }}
                          onMouseEnter={e => (e.currentTarget.style.opacity = "1")}
                          onMouseLeave={e => (e.currentTarget.style.opacity = "0.5")}>
                          <Trash2 size={11} />
                        </button>
                      </th>
                    );
                  })}
                  {currentCols.length > 0 && (
                    <th style={{ padding: "10px 12px", textAlign: "center", minWidth: 80, fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, whiteSpace: "nowrap" }}>
                      <TrendingUp size={13} style={{ display: "inline", marginRight: 4 }} />Śr. ważona
                    </th>
                  )}
                  <th style={{ padding: "10px 12px", textAlign: "center", minWidth: 70, fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, whiteSpace: "nowrap" }}>
                    Frekw.
                  </th>
                </tr>
              </thead>
              <tbody>
                {students.map((s: any) => {
                  const avg = calcWeightedAvg(s.id, currentCols, gradesState);
                  const pct = attPercent[s.id];
                  return (
                    <tr key={s.id} style={{ borderBottom: "1px solid var(--overlay-light)" }}>
                      <td style={{ padding: "10px 14px", position: "sticky", left: 0, background: "var(--surface)", zIndex: 1 }}>
                        <button
                          onClick={() => setProfileStudent(s)}
                          style={{ background: "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, padding: 0, color: "var(--text-primary)" }}>
                          <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--overlay-light)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.75rem", color: "var(--accent)", flexShrink: 0 }}>
                            {s.name?.[0]}{s.surname?.[0]}
                          </div>
                          <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{s.name} {s.surname}</span>
                          <ChevronRight size={12} style={{ color: "var(--text-muted)", marginLeft: -4 }} />
                        </button>
                      </td>
                      {currentCols.map((c: any) => {
                        const grade = gradesState.find((g: any) => g.studentId === s.id && g.columnId === c.id);
                        return (
                          <td key={c.id} style={{ padding: "10px 10px", textAlign: "center", borderLeft: "1px solid var(--overlay-light)" }}>
                            <button
                              onClick={() => openEditCell(s.id, c.id, `${s.name} ${s.surname}`, c.name)}
                              style={{ minWidth: 44, height: 34, padding: "0 8px", borderRadius: 8, display: "inline-flex", alignItems: "center", justifyContent: "center", background: grade ? "var(--overlay-light)" : "transparent", border: grade ? "1px solid var(--border)" : "1px dashed var(--border)", color: grade ? gradeColor(grade.value) : "var(--text-muted)", fontWeight: 800, fontSize: "0.95rem", cursor: "pointer", transition: "all 0.2s", letterSpacing: "-0.02em" }}
                              title="Kliknij aby edytować">
                              {grade?.value || <Plus size={11} opacity={0.3} />}
                            </button>
                          </td>
                        );
                      })}
                      {currentCols.length > 0 && (
                        <td style={{ padding: "10px 12px", textAlign: "center", borderLeft: "1px solid var(--overlay-light)" }}>
                          <span style={{ fontWeight: 700, fontSize: "0.9rem", color: avg === "–" ? "var(--text-muted)" : parseFloat(avg) >= 4.5 ? "#10b981" : parseFloat(avg) >= 3.5 ? "#3b82f6" : parseFloat(avg) >= 2.75 ? "#f59e0b" : "#ef4444" }}>{avg}</span>
                        </td>
                      )}
                      <td style={{ padding: "10px 12px", textAlign: "center", borderLeft: "1px solid var(--overlay-light)" }}>
                        {pct !== null ? (
                          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#ef4444" }}>{pct}%</span>
                        ) : (
                          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>–</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {currentCols.length > 0 && (
                  <tr style={{ borderTop: "2px solid var(--border)", background: "var(--overlay-light)" }}>
                    <td style={{ padding: "8px 14px", fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", position: "sticky", left: 0, background: "var(--overlay-light)" }}>Śr. kolumny</td>
                    {currentCols.map((c: any) => (
                      <td key={c.id} style={{ padding: "8px 10px", textAlign: "center", borderLeft: "1px solid var(--overlay-light)", fontSize: "0.85rem", fontWeight: 700, color: "var(--text-secondary)" }}>
                        {colAvg[c.id]}
                      </td>
                    ))}
                    <td /><td />
                  </tr>
                )}
              </tbody>
            </table>

            {currentCols.length === 0 && students.length > 0 && (
              <div style={{ textAlign: "center", padding: "40px 20px", color: "var(--text-muted)", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                <GraduationCap size={40} opacity={0.3} />
                <p style={{ margin: 0 }}>Brak rubryk ocen dla tego przedmiotu.</p>
                <button onClick={() => setShowAddCol(true)} style={{ color: "var(--accent)", background: "transparent", border: "none", fontWeight: 600, cursor: "pointer" }}>+ Dodaj pierwszą rubrykę</button>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* ════════════════════════════════════════════════
          ── FREKWENCJA ──
          ════════════════════════════════════════════════ */}
      {tab === "attendance" && (
        <Card style={{ padding: 24 }}>
          <div style={{ display: "flex", gap: 12, marginBottom: 20, alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-muted)" }}>Data:</label>
              <input type="date" className="input" value={attDate} onChange={e => setAttDate(e.target.value)} style={{ width: 160 }} />
            </div>
            <div style={{ flex: 1 }} />
            <div style={{ display: "flex", gap: 12, background: "var(--overlay-light)", padding: "10px 16px", borderRadius: 10 }}>
              <div style={{ fontSize: "0.85rem" }}><span style={{ color: "var(--success)", fontWeight: 700, fontSize: "1.1rem" }}>{presentCount}</span> <span style={{ color: "var(--text-muted)" }}>Obecnych</span></div>
              <div style={{ fontSize: "0.85rem" }}><span style={{ color: "var(--danger)", fontWeight: 700, fontSize: "1.1rem" }}>{absentCount}</span> <span style={{ color: "var(--text-muted)" }}>Nieobecnych</span></div>
              <div style={{ fontSize: "0.85rem" }}><span style={{ color: "var(--warning)", fontWeight: 700, fontSize: "1.1rem" }}>{unmarkedCount}</span> <span style={{ color: "var(--text-muted)" }}>Nieoznaczonych</span></div>
            </div>
            <button onClick={handleMarkAllPresent} disabled={isPending}
              style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 18px", background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.3)", borderRadius: 20, fontWeight: 600, fontSize: "0.85rem", cursor: "pointer", transition: "all 0.2s" }}>
              <CheckSquare size={15} /> Wszyscy Obecni
            </button>
          </div>

          {/* Temat lekcji */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, padding: 14, background: "var(--overlay-light)", borderRadius: 10, alignItems: "center" }}>
            <Edit3 size={16} style={{ color: "var(--accent)", flexShrink: 0 }} />
            <input className="input" placeholder={`Temat lekcji na ${attDate}...`} value={lessonTopic} onChange={e => setLessonTopic(e.target.value)} style={{ flex: 1 }}
              onKeyDown={async e => {
                if (e.key === "Enter" && lessonTopic.trim()) {
                  setSavingTopic(true);
                  const sched = scheduleForClass?.find((sc: any) => sc.subjectId === subjectId);
                  if (sched) {
                    try { await updateLessonTopic(sched.id, lessonTopic.trim(), attDate); toast.success("Zapisano temat lekcji"); }
                    catch (err: any) { toast.error(err.message); }
                  } else toast.error("Brak harmonogramu dla wybranego przedmiotu i daty");
                  setSavingTopic(false);
                }
              }} />
            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", whiteSpace: "nowrap" }}>Enter aby zapisać</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {students.map((s: any) => {
              const att = todayAtt.find((a: any) => a.studentId === s.id);
              const status = att?.status || "";
              const meta = ATT_STATUS_LABELS[status];
              return (
                <div key={s.id} id={`att-row-${s.id}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", borderRadius: 10, background: meta ? `${meta.color}12` : "var(--overlay-light)", border: `1px solid ${meta ? meta.color + "28" : "var(--border)"}`, transition: "all 0.2s" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 34, height: 34, borderRadius: "50%", background: meta ? `${meta.color}20` : "var(--overlay-light)", border: `2px solid ${meta ? meta.color : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.8rem", color: meta ? meta.color : "var(--text-muted)" }}>
                      {s.name?.[0]}{s.surname?.[0]}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{s.name} {s.surname}</div>
                      {meta && <div style={{ fontSize: "0.72rem", color: meta.color, fontWeight: 600 }}>{meta.label}</div>}
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 5, flexWrap: "wrap", justifyContent: "flex-end" }}>
                    <button style={attBtnStyle(status === "obecnosc", "#10b981")} onClick={() => handleAtt(s.id, "obecnosc")} disabled={isPending}><Check size={12} /> Obecny</button>
                    <button style={attBtnStyle(status === "nieobecnosc", "#ef4444")} onClick={() => handleAtt(s.id, "nieobecnosc")} disabled={isPending}><X size={12} /> Nieobecny</button>
                    <button style={attBtnStyle(status === "spoznienie", "#f59e0b")} onClick={() => handleAtt(s.id, "spoznienie")} disabled={isPending}><Clock size={12} /> Spóź.</button>
                    <select value={["nieobecnosc_usprawiedliwiona", "spoznienie_usprawiedliwione", "zwolnienie", "obecnosc_szkolna"].includes(status) ? status : ""}
                      onChange={e => { if (e.target.value) handleAtt(s.id, e.target.value); }} disabled={isPending}
                      style={{ padding: "5px 10px", borderRadius: 20, border: "1px solid var(--border)", background: "var(--overlay-light)", color: "var(--text-secondary)", fontSize: "0.78rem", cursor: "pointer" }}>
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
      )}

      {/* ════════════════════════════════════════════════
          ── UWAGI ──
          ════════════════════════════════════════════════ */}
      {tab === "remarks" && (
        <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 24 }}>
          <Card style={{ padding: 24, height: "fit-content" }}>
            <h3 style={{ margin: "0 0 16px 0" }}>Wpisz uwagę</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Uczeń</label>
                <select className="input" value={remarkStudent} onChange={e => setRemarkStudent(parseInt(e.target.value))}>
                  {students.map((s: any) => <option key={s.id} value={s.id}>{s.name} {s.surname}</option>)}
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Typ</label>
                <select className="input" value={remarkType} onChange={e => setRemarkType(e.target.value)}>
                  <option value="negatywna">Negatywna (-)</option>
                  <option value="pozytywna">Pozytywna (+)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Treść uwagi</label>
                <textarea className="input" placeholder="Wpisz treść uwagi..." value={remarkContent} onChange={e => setRemarkContent(e.target.value)} rows={4} style={{ resize: "vertical" }} />
              </div>
              <div>
                <label style={{ fontSize: "0.8rem", fontWeight: 600, color: "var(--text-muted)", display: "block", marginBottom: 4 }}>Punkty (opcjonalnie)</label>
                <input type="number" className="input" placeholder="np. -10 lub +5" value={remarkPoints} onChange={e => setRemarkPoints(e.target.value)} />
              </div>
              <Button onClick={() => handleAddRemark()} disabled={isPending}>Zapisz uwagę</Button>
            </div>
          </Card>

          <Card style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>Uwagi klasy <span style={{ color: "var(--text-muted)", fontSize: "0.85rem", fontWeight: 500 }}>({filteredRemarks.length})</span></h3>
              <div style={{ display: "flex", gap: 8 }}>
                <select className="input" style={{ width: 150, padding: "5px 10px" }} value={remarkFilterStudent} onChange={e => setRemarkFilterStudent(e.target.value ? parseInt(e.target.value) : "")}>
                  <option value="">Wszyscy</option>
                  {students.map((s: any) => <option key={s.id} value={s.id}>{s.name} {s.surname}</option>)}
                </select>
                <select className="input" style={{ width: 130, padding: "5px 10px" }} value={remarkFilterType} onChange={e => setRemarkFilterType(e.target.value)}>
                  <option value="">Wszystkie</option>
                  <option value="pozytywna">Pozytywne</option>
                  <option value="negatywna">Negatywne</option>
                </select>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, maxHeight: 500, overflowY: "auto" }}>
              {filteredRemarks.length === 0 && (
                <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
                  <AlertTriangle size={36} opacity={0.3} style={{ display: "block", margin: "0 auto 10px" }} />Brak uwag
                </div>
              )}
              {filteredRemarks.map((r: any) => {
                const s = students.find((st: any) => st.id === r.studentId);
                return (
                  <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", padding: 14, background: "var(--overlay-light)", borderRadius: 10, borderLeft: `4px solid ${r.type === "pozytywna" ? "var(--success)" : "var(--danger)"}` }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 5 }}>
                        <span style={{ fontWeight: 700 }}>{s?.name} {s?.surname}</span>
                        <span style={{ fontSize: "0.72rem", padding: "2px 7px", borderRadius: 20, background: r.type === "pozytywna" ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)", color: r.type === "pozytywna" ? "var(--success)" : "var(--danger)", fontWeight: 600 }}>
                          {r.type === "pozytywna" ? "Pozytywna" : "Negatywna"}
                        </span>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginLeft: "auto" }}>{new Date(r.date).toLocaleDateString("pl-PL")}</span>
                      </div>
                      <div style={{ fontSize: "0.88rem", color: "var(--text-secondary)" }}>{r.content}</div>
                      {r.points && <div style={{ marginTop: 5, fontWeight: 700, fontSize: "0.82rem", color: r.points > 0 ? "var(--success)" : "var(--danger)" }}>{r.points > 0 ? `+${r.points}` : r.points} pkt</div>}
                    </div>
                    <button onClick={() => handleDeleteRemark(r.id)} disabled={isPending} style={{ marginLeft: 10, ...dangerBtnStyle }}><Trash2 size={13} /></button>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════════════════════
          ── SPRAWDZIANY ──
          ════════════════════════════════════════════════ */}
      {tab === "exams" && (
        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 20px 0" }}>Sprawdziany i Kartkówki</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 20, padding: 14, background: "var(--overlay-light)", borderRadius: 10, flexWrap: "wrap" }}>
            <select className="input" style={{ width: 150 }} value={examCategory} onChange={e => setExamCategory(e.target.value)}>
              <option>Sprawdzian</option><option>Kartkówka</option><option>Praca klasowa</option><option>Test</option>
            </select>
            <input type="date" className="input" style={{ width: 160 }} value={examDate} onChange={e => setExamDate(e.target.value)} />
            <input className="input" placeholder="Opis sprawdzianu..." style={{ flex: 1, minWidth: 200 }} value={examDesc} onChange={e => setExamDesc(e.target.value)} onKeyDown={e => { if (e.key === "Enter") handleAddExam(); }} />
            <Button onClick={handleAddExam} disabled={isPending}><Plus size={14} /> Dodaj</Button>
          </div>
          {examList.filter((e: any) => e.subjectId === subjectId).length === 0 && <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}><GraduationCap size={36} opacity={0.3} style={{ display: "block", margin: "0 auto 10px" }} />Brak sprawdzianów.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {examList.filter((e: any) => e.subjectId === subjectId).sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((e: any) => (
              <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10, border: "1px solid var(--border)" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 3 }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 700, background: "rgba(99,102,241,0.15)", color: "var(--accent)", padding: "2px 7px", borderRadius: 20 }}>{e.category || "Sprawdzian"}</span>
                    <span style={{ fontWeight: 600, fontSize: "0.9rem" }}>{e.description}</span>
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Kiedy: <strong>{new Date(e.date).toLocaleDateString("pl-PL")}</strong></span>
                </div>
                <button onClick={() => handleDeleteExam(e.id)} disabled={isPending} style={dangerBtnStyle}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ════════════════════════════════════════════════
          ── ZADANIA DOMOWE ──
          ════════════════════════════════════════════════ */}
      {tab === "homework" && (
        <Card style={{ padding: 24 }}>
          <h3 style={{ margin: "0 0 20px 0" }}>Zadania Domowe</h3>
          <div style={{ display: "flex", gap: 8, marginBottom: 20, padding: 14, background: "var(--overlay-light)", borderRadius: 10, flexWrap: "wrap" }}>
            <input type="date" className="input" style={{ width: 160 }} value={hwDate} onChange={e => setHwDate(e.target.value)} />
            <input className="input" placeholder="Treść zadania domowego..." style={{ flex: 1, minWidth: 200 }} value={hwDesc} onChange={e => setHwDesc(e.target.value)} onKeyDown={e => { if (e.key === "Enter") handleAddHomework(); }} />
            <Button onClick={handleAddHomework} disabled={isPending}><Plus size={14} /> Dodaj</Button>
          </div>
          {hwList.filter((h: any) => h.subjectId === subjectId).length === 0 && <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}><BookOpen size={36} opacity={0.3} style={{ display: "block", margin: "0 auto 10px" }} />Brak zadań domowych.</div>}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {hwList.filter((h: any) => h.subjectId === subjectId).sort((a: any, b: any) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()).map((h: any) => (
              <div key={h.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10, border: "1px solid var(--border)" }}>
                <div>
                  <div style={{ fontWeight: 600, marginBottom: 3, fontSize: "0.9rem" }}>{h.description}</div>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Na: <strong>{new Date(h.dueDate).toLocaleDateString("pl-PL")}</strong>{h.dateAssigned && ` · Dodano: ${new Date(h.dateAssigned).toLocaleDateString("pl-PL")}`}</span>
                </div>
                <button onClick={() => handleDeleteHomework(h.id)} disabled={isPending} style={dangerBtnStyle}><Trash2 size={13} /></button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ════════════════════════════════════════════════
          ── STATYSTYKI ──
          ════════════════════════════════════════════════ */}
      {tab === "stats" && (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 20 }}>
          {/* Rozkład ocen */}
          <Card style={{ padding: 24 }}>
            <h3 style={{ margin: "0 0 20px 0", display: "flex", alignItems: "center", gap: 8 }}><BarChart2 size={18} style={{ color: "var(--accent)" }} /> Rozkład ocen</h3>
            {stats.total === 0 ? (
              <div style={{ textAlign: "center", padding: 30, color: "var(--text-muted)" }}>Brak ocen do wyświetlenia</div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {[["6", "#10b981"], ["5", "#22c55e"], ["4", "#3b82f6"], ["3", "#f59e0b"], ["2", "#f97316"], ["1", "#ef4444"]].map(([grade, color]) => {
                  const count = stats.dist[grade] || 0;
                  const pct = stats.total > 0 ? Math.round((count / stats.total) * 100) : 0;
                  return (
                    <div key={grade} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span style={{ width: 20, fontWeight: 800, fontSize: "1rem", color, textAlign: "center" }}>{grade}</span>
                      <div style={{ flex: 1, height: 20, background: "var(--overlay-light)", borderRadius: 10, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: color, borderRadius: 10, transition: "width 0.5s ease", minWidth: pct > 0 ? 6 : 0 }} />
                      </div>
                      <span style={{ width: 50, fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "right" }}>{count} ({pct}%)</span>
                    </div>
                  );
                })}
                {stats.dist["inne"] > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ width: 20, fontWeight: 800, fontSize: "0.75rem", color: "#8b5cf6", textAlign: "center" }}>np</span>
                    <div style={{ flex: 1, height: 20, background: "var(--overlay-light)", borderRadius: 10, overflow: "hidden" }}>
                      <div style={{ width: `${Math.round((stats.dist["inne"] / stats.total) * 100)}%`, height: "100%", background: "#8b5cf6", borderRadius: 10 }} />
                    </div>
                    <span style={{ width: 50, fontSize: "0.8rem", color: "var(--text-muted)", textAlign: "right" }}>{stats.dist["inne"]} ({Math.round((stats.dist["inne"] / stats.total) * 100)}%)</span>
                  </div>
                )}
              </div>
            )}
          </Card>

          {/* Podsumowanie */}
          <Card style={{ padding: 24 }}>
            <h3 style={{ margin: "0 0 20px 0", display: "flex", alignItems: "center", gap: 8 }}><Activity size={18} style={{ color: "var(--accent)" }} /> Podsumowanie</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Śr. klasy</span>
                <span style={{ fontWeight: 800, fontSize: "1.4rem", color: stats.avg === "–" ? "var(--text-muted)" : parseFloat(stats.avg) >= 4.5 ? "#10b981" : parseFloat(stats.avg) >= 3.5 ? "#3b82f6" : "#f59e0b" }}>{stats.avg}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Liczba ocen</span>
                <span style={{ fontWeight: 800, fontSize: "1.4rem" }}>{stats.total}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Liczba rubryk</span>
                <span style={{ fontWeight: 800, fontSize: "1.4rem" }}>{currentCols.length}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderRadius: 10 }}>
                <span style={{ color: "var(--text-muted)", fontWeight: 600 }}>Frekwencja klasy</span>
                <span style={{ fontWeight: 800, fontSize: "1.4rem", color: stats.attPct === null ? "var(--text-muted)" : stats.attPct >= 80 ? "#10b981" : stats.attPct >= 60 ? "#f59e0b" : "#ef4444" }}>
                  {stats.attPct !== null ? `${stats.attPct}%` : "–"}
                </span>
              </div>
            </div>
          </Card>

          {/* Ranking uczniów */}
          <Card style={{ padding: 24, gridColumn: "1 / -1" }}>
            <h3 style={{ margin: "0 0 20px 0", display: "flex", alignItems: "center", gap: 8 }}><TrendingUp size={18} style={{ color: "var(--accent)" }} /> Ranking uczniów wg średniej ważonej</h3>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {students.map((s: any) => {
                const avg = calcWeightedAvg(s.id, currentCols, gradesState);
                const pct = attPercent[s.id];
                const avgNum = parseFloat(avg);
                return (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 14, padding: "10px 14px", background: "var(--overlay-light)", borderRadius: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: "50%", background: "var(--overlay-light)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.78rem", color: "var(--accent)", flexShrink: 0 }}>
                      {s.name?.[0]}{s.surname?.[0]}
                    </div>
                    <span style={{ fontWeight: 600, flex: 1 }}>{s.name} {s.surname}</span>
                    <div style={{ flex: 2, height: 8, background: "var(--border)", borderRadius: 10, overflow: "hidden" }}>
                      <div style={{ width: `${avg !== "–" ? Math.min((avgNum / 6) * 100, 100) : 0}%`, height: "100%", background: avg !== "–" ? (avgNum >= 4.5 ? "#10b981" : avgNum >= 3.5 ? "#3b82f6" : "#f59e0b") : "transparent", borderRadius: 10, transition: "width 0.5s ease" }} />
                    </div>
                    <span style={{ fontWeight: 800, width: 44, textAlign: "right", color: avg === "–" ? "var(--text-muted)" : avgNum >= 4.5 ? "#10b981" : avgNum >= 3.5 ? "#3b82f6" : "#f59e0b" }}>{avg}</span>
                    <span style={{ fontSize: "0.78rem", color: pct === null ? "var(--text-muted)" : pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#ef4444", width: 48, textAlign: "right", fontWeight: 700 }}>
                      {pct !== null ? `${pct}%` : "–"}
                    </span>
                  </div>
                );
              }).sort((a: any, b: any) => {
                const aAvg = parseFloat(calcWeightedAvg(a.key?.replace(".$", "") || 0, currentCols, gradesState)) || 0;
                const bAvg = parseFloat(calcWeightedAvg(b.key?.replace(".$", "") || 0, currentCols, gradesState)) || 0;
                return bAvg - aAvg;
              })}
            </div>
          </Card>
        </div>
      )}

      {/* ════════════════════════════════════════════════
          ── MODAL: Edycja oceny ──
          ════════════════════════════════════════════════ */}
      {editingCell && (
        <div onClick={() => setEditingCell(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", backdropFilter: "blur(4px)" }}>
          <div onClick={e => e.stopPropagation()} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 18, padding: 28, width: 340, display: "flex", flexDirection: "column", gap: 16, boxShadow: "0 20px 60px rgba(0,0,0,0.4)" }}>
            <div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "1.1rem", fontWeight: 700 }}>Wpisz ocenę</h3>
              <p style={{ margin: "0 0 2px 0", fontSize: "0.82rem", color: "var(--text-muted)" }}>
                <strong style={{ color: "var(--text-primary)" }}>{editingCell.studentName}</strong> · {editingCell.colName}
              </p>
              <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--text-muted)" }}>
                Dozwolone: <code style={{ background: "var(--overlay-light)", padding: "1px 5px", borderRadius: 4 }}>5</code> <code style={{ background: "var(--overlay-light)", padding: "1px 5px", borderRadius: 4 }}>4+</code> <code style={{ background: "var(--overlay-light)", padding: "1px 5px", borderRadius: 4 }}>15/20</code> <code style={{ background: "var(--overlay-light)", padding: "1px 5px", borderRadius: 4 }}>85%</code> <code style={{ background: "var(--overlay-light)", padding: "1px 5px", borderRadius: 4 }}>bdb</code> <code style={{ background: "var(--overlay-light)", padding: "1px 5px", borderRadius: 4 }}>np</code> lub cokolwiek innego
              </p>
            </div>
            <input autoFocus className="input" placeholder="Wpisz wartość..." value={gradeInput} onChange={e => setGradeInput(e.target.value)}
              style={{ textAlign: "center", fontSize: "1.8rem", fontWeight: 800, letterSpacing: "0.05em", height: 60 }}
              onKeyDown={e => { if (e.key === "Enter") saveGrade(); if (e.key === "Escape") setEditingCell(null); }} />
            {gradeInput && (
              <div style={{ textAlign: "center", fontSize: "0.8rem", color: "var(--text-muted)" }}>
                {parseGradeValue(gradeInput) !== null
                  ? <>Wartość numeryczna: <strong style={{ color: gradeColor(gradeInput) }}>{parseGradeValue(gradeInput)?.toFixed(2)}</strong></>
                  : <span style={{ color: "#8b5cf6" }}>Niestandardowa wartość (bez numerycznej średniej)</span>}
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <Button style={{ flex: 1 }} onClick={() => saveGrade()} disabled={isPending}>Zapisz</Button>
              {editingCell.value && <Button variant="danger" onClick={() => { setGradeInput(""); saveGrade(editingCell.studentId, editingCell.columnId, ""); setEditingCell(null); }} disabled={isPending}>Usuń</Button>}
              <Button variant="outline" onClick={() => setEditingCell(null)}>Anuluj</Button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════
          ── DRAWER: Szybkie wpisywanie (UONET+ style) ──
          ════════════════════════════════════════════════ */}
      {quickFillCol !== null && (
        <>
          <div onClick={saveQuickFill} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 999, backdropFilter: "blur(2px)" }} />
          <div style={{ position: "fixed", right: 0, top: 0, bottom: 0, width: 360, background: "var(--surface)", borderLeft: "1px solid var(--border)", zIndex: 1000, display: "flex", flexDirection: "column", boxShadow: "-20px 0 60px rgba(0,0,0,0.3)" }}>
            <div style={{ padding: "20px 24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                  <Zap size={16} style={{ color: "#f59e0b" }} />
                  <h3 style={{ margin: 0, fontWeight: 700 }}>Szybkie wpisywanie</h3>
                </div>
                <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                  {currentCols.find((c: any) => c.id === quickFillCol)?.name} · Enter = następny uczeń
                </p>
              </div>
              <button onClick={saveQuickFill} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 16px", background: "var(--accent)", color: "#fff", border: "none", borderRadius: 20, fontWeight: 600, cursor: "pointer" }}>
                <Check size={14} /> Zapisz wszystkie
              </button>
            </div>
            <div style={{ flex: 1, overflowY: "auto", padding: 16 }}>
              {students.map((s: any, idx: number) => {
                const val = quickFillValues[s.id] || "";
                return (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 4px", borderBottom: "1px solid var(--overlay-light)" }}>
                    <span style={{ fontWeight: 600, flex: 1, fontSize: "0.88rem" }}>{s.name} {s.surname}</span>
                    <input
                      ref={el => { quickFillRefs.current[s.id] = el; }}
                      className="input"
                      value={val}
                      placeholder="–"
                      onChange={e => setQuickFillValues(prev => ({ ...prev, [s.id]: e.target.value }))}
                      onKeyDown={e => {
                        if (e.key === "Enter" || e.key === "ArrowDown") {
                          e.preventDefault();
                          const next = students[idx + 1];
                          if (next) quickFillRefs.current[next.id]?.focus();
                        }
                        if (e.key === "ArrowUp") {
                          e.preventDefault();
                          const prev = students[idx - 1];
                          if (prev) quickFillRefs.current[prev.id]?.focus();
                        }
                        if (e.key === "Escape") saveQuickFill();
                      }}
                      style={{ width: 90, textAlign: "center", fontWeight: 700, fontSize: "1rem", color: val ? gradeColor(val) : "var(--text-muted)" }}
                    />
                  </div>
                );
              })}
            </div>
            <div style={{ padding: 16, borderTop: "1px solid var(--border)", fontSize: "0.78rem", color: "var(--text-muted)", display: "flex", gap: 12, justifyContent: "center" }}>
              <span>↑↓ / Enter – nawigacja</span>
              <span>Esc – zapisz i zamknij</span>
            </div>
          </div>
        </>
      )}

      {/* ════════════════════════════════════════════════
          ── DRAWER: Profil ucznia ──
          ════════════════════════════════════════════════ */}
      {profileStudent && (
        <>
          <div onClick={() => setProfileStudent(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 999, backdropFilter: "blur(2px)" }} />
          <div style={{ position: "fixed", right: 0, top: 0, bottom: 0, width: 400, background: "var(--surface)", borderLeft: "1px solid var(--border)", zIndex: 1000, display: "flex", flexDirection: "column", overflowY: "auto", boxShadow: "-20px 0 60px rgba(0,0,0,0.3)" }}>
            <div style={{ padding: "24px", borderBottom: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <div style={{ width: 50, height: 50, borderRadius: "50%", background: "var(--overlay-light)", border: "2px solid var(--accent)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "1.1rem", color: "var(--accent)" }}>
                  {profileStudent.name?.[0]}{profileStudent.surname?.[0]}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontWeight: 800 }}>{profileStudent.name} {profileStudent.surname}</h3>
                  <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>Profil ucznia</p>
                </div>
              </div>
              <button onClick={() => setProfileStudent(null)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 8 }}><X size={20} /></button>
            </div>

            <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Stats */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {(() => {
                  const avg = calcWeightedAvg(profileStudent.id, currentCols, gradesState);
                  const pct = attPercent[profileStudent.id];
                  const studentRemarks = remarksState.filter((r: any) => r.studentId === profileStudent.id);
                  return (
                    <>
                      <div style={{ padding: "14px 16px", background: "var(--overlay-light)", borderRadius: 10, textAlign: "center" }}>
                        <div style={{ fontSize: "1.8rem", fontWeight: 800, color: avg === "–" ? "var(--text-muted)" : gradeColor(avg) }}>{avg}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>Śr. ważona</div>
                      </div>
                      <div style={{ padding: "14px 16px", background: "var(--overlay-light)", borderRadius: 10, textAlign: "center" }}>
                        <div style={{ fontSize: "1.8rem", fontWeight: 800, color: pct === null ? "var(--text-muted)" : pct >= 80 ? "#10b981" : pct >= 60 ? "#f59e0b" : "#ef4444" }}>
                          {pct !== null ? `${pct}%` : "–"}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>Frekwencja</div>
                      </div>
                      <div style={{ padding: "14px 16px", background: "var(--overlay-light)", borderRadius: 10, textAlign: "center" }}>
                        <div style={{ fontSize: "1.8rem", fontWeight: 800 }}>{gradesState.filter((g: any) => g.studentId === profileStudent.id && currentCols.some((c: any) => c.id === g.columnId)).length}</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>Ocen</div>
                      </div>
                      <div style={{ padding: "14px 16px", background: "var(--overlay-light)", borderRadius: 10, textAlign: "center" }}>
                        <div style={{ fontSize: "1.8rem", fontWeight: 800, color: studentRemarks.filter((r: any) => r.type === "negatywna").length > 0 ? "var(--danger)" : "var(--text-primary)" }}>
                          {studentRemarks.length}
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600 }}>Uwag</div>
                      </div>
                    </>
                  );
                })()}
              </div>

              {/* Oceny ucznia */}
              <div>
                <h4 style={{ margin: "0 0 12px 0", fontSize: "0.9rem", fontWeight: 700 }}>Oceny ({subjects.find((s: any) => s.id === subjectId)?.name})</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {currentCols.map((c: any) => {
                    const g = gradesState.find((g: any) => g.studentId === profileStudent.id && g.columnId === c.id);
                    const cat = COL_CATEGORIES[c.category || "inne"] || COL_CATEGORIES.inne;
                    return (
                      <div key={c.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "var(--overlay-light)", borderRadius: 8 }}>
                        <div>
                          <span style={{ fontSize: "0.7rem", padding: "2px 5px", borderRadius: 10, background: cat.bg, color: cat.color, marginRight: 6, display: "inline-flex", alignItems: "center" }}><cat.icon size={10} /></span>
                          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{c.name}</span>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginLeft: 6 }}>w:{c.weight}</span>
                        </div>
                        {g ? (
                          <span style={{ fontWeight: 800, fontSize: "1.1rem", color: gradeColor(g.value) }}>{g.value}</span>
                        ) : (
                          <button onClick={() => { setProfileStudent(null); openEditCell(profileStudent.id, c.id, `${profileStudent.name} ${profileStudent.surname}`, c.name); }}
                            style={{ fontSize: "0.75rem", color: "var(--accent)", background: "transparent", border: "1px dashed rgba(99,102,241,0.4)", padding: "2px 8px", borderRadius: 20, cursor: "pointer" }}>
                            + Dodaj
                          </button>
                        )}
                      </div>
                    );
                  })}
                  {currentCols.length === 0 && <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Brak rubryk</p>}
                </div>
              </div>

              {/* Uwagi ucznia */}
              <div>
                <h4 style={{ margin: "0 0 12px 0", fontSize: "0.9rem", fontWeight: 700 }}>Uwagi ucznia</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 200, overflowY: "auto" }}>
                  {remarksState.filter((r: any) => r.studentId === profileStudent.id).length === 0 && (
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Brak uwag</p>
                  )}
                  {remarksState.filter((r: any) => r.studentId === profileStudent.id).sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((r: any) => (
                    <div key={r.id} style={{ padding: "8px 12px", background: "var(--overlay-light)", borderRadius: 8, borderLeft: `3px solid ${r.type === "pozytywna" ? "var(--success)" : "var(--danger)"}` }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                        <span style={{ fontSize: "0.72rem", fontWeight: 700, color: r.type === "pozytywna" ? "var(--success)" : "var(--danger)" }}>{r.type === "pozytywna" ? "Pozytywna" : "Negatywna"}</span>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{new Date(r.date).toLocaleDateString("pl-PL")}</span>
                      </div>
                      <div style={{ fontSize: "0.83rem" }}>{r.content}</div>
                    </div>
                  ))}
                </div>

                {/* Szybkie dodawanie uwagi z profilu */}
                <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <select className="input" value={remarkType} onChange={e => setRemarkType(e.target.value)} style={{ flex: 1 }}>
                      <option value="negatywna">Negatywna (-)</option>
                      <option value="pozytywna">Pozytywna (+)</option>
                    </select>
                  </div>
                  <textarea className="input" placeholder="Treść uwagi..." value={remarkContent} onChange={e => setRemarkContent(e.target.value)} rows={2} style={{ resize: "none" }} />
                  <Button size="sm" onClick={() => handleAddRemark(profileStudent.id)} disabled={isPending}>+ Dodaj uwagę</Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
