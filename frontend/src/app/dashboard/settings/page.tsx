"use client";

import { useEffect, useState } from "react";
import {
  Settings, Bell, Moon, Sun, Smartphone, Monitor, CheckCircle, User,
  BarChart2, FileText, BookOpen, Clock, Calendar, MessageSquare, AlertTriangle, Volume2
} from "lucide-react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import PushSubscriber from "@/components/PushSubscriber";
import { getUserSettings, updateUserSettings } from "@/actions/settings";
import { toast } from "sonner";
import { playPop } from "@/lib/sounds";
import { motion } from "framer-motion";
import AvatarUploader from "@/components/AvatarUploader";

const toggleItems = [
  { key: "notifyGrades",     label: "Nowe oceny",                   icon: BarChart2 },
  { key: "notifyExams",      label: "Nowe sprawdziany i kartkówki", icon: FileText },
  { key: "notifyHomework",   label: "Nowe zadania domowe",          icon: BookOpen },
  { key: "notifyAttendance", label: "Nieobecności i spóźnienia",    icon: Clock },
  { key: "notifySchedule",   label: "Zmiany w planie lekcji",       icon: Calendar },
  { key: "notifyMessages",   label: "Nowe wiadomości",              icon: MessageSquare },
  { key: "notifyRemarks",    label: "Nowe uwagi",                   icon: AlertTriangle },
];

const themes: { key: "dark" | "light" | "system"; label: string; icon: any }[] = [
  { key: "light",  label: "Jasny",      icon: Sun },
  { key: "dark",   label: "Ciemny",     icon: Moon },
  { key: "system", label: "Systemowy",  icon: Smartphone },
];

