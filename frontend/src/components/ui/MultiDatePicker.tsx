"use client";

import React, { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface MultiDatePickerProps {
  selectedDates: string[];
  onChange: (dates: string[]) => void;
}

export default function MultiDatePicker({ selectedDates, onChange }: MultiDatePickerProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const startOffset = firstDay === 0 ? 6 : firstDay - 1; // 0 is Monday, 6 is Sunday

  const toggleDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    if (selectedDates.includes(dateStr)) {
      onChange(selectedDates.filter(d => d !== dateStr));
    } else {
      onChange([...selectedDates, dateStr]);
    }
  };

  const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));

  const monthNames = ["Styczeń", "Luty", "Marzec", "Kwiecień", "Maj", "Czerwiec", "Lipiec", "Sierpień", "Wrzesień", "Październik", "Listopad", "Grudzień"];
  const dayNames = ["Pn", "Wt", "Śr", "Cz", "Pt", "Sb", "Nd"];

  return (
    <div style={{ background: "var(--bg-card)", padding: 16, borderRadius: "var(--radius-md)", border: "1px solid var(--border)", width: "100%", maxWidth: 320 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <button type="button" onClick={prevMonth} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-primary)" }}><ChevronLeft size={20} /></button>
        <div style={{ fontWeight: 700 }}>{monthNames[month]} {year}</div>
        <button type="button" onClick={nextMonth} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-primary)" }}><ChevronRight size={20} /></button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, marginBottom: 8, textAlign: "center" }}>
        {dayNames.map(d => <div key={d} style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 700 }}>{d}</div>)}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4 }}>
        {Array.from({ length: startOffset }).map((_, i) => <div key={`empty-${i}`} />)}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
          const isSelected = selectedDates.includes(dateStr);
          
          return (
            <button
              key={day}
              type="button"
              onClick={() => toggleDate(day)}
              style={{
                aspectRatio: "1",
                background: isSelected ? "var(--accent)" : "transparent",
                color: isSelected ? "#fff" : "var(--text-primary)",
                border: "none",
                borderRadius: "var(--radius-sm)",
                cursor: "pointer",
                fontSize: "0.85rem",
                fontWeight: isSelected ? 700 : 400,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transition: "all 0.2s"
              }}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
