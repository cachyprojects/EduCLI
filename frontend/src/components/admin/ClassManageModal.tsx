"use client";

import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";
import { assignStudentToClass, addGroup, deleteGroup, toggleStudentInGroup, assignSupervisor } from "@/actions/school";
import { toast } from "sonner";
import { Search, X, Users, Trash2, Plus, GraduationCap } from "lucide-react";

export default function ClassManageModal({ 
  cls, 
  onClose, 
  allStudents, 
  classGroups, 
  groupStudents,
  teachers
}: { 
  cls: any, 
  onClose: () => void, 
  allStudents: any[], 
  classGroups: any[], 
  groupStudents: any[],
  teachers: any[]
}) {
  const [tab, setTab] = useState<"students" | "groups" | "supervisor">("students");
  const [search, setSearch] = useState("");
  const [newGroupName, setNewGroupName] = useState("");
  const [supervisorId, setSupervisorId] = useState<string>(cls.supervisorId?.toString() || "");
  const [isPending, startTransition] = useTransition();

  const classMembers = allStudents.filter(s => s.classId === cls.id);
  const otherStudents = allStudents.filter(s => s.classId !== cls.id && s.name.toLowerCase().includes(search.toLowerCase()));

  const handleAssign = (studentId: number, assign: boolean) => {
    startTransition(async () => {
      await assignStudentToClass(studentId, assign ? cls.id : null);
    });
  };

  const handleAddGroup = () => {
    if (!newGroupName.trim()) return;
    startTransition(async () => {
      await addGroup(cls.id, newGroupName);
      setNewGroupName("");
      toast.success("Utworzono grupę");
    });
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ background: "var(--bg-surface)", width: "100%", maxWidth: 600, borderRadius: "var(--radius-lg)", border: "1px solid var(--border)", display: "flex", flexDirection: "column", maxHeight: "90vh" }}>
        
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", borderBottom: "1px solid var(--border)" }}>
          <div>
            <h3 style={{ fontWeight: 700, fontSize: "1.1rem" }}>Zarządzanie oddziałem: {cls.name}</h3>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}><X size={20}/></button>
        </div>

        <div style={{ display: "flex", gap: 8, padding: "12px 20px", borderBottom: "1px solid var(--border)", background: "var(--bg-base)" }}>
          <Button variant={tab === "students" ? "primary" : "ghost"} size="sm" onClick={() => setTab("students")}><Users size={16}/> Uczniowie ({classMembers.length})</Button>
          <Button variant={tab === "groups" ? "primary" : "ghost"} size="sm" onClick={() => setTab("groups")}>Grupy Językowe ({classGroups.length})</Button>
          <Button variant={tab === "supervisor" ? "primary" : "ghost"} size="sm" onClick={() => setTab("supervisor")}><GraduationCap size={16}/> Wychowawca</Button>
        </div>

        <div style={{ padding: 20, overflowY: "auto", flex: 1 }}>
          {tab === "students" && (
            <div>
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Obecni Uczniowie</h4>
                {classMembers.length === 0 && <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>Brak uczniów w tej klasie.</div>}
                <div style={{ display: "grid", gap: 6 }}>
                  {classMembers.map(s => (
                    <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "var(--bg-base)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                      <span style={{ fontWeight: 500 }}>{s.name}</span>
                      <Button variant="ghost" size="sm" style={{ color: "var(--danger)", padding: "4px 8px", height: "auto" }} onClick={() => handleAssign(s.id, false)} disabled={isPending}>Usuń</Button>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 style={{ fontWeight: 700, fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Dodaj do Klasy</h4>
                <div style={{ position: "relative", marginBottom: 12 }}>
                  <Search size={16} color="var(--text-muted)" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
                  <input type="text" className="input" placeholder="Szukaj ucznia w systemie..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36, width: "100%" }} />
                </div>
                <div style={{ display: "grid", gap: 6, maxHeight: 200, overflowY: "auto" }}>
                  {otherStudents.slice(0,20).map(s => (
                    <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 12px", background: "var(--bg-base)", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                      <span>{s.name} <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>{s.classId ? "(W innej klasie)" : ""}</span></span>
                      <Button variant="outline" size="sm" style={{ padding: "4px 8px", height: "auto" }} onClick={() => handleAssign(s.id, true)} disabled={isPending}>+ Dodaj</Button>
                    </div>
                  ))}
                  {otherStudents.length > 20 && <div style={{ fontSize: "0.75rem", textAlign: "center", color: "var(--text-muted)", marginTop: 8 }}>Znaleziono więcej wyników, doprecyzuj wyszukiwanie...</div>}
                </div>
              </div>
            </div>
          )}

          {tab === "groups" && (
            <div>
              <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                <input type="text" className="input" placeholder="Nazwa nowej grupy..." value={newGroupName} onChange={e => setNewGroupName(e.target.value)} style={{ flex: 1 }} />
                <Button onClick={handleAddGroup} disabled={isPending || !newGroupName.trim()}><Plus size={16}/> Utwórz</Button>
              </div>

              {classGroups.length === 0 ? (
                <div style={{ textAlign: "center", color: "var(--text-muted)", padding: 20 }}>Brak podziałów na grupy. Lekcje będą przypisywane całej klasie.</div>
              ) : (
                <div style={{ display: "grid", gap: 16 }}>
                  {classGroups.map(g => {
                    const membersOfGroup = groupStudents.filter(gs => gs.groupId === g.id).map(gs => gs.studentId);
                    return (
                      <div key={g.id} style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-md)", overflow: "hidden" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", background: "var(--overlay-light)", borderBottom: "1px solid var(--border)" }}>
                          <span style={{ fontWeight: 700 }}>{g.name} <span style={{ color: "var(--text-muted)", fontWeight: 400, fontSize: "0.85rem" }}>({membersOfGroup.length} os.)</span></span>
                          <button onClick={() => startTransition(() => deleteGroup(g.id))} disabled={isPending} style={{ background: "none", border: "none", color: "var(--danger)", cursor: "pointer" }}><Trash2 size={16}/></button>
                        </div>
                        <div style={{ padding: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, maxHeight: 200, overflowY: "auto" }}>
                          {classMembers.map(s => {
                            const isMember = membersOfGroup.includes(s.id);
                            return (
                              <label key={s.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.85rem", cursor: "pointer", padding: "4px 8px", borderRadius: 4, background: isMember ? "rgba(168,85,247,0.1)" : "transparent" }}>
                                <input type="checkbox" checked={isMember} onChange={() => startTransition(() => toggleStudentInGroup(g.id, s.id, !isMember))} disabled={isPending} />
                                {s.name}
                              </label>
                            )
                          })}
                          {classMembers.length === 0 && <div style={{ gridColumn: "1/-1", fontSize: "0.85rem", color: "var(--text-muted)" }}>Musisz najpierw dodać uczniów do klasy, aby przydzielać ich do grup.</div>}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {tab === "supervisor" && (
            <div>
              <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 16 }}>
                Przypisz wychowawcę dla tego oddziału. Nauczyciel będzie widział tę klasę jako priorytetową na swoim panelu.
              </p>
              <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                <select 
                  className="input" 
                  value={supervisorId} 
                  onChange={e => setSupervisorId(e.target.value)}
                  style={{ flex: 1 }}
                >
                  <option value="">-- Brak wychowawcy --</option>
                  {teachers.map(t => (
                    <option key={t.id} value={t.id.toString()}>{t.name}</option>
                  ))}
                </select>
                <Button 
                  onClick={() => {
                    startTransition(async () => {
                      await assignSupervisor(cls.id, supervisorId ? parseInt(supervisorId) : null);
                      toast.success("Zapisano wychowawcę");
                    })
                  }}
                  disabled={isPending}
                >
                  Zapisz
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