export default function SettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserSettings().then((res) => {
      setSettings(res);
      setLoading(false);
    });
  }, []);

  const handleToggle = async (key: string) => {
    playPop();
    if (!settings) return;
    const newValue = settings[key] === 1 ? 0 : 1;
    setSettings({ ...settings, [key]: newValue });

    if (key === "soundsEnabled") {
      document.documentElement.setAttribute("data-sounds", newValue.toString());
      if (newValue === 1) {
        setTimeout(() => playPop(), 50); // play slightly later so the attribute is read
      }
    }

    try {
      await updateUserSettings({ [key]: newValue });
      toast.success("Zapisano ustawienia");
    } catch {
      toast.error("Błąd podczas zapisywania");
      setSettings({ ...settings, [key]: settings[key] });
    }
  };

  const handleTheme = async (theme: "dark" | "light" | "system") => {
    playPop();
    if (!settings) return;
    setSettings({ ...settings, theme });
    try {
      await updateUserSettings({ theme });
      toast.success("Zmieniono motyw");
    } catch {
      toast.error("Błąd podczas zapisywania");
    }
  };


  const handleAccent = async (color: string) => {
    playPop();
    if (!settings) return;
    setSettings({ ...settings, accentColor: color });
    try {
      await updateUserSettings({ accentColor: color });
      toast.success("Zmieniono kolor akcentu");
      // Force reload layout or update CSS variables directly
      if (typeof window !== "undefined") {
        const root = document.documentElement;
        const colors = {
          emerald: { accent: "16, 185, 129", gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)" },
          rose: { accent: "244, 63, 94", gradient: "linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)" },
          indigo: { accent: "99, 102, 241", gradient: "linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)" },
          amber: { accent: "245, 158, 11", gradient: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)" },
          sky: { accent: "14, 165, 233", gradient: "linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)" }
        };
        const c = colors[color as keyof typeof colors];
        if (c) {
          root.style.setProperty('--accent', c.accent);
          root.style.setProperty('--gradient-primary', c.gradient);
        }
      }
    } catch {
      toast.error("Błąd podczas zapisywania");
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="skeleton" style={{ height: 120, borderRadius: "var(--radius-lg)" }} />
        ))}
      </div>
    );
  }

  return (
    <div className="page-enter" style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Header */}
      <Card delay={0} variant="gradient">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div className="icon-box icon-box-gradient" style={{ width: 52, height: 52 }}>
            <Settings size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 800, letterSpacing: "-0.03em", marginBottom: 4 }}>
              Ustawienia
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", margin: 0 }}>
              Zarządzaj wyglądem i powiadomieniami
            </p>
          </div>
        </div>
      </Card>

      
      {/* Avatar */}
      <Card delay={0.05}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div className="icon-box icon-box-purple" style={{ width: 36, height: 36 }}>
            <User size={17} />
          </div>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", margin: 0 }}>Zdjęcie Profilowe</h2>
        </div>
        <AvatarUploader 
          currentAvatar={settings.avatarBase64} 
          userName={settings.name || "User"} 
        />
      </Card>

      {/* Theme picker */}
      <Card delay={0.08}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div className="icon-box icon-box-cyan" style={{ width: 36, height: 36 }}>
            <Monitor size={17} />
          </div>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", margin: 0 }}>Wygląd aplikacji</h2>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {themes.map(({ key, label, icon: Icon }) => {
            const isActive = settings.theme === key;
            return (
              <button
                key={key}
                id={`theme-${key}`}
                onClick={() => handleTheme(key)}
                style={{
                  flex: 1, minWidth: 100, padding: "16px 12px",
                  borderRadius: "var(--radius-md)",
                  border: isActive
                    ? "2px solid var(--accent)"
                    : "2px solid var(--border-strong)",
                  background: isActive ? "rgba(99,102,241,0.1)" : "var(--overlay-light)",
                  color: isActive ? "var(--accent)" : "var(--text-secondary)",
                  cursor: "pointer",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: 8,
                  transition: "all var(--transition)",
                  position: "relative",
                }}
              >
                {isActive && (
                  <span style={{
                    position: "absolute", top: 8, right: 8,
                    color: "var(--accent)",
                    display: "flex",
                  }}>
                    <CheckCircle size={14} fill="var(--accent)" stroke="var(--bg-base)" />
                  </span>
                )}
                <Icon size={24} />
                <span style={{ fontWeight: 600, fontSize: "0.88rem" }}>{label}</span>
              </button>
            );
          })}
        </div>
      </Card>

      
      {/* Color Accent Picker */}
      <Card delay={0.1}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div className="icon-box" style={{ background: "var(--accent)", width: 36, height: 36, color: "#fff" }}>
            <Settings size={17} />
          </div>
          <h2 style={{ fontWeight: 700, fontSize: "1rem", margin: 0 }}>Kolor Akcentu</h2>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {["emerald", "rose", "indigo", "amber", "sky"].map((color) => {
            const isActive = settings.accentColor === color;
            return (
              <button
                key={color}
                onClick={() => handleAccent(color)}
                style={{
                  width: 48, height: 48, borderRadius: "50%",
                  background: `var(--${color}-500, ${color === 'emerald' ? '#10b981' : color === 'rose' ? '#f43f5e' : color === 'indigo' ? '#6366f1' : color === 'amber' ? '#f59e0b' : '#0ea5e9'})`,
                  border: isActive ? "4px solid var(--bg-base)" : "none",
                  outline: isActive ? "2px solid var(--accent)" : "none",
                  cursor: "pointer",
                  transition: "transform 0.2s",
                  transform: isActive ? "scale(1.1)" : "scale(1)",
                }}
              />
            );
          })}
        </div>
      </Card>

      {/* Push notifications */}
      <Card delay={0.14}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div className="icon-box icon-box-yellow" style={{ width: 36, height: 36 }}>
            <Bell size={17} />
          </div>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: "1rem", margin: 0 }}>Powiadomienia Push</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", margin: 0 }}>
              Subskrybuj, aby być na bieżąco
            </p>
          </div>
        </div>

        <div style={{
          padding: "14px 16px",
          background: "rgba(99,102,241,0.05)",
          border: "1px solid rgba(99,102,241,0.15)",
          borderRadius: "var(--radius-md)",
          marginBottom: 20,
        }}>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.88rem", marginBottom: 12 }}>
            Aby otrzymywać powiadomienia, zezwól tej przeglądarce na ich odbieranie.
          </p>
          <PushSubscriber />
        </div>

        <div className="divider" />

        <h3 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: 14, color: "var(--text-secondary)" }}>
          Jakie powiadomienia chcesz otrzymywać?
        </h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {toggleItems.map(({ key, label, icon }) => (
            <ToggleRow
              key={key}
              icon={icon}
              label={label}
              active={settings[key] === 1}
              onToggle={() => handleToggle(key)}
            />
          ))}
        </div>
      </Card>

      {/* Sound FX Toggle */}
      <Card delay={0.16}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <div className="icon-box icon-box-purple" style={{ width: 36, height: 36 }}>
            <Volume2 size={18} color="#fff" />
          </div>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: "1rem", margin: 0 }}>Dźwięki Interfejsu</h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", margin: 0 }}>
              Efekty dźwiękowe dla wiadomości i ocen
            </p>
          </div>
        </div>
        <ToggleRow
          icon={Volume2}
          label="Włącz efekty dźwiękowe"
          active={settings.soundsEnabled === 1}
          onToggle={() => handleToggle("soundsEnabled")}
        />
      </Card>
    </div>
  );
}

function ToggleRow({
  label, active, onToggle, icon: Icon,
}: {
  label: string; active: boolean; onToggle: () => void; icon?: any;
}) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 16px",
      background: active ? "rgba(99,102,241,0.06)" : "var(--overlay-light)",
      borderRadius: "var(--radius-sm)",
      border: active ? "1px solid rgba(99,102,241,0.2)" : "1px solid var(--border)",
      transition: "all var(--transition)",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {Icon && <Icon size={18} style={{ color: active ? "var(--accent)" : "var(--text-muted)" }} />}
        <span style={{ fontWeight: 500, fontSize: "0.9rem" }}>{label}</span>
      </div>
      <button
        id={`toggle-${label.toLowerCase().replace(/\s+/g, "-")}`}
        onClick={onToggle}
        style={{
          width: 46, height: 26, borderRadius: 13, border: "none",
          cursor: "pointer",
          background: active ? "var(--gradient-primary)" : "var(--overlay-strong)",
          position: "relative",
          transition: "background 0.25s",
          boxShadow: active ? "0 2px 8px rgba(99,102,241,0.4)" : "none",
          flexShrink: 0,
        }}
      >
        <motion.div
          animate={{ x: active ? 22 : 2 }}
          transition={{ type: "spring", stiffness: 500, damping: 32 }}
          style={{
            width: 22, height: 22, borderRadius: 11,
            background: "#fff",
            position: "absolute", top: 2,
            boxShadow: "0 2px 6px rgba(0,0,0,0.25)",
          }}
        />
      </button>
    </div>
  );
}
