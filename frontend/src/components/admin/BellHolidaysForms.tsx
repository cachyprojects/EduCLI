"use client";

import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";
import { updateBellTime, addBellTime, deleteBellTime, addHoliday, deleteHoliday } from "@/actions/school";
import { toast } from "sonner";
import { Plus, Trash2, Clock, CalendarDays, RefreshCw } from "lucide-react";

export function BellTimesForm({ bellTimes }: { bellTimes: any[] }) {
  const [isPending, startTransition] = useTransition();
  const [times, setTimes] = useState(bellTimes);

  // New bell state
  const [newLessonNum, setNewLessonNum] = useState(times.length + 1);
  const [newStart, setNewStart] = useState("08:00");
  const [newEnd, setNewEnd] = useState("08:45");

  const handleUpdate = (id: number, start: string, end: string) => {
    startTransition(async () => {
      try {
        await updateBellTime(id, start, end);
        toast.success("Zapisano dzwonek");
      } catch (e) {
        toast.error("Błąd zapisu dzwonka");
      }
    });
  };

  const handleAddBell = () => {
    if (!newStart || !newEnd) return toast.error("Wpisz czas rozpoczęcia i zakończenia");
    startTransition(async () => {
      try {
        const created = await addBellTime(Number(newLessonNum), newStart, newEnd);
        if (created) {
          setTimes([...times, created]);
        }
        setNewLessonNum(times.length + 2);
        toast.success(`Dodano dzwonek dla lekcji ${newLessonNum}`);
      } catch (e) {
        toast.error("Błąd dodawania dzwonka");
      }
    });
  };

  const handleDeleteBell = (id: number) => {
    startTransition(async () => {
      try {
        await deleteBellTime(id);
        setTimes(times.filter((t) => t.id !== id));
        toast.success("Usunięto dzwonek");
      } catch (e) {
        toast.error("Błąd usuwania dzwonka");
      }
    });
  };

  const handleSeedDefaultBells = () => {
    const defaults = [
      { num: 1, s: "08:00", e: "08:45" },
      { num: 2, s: "08:55", e: "09:40" },
      { num: 3, s: "09:50", e: "10:35" },
      { num: 4, s: "10:45", e: "11:30" },
      { num: 5, s: "11:45", e: "12:30" },
      { num: 6, s: "12:40", e: "13:25" },
      { num: 7, s: "13:35", e: "14:20" },
      { num: 8, s: "14:25", e: "15:10" },
    ];

    startTransition(async () => {
      try {
        for (const d of defaults) {
          await addBellTime(d.num, d.s, d.e);
        }
        toast.success("Załadowano domyślne dzwonki lekcyjne");
        window.location.reload();
      } catch (e) {
        toast.error("Błąd ładowania dzwonków");
      }
    });
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Clock size={20} color="var(--accent)" />
          <h3 style={{ fontWeight: 700 }}>Godziny Dzwonków Lekcyjnych</h3>
        </div>

        <Button onClick={handleSeedDefaultBells} disabled={isPending} variant="ghost" style={{ fontSize: "0.78rem" }}>
          <RefreshCw size={14} /> Domyślne Dzwonki (1-8)
        </Button>
      </div>

      {/* Add New Bell Form */}
      <div
        style={{
          display: "flex",
          gap: 10,
          marginBottom: 16,
          alignItems: "center",
          flexWrap: "wrap",
          padding: 12,
          background: "var(--overlay-light)",
          borderRadius: "var(--radius-sm)",
          border: "1px solid var(--border)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: "0.8rem", fontWeight: 700 }}>Lekcja nr:</span>
          <input
            type="number"
            className="input"
            style={{ width: 64, padding: "4px 8px" }}
            value={newLessonNum}
            onChange={(e) => setNewLessonNum(Number(e.target.value))}
            min={1}
            max={15}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: "0.8rem" }}>Od:</span>
          <input
            type="time"
            className="input"
            style={{ width: 110, padding: "4px 8px" }}
            value={newStart}
            onChange={(e) => setNewStart(e.target.value)}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ fontSize: "0.8rem" }}>Do:</span>
          <input
            type="time"
            className="input"
            style={{ width: 110, padding: "4px 8px" }}
            value={newEnd}
            onChange={(e) => setNewEnd(e.target.value)}
          />
        </div>

        <Button onClick={handleAddBell} disabled={isPending}>
          <Plus size={16} /> Dodaj Dzwonek
        </Button>
      </div>

      {/* Bell Times List */}
      <div style={{ display: "grid", gap: 8 }}>
        {times
          .sort((a, b) => a.lessonNumber - b.lessonNumber)
          .map((b) => (
            <div
              key={b.id}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "8px 12px",
                background: "var(--bg-base)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontWeight: 700, width: 80, color: "var(--accent)" }}>
                  Lekcja {b.lessonNumber}
                </span>
                <input
                  type="time"
                  className="input"
                  style={{ width: 110, padding: "4px 8px" }}
                  value={b.startTime}
                  onChange={(e) => {
                    const newTimes = [...times];
                    const idx = newTimes.findIndex((t) => t.id === b.id);
                    newTimes[idx].startTime = e.target.value;
                    setTimes(newTimes);
                  }}
                  onBlur={() => handleUpdate(b.id, b.startTime, b.endTime)}
                />
                <span> - </span>
                <input
                  type="time"
                  className="input"
                  style={{ width: 110, padding: "4px 8px" }}
                  value={b.endTime}
                  onChange={(e) => {
                    const newTimes = [...times];
                    const idx = newTimes.findIndex((t) => t.id === b.id);
                    newTimes[idx].endTime = e.target.value;
                    setTimes(newTimes);
                  }}
                  onBlur={() => handleUpdate(b.id, b.startTime, b.endTime)}
                />
              </div>

              <button
                onClick={() => handleDeleteBell(b.id)}
                disabled={isPending}
                style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", padding: 4 }}
                title="Usuń dzwonek"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}

        {times.length === 0 && (
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", padding: 12, textAlign: "center" }}>
            Brak zdefiniowanych dzwonków. Kliknij "Domyślne Dzwonki (1-8)" powyżej lub dodaj pierwszy dzwonek ręcznie.
          </div>
        )}
      </div>
    </div>
  );
}

