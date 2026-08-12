"use client";

import { useState, useEffect } from "react";
import { Settings, Bell, ShieldCheck, LogOut, Award } from "lucide-react";
import { useRouter } from "next/navigation";
import { apiClient } from "@/lib/apiClient";
import { toast } from "sonner";

export default function MobileSettingsPage() {
  const [user, setUser] = useState<any>(null);
  const [notifyGrades, setNotifyGrades] = useState(true);
  const [notifyExams, setNotifyExams] = useState(true);
  const [notifyMessages, setNotifyMessages] = useState(true);
  const [showBehaviorPoints, setShowBehaviorPoints] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const localUserStr = localStorage.getItem("educli_user");
    if (localUserStr) {
      const u = JSON.parse(localUserStr);
      setUser(u);

      apiClient(`/settings/user/${u.id}`)
        .then((s) => {
          if (s && s.showBehaviorPoints !== undefined) {
            setShowBehaviorPoints(s.showBehaviorPoints !== 0);
          }
        })
        .catch(() => {});
    }
  }, []);

  const handleToggleBehaviorPoints = async (enabled: boolean) => {
    setShowBehaviorPoints(enabled);
    if (!user?.id) return;
    try {
      await apiClient(`/settings/user/${user.id}`, {
        method: "PUT",
        body: JSON.stringify({ showBehaviorPoints: enabled ? 1 : 0 }),
      });
      toast.success(enabled ? "Włączono punkty z zachowania" : "Wyłączono punkty z zachowania");
    } catch (e) {
      toast.error("Błąd zapisu ustawień.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("educli_token");
    localStorage.removeItem("educli_user");
    toast.info("Wylogowano z aplikacji.");
    router.push("/login");
  };

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Ustawienia Aplikacji</h1>
        <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Preferencje konta, motywu i punktów zachowania</p>
      </div>

      {/* User Card */}
      <div className="glass-card" style={{ padding: 20, marginBottom: 20, display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 50,
            height: 50,
            borderRadius: 16,
            background: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 900,
            color: "#fff",
            fontSize: "1.2rem",
          }}
        >
          {user?.name?.slice(0, 2).toUpperCase() || "US"}
        </div>
        <div>
          <div style={{ fontWeight: 800, fontSize: "1.05rem", color: "#f8fafc" }}>{user?.name || "Użytkownik"}</div>
          <div style={{ fontSize: "0.78rem", color: "#94a3b8" }}>{user?.email || "email@educli.local"}</div>
        </div>
      </div>

      {/* Toggles */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 24 }}>
        {/* Behavior Points Toggle */}
        <div
          className="glass-card"
          style={{
            padding: 16,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            border: "1px solid rgba(251,146,60,0.3)",
            background: "linear-gradient(135deg, rgba(251,146,60,0.1) 0%, rgba(99,102,241,0.05) 100%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Award size={20} color="#fb923c" />
            <div>
              <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#f8fafc" }}>Punkty z Zachowania</div>
              <div style={{ fontSize: "0.72rem", color: "#94a3b8" }}>
                {showBehaviorPoints ? "Punkty liczbowe są włączone" : "Punkty liczbowe są ukryte (tylko oceny opisu)"}
              </div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={showBehaviorPoints}
            onChange={(e) => handleToggleBehaviorPoints(e.target.checked)}
            style={{ width: 22, height: 22, accentColor: "#fb923c", cursor: "pointer" }}
          />
        </div>

        <div className="glass-card" style={{ padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Bell size={18} color="#818cf8" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#f8fafc" }}>Powiadomienia o ocenach</div>
              <div style={{ fontSize: "0.72rem", color: "#64748b" }}>Otrzymuj alert o nowej ocenie</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={notifyGrades}
            onChange={(e) => {
              setNotifyGrades(e.target.checked);
              toast.success("Zapisano preferencje powiadomień");
            }}
            style={{ width: 20, height: 20, accentColor: "#6366f1", cursor: "pointer" }}
          />
        </div>

        <div className="glass-card" style={{ padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Bell size={18} color="#fbbf24" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#f8fafc" }}>Powiadomienia o sprawdzianach</div>
              <div style={{ fontSize: "0.72rem", color: "#64748b" }}>Alert o nadchodzących pracach</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={notifyExams}
            onChange={(e) => {
              setNotifyExams(e.target.checked);
              toast.success("Zapisano preferencje powiadomień");
            }}
            style={{ width: 20, height: 20, accentColor: "#6366f1", cursor: "pointer" }}
          />
        </div>

        <div className="glass-card" style={{ padding: 16, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Bell size={18} color="#a855f7" />
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.88rem", color: "#f8fafc" }}>Powiadomienia o wiadomościach</div>
              <div style={{ fontSize: "0.72rem", color: "#64748b" }}>Wiadomości od nauczycieli</div>
            </div>
          </div>
          <input
            type="checkbox"
            checked={notifyMessages}
            onChange={(e) => {
              setNotifyMessages(e.target.checked);
              toast.success("Zapisano preferencje powiadomień");
            }}
            style={{ width: 20, height: 20, accentColor: "#6366f1", cursor: "pointer" }}
          />
        </div>
      </div>

      <button
        onClick={handleLogout}
        className="btn-mobile"
        style={{
          background: "rgba(239, 68, 68, 0.15)",
          border: "1px solid rgba(239, 68, 68, 0.4)",
          color: "#f87171",
        }}
      >
        <LogOut size={18} />
        Wyloguj Się z Aplikacji
      </button>
    </div>
  );
}
