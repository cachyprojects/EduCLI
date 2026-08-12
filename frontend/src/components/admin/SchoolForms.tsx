"use client";

import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";
import { addClass, deleteClass, addSubject, deleteSubject } from "@/actions/school";
import { toast } from "sonner";
import { Plus, Trash2, Users } from "lucide-react";
import ClassManageModal from "./ClassManageModal";

export function ClassForm({ classes, allStudents, classGroups, groupStudents, teachers }: { classes: any[], allStudents: any[], classGroups: any[], groupStudents: any[], teachers: any[] }) {
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();
  const [activeModalClass, setActiveModalClass] = useState<any>(null);

  const handleAdd = () => {
    if (!name.trim()) return;
    startTransition(async () => {
      try {
        await addClass(name);
        setName("");
        toast.success("Dodano oddział");
      } catch (e) {
        toast.error("Błąd");
      }
    });
  };

  return (
    <div>
      <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Dodaj Oddział</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <input type="text" className="input" placeholder="Nazwa klasy (np. 1A)" value={name} onChange={e => setName(e.target.value)} />
        <Button onClick={handleAdd} disabled={isPending}><Plus size={16}/> Dodaj</Button>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {classes.map(c => {
          const count = allStudents.filter(s => s.classId === c.id).length;
          return (
            <div key={c.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "var(--bg-base)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontWeight: 700 }}>{c.name}</span>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", background: "var(--overlay-light)", padding: "2px 6px", borderRadius: 4 }}>Uczniów: {count}</span>
              </div>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <Button variant="ghost" size="sm" onClick={() => setActiveModalClass(c)}><Users size={16} /> Uczniowie i Grupy</Button>
                <button 
                  onClick={() => startTransition(() => { deleteClass(c.id) })} 
                  disabled={isPending}
                  style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}
                >
                  <Trash2 size={16}/>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {activeModalClass && (
        <ClassManageModal 
          cls={activeModalClass} 
          onClose={() => setActiveModalClass(null)} 
          allStudents={allStudents}
          classGroups={classGroups.filter(g => g.classId === activeModalClass.id)}
          groupStudents={groupStudents}
          teachers={teachers}
        />
      )}
    </div>
  );
}

export function SubjectForm({ subjects }: { subjects: any[] }) {
  const [name, setName] = useState("");
  const [isPending, startTransition] = useTransition();

  const handleAdd = () => {
    if (!name.trim()) return;
    startTransition(async () => {
      try {
        await addSubject(name);
        setName("");
        toast.success("Dodano przedmiot");
      } catch (e) {
        toast.error("Błąd");
      }
    });
  };

  return (
    <div>
      <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Nowy Przedmiot</h3>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        <input type="text" className="input" placeholder="Nazwa przedmiotu" value={name} onChange={e => setName(e.target.value)} />
        <Button onClick={handleAdd} disabled={isPending}><Plus size={16}/> Dodaj</Button>
      </div>
      <div style={{ display: "grid", gap: 8 }}>
        {subjects.map(s => {
          return (
            <div key={s.id} style={{ display: "flex", justifyContent: "space-between", padding: "10px 14px", background: "var(--bg-base)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
              <div>
                <span style={{ fontWeight: 700 }}>{s.name}</span>
              </div>
              <button 
                onClick={() => startTransition(() => { deleteSubject(s.id) })} 
                disabled={isPending}
                style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}
              >
                <Trash2 size={16}/>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
