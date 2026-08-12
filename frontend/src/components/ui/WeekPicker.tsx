"use client";

import React, { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Calendar as CalendarIcon } from "lucide-react";

export default function WeekPicker({ initialDate }: { initialDate: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [date, setDate] = useState(initialDate);

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value;
    setDate(newDate);
    const params = new URLSearchParams(searchParams.toString());
    params.set("date", newDate);
    // Remove weekOffset if it was there
    params.delete("weekOffset");
    router.push(`?${params.toString()}`);
  };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, position: "relative" }}>
      <CalendarIcon size={16} style={{ position: "absolute", left: 10, color: "var(--text-muted)" }} />
      <input
        type="date"
        value={date}
        onChange={handleDateChange}
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-md)",
          padding: "8px 12px 8px 34px",
          color: "var(--text-primary)",
          fontSize: "0.9rem",
          cursor: "pointer",
          outline: "none"
        }}
      />
    </div>
  );
}
