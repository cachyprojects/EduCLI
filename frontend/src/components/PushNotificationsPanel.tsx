"use client";

import { useState, useTransition } from "react";
import { sendSystemNotification } from "@/actions/push";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { Bell, Send, Users, Edit3, Check } from "lucide-react";

interface Student {
  id: number;
  name: string;
  classId: number | null;
}

export default function PushNotificationsPanel({ students }: { students: Student[] }) {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [type, setType] = useState("notifyMessages");
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [isPending, startTransition] = useTransition();

  const toggleStudent = (id: number) => {
    setSelectedStudents((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  const selectAll = () => setSelectedStudents(students.map((s) => s.id));
  const deselectAll = () => setSelectedStudents([]);

  const handleSend = () => {
    if (!title || !content) {
      toast.error("Wpisz tytuł i treść");
      return;
    }
    if (selectedStudents.length === 0) {
      toast.error("Wybierz przynajmniej jednego odbiorcę");
      return;
    }
    startTransition(async () => {
      let ok = 0;
      for (const sid of selectedStudents) {
        try {
          await sendSystemNotification(sid, title, content, (type as any) || "notifyMessages");
          ok++;
        } catch (e) {
          // quiet fail per recipient
        }
      }
      toast.success(`Wysłano powiadomienia do ${ok} uczniów`);
      setTitle(""); setContent("");
    });
  };

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <Card delay={0}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 44, height: 44, borderRadius: "var(--radius-md)", background: "rgba(251,191,36,0.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Bell size={22} color="var(--warning)" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: 700, letterSpacing: "-0.02em" }}>Powiadomienia Push</h1>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", margin: 0 }}>Wyślij powiadomienie na urządzenia uczniów</p>
          </div>
        </div>
      </Card>

      {/* Compose card */}
      <Card delay={0.1}>
        <h2 style={{ fontWeight: 700, fontSize: "1rem", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <Edit3 size={18} style={{ color: "var(--accent)" }} /> Utwórz powiadomienie
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Tytuł</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              placeholder="np. Nowa ocena ze sprawdzianu"
            />
          </div>
          <div>
            <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>Treść powiadomienia</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="input"
              placeholder="np. Twoja ocena ze sprawdzianu z matematyki to 5!"
              rows={3}
              style={{ resize: "vertical" }}
            />
          </div>
        </div>
      </Card>

      {/* Student selection */}
      <Card delay={0.15}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", margin: 0 }}>
            <Users size={16} style={{ display: "inline", marginRight: 6 }} />
            Wybierz uczniów ({selectedStudents.length}/{students.length})
          </h2>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" size="sm" onClick={selectAll}>Wszyscy</Button>
            <Button variant="ghost" size="sm" onClick={deselectAll}>Żaden</Button>
          </div>
        </div>

        {students.length === 0 ? (
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>Brak uczniów w bazie danych.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {students.map((student) => {
              const isSelected = selectedStudents.includes(student.id);
              return (
                <button
                  key={student.id}
                  onClick={() => toggleStudent(student.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 14px",
                    background: isSelected ? "rgba(99,102,241,0.1)" : "var(--overlay-light)",
                    border: `1px solid ${isSelected ? "rgba(99,102,241,0.35)" : "var(--border)"}`,
                    borderRadius: "var(--radius-sm)",
                    cursor: "pointer", transition: "all var(--transition)",
                    width: "100%", fontFamily: "inherit",
                  }}
                >
                  <div style={{
                    width: 20, height: 20, borderRadius: 4,
                    border: `2px solid ${isSelected ? "var(--accent)" : "var(--border)"}`,
                    background: isSelected ? "var(--accent)" : "transparent",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    flexShrink: 0, transition: "all var(--transition)"
                  }}>
                    {isSelected && <Check size={12} color="#fff" />}
                  </div>
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%",
                    background: "var(--gradient-primary)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 700, fontSize: "0.85rem", color: "#fff", flexShrink: 0
                  }}>
                    {student.name.charAt(0).toUpperCase()}
                  </div>
                  <span style={{ fontWeight: 500, fontSize: "0.9rem", color: isSelected ? "var(--text-primary)" : "var(--text-secondary)" }}>
                    {student.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </Card>

      {/* Send button */}
      <Button onClick={handleSend} loading={isPending} style={{ width: "100%" }}>
        <Send size={17} />
        Wyślij do {selectedStudents.length} {selectedStudents.length === 1 ? "ucznia" : "uczniów"}
      </Button>
    </div>
  );
}
