"use client";

import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";
import { updateUserPermissions } from "@/actions/admin";
import { toast } from "sonner";
import { Check, Shield, User, GraduationCap } from "lucide-react";

const AVAILABLE_PERMS = [
  { id: "MANAGE_USERS", label: "Zarządzanie użytkownikami (Admin)" },
  { id: "EDIT_SCHEDULE", label: "Edycja planu lekcji" },
  { id: "MANAGE_GRADES", label: "Wstawianie ocen" },
  { id: "MANAGE_ATTENDANCE", label: "Wstawianie frekwencji" },
];

export default function PermissionsForm({ user }: { user: any }) {
  const defaultPerms = user.permissions ? JSON.parse(user.permissions) : [];
  const [role, setRole] = useState(user.role || "student");
  const [perms, setPerms] = useState<string[]>(defaultPerms);
  const [isPending, startTransition] = useTransition();

  const togglePerm = (id: string) => {
    setPerms(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const applyPreset = (preset: "admin" | "teacher" | "student") => {
    setRole(preset);
    if (preset === "admin") setPerms(["MANAGE_USERS", "EDIT_SCHEDULE", "MANAGE_GRADES", "MANAGE_ATTENDANCE"]);
    if (preset === "teacher") setPerms(["MANAGE_GRADES", "MANAGE_ATTENDANCE"]);
    if (preset === "student") setPerms([]);
  };

  const handleSave = () => {
    startTransition(async () => {
      try {
        await updateUserPermissions(user.id, role, perms);
        toast.success("Zapisano uprawnienia");
      } catch (e) {
        toast.error("Błąd zapisu");
      }
    });
  };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 40, height: 40, borderRadius: "50%", background: "var(--bg-base)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, border: "1px solid var(--border)" }}>
            {user.name.charAt(0)}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: "1rem" }}>{user.name}</div>
            <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>ID: {user.id} | Rola: {role}</div>
          </div>
        </div>
        
        <div style={{ display: "flex", gap: 8 }}>
          <Button size="sm" variant="ghost" onClick={() => applyPreset("student")}><User size={14}/> Preset: Uczeń</Button>
          <Button size="sm" variant="ghost" onClick={() => applyPreset("teacher")}><GraduationCap size={14}/> Preset: Nauczyciel</Button>
          <Button size="sm" variant="ghost" onClick={() => applyPreset("admin")}><Shield size={14}/> Preset: Admin</Button>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16 }}>
        {AVAILABLE_PERMS.map(p => {
          const active = perms.includes(p.id);
          return (
            <div 
              key={p.id}
              onClick={() => togglePerm(p.id)}
              style={{
                padding: "10px 14px",
                border: active ? "1px solid var(--accent)" : "1px solid var(--border)",
                background: active ? "rgba(0,122,255,0.1)" : "var(--bg-base)",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                gap: 12,
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              <div style={{ width: 18, height: 18, borderRadius: 4, border: active ? "none" : "1px solid var(--border)", background: active ? "var(--accent)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {active && <Check size={12} color="#fff" />}
              </div>
              <span style={{ fontSize: "0.85rem", color: active ? "var(--text-primary)" : "var(--text-muted)", fontWeight: active ? 600 : 400 }}>
                {p.label}
              </span>
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button onClick={handleSave} size="sm" disabled={isPending}>Zapisz Zmiany</Button>
      </div>
    </div>
  );
}
