"use client";

import { useState } from "react";
import { apiClient } from "@/lib/apiClient";
import { toast } from "sonner";
import { Sparkles, Trash2, RefreshCw } from "lucide-react";

export default function DemoDataControls() {
  const [loading, setLoading] = useState(false);

  const handleSeedDemo = async () => {
    setLoading(true);
    try {
      const res = await apiClient<{ success: boolean; message: string }>("/admin/seed-demo", {
        method: "POST",
      });
      toast.success(res.message || "Wygenerowano dane demonstracyjne!");
      window.location.reload();
    } catch (e: any) {
      toast.error(e.message || "Błąd generowania danych demo");
    } finally {
      setLoading(false);
    }
  };

  const handleClearDemo = async () => {
    if (!confirm("Na pewno usunąć wszystkie dane demonstracyjne i przywrócić czystą bazę produkcyjną?")) return;
    setLoading(true);
    try {
      const res = await apiClient<{ success: boolean; message: string }>("/admin/clear-demo", {
        method: "POST",
      });
      toast.success(res.message || "Usunięto dane demo!");
      window.location.reload();
    } catch (e: any) {
      toast.error(e.message || "Błąd czyszczenia bazy danych");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        alignItems: "center",
        flexWrap: "wrap",
        padding: 16,
        borderRadius: 16,
        background: "var(--overlay-light)",
        border: "1px solid var(--border)",
      }}
    >
      <button
        onClick={handleSeedDemo}
        disabled={loading}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "9px 18px",
          borderRadius: 20,
          border: "1px solid rgba(99,102,241,0.4)",
          background: "linear-gradient(135deg, rgba(99,102,241,0.2) 0%, rgba(168,85,247,0.15) 100%)",
          color: "#fff",
          fontWeight: 700,
          fontSize: "0.85rem",
          cursor: "pointer",
        }}
      >
        <Sparkles size={16} color="#818cf8" />
        {loading ? "Przetwarzanie..." : "Generuj Dane Demo (Klasy, Uczniowie, Plan)"}
      </button>

      <button
        onClick={handleClearDemo}
        disabled={loading}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "9px 18px",
          borderRadius: 20,
          border: "1px solid rgba(239,68,68,0.4)",
          background: "rgba(239,68,68,0.15)",
          color: "#f87171",
          fontWeight: 700,
          fontSize: "0.85rem",
          cursor: "pointer",
        }}
      >
        <Trash2 size={16} />
        {loading ? "Usuwanie..." : "Wyczyść Dane Demo (Czysta Baza)"}
      </button>
    </div>
  );
}
