"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function DatePickerNav({ weekOffset }: { weekOffset: number }) {
  const router = useRouter();
  
  // Obliczamy datę poniedziałku dla aktualnego offsetu
  const getMonday = (offset: number) => {
    const today = new Date();
    const currentDayOfWeek = today.getDay();
    const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
    const date = new Date(today);
    date.setDate(today.getDate() + mondayOffset + (offset * 7));
    return date.toISOString().split("T")[0];
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedDate = new Date(e.target.value);
    const today = new Date();
    
    today.setHours(0,0,0,0);
    selectedDate.setHours(0,0,0,0);

    const currentDayOfWeek = today.getDay();
    const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
    const thisMonday = new Date(today);
    thisMonday.setDate(today.getDate() + mondayOffset);

    const diffTime = selectedDate.getTime() - thisMonday.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
    let newOffset = Math.floor(diffDays / 7);

    const url = new URL(window.location.href);
    url.searchParams.set("weekOffset", newOffset.toString());
    router.push(url.pathname + url.search);
  };

  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <button 
        className="btn btn-outline" 
        style={{ padding: "8px 12px", display: "flex", alignItems: "center", gap: 4 }}
        onClick={() => {
          const url = new URL(window.location.href);
          url.searchParams.set("weekOffset", (weekOffset - 1).toString());
          router.push(url.pathname + url.search);
        }}
      >
        <ChevronLeft size={16} /> Poprzedni
      </button>
      
      <input 
        type="date" 
        className="input" 
        value={getMonday(weekOffset)} 
        onChange={handleDateChange} 
        style={{ padding: "8px 12px", width: 140, cursor: "pointer", background: "var(--overlay-light)" }}
      />
      
      <button 
        className="btn btn-outline" 
        style={{ padding: "8px 12px", display: "flex", alignItems: "center", gap: 4 }}
        onClick={() => {
          const url = new URL(window.location.href);
          url.searchParams.set("weekOffset", (weekOffset + 1).toString());
          router.push(url.pathname + url.search);
        }}
      >
        Następny <ChevronRight size={16} />
      </button>
    </div>
  );
}
