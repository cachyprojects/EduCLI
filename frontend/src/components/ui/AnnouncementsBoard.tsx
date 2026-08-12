"use client";

import { useState } from "react";
import Card from "@/components/ui/Card";
import { Megaphone, Plus, Trash2, Edit } from "lucide-react";
import { deleteAnnouncement } from "@/actions/announcements";

export default function AnnouncementsBoard({ announcements, isTeacher }: { announcements: any[], isTeacher: boolean }) {
  const [showAdd, setShowAdd] = useState(false);

  return (
    <Card delay={0.08} style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h3 style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "1.1rem", fontWeight: 800, margin: 0, color: "var(--text-primary)" }}>
          <Megaphone size={18} color="var(--accent)" /> Tablica ogłoszeń
        </h3>
        {isTeacher && (
          <button 
            onClick={() => setShowAdd(!showAdd)}
            style={{ 
              background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)", 
              color: "var(--accent)", padding: "4px 8px", borderRadius: "var(--radius-sm)", 
              fontSize: "0.8rem", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 4
            }}
          >
            <Plus size={14} /> Dodaj ogłoszenie
          </button>
        )}
      </div>

      {showAdd && isTeacher && (
        <div style={{ marginBottom: 16, padding: 12, background: "var(--overlay-light)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
          <form action={async (formData) => {
            const { createAnnouncement } = await import("@/actions/announcements");
            await createAnnouncement(formData);
            setShowAdd(false);
          }} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input name="title" className="input" placeholder="Tytuł ogłoszenia" required style={{ padding: "8px 12px" }} />
            <textarea name="content" className="input" placeholder="Treść..." required rows={3} style={{ padding: "8px 12px" }} />
            <div style={{ display: "flex", gap: 8 }}>
              <select name="classId" className="input" style={{ padding: "8px 12px", flex: 1 }}>
                <option value="">Cała szkoła (ogólne)</option>
                {/* W pełnej wersji tutaj można pobrać listę klas nauczyciela */}
              </select>
              <button type="submit" style={{ background: "var(--accent)", color: "#fff", border: "none", padding: "8px 16px", borderRadius: "var(--radius-sm)", fontWeight: 700, cursor: "pointer" }}>Opublikuj</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {announcements.length > 0 ? announcements.map((ann, i) => (
          <div key={ann.id} style={{
            padding: 14, background: "var(--bg-elevated)", border: "1px solid var(--border)", 
            borderRadius: "var(--radius-sm)", borderLeft: "3px solid var(--accent)"
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
              <h4 style={{ fontSize: "0.95rem", fontWeight: 700, margin: 0 }}>{ann.title}</h4>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                  {new Date(ann.createdAt).toLocaleDateString("pl-PL", { day: "numeric", month: "short", hour: "2-digit", minute:"2-digit" })}
                </span>
                {isTeacher && (
                  <button onClick={() => deleteAnnouncement(ann.id)} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer", padding: 2 }}>
                    <Trash2 size={12} />
                  </button>
                )}
              </div>
            </div>
            <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: 0, whiteSpace: "pre-wrap" }}>
              {ann.content}
            </p>
            {ann.classId === null && (
              <span style={{ display: "inline-block", marginTop: 8, fontSize: "0.65rem", padding: "2px 6px", background: "var(--overlay-light)", borderRadius: 4, color: "var(--text-muted)" }}>OGÓLNE</span>
            )}
          </div>
        )) : (
          <div style={{ padding: 20, textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
            Brak aktualnych ogłoszeń.
          </div>
        )}
      </div>
    </Card>
  );
}