export function HolidaysForm({ holidays }: { holidays: any[] }) {
  const [date, setDate] = useState("");
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAdd = () => {
    if (!date || !name.trim()) return toast.error("Wypełnij oba pola");
    startTransition(async () => {
      try {
        await addHoliday(date, name);
        setDate("");
        setName("");
        toast.success("Dodano dzień wolny");
      } catch (e) {
        toast.error("Błąd zapisu");
      }
    });
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <CalendarDays size={20} color="var(--accent)" />
        <h3 style={{ fontWeight: 700 }}>Dni Wolne od Zajęć</h3>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        <input
          type="text"
          className="input"
          placeholder="Nazwa np. Święto Ziemniaka / Przerwa Świąteczna"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ flex: 1, minWidth: 200 }}
        />
        <Button onClick={handleAdd} disabled={isPending}>
          <Plus size={16} /> Dodaj Dzień Wolny
        </Button>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {holidays
          .sort((a, b) => a.date.localeCompare(b.date))
          .map((h) => (
            <div
              key={h.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "8px 12px",
                background: "var(--bg-base)",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
              }}
            >
              <div>
                <span style={{ fontWeight: 700, color: "var(--accent)" }}>{h.date}</span>
                <span style={{ marginLeft: 12 }}>{h.name}</span>
              </div>
              <button
                onClick={() => startTransition(() => { deleteHoliday(h.id); })}
                disabled={isPending}
                style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        {holidays.length === 0 && (
          <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Brak zdefiniowanych dni wolnych.</div>
        )}
      </div>
    </div>
  );
}
