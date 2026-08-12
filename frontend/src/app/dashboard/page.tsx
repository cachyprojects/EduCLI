import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getStudentGradesWithColumns } from "@/actions/grades";
import { calculateBehaviorPoints } from "@/actions/remarks";
import { db } from "@/db";
import { subjects, schedule, bellTimes, classes, messages, exams, holidays, grades, gradeColumns, behaviorNotes, announcements, users } from "@/db/schema";
import { eq, and, gte, lte, desc, inArray, or, isNull } from "drizzle-orm";
import Card from "@/components/ui/Card";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import SubjectRadarChart from "@/components/ui/SubjectRadarChart";
import BellCountdown from "@/components/ui/BellCountdown";
import ActivityHeatmap from "@/components/ui/ActivityHeatmap";
import AnnouncementsBoard from "@/components/ui/AnnouncementsBoard";
import GamificationWidget from "@/components/ui/GamificationWidget";
import PeerStudyHub from "@/components/ui/PeerStudyHub";
import { BookOpen, TrendingUp, Calendar, Zap, ChevronRight, Star, BarChart2 } from "lucide-react";
import Link from "next/link";

function getDayOfWeek(): number {
  const d = new Date().getDay();
  return d === 0 ? 7 : d;
}

function getGradeColor(avg: number) {
  if (avg >= 4.5) return "var(--success)";
  if (avg >= 3.5) return "var(--accent)";
  if (avg >= 2.5) return "var(--warning)";
  return "var(--danger)";
}

