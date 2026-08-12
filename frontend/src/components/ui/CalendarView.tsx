"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import Button from "./Button";
import Card from "./Card";

interface CalendarEvent {
  id: number;
  date: string;
  description: string;
}

interface CalendarViewProps {
  events: CalendarEvent[];
  onAddEvent: (date: string, description: string) => void;
  onDeleteEvent?: (id: number) => void;
  title: string;
  placeholder: string;
}

export default function CalendarView({ events, onAddEvent, onDeleteEvent, title, placeholder }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [newTask, setNewTask] = useState("");

  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
  
  // Adjust for Monday-first week
  const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const days = [];
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(i);

  const monthName = currentDate.toLocaleDateString("pl-PL", { month: "long", year: "numeric" });
  
  const handleAdd = () => {
    if (!newTask.trim()) return;
    onAddEvent(selectedDate, newTask);
    setNewTask("");
  };

  const selectedEvents = events.filter(e => e.date.startsWith(selectedDate));

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
      {/* Calendar Grid */}
      <Card>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700, textTransform: "capitalize" }}>{monthName}</h3>
          <div style={{ display: "flex", gap: 4 }}>
            <button onClick={prevMonth} className="btn-icon"><ChevronLeft size={18} /></button>
            <button onClick={nextMonth} className="btn-icon"><ChevronRight size={18} /></button>
          </div>
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, textAlign: "center", marginBottom: 8, fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700 }}>
          {["Pn", "Wt", "Śr", "Cz", "Pt", "Sb", "Nd"].map(d => <div key={d}>{d}</div>)}
        </div>
        
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
          {days.map((day, i) => {
            if (!day) return <div key={i} />;
            
            const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const hasEvent = events.some(e => e.date.startsWith(dateStr));
            const isSelected = selectedDate === dateStr;
            const isToday = new Date().toISOString().split("T")[0] === dateStr;

            return (
              <button
                key={i}
                onClick={() => setSelectedDate(dateStr)}
                style={{
                  aspectRatio: "1/1",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: "50%",
                  fontSize: "0.85rem",
                  fontWeight: isSelected || isToday ? 700 : 500,
                  background: isSelected ? "var(--accent)" : "transparent",
                  color: isSelected ? "#fff" : isToday ? "var(--accent)" : "var(--text-primary)",
                  border: isToday && !isSelected ? "1px solid var(--accent)" : "none",
                  cursor: "pointer",
                  position: "relative",
                }}
              >
                {day}
                {hasEvent && !isSelected && (
                  <div style={{ position: "absolute", bottom: 4, width: 4, height: 4, borderRadius: "50%", background: "var(--accent)" }} />
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Selected Date Details */}
      <Card>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>{title} na {selectedDate}</h3>
        
        {/* Add Form */}
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          <input 
            type="text" 
            className="input" 
            placeholder={placeholder} 
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            style={{ flex: 1 }}
          />
          <Button onClick={handleAdd} size="sm"><Plus size={16} /> Dodaj</Button>
        </div>

        {/* Event List */}
        {selectedEvents.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", textAlign: "center", padding: "20px 0" }}>Brak wpisów w tym dniu.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {selectedEvents.map(e => (
              <div key={e.id} style={{ padding: "10px 14px", background: "var(--overlay-light)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: "0.9rem" }}>{e.description}</span>
                {onDeleteEvent && (
                  <button onClick={() => onDeleteEvent(e.id)} style={{ color: "var(--danger)", background: "none", border: "none", cursor: "pointer", fontSize: "0.75rem", fontWeight: 700 }}>
                    Usuń
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
