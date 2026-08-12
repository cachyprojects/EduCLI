"use client";

import React, { useMemo } from "react";
import Card from "@/components/ui/Card";

export default function ActivityHeatmap({ activities }: { activities: { date: string, type: "grade" | "message" }[] }) {
  const weeks = 12;
  const daysInWeek = 7;
  
  // Create a map of YYYY-MM-DD -> count
  const activityMap = useMemo(() => {
    const map = new Map<string, number>();
    activities.forEach(a => {
      const dateStr = a.date.split("T")[0];
      map.set(dateStr, (map.get(dateStr) || 0) + 1);
    });
    return map;
  }, [activities]);

  const today = new Date();
  today.setHours(0,0,0,0);
  
  // Go back 12 weeks from the upcoming Sunday to align the grid
  const dayOfWeek = today.getDay(); // 0 is Sunday
  const daysToAdd = 6 - dayOfWeek; // to reach Saturday
  const endDate = new Date(today);
  endDate.setDate(today.getDate() + daysToAdd);
  
  const startDate = new Date(endDate);
  startDate.setDate(endDate.getDate() - (weeks * daysInWeek) + 1);

  const grid: { date: string, count: number, dateObj: Date }[][] = [];
  
  let curr = new Date(startDate);
  for (let w = 0; w < weeks; w++) {
    const week = [];
    for (let d = 0; d < daysInWeek; d++) {
      const dateStr = curr.toISOString().split("T")[0];
      week.push({
        date: dateStr,
        count: activityMap.get(dateStr) || 0,
        dateObj: new Date(curr),
      });
      curr.setDate(curr.getDate() + 1);
    }
    grid.push(week);
  }

  const getColor = (count: number) => {
    if (count === 0) return "var(--overlay-light)";
    if (count === 1) return "rgba(99,102,241,0.3)";
    if (count === 2) return "rgba(99,102,241,0.5)";
    if (count === 3) return "rgba(99,102,241,0.7)";
    return "var(--accent)";
  };

  return (
    <Card delay={0.15} style={{ padding: 24 }}>
      <h3 style={{ fontSize: "1.1rem", fontWeight: 800, marginBottom: 16, color: "var(--text-primary)" }}>
        Aktywność
      </h3>
      <div style={{ display: "flex", gap: 4, overflowX: "auto", paddingBottom: 8 }}>
        {grid.map((week, wi) => (
          <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {week.map((day, di) => (
              <div
                key={di}
                title={`${day.dateObj.toLocaleDateString("pl-PL")}: ${day.count} aktywności`}
                style={{
                  width: 14,
                  height: 14,
                  borderRadius: 3,
                  background: getColor(day.count),
                  border: "1px solid var(--overlay-light)",
                  transition: "transform 0.1s, opacity 0.1s",
                  cursor: "pointer",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "scale(1.2)";
                  e.currentTarget.style.opacity = "0.8";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "scale(1)";
                  e.currentTarget.style.opacity = "1";
                }}
              />
            ))}
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 12, fontSize: "0.75rem", color: "var(--text-muted)" }}>
        <span>Mniej</span>
        <div style={{ display: "flex", gap: 4 }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "var(--overlay-light)" }} />
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(99,102,241,0.3)" }} />
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "rgba(99,102,241,0.5)" }} />
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "var(--accent)" }} />
        </div>
        <span>Więcej</span>
      </div>
    </Card>
  );
}
