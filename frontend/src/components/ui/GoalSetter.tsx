"use client";

import { useState } from "react";
import { setGoal } from "@/actions/goals";
import { Target, Check, X } from "lucide-react";

export default function GoalSetter({ subjectId, initialGoal, currentAvg }: { subjectId: number, initialGoal: string | null, currentAvg: number }) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialGoal || "");
  const [isPending, setIsPending] = useState(false);

  const handleSave = async () => {
    setIsPending(true);
    try {
      await setGoal(subjectId, value);
      setIsEditing(false);
    } catch (e) {
      alert("Błąd podczas zapisywania celu");
    } finally {
      setIsPending(false);
    }
  };

  const targetValue = parseFloat(initialGoal || "0");
  const progress = targetValue > 0 ? (currentAvg / targetValue) * 100 : 0;
  const isAchieved = currentAvg >= targetValue && targetValue > 0;

  if (isEditing) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <input 
          className="input" 
          autoFocus
          value={value} 
          onChange={e => setValue(e.target.value)} 
          placeholder="Np. 4.5"
          style={{ width: 80, padding: "4px 8px", fontSize: "0.85rem" }}
          onKeyDown={e => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") { setIsEditing(false); setValue(initialGoal || ""); }
          }}
        />
        <button onClick={handleSave} disabled={isPending} style={{ background: "var(--success)", border: "none", color: "#fff", padding: 4, borderRadius: 4, cursor: "pointer" }}>
          <Check size={16} />
        </button>
        <button onClick={() => { setIsEditing(false); setValue(initialGoal || ""); }} style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", color: "var(--text-muted)", padding: 4, borderRadius: 4, cursor: "pointer" }}>
          <X size={16} />
        </button>
      </div>
    );
  }

  return (
    <div 
      onClick={() => setIsEditing(true)}
      style={{ 
        display: "flex", alignItems: "center", gap: 8, cursor: "pointer", 
        padding: "4px 10px", borderRadius: "var(--radius-full)", 
        background: initialGoal ? (isAchieved ? "rgba(52,211,153,0.1)" : "rgba(99,102,241,0.1)") : "transparent",
        border: initialGoal ? `1px solid ${isAchieved ? "rgba(52,211,153,0.2)" : "rgba(99,102,241,0.2)"}` : "1px dashed var(--border)",
        transition: "all 0.2s"
      }}
      title="Kliknij, aby ustawić lub zmienić cel na semestr"
    >
      <Target size={14} color={initialGoal ? (isAchieved ? "var(--success)" : "var(--accent)") : "var(--text-muted)"} />
      <span style={{ 
        fontSize: "0.8rem", 
        fontWeight: initialGoal ? 700 : 500, 
        color: initialGoal ? (isAchieved ? "var(--success)" : "var(--accent)") : "var(--text-muted)" 
      }}>
        {initialGoal ? `Cel: ${initialGoal}` : "Ustaw cel"}
      </span>
      {initialGoal && (
        <div style={{ width: 40, height: 4, background: "var(--overlay-strong)", borderRadius: 2, overflow: "hidden", marginLeft: 4 }}>
          <div style={{ 
            height: "100%", 
            background: isAchieved ? "var(--success)" : "var(--accent)", 
            width: `${Math.min(progress, 100)}%` 
          }} />
        </div>
      )}
    </div>
  );
}
