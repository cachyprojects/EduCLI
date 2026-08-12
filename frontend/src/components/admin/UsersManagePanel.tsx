"use client";

import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";
import { addUser, deleteUser, resetUserPassword, updateBasePoints, updateInitials } from "@/actions/users";
import { toast } from "sonner";
import { Search, Plus, Trash2, KeyRound, Edit2, Type } from "lucide-react";

export default function UsersManagePanel({ users, classes }: { users: any[], classes: any[] }) {
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [classId, setClassId] = useState<number | "">("");

  const handleAdd = () => {
    if (!name || !email) return toast.error("Wypełnij imię i nazwisko oraz e-mail");
    startTransition(async () => {
      try {
        await addUser(email, name, role, classId === "" ? null : Number(classId));
        toast.success("Dodano użytkownika, hasło wysłano e-mailem");
        setName("");
        setEmail("");
        setRole("student");
        setClassId("");
      } catch (e: any) {
        toast.error(e.message || "Błąd dodawania użytkownika");
      }
    });
  };

  const handleReset = (id: number) => {
    if (confirm("Czy na pewno chcesz zresetować hasło i wysłać je na e-mail?")) {
      startTransition(async () => {
        try {
          await resetUserPassword(id);
          toast.success("Hasło zresetowane");
        } catch (e: any) {
          toast.error(e.message);
        }
      });
    }
  }

  const handleUpdatePoints = (id: number, currentPoints: number) => {
    const val = prompt("Wpisz nową wartość bazową punktów zachowania:", currentPoints.toString());
    if (val !== null) {
      const num = parseInt(val);
      if (!isNaN(num)) {
        startTransition(async () => {
          try {
            await updateBasePoints(id, num);
            toast.success("Zaktualizowano punkty");
          } catch (e: any) {
            toast.error(e.message);
          }
        });
      }
    }
  }

  const handleUpdateInitials = (id: number, currentInitials: string) => {
    const val = prompt("Wpisz nowe inicjały (max 3 znaki):", currentInitials || "");
    if (val !== null) {
      startTransition(async () => {
        try {
          await updateInitials(id, val.substring(0, 3).toUpperCase());
          toast.success("Zaktualizowano inicjały");
        } catch (e: any) {
          toast.error(e.message);
        }
      });
    }
  }

  const handleDelete = (id: number) => {
    if (!confirm("Na pewno usunąć konto?")) return;
    startTransition(async () => {
      try {
        await deleteUser(id);
        toast.success("Usunięto użytkownika");
      } catch (e: any) {
        toast.error(e.message || "Błąd usuwania (być może użytkownik ma powiązane dane)");
      }
    });
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.email.toLowerCase().includes(search.toLowerCase()) ||
    u.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      
      {/* Dodawanie */}
      <div style={{ background: "var(--bg-base)", padding: 20, borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Dodaj nowego użytkownika</h3>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Imię i nazwisko</label>
            <input type="text" className="input" placeholder="Jan Kowalski" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>E-mail</label>
            <input type="email" className="input" placeholder="jan@educli.pl" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Rola</label>
            <select className="input" value={role} onChange={e => setRole(e.target.value)}>
              <option value="student">Uczeń</option>
              <option value="teacher">Nauczyciel</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          {role === "student" && (
            <div>
              <label style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: 4, display: "block" }}>Klasa</label>
              <select className="input" value={classId} onChange={e => setClassId(Number(e.target.value))}>
                <option value="">Wybierz klasę</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
          <Button onClick={handleAdd} disabled={isPending}><Plus size={16}/> Utwórz</Button>
        </div>
      </div>

      {/* Lista */}
      <div style={{ background: "var(--bg-base)", padding: 20, borderRadius: "var(--radius-md)", border: "1px solid var(--border)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h3 style={{ fontWeight: 700 }}>Lista Kont ({filteredUsers.length})</h3>
          <div style={{ position: "relative", width: 250 }}>
            <Search size={16} color="var(--text-muted)" style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)" }} />
            <input type="text" className="input" placeholder="Szukaj..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36, width: "100%" }} />
          </div>
        </div>
        
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid var(--border)", textAlign: "left", fontSize: "0.8rem", color: "var(--text-muted)", textTransform: "uppercase" }}>
              <th style={{ padding: "12px 8px" }}>ID</th>
              <th style={{ padding: "12px 8px" }}>Użytkownik</th>
              <th style={{ padding: "12px 8px" }}>E-mail</th>
              <th style={{ padding: "12px 8px" }}>Rola / Klasa</th>
              <th style={{ padding: "12px 8px" }}>P. Zach</th>
              <th style={{ padding: "12px 8px", textAlign: "right" }}>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map(u => {
              const cls = classes.find(c => c.id === u.classId);
              return (
                <tr key={u.id} style={{ borderBottom: "1px solid var(--overlay-light)" }}>
                  <td style={{ padding: "12px 8px", color: "var(--text-muted)" }}>#{u.id}</td>
                  <td style={{ padding: "12px 8px", fontWeight: 700 }}>
                    {u.name}
                    {u.initials && <span style={{ fontSize: "0.7rem", color: "var(--text-muted)", marginLeft: 6 }}>({u.initials})</span>}
                  </td>
                  <td style={{ padding: "12px 8px", color: "var(--text-secondary)" }}>{u.email}</td>
                  <td style={{ padding: "12px 8px" }}>
                    <span style={{ fontSize: "0.75rem", background: "var(--overlay-strong)", padding: "2px 6px", borderRadius: 4 }}>{u.role}</span>
                    {cls && <span style={{ marginLeft: 6, fontSize: "0.75rem", color: "var(--accent)" }}>{cls.name}</span>}
                  </td>
                  <td style={{ padding: "12px 8px", color: "var(--accent)", fontWeight: 600 }}>
                    {u.role === "student" ? u.baseBehaviorPoints : "-"}
                  </td>
                  <td style={{ padding: "12px 8px", textAlign: "right" }}>
                      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                        <Button variant="outline" size="sm" onClick={() => handleUpdateInitials(u.id, u.initials)} disabled={isPending} title="Edytuj inicjały"><Type size={14}/></Button>
                      {u.role === "student" && (
                        <Button variant="outline" size="sm" onClick={() => handleUpdatePoints(u.id, u.baseBehaviorPoints || 100)} disabled={isPending} title="Edytuj punkty zachowania"><Edit2 size={14}/></Button>
                      )}
                      <Button variant="outline" size="sm" onClick={() => handleReset(u.id)} disabled={isPending} title="Reset hasła"><KeyRound size={14}/></Button>
                      <Button variant="outline" size="sm" onClick={() => handleDelete(u.id)} disabled={isPending} style={{ color: "var(--danger)" }} title="Usuń konto"><Trash2 size={14}/></Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

    </div>
  )
}
