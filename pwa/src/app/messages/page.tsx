"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/lib/apiClient";
import { Send, User, Plus, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

export default function MobileMessagesPage() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [receiverId, setReceiverId] = useState(2);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");

  const fetchMessages = async () => {
    try {
      const userStr = localStorage.getItem("educli_user");
      const userId = userStr ? JSON.parse(userStr).id : 3;
      const data = await apiClient(`/messages/user/${userId}`).catch(() => []);
      setMessages(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) {
      toast.error("Wpisz treść wiadomości.");
      return;
    }

    try {
      await apiClient("/messages", {
        method: "POST",
        body: JSON.stringify({
          receiverId: Number(receiverId),
          subject,
          content,
        }),
      });

      toast.success("Wiadomość została wysłana!");
      setShowCompose(false);
      setSubject("");
      setContent("");
      fetchMessages();
    } catch (err: any) {
      toast.error(err.message || "Błąd wysyłania wiadomości.");
    }
  };

  return (
    <div style={{ padding: "20px 16px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#f8fafc" }}>Skrzynka Wiadomości</h1>
          <p style={{ fontSize: "0.78rem", color: "#94a3b8" }}>Komunikacja z nauczycielami i wychowawcą</p>
        </div>

        <button
          onClick={() => setShowCompose(true)}
          className="btn-mobile"
          style={{ width: "auto", padding: "8px 14px", fontSize: "0.8rem", borderRadius: 12 }}
        >
          <Plus size={16} />
          Napisz
        </button>
      </div>

      {/* Messages List */}
      {loading ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Ładowanie wiadomości...</div>
      ) : messages.length === 0 ? (
        <div style={{ textAlign: "center", padding: 40, color: "#64748b" }}>Brak wiadomości w skrzynce.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id || idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card"
              style={{
                padding: 16,
                borderLeft: msg.isRead === 0 ? "4px solid #6366f1" : "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
                <div style={{ fontWeight: 800, fontSize: "0.9rem", color: "#f8fafc", display: "flex", alignItems: "center", gap: 8 }}>
                  <User size={14} color="#818cf8" />
                  {msg.senderName || `Użytkownik ID: ${msg.senderId}`}
                </div>
                <span style={{ fontSize: "0.7rem", color: "#64748b" }}>
                  {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString("pl-PL") : "Dzisiaj"}
                </span>
              </div>

              {msg.subject && (
                <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#818cf8", marginBottom: 4 }}>
                  {msg.subject}
                </div>
              )}

              <div style={{ fontSize: "0.78rem", color: "#94a3b8", lineHeight: 1.4 }}>
                {msg.content}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Compose Modal */}
      <AnimatePresence>
        {showCompose && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 10000,
              background: "rgba(0,0,0,0.75)",
              backdropFilter: "blur(12px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-card"
              style={{ width: "100%", maxWidth: 440, padding: 24 }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <div style={{ fontWeight: 800, fontSize: "1.05rem", color: "#f8fafc", display: "flex", alignItems: "center", gap: 8 }}>
                  <Send size={18} color="#818cf8" />
                  Nowa Wiadomość
                </div>
                <button onClick={() => setShowCompose(false)} style={{ background: "none", border: "none", color: "#64748b", cursor: "pointer" }}>
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSend} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94a3b8", display: "block", marginBottom: 4 }}>
                    Odbiorca
                  </label>
                  <select
                    value={receiverId}
                    onChange={(e) => setReceiverId(Number(e.target.value))}
                    className="input-mobile"
                  >
                    <option value={1} style={{ background: "#090d16" }}>Administrator (admin@educli.local)</option>
                    <option value={2} style={{ background: "#090d16" }}>Jan Nauczyciel (nauczyciel@educli.local)</option>
                    <option value={3} style={{ background: "#090d16" }}>Maciej Uczeń (uczen@educli.local)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94a3b8", display: "block", marginBottom: 4 }}>Temat</label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Wpisz temat..."
                    className="input-mobile"
                    required
                  />
                </div>

                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: 700, color: "#94a3b8", display: "block", marginBottom: 4 }}>Treść</label>
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Wpisz treść wiadomości..."
                    rows={4}
                    className="input-mobile"
                    style={{ resize: "none" }}
                    required
                  />
                </div>

                <button type="submit" className="btn-mobile" style={{ marginTop: 6 }}>
                  <Send size={18} />
                  Wyślij Wiadomość
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
