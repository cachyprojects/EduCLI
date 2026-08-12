import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { getAttendanceStats } from "@/actions/attendance";
import { db } from "@/db";
import { subjects, attendance } from "@/db/schema";
import { eq } from "drizzle-orm";
import Card from "@/components/ui/Card";
import { AttendanceBadge } from "@/components/ui/Badge";
import { Clock, Activity } from "lucide-react";

function CircleProgress({ percent, size = 80 }: { percent: number; size?: number }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  const color = percent >= 80 ? "var(--success)" : percent >= 60 ? "var(--warning)" : "var(--danger)";

  return (
    <div style={{ position: "relative", width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--overlay-light)" strokeWidth={6} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={6}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)" }}
        />
      </svg>
      <div style={{
        position: "absolute", inset: 0, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center"
      }}>
        <span style={{ fontWeight: 800, fontSize: size * 0.22, color }}>{percent}%</span>
      </div>
    </div>
  );
}

export default async function AttendancePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = parseInt((session.user as any).id ?? "1");

  const allSubjects = await db.select().from(subjects);

  const subjectStats = await Promise.all(
    allSubjects.map(async (sub) => {
      const stats = await getAttendanceStats(userId, sub.id);
      const records = await db.select().from(attendance)
        .where(eq(attendance.studentId, userId))
        .orderBy(attendance.date);
      const subRecords = records.filter((r) => r.subjectId === sub.id);
      return { ...sub, ...stats, records: subRecords };
    })
  );

  const subjectsWithData = subjectStats.filter((s) => s.totalCounted > 0 || s.stats.zwolnienie > 0);

  let totalPresent = 0;
  let totalCountedOverall = 0;
  let overallStats = {
    obecnosc: 0, nieobecnosc: 0, nieobecnosc_usprawiedliwiona: 0, spoznienie: 0, spoznienie_usprawiedliwione: 0, zwolnienie: 0, obecnosc_szkolna: 0
  };

  subjectsWithData.forEach(s => {
    totalPresent += s.present;
    totalCountedOverall += s.totalCounted;
    overallStats.obecnosc += s.stats.obecnosc;
    overallStats.nieobecnosc += s.stats.nieobecnosc;
    overallStats.nieobecnosc_usprawiedliwiona += s.stats.nieobecnosc_usprawiedliwiona;
    overallStats.spoznienie += s.stats.spoznienie;
    overallStats.spoznienie_usprawiedliwione += s.stats.spoznienie_usprawiedliwione;
    overallStats.zwolnienie += s.stats.zwolnienie;
    overallStats.obecnosc_szkolna += s.stats.obecnosc_szkolna;
  });

  const overallPercent = totalCountedOverall > 0 ? Math.round((totalPresent / totalCountedOverall) * 100) : 0;

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <Activity size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>Frekwencja</h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>Statystyki obecności i szczegółowa historia</p>
          </div>
        </div>
      </Card>

      {/* Overall summary */}
      <Card delay={0.06} style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
        <CircleProgress percent={overallPercent} size={100} />
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 700, margin: "0 0 14px 0", color: "var(--text-secondary)" }}>Ogólna statystyka semestru</h2>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {([
              { label: "Obecności",        value: overallStats.obecnosc,                      bg: "rgba(52,211,153,0.1)",  color: "var(--success)" },
              { label: "Ob. Szkolna",      value: overallStats.obecnosc_szkolna,             bg: "rgba(99,102,241,0.1)", color: "var(--accent)" },
              { label: "Nieobecności",     value: overallStats.nieobecnosc,                  bg: "rgba(248,113,113,0.1)", color: "var(--danger)" },
              { label: "Uspr.",            value: overallStats.nieobecnosc_usprawiedliwiona, bg: "rgba(251,191,36,0.1)",  color: "var(--warning)" },
              { label: "Spóźnienia",       value: overallStats.spoznienie + overallStats.spoznienie_usprawiedliwione, bg: "rgba(251,146,60,0.1)", color: "#fb923c" },
              { label: "Zwolnienia",       value: overallStats.zwolnienie,                   bg: "rgba(167,139,250,0.1)", color: "var(--purple)" },
            ] as { label: string; value: number; bg: string; color: string }[]).map(({ label, value, bg, color }) => (
              <div key={label} style={{ background: bg, padding: "10px 14px", borderRadius: "var(--radius-sm)", border: `1px solid ${color}28`, minWidth: 80 }}>
                <div style={{ fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.06em", color, marginBottom: 4, fontWeight: 700 }}>{label}</div>
                <div style={{ fontSize: "1.3rem", fontWeight: 800, color, letterSpacing: "-0.03em" }}>{value}</div>
              </div>
            ))}
          </div>
        </div>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
        {subjectsWithData.map((sub, i) => (
          <Card key={sub.id} delay={0.1 + (i * 0.05)} hoverable style={{ padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 700, margin: "0 0 4px 0" }}>{sub.name}</h3>
                <div style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
                  Razem do odnotowania: {sub.totalCounted}
                </div>
              </div>
              <CircleProgress percent={sub.presencePercent} size={50} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 180, overflowY: "auto", paddingRight: 8 }}>
              {sub.records.map((r) => (
                <div key={r.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", background: "var(--overlay-light)", borderRadius: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Clock size={14} color="var(--text-muted)" />
                    <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                      {new Date(r.date).toLocaleDateString("pl-PL", { day: "numeric", month: "short" })}
                    </span>
                  </div>
                  <AttendanceBadge status={r.status} />
                </div>
              ))}
            </div>
          </Card>
        ))}

        {subjectsWithData.length === 0 && (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: 40, color: "var(--text-muted)" }}>
            Brak wpisów frekwencji do wyświetlenia.
          </div>
        )}
      </div>
    </div>
  );
}