function getGradeProgressClass(avg: number) {
  if (avg >= 4.5) return "progress-green";
  if (avg >= 3.5) return "progress-indigo";
  if (avg >= 2.5) return "progress-yellow";
  return "progress-red";
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const userId = parseInt((session.user as any).id ?? "1");
  const userRole = (session.user as any).role;
  const isTeacher = userRole === "teacher";
  const isAdmin = userRole === "admin";

  const allGrades = await getStudentGradesWithColumns(userId);
  const allSubjects = await db.select().from(subjects);
  const behaviorPoints = await calculateBehaviorPoints(userId);

  const currentUserArr = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const currentUser = currentUserArr[0];

  let userClassName: string | null = null;
  if (userRole === "student" && currentUser?.classId) {
    const cls = await db.select().from(classes).where(eq(classes.id, currentUser.classId)).limit(1);
    if (cls[0]) userClassName = cls[0].name;
  } else if (userRole === "teacher") {
    const cls = await db.select().from(classes).where(eq(classes.supervisorId, userId)).limit(1);
    if (cls[0]) userClassName = cls[0].name + " (Wychowawca)";
  }

  // --- Today Card Data ---
  const dayOfWeek = getDayOfWeek();
  const today = new Date();
  const todayStr = today.toISOString().split("T")[0];
  const in7Days = new Date();
  in7Days.setDate(in7Days.getDate() + 7);
  const in7DaysStr = in7Days.toISOString().split("T")[0];

  const allUserMsgs = await db.select().from(messages).where(eq(messages.receiverId, userId));
  const unreadMsgs = allUserMsgs.filter(m => !m.isRead);

  let todaySchedule: any[] = [];
  if (userRole === "student" && currentUser?.classId) {
    todaySchedule = await db.select().from(schedule).where(and(eq(schedule.classId, currentUser.classId), eq(schedule.dayOfWeek, dayOfWeek)));
  } else if (userRole === "teacher") {
    todaySchedule = await db.select().from(schedule).where(and(eq(schedule.teacherId, userId), eq(schedule.dayOfWeek, dayOfWeek)));
  }

  let upcomingExams: any[] = [];
  if (userRole === "student" && currentUser?.classId) {
    upcomingExams = await db.select().from(exams).where(and(eq(exams.classId, currentUser.classId), gte(exams.date, todayStr), lte(exams.date, in7DaysStr)));
  } else if (userRole === "teacher") {
    const teacherClasses = await db.select({ id: classes.id }).from(classes).where(eq(classes.supervisorId, userId));
    if (teacherClasses.length > 0) {
      upcomingExams = await db.select().from(exams).where(and(eq(exams.classId, teacherClasses[0].id), gte(exams.date, todayStr), lte(exams.date, in7DaysStr)));
    }
  }

  // --- Announcements ---
  let userAnnouncements: any[] = [];
  if (userRole === "student" && currentUser?.classId) {
    userAnnouncements = await db.select().from(announcements).where(or(isNull(announcements.classId), eq(announcements.classId, currentUser.classId))).orderBy(desc(announcements.createdAt)).limit(5);
  } else if (userRole === "teacher") {
    userAnnouncements = await db.select().from(announcements).orderBy(desc(announcements.createdAt)).limit(5);
  }

  // --- Active / next lesson ---
  const allBellTimes = await db.select().from(bellTimes).orderBy(bellTimes.lessonNumber);
  const nowH = today.getHours();
  const nowM = today.getMinutes();
  const nowMins = nowH * 60 + nowM;

  function timeMins(t: string) {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  }

  let activeLesson: { lessonNumber: number; startTime: string; endTime: string; subjectName?: string } | null = null;
  let nextLesson:   { lessonNumber: number; startTime: string; subjectName?: string } | null = null;

  if (todaySchedule.length > 0 && allBellTimes.length > 0) {
    const subjectIds = [...new Set(todaySchedule.map((s: any) => s.subjectId))];
    const subjectRows = await db.select().from(subjects);
    const subjectMap = Object.fromEntries(subjectRows.map(s => [s.id, s.name]));

    for (const bt of allBellTimes) {
      const start = timeMins(bt.startTime);
      const end   = timeMins(bt.endTime);
      const lesson = todaySchedule.find((s: any) => s.lessonNumber === bt.lessonNumber);
      if (!lesson) continue;

      if (nowMins >= start && nowMins <= end) {
        activeLesson = { ...bt, subjectName: subjectMap[lesson.subjectId] };
      } else if (nowMins < start && !nextLesson) {
        nextLesson = { ...bt, subjectName: subjectMap[lesson.subjectId] };
      }
    }
  }
  // ----------------------


  const parseGradeValue = (val: string) => {
    const match = val.match(/^([1-6])([+-])?$/);
    if (!match) return null;
    let num = parseInt(match[1]);
    if (match[2] === "+") num += 0.5;
    if (match[2] === "-") num -= 0.25;
    return num;
  };

  const subjectAverages = allSubjects.map((sub) => {
    const sg = allGrades.filter((g) => g.column.subjectId === sub.id);
    if (sg.length === 0) return { ...sub, avg: null, count: 0 };
    const totalWeight = sg.reduce((acc, g) => acc + g.column.weight, 0);
    const weighted = sg.reduce((acc, g) => {
      const val = parseGradeValue(g.grade.value);
      return acc + (val !== null ? val * g.column.weight : 0);
    }, 0);
    return { ...sub, avg: (weighted / totalWeight).toFixed(2), count: sg.length };
  }).filter((s) => s.count > 0);

  const overallAvg = subjectAverages.length > 0
    ? (subjectAverages.reduce((a, s) => a + parseFloat(s.avg ?? "0"), 0) / subjectAverages.length).toFixed(2)
    : null;

  // Radar chart data — max 8 subjects to keep chart readable
  const radarData = subjectAverages.slice(0, 8).map(s => ({
    name: s.name,
    avg: parseFloat(s.avg ?? "0"),
  }));

  const now = new Date();
  const hour = now.getHours();

  // ----- Uczeń (Student) -----
  const studentMorning = [
    "Dzień dobry, gotowy do nauki?", "Witaj, co dzisiaj planujesz osiągnąć?", "Cześć, czas na nowe wyzwania!",
    "Dzień dobry, masz już plan na dzisiaj?", "Witaj! Czego się dzisiaj nauczymy?", "Hej, gotowy na porcję wiedzy?",
    "Poranek to idealny czas na odkrycia!", "Dzień dobry! Zaczynamy lekcje?", "Witaj serdecznie, pełen energii?",
    "Zaczynamy kolejny świetny dzień w szkole!"
  ];
  const studentAfternoon = [
    "Cześć, jak minęły dzisiejsze zajęcia?", "Dzień dobry! Czego się dziś nauczyłeś?", "Witaj, czas na zadania domowe?",
    "Hej, jak poszły dzisiejsze sprawdziany?", "Popołudnie to dobry czas na powtórki.", "Witaj! Jak idzie zdobywanie XP?",
    "Cześć, odpocząłeś już po szkole?", "Gotowy na popołudniową sesję nauki?", "Hej, czas zajrzeć do Pokoju Nauki!",
    "Miłego popołudnia, sprawdźmy Twoje statystyki!"
  ];
  const studentEvening = [
    "Dobry wieczór, czas na zasłużony odpoczynek?", "Witaj, powtórki przed snem zrobione?", "Hej, jak oceniasz dzisiejszy postęp?",
    "Dobry wieczór! Jutro też jest dzień.", "Spokojnego wieczoru, zregeneruj siły!", "Cześć, plecak na jutro już spakowany?",
    "Witaj wieczorem, jak Twoje osiągnięcia na dziś?", "Dobry wieczór, wszystkie zadania odhaczone?", "Hej, pora na relaks po ciężkim dniu.",
    "Dobry wieczór, pamiętaj o wyciszeniu przed snem."
  ];

  // ----- Nauczyciel (Teacher) -----
  const teacherMorning = [
    "Dzień dobry, gotowy na przekazywanie wiedzy?", "Witaj! Co dzisiaj w planie lekcji?", "Cześć, czas zainspirować uczniów!",
    "Dzień dobry, materiały na dziś przygotowane?", "Witaj! Jakie klasy dzisiaj uczysz?", "Hej, gotowy na nowe edukacyjne wyzwania?",
    "Dzień dobry! Czas zacząć kolejny owocny dzień.", "Poranek w pokoju nauczycielskim?", "Witaj serdecznie, dobrego dnia pracy!",
    "Zaczynamy! Uczniowie już na Ciebie czekają."
  ];
  const teacherAfternoon = [
    "Dzień dobry, jak minęły dzisiejsze lekcje?", "Witaj, czas na ocenianie sprawdzianów?", "Cześć, wszyscy uczniowie byli obecni?",
    "Dobre popołudnie! Jak poszły dzisiejsze tematy?", "Hej, czas na wpisanie kilku pozytywnych uwag?", "Witaj, chwila wytchnienia po lekcjach?",
    "Miłego popołudnia, sprawdźmy statystyki klas.", "Gotowy na popołudniowe konsultacje?", "Cześć, dziennik poprawnie uzupełniony?",
    "Dobre popołudnie, jak zachowanie uczniów dzisiaj?"
  ];
  const teacherEvening = [
    "Dobry wieczór, czas zamknąć dziennik na dziś.", "Witaj, odpocznij po ciężkim dniu w szkole.", "Hej, materiały na jutro gotowe?",
    "Dobry wieczór! Praca nauczyciela nigdy się nie kończy?", "Spokojnego wieczoru, czas na relaks.", "Cześć, zasłużony odpoczynek po pracy?",
    "Witaj wieczorem, jak tam oceny uczniów?", "Dobry wieczór, odłóż już sprawdziany na bok.", "Spokojnej nocy, jutro nowy dzień lekcyjny.",
    "Dobry wieczór, pora zresetować umysł."
  ];

  // ----- Administrator (Admin) -----
  const adminMorning = [
    "Dzień dobry, jak działają systemy?", "Witaj, serwery gotowe na poranny ruch?", "Cześć, sprawdzamy dzisiaj logi?",
    "Dzień dobry, system działa bez zarzutu?", "Witaj! Baza danych w świetnej kondycji?", "Hej, gotowy na zarządzanie uprawnieniami?",
    "Dzień dobry, czy mamy nowe aktualizacje?", "Poranek to dobry czas na backupy.", "Witaj serdecznie, adminie!",
    "Zaczynamy! EduCLI czeka na Twoje polecenia."
  ];
  const adminAfternoon = [
    "Dzień dobry, wszystko w porządku z platformą?", "Witaj, jak wyglądają dzisiejsze statystyki użycia?", "Cześć, czas na popołudniowy przegląd kont?",
    "Dobre popołudnie, zgłoszeń technicznych brak?", "Hej, jak idzie konfiguracja nowych klas?", "Witaj, baza danych pracuje stabilnie?",
    "Miłego popołudnia, system pod ścisłą kontrolą.", "Gotowy na popołudniową analizę logów?", "Cześć, czy system wymaga resetu?",
    "Dobre popołudnie, EduCLI w bezpiecznych rękach."
  ];
  const adminEvening = [
    "Dobry wieczór, czas na nocne skrypty?", "Witaj, serwery mogą już trochę odpocząć.", "Hej, dzienny raport wygenerowany?",
    "Dobry wieczór! Praca admina to ciągły monitoring.", "Spokojnego wieczoru, system działa w tle.", "Cześć, czas odpiąć się od konsoli?",
    "Witaj wieczorem, czy wszystko bezpiecznie wyłączone?", "Dobry wieczór, backupy zrobione, można spać.", "Spokojnej nocy, powiadomienia wyciszone?",
    "Dobry wieczór, zasłużony relaks po zarządzaniu."
  ];

  let greeting = "";
  let pool: string[] = [];

  if (isAdmin) {
    pool = hour < 12 ? adminMorning : hour < 18 ? adminAfternoon : adminEvening;
  } else if (isTeacher) {
    pool = hour < 12 ? teacherMorning : hour < 18 ? teacherAfternoon : teacherEvening;
  } else {
    pool = hour < 12 ? studentMorning : hour < 18 ? studentAfternoon : studentEvening;
  }

  greeting = pool[Math.floor(Math.random() * pool.length)];
  const dateStr = now.toLocaleDateString("pl-PL", { weekday: "long", day: "numeric", month: "long" });

  const roleLabel = isAdmin ? "Administrator" : isTeacher ? "Nauczyciel" : "Uczeń";
  const roleColor = isAdmin ? "var(--warning)" : isTeacher ? "var(--success)" : "var(--accent)";
  const roleIcon = isAdmin ? "🛠" : isTeacher ? "🎓" : "📚";

  const activities = [
    ...allGrades.map(g => ({ date: g.grade.date, type: "grade" as const })),
    ...allUserMsgs.map(m => ({ date: m.createdAt, type: "message" as const }))
  ];

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Hero Card: Ultra Modern WOW Glass ── */}
      <Card delay={0} variant="gradient" className="wow-card wow-shimmer p-0 border border-indigo-500/30" style={{ overflow: "hidden", position: "relative" }}>
        <div className="wow-glow" />



        {/* Ambient Glow */}
        <div style={{
          position: "absolute", top: -80, right: -40,
          width: 320, height: 320,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.25) 0%, rgba(6,182,212,0.1) 50%, transparent 70%)",
          pointerEvents: "none",
        }} />

        <div className="p-6 md:p-8" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", position: "relative", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div className="flex items-center gap-2 mb-2 text-sm">
              <span className="font-semibold text-cyan-400 tracking-wide">
                {greeting}{userClassName ? "," : ""}
              </span>
              {userClassName && (
                <span className="font-semibold text-purple-400 tracking-wide">
                  Klasa {userClassName}
                </span>
              )}
            </div>
            <h1 className="wow-gradient-text" style={{
              fontSize: "clamp(1.6rem, 3.5vw, 2.5rem)",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              marginBottom: 8,
              lineHeight: 1.1,
            }}>
              {session.user.name}
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", textTransform: "capitalize" }} className="flex items-center gap-2">
              <span>📅</span> {dateStr}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2">
            <div className="px-4 py-2 bg-indigo-950/40 border border-indigo-500/30 text-indigo-200 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-lg backdrop-blur-md">
              <span className="text-base">{roleIcon}</span>
              <span>{roleLabel}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* ── Today Card ── */}
      <Card delay={0.02} style={{ padding: 24, background: "rgba(99,102,241,0.03)" }}>
         <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 8 }}>
           <h2 style={{ fontSize: "1.2rem", fontWeight: 800, margin: 0 }}>Dzisiaj</h2>
           {/* Active lesson banner */}
           <BellCountdown activeLesson={activeLesson} nextLesson={nextLesson} />
         </div>
         <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
            <div style={{ background: "var(--bg-base)", padding: 16, borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
               <h3 style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: 8, display: "flex", gap: 6, alignItems: "center" }}><Calendar size={14}/> Lekcje dzisiaj</h3>
               <div style={{ fontSize: "1.4rem", fontWeight: 700 }}>{todaySchedule.length}</div>
               <Link href="/dashboard/schedule" style={{ fontSize: "0.8rem", color: "var(--accent)", textDecoration: "none" }}>Zobacz plan</Link>
            </div>
            
            <div style={{ background: "var(--bg-base)", padding: 16, borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
               <h3 style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: 8, display: "flex", gap: 6, alignItems: "center" }}><BookOpen size={14}/> Sprawdziany (7 dni)</h3>
               <div style={{ fontSize: "1.4rem", fontWeight: 700 }}>{upcomingExams.length}</div>
               <Link href="/dashboard/exams" style={{ fontSize: "0.8rem", color: "var(--accent)", textDecoration: "none" }}>Przejdź do sprawdzianów</Link>
            </div>

            <div style={{ background: "var(--bg-base)", padding: 16, borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
               <h3 style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: 8, display: "flex", gap: 6, alignItems: "center" }}><Zap size={14}/> Wiadomości</h3>
               <div style={{ fontSize: "1.4rem", fontWeight: 700, color: unreadMsgs.length > 0 ? "var(--accent)" : "inherit", marginBottom: 2 }}>
                  {unreadMsgs.length} <span style={{fontSize: "0.8rem", fontWeight: 400, color: "var(--text-muted)"}}>nieprzeczytanych</span>
               </div>
               <Link href="/dashboard/messages" style={{ fontSize: "0.8rem", color: "var(--accent)", textDecoration: "none" }}>Skrzynka odbiorcza</Link>
            </div>
         </div>
      </Card>

      {/* ── Gamification ── */}
      <GamificationWidget userId={userId} />

      {/* ── Stats Row ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14 }}>
        {/* Grades count */}
        <Card size="sm" delay={0.05} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-indigo" style={{ width: 44, height: 44 }}>
            <BookOpen size={20} />
          </div>
          <div>
            <AnimatedCounter value={allGrades.length} />
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 3, fontWeight: 500 }}>
              Ocen razem
            </div>
          </div>
        </Card>

        {/* Overall average */}
        <Card size="sm" delay={0.09} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-green" style={{ width: 44, height: 44 }}>
            <TrendingUp size={20} />
          </div>
          <div>
            {overallAvg ? (
              <AnimatedCounter
                value={parseFloat(overallAvg)}
                decimals={2}
                color={getGradeColor(parseFloat(overallAvg))}
              />
            ) : (
              <span style={{ fontSize: "1.6rem", fontWeight: 800, letterSpacing: "-0.04em", color: "var(--text-muted)" }}>—</span>
            )}
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 3, fontWeight: 500 }}>
              Średnia ogólna
            </div>
          </div>
        </Card>

        {/* Subjects */}
        <Card size="sm" delay={0.13} style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-cyan" style={{ width: 44, height: 44 }}>
            <Calendar size={20} />
          </div>
          <div>
            <AnimatedCounter value={allSubjects.length} />
            <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 3, fontWeight: 500 }}>
              Przedmiotów
            </div>
          </div>
        </Card>

        {/* Behavior points (students only) */}
        {!isTeacher && (
          <Card size="sm" delay={0.17} style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              className="icon-box"
              style={{
                width: 44, height: 44,
                background: behaviorPoints < 50 ? "rgba(248,113,113,0.12)" : "rgba(167,139,250,0.12)",
                color: behaviorPoints < 50 ? "var(--danger)" : "var(--purple)",
              }}
            >
              <Star size={20} />
            </div>
            <div>
              <AnimatedCounter
                value={behaviorPoints}
                color={behaviorPoints < 50 ? "var(--danger)" : behaviorPoints < 80 ? "var(--warning)" : "var(--success)"}
              />
              <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 3, fontWeight: 500 }}>
                Punkty Zach.
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* ── Grades list + Radar chart + Activity Heatmap ── */}
      {subjectAverages.length > 0 && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 16, alignItems: "start" }}>
        {/* Lewa kolumna: Ostatnie oceny + Heatmap */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card delay={0.1} style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div className="icon-box icon-box-indigo" style={{ width: 36, height: 36 }}>
                  <TrendingUp size={16} />
                </div>
                <div>
                  <h3 style={{ fontSize: "1.05rem", fontWeight: 800 }}>Ostatnie oceny</h3>
                  <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: 0 }}>Twoja najnowsza aktywność</p>
                </div>
              </div>
              <Link href="/dashboard/grades" style={{ fontSize: "0.8rem", color: "var(--accent)", fontWeight: 700, textDecoration: "none", display: "flex", alignItems: "center", gap: 4 }}>
                Wszystkie <ChevronRight size={14} />
              </Link>
            </div>

            {/* Grade list */}
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {subjectAverages.slice(0, 5).map((sub, i) => {
                const avgNum = parseFloat(sub.avg ?? "0");
                const color = getGradeColor(avgNum);
                const progressClass = getGradeProgressClass(avgNum);
                return (
                  <div key={sub.id} style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    {/* Rank number */}
                    <div style={{
                      width: 28, height: 28, borderRadius: "var(--radius-xs)",
                      background: "var(--overlay-light)",
                      border: "1px solid var(--border)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: "0.7rem", color: "var(--text-muted)", flexShrink: 0,
                      fontWeight: 700,
                    }}>
                      {i + 1}
                    </div>
                    {/* Subject info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontWeight: 600, fontSize: "0.88rem",
                        marginBottom: 6,
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                      }}>
                        {sub.name}
                      </div>
                      <div className={`progress-bar ${progressClass}`}>
                        <div
                          className="progress-fill"
                          style={{ width: `${Math.min((avgNum / 6) * 100, 100)}%` }}
                        />
                      </div>
                    </div>
                    {/* Average */}
                    <div style={{
                      fontWeight: 800, fontSize: "1.05rem", color,
                      flexShrink: 0, minWidth: 38, textAlign: "right",
                      letterSpacing: "-0.02em",
                    }}>
                      {sub.avg}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Right: Radar Chart (only if ≥3 subjects) */}
          {radarData.length >= 3 && (
            <Card delay={0.25} style={{ minWidth: 240, maxWidth: 300 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
                <div className="icon-box icon-box-purple" style={{ width: 32, height: 32 }}>
                  <BarChart2 size={14} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.88rem" }}>Radar ocen</div>
                  <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Porównanie przedmiotów</div>
                </div>
              </div>
              <SubjectRadarChart subjects={radarData} />
            </Card>
          )}
        </div>
      )}

      {/* ── Empty State ── */}
      {subjectAverages.length === 0 && (
        <Card delay={0.25}>
          <div style={{ textAlign: "center", padding: "32px 0", color: "var(--text-muted)" }}>
            <div style={{
              width: 72, height: 72,
              background: "rgba(99,102,241,0.1)",
              borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px",
            }}>
              <BookOpen size={36} color="var(--accent)" />
            </div>
            <p style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 6, color: "var(--text-primary)" }}>
              Brak ocen
            </p>
            <p style={{ fontSize: "0.85rem", maxWidth: 280, margin: "0 auto" }}>
              {isTeacher
                ? "Dodaj pierwszą ocenę w panelu nauczyciela."
                : "Poczekaj, aż nauczyciel doda Twoje pierwsze oceny."}
            </p>
          </div>
        </Card>
      )}

      {/* ── Heatmap & Announcements ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 16 }}>
        <ActivityHeatmap activities={activities} />
        <AnnouncementsBoard announcements={userAnnouncements} isTeacher={isTeacher || isAdmin} />
      </div>
    </div>
  );
}
