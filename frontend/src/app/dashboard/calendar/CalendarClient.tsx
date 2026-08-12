"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const daysOfWeek = ["Pon", "Wto", "Śro", "Czw", "Pią", "Sob", "Nie"];

export default function CalendarClient({ initialYear, initialMonth, eventsByDay }: { initialYear: number, initialMonth: number, eventsByDay: Record<string, any[]> }) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7; // Monday = 0

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11); setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0); setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  const monthNames = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
  
  const cells = [];
  for (let i = 0; i < firstDayIndex; i++) {
    cells.push(<div key={`empty-${i}`} style={{ padding: 10, background: "rgba(0,0,0,0.05)" }} />);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    const evs = eventsByDay[dStr] || [];
    const isToday = dStr === new Date().toISOString().split("T")[0];
    const isSelected = selectedDate === dStr;

    cells.push(
      <div 
        key={d} 
        onClick={() => evs.length > 0 ? setSelectedDate(dStr) : null}
        style={{ 
          minHeight: 100, padding: 8, 
          borderRight: "1px solid var(--border)", 
          borderBottom: "1px solid var(--border)",
          background: isSelected ? "rgba(99,102,241,0.1)" : isToday ? "rgba(255,255,255,0.03)" : "transparent",
          cursor: evs.length > 0 ? "pointer" : "default",
          transition: "background var(--transition)"
        }}
        onMouseEnter={(e) => {
          if (!isSelected && evs.length > 0) e.currentTarget.style.background = "var(--overlay-light)";
        }}
        onMouseLeave={(e) => {
          if (!isSelected) e.currentTarget.style.background = isToday ? "rgba(255,255,255,0.03)" : "transparent";
        }}
      >
        <div style={{ 
          display: "inline-flex", alignItems: "center", justifyContent: "center",
          width: 24, height: 24, borderRadius: "50%",
          background: isToday ? "var(--accent)" : "transparent",
          color: isToday ? "#fff" : "var(--text-primary)",
          fontWeight: isToday ? 700 : 500,
          fontSize: "0.85rem", marginBottom: 6
        }}>
          {d}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {evs.map((ev, i) => (
            <div key={i} style={{
              fontSize: "0.7rem", padding: "2px 6px", borderRadius: 4,
              background: ev.type === "exam" ? "rgba(244,63,94,0.15)" : 
                          ev.type === "holiday" ? "rgba(16,185,129,0.15)" : 
                          ev.type === "homework" ? "rgba(59,130,246,0.15)" : "rgba(251,191,36,0.15)",
              color: ev.type === "exam" ? "var(--danger)" : 
                     ev.type === "holiday" ? "var(--success)" : 
                     ev.type === "homework" ? "#60a5fa" : "var(--warning)",
              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              fontWeight: 600
            }}>
              {ev.title}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Ensure grid has multiple of 7 cells
  while (cells.length % 7 !== 0) {
    cells.push(<div key={`end-empty-${cells.length}`} style={{ padding: 10, background: "rgba(0,0,0,0.05)" }} />);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Controls */}
      <div style={{ 
        display: "flex", alignItems: "center", justifyContent: "space-between", 
        padding: "16px 20px", borderBottom: "1px solid var(--border)",
        background: "var(--overlay-light)"
      }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 700, margin: 0 }}>
          {monthNames[month]} {year}
        </h2>
        <div style={{ display: "flex", gap: 8 }}>
          <button onClick={prevMonth} style={{ padding: 6, borderRadius: "50%", border: "1px solid var(--border)", background: "transparent", color: "var(--text-primary)", cursor: "pointer" }}>
            <ChevronLeft size={18} />
          </button>
          <button onClick={nextMonth} style={{ padding: 6, borderRadius: "50%", border: "1px solid var(--border)", background: "transparent", color: "var(--text-primary)", cursor: "pointer" }}>
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flex: 1, minHeight: 600 }}>
        {/* Calendar Grid */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {/* Days header */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", borderBottom: "1px solid var(--border)" }}>
            {daysOfWeek.map(d => (
              <div key={d} style={{ padding: "10px 0", textAlign: "center", fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                {d}
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridAutoRows: "1fr", flex: 1 }}>
            {cells}
          </div>
        </div>

        {/* Sidebar */}
        {selectedDate && (
          <div style={{ 
            width: 320, borderLeft: "1px solid var(--border)", background: "var(--overlay-light)",
            padding: 20, display: "flex", flexDirection: "column"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ fontSize: "1rem", fontWeight: 700, margin: 0 }}>{selectedDate}</h3>
              <button onClick={() => setSelectedDate(null)} style={{ background: "transparent", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {eventsByDay[selectedDate]?.map((ev, i) => (
                <div key={i} style={{
                  padding: 14, borderRadius: "var(--radius-sm)",
                  background: "var(--bg-surface)", border: "1px solid var(--border)",
                  borderLeft: `4px solid ${ev.type === "exam" ? "var(--danger)" : ev.type === "holiday" ? "var(--success)" : ev.type === "homework" ? "#60a5fa" : "var(--warning)"}`
                }}>
                  <h4 style={{ margin: "0 0 6px 0", fontSize: "0.9rem", fontWeight: 700 }}>{ev.title}</h4>
                  {ev.desc && <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--text-muted)" }}>{ev.desc}</p>}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
