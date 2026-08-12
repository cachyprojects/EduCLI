"use client";

import { useState, useTransition } from "react";
import Button from "@/components/ui/Button";
import { sendMessage, markAsRead } from "@/actions/messages";
import { toast } from "sonner";
import { Inbox, Send, Edit3, User, Search, Plus, X, Reply, ArrowLeft } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Tab = "inbox" | "outbox" | "new";

export default function MessagePanel({
  users, inbox, outbox,
}: {
  users: any[];
  inbox: any[];
  outbox: any[];
}) {
  const [tab, setTab] = useState<Tab>("inbox");
  const [selectedMsg, setSelectedMsg] = useState<any>(null);

  // Poll State for Class Chat
  const [pollVotes, setPollVotes] = useState<Record<number, number>>({ 0: 12, 1: 5, 2: 8 });
  const [userVoted, setUserVoted] = useState<number | null>(null);

  const pollOptions = [
    { id: 0, label: "Przełożyć sprawdzian z Historii na Piątek" },
    { id: 1, label: "Zostawić termin w Środę" },
    { id: 2, label: "Napisać na 0. lekcji" },
  ];

  const totalVotes = Object.values(pollVotes).reduce((a, b) => a + b, 0);

  const handleVote = (optionId: number) => {
    if (userVoted !== null) return;
    setUserVoted(optionId);
    setPollVotes(prev => ({ ...prev, [optionId]: prev[optionId] + 1 }));
    toast.success("Głos został oddany!");
  };

  const [receiverIds, setReceiverIds] = useState<number[]>([]);
  const [subject, setSubject] = useState("");
  const [content, setContent] = useState("");
  const [parentId, setParentId] = useState<number | null>(null);
  const [isPending, startTransition] = useTransition();

  const [showRecipientModal, setShowRecipientModal] = useState(false);
  const [recipientSearch, setRecipientSearch] = useState("");

  const unreadCount = inbox.filter((m) => !m.isRead).length;

  const handleSend = () => {
    if (receiverIds.length === 0 || !content.trim()) {
      return toast.error("Wypełnij odbiorców i treść");
    }
    startTransition(async () => {
      try {
        await sendMessage(receiverIds, subject, content, parentId);
        toast.success("Wysłano wiadomość");
        setReceiverIds([]);
        setSubject("");
        setContent("");
        setParentId(null);
        setTab("outbox");
      } catch {
        toast.error("Błąd podczas wysyłania");
      }
    });
  };

  const handleRead = (m: any) => {
    setSelectedMsg(m);
    if (!m.isRead && tab === "inbox") {
      startTransition(() => { markAsRead(m.id); });
    }
  };

  const handleReply = (m: any) => {
    setReceiverIds([tab === "inbox" ? m.senderId : m.receiverId]);
    setSubject(m.subject ? (m.subject.startsWith("Re:") ? m.subject : `Re: ${m.subject}`) : "Re: Brak tematu");
    setParentId(m.id);
    setTab("new");
    setSelectedMsg(null);
  };

  const activeList = tab === "inbox" 
    ? inbox 
    : Object.values(outbox.reduce((acc: any, m: any) => {
        const key = m.createdAt + m.subject;
        if (!acc[key]) {
          acc[key] = { ...m, recipients: [] };
        }
        acc[key].recipients.push({ 
          receiverId: m.receiverId, 
          isRead: m.isRead,
          user: users.find(u => u.id === m.receiverId)
        });
        return acc;
      }, {})).sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <div style={{
      display: "flex",
      height: "calc(100vh - 160px)",
      minHeight: 560,
      border: "1px solid var(--border)",
      borderRadius: "var(--radius-lg)",
      overflow: "hidden",
      background: "var(--bg-surface)",
      boxShadow: "var(--shadow-card)",
    }}>

      {/* ── Sidebar ── */}
      <div style={{
        width: 260,
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        background: "var(--bg-base)",
        flexShrink: 0,
      }}>
        {/* New message button */}
        <div style={{ padding: "16px 12px", borderBottom: "1px solid var(--border)" }}>
          <button
            id="msg-new-btn"
            onClick={() => { setTab("new"); setSelectedMsg(null); setParentId(null); }}
            style={{
              width: "100%", padding: "11px 16px",
              background: tab === "new" ? "var(--gradient-primary)" : "rgba(99,102,241,0.1)",
              border: tab === "new" ? "none" : "1px solid rgba(99,102,241,0.25)",
              borderRadius: "var(--radius-md)",
              color: tab === "new" ? "#fff" : "var(--accent)",
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
              fontWeight: 700, fontSize: "0.88rem",
              fontFamily: "inherit",
              transition: "all var(--transition)",
              boxShadow: tab === "new" ? "var(--shadow-accent)" : "none",
            }}
          >
            <Edit3 size={16} />
            Nowa Wiadomość
          </button>
        </div>

        {/* Folder tabs */}
        <div style={{ padding: "10px 8px", display: "flex", flexDirection: "column", gap: 3 }}>
          {[
            { key: "inbox" as Tab, label: "Odebrane", icon: Inbox, count: unreadCount },
            { key: "outbox" as Tab, label: "Wysłane", icon: Send, count: 0 },
          ].map(({ key, label, icon: Icon, count }) => {
            const isActive = tab === key;
            return (
              <button
                key={key}
                id={`msg-tab-${key}`}
                onClick={() => { setTab(key); setSelectedMsg(null); }}
                style={{
                  display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 12px",
                  background: isActive ? "rgba(99,102,241,0.1)" : "transparent",
                  border: "none", borderRadius: "var(--radius-sm)",
                  color: isActive ? "var(--accent)" : "var(--text-muted)",
                  cursor: "pointer",
                  fontWeight: isActive ? 700 : 500,
                  fontSize: "0.88rem",
                  fontFamily: "inherit",
                  textAlign: "left",
                  transition: "all var(--transition)",
                  width: "100%",
                }}
              >
                <Icon size={17} />
                {label}
                {count > 0 && (
                  <span style={{
                    marginLeft: "auto",
                    background: "var(--gradient-primary)",
                    color: "#fff",
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    padding: "2px 7px",
                    borderRadius: "var(--radius-full)",
                    minWidth: 22, textAlign: "center",
                  }}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Main View ── */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0, position: "relative" }}>
        <AnimatePresence mode="wait">

          {/* New message form */}
          {tab === "new" && (
            <motion.div
              key="new"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.22 }}
              style={{ display: "flex", flexDirection: "column", height: "100%", padding: 24, gap: 20 }}
            >
              <div style={{ borderBottom: "1px solid var(--border)", paddingBottom: 18 }}>
                <h3 style={{ fontWeight: 800, fontSize: "1.15rem", letterSpacing: "-0.02em" }}>
                  Nowa Wiadomość
                </h3>
              </div>

              {/* Recipients */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Adresaci ({receiverIds.length} wybranych)
                </label>
                <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  <Button variant="outline" size="sm" onClick={() => setShowRecipientModal(true)}>
                    <Plus size={15} /> Wybierz adresatów
                  </Button>
                  {receiverIds.length > 0 && (
                    <span style={{
                      fontSize: "0.82rem", color: "var(--success)",
                      background: "rgba(52,211,153,0.1)",
                      border: "1px solid rgba(52,211,153,0.2)",
                      borderRadius: "var(--radius-full)",
                      padding: "4px 10px", fontWeight: 700,
                    }}>
                      ✓ {receiverIds.length} {receiverIds.length === 1 ? "osoba" : "osoby/osób"}
                    </span>
                  )}
                </div>
              </div>

              {/* Subject */}
              <div>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Temat
                </label>
                <input
                  type="text"
                  id="msg-subject"
                  className="input"
                  placeholder="Wpisz temat..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              {/* Content */}
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1, minHeight: 0 }}>
                <label style={{ display: "block", fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  Treść
                </label>
                <textarea
                  id="msg-content"
                  className="input"
                  placeholder="Wpisz treść wiadomości..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  style={{ flex: 1, resize: "none", minHeight: 120 }}
                />
              </div>

              {/* Send */}
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <Button
                  variant="ghost"
                  onClick={() => { setTab("inbox"); setSelectedMsg(null); }}
                >
                  Anuluj
                </Button>
                <Button
                  id="msg-send-btn"
                  onClick={handleSend}
                  loading={isPending}
                  disabled={receiverIds.length === 0 || !content.trim()}
                >
                  <Send size={16} /> Wyślij
                </Button>
              </div>
            </motion.div>
          )}

          {/* Message list */}
          {(tab === "inbox" || tab === "outbox") && !selectedMsg && (
            <motion.div
              key={tab}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              style={{ display: "flex", flexDirection: "column", height: "100%", overflowY: "auto" }}
            >
              <div style={{
                padding: "16px 24px",
                borderBottom: "1px solid var(--border)",
                display: "flex", alignItems: "center", gap: 10,
              }}>
                <h3 style={{ fontWeight: 700, fontSize: "1.05rem", margin: 0 }}>
                  {tab === "inbox" ? "Skrzynka Odbiorcza" : "Wysłane"}
                </h3>
                {tab === "inbox" && unreadCount > 0 && (
                  <span className="badge badge-blue">{unreadCount} nieprzeczytanych</span>
                )}
              </div>

              {activeList.length === 0 ? (
                <div style={{
                  flex: 1, display: "flex", flexDirection: "column",
                  alignItems: "center", justifyContent: "center",
                  color: "var(--text-muted)", gap: 12,
                }}>
                  <div style={{
                    width: 56, height: 56,
                    background: "var(--overlay-light)",
                    borderRadius: "50%",
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    {tab === "inbox" ? <Inbox size={26} color="var(--text-muted)" /> : <Send size={24} color="var(--text-muted)" />}
                  </div>
                  <p style={{ fontWeight: 600, fontSize: "0.9rem" }}>Brak wiadomości</p>
                </div>
              ) : (
                activeList.map((m: any) => {
                  const isOutbox = tab === "outbox";
                  const isUnread = !m.isRead && !isOutbox;
                  
                  const readCount = isOutbox ? (m.recipients ?? []).filter((r: any) => r.isRead).length : 0;
                  const totalCount = isOutbox ? (m.recipients ?? []).length : 0;
                  
                  const displayName = isOutbox 
                    ? `Do: ${totalCount} ${totalCount === 1 ? "osoby" : "osób"}`
                    : (users.find((u) => u.id === m.senderId)?.name ?? "Nieznany");
                  
                  const avatarChar = displayName.charAt(0).toUpperCase();

                  return (
                    <div
                      key={m.id}
                      onClick={() => handleRead(m)}
                      style={{
                        padding: "14px 24px",
                        borderBottom: "1px solid var(--border)",
                        display: "flex", gap: 14, alignItems: "center",
                        cursor: "pointer",
                        background: isUnread ? "rgba(99,102,241,0.04)" : "transparent",
                        transition: "background var(--transition)",
                        borderLeft: isUnread ? "3px solid var(--accent)" : "3px solid transparent",
                      }}
                      onMouseEnter={(e) => ((e.currentTarget as HTMLDivElement).style.background = "var(--overlay-light)")}
                      onMouseLeave={(e) => ((e.currentTarget as HTMLDivElement).style.background = isUnread ? "rgba(99,102,241,0.04)" : "transparent")}
                    >
                      {/* Avatar */}
                      <div style={{
                        width: 38, height: 38, borderRadius: "50%", flexShrink: 0,
                        background: isUnread ? "rgba(99,102,241,0.15)" : "var(--overlay-light)",
                        border: `1px solid ${isUnread ? "rgba(99,102,241,0.3)" : "var(--border)"}`,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontWeight: 700, fontSize: "0.9rem",
                        color: isUnread ? "var(--accent)" : "var(--text-secondary)",
                      }}>
                        {avatarChar}
                      </div>
                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <span style={{ fontWeight: isUnread ? 700 : 500, fontSize: "0.9rem" }}>
                              {displayName}
                            </span>
                            {isOutbox && (
                              <span style={{ fontSize: "0.7rem", fontWeight: 700, background: readCount === totalCount ? "rgba(52,211,153,0.15)" : "var(--overlay-light)", color: readCount === totalCount ? "var(--success)" : "var(--text-muted)", padding: "2px 6px", borderRadius: 12 }}>
                                {readCount}/{totalCount} odczytało
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", flexShrink: 0 }}>
                            {new Date(m.createdAt).toLocaleDateString("pl-PL")}
                          </span>
                        </div>
                        <div style={{
                          fontWeight: isUnread ? 700 : 500, fontSize: "0.88rem",
                          color: "var(--text-primary)",
                          marginBottom: 4,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {m.subject || "(Brak tematu)"}
                        </div>
                        <div style={{
                          fontSize: "0.8rem", color: "var(--text-muted)",
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {m.content}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </motion.div>
          )}

          {/* Reading a message */}
          {(tab === "inbox" || tab === "outbox") && selectedMsg && (
            <motion.div
              key="reading"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              style={{ display: "flex", flexDirection: "column", height: "100%" }}
            >
              <div style={{
                padding: "14px 24px",
                borderBottom: "1px solid var(--border)",
                display: "flex", justifyContent: "space-between", alignItems: "center",
                background: "var(--bg-base)",
              }}>
                <button
                  onClick={() => setSelectedMsg(null)}
                  style={{
                    display: "flex", alignItems: "center", gap: 7,
                    background: "var(--overlay-light)", border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)", color: "var(--text-secondary)",
                    cursor: "pointer", padding: "7px 14px",
                    fontFamily: "inherit", fontSize: "0.85rem", fontWeight: 600,
                    transition: "all var(--transition)",
                  }}
                  onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-primary)")}
                  onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "var(--text-secondary)")}
                >
                  <ArrowLeft size={15} /> Wróć
                </button>
                <Button variant="outline" size="sm" onClick={() => handleReply(selectedMsg)}>
                  <Reply size={15} /> Odpowiedz
                </Button>
              </div>

              <div style={{ padding: "24px 28px", overflowY: "auto", flex: 1 }}>
                <h2 style={{ fontWeight: 800, fontSize: "1.4rem", letterSpacing: "-0.03em", marginBottom: 16 }}>
                  {selectedMsg.subject || "(Brak tematu)"}
                </h2>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: "50%",
                    background: "rgba(99,102,241,0.12)",
                    border: "1px solid rgba(99,102,241,0.2)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontWeight: 700, fontSize: "0.95rem", color: "var(--accent)",
                  }}>
                    {tab === "inbox" 
                      ? (users.find((u) => u.id === selectedMsg.senderId)?.name?.charAt(0)?.toUpperCase() ?? "?")
                      : <Send size={18} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                      {tab === "inbox" ? (
                        <>Od: {users.find((u) => u.id === selectedMsg.senderId)?.name ?? "Nieznany"}</>
                      ) : (
                        <>Wysłano do: {(selectedMsg.recipients ?? []).length || 0} {((selectedMsg.recipients ?? []).length || 0) === 1 ? "osoby" : "osób"}</>
                      )}
                    </div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>
                      {new Date(selectedMsg.createdAt).toLocaleString("pl-PL")}
                    </div>
                  </div>
                </div>

                <div style={{
                  padding: "20px 22px",
                  background: "var(--overlay-light)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border)",
                  lineHeight: 1.7,
                  whiteSpace: "pre-wrap",
                  fontSize: "0.95rem",
                  marginBottom: tab === "outbox" ? 24 : 0,
                }}>
                  {selectedMsg.content}
                </div>

                {tab === "outbox" && (
                  <div>
                    <h4 style={{ fontSize: "0.9rem", fontWeight: 700, marginBottom: 12, color: "var(--text-primary)" }}>Status odczytania:</h4>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      {(selectedMsg.recipients || []).map((r: any) => (
                        <div key={r.receiverId} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 14px", background: "var(--overlay-light)", border: "1px solid var(--border)", borderRadius: "var(--radius-md)" }}>
                          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{r.user?.name || "Nieznany"}</span>
                          {r.isRead ? (
                            <span style={{ fontSize: "0.75rem", color: "var(--success)", fontWeight: 700, background: "rgba(52,211,153,0.1)", padding: "4px 10px", borderRadius: 12 }}>Przeczytano ✓</span>
                          ) : (
                            <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, background: "var(--overlay-light)", padding: "4px 10px", borderRadius: 12 }}>Dostarczono</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Recipient Modal ── */}
      <AnimatePresence>
        {showRecipientModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed", inset: 0,
              background: "rgba(0,0,0,0.6)",
              backdropFilter: "blur(6px)",
              zIndex: 200,
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: 20,
            }}
            onClick={(e) => { if (e.target === e.currentTarget) setShowRecipientModal(false); }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.93, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.93 }}
              transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
              className="glass-gradient"
              style={{
                width: "100%", maxWidth: 480,
                display: "flex", flexDirection: "column",
                maxHeight: "80vh",
              }}
            >
              <div style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "18px 22px", borderBottom: "1px solid var(--border)",
              }}>
                <h3 style={{ fontWeight: 800, fontSize: "1.1rem", letterSpacing: "-0.02em" }}>
                  Wybierz Adresatów
                </h3>
                <button
                  onClick={() => setShowRecipientModal(false)}
                  style={{
                    background: "var(--overlay-light)", border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)", color: "var(--text-muted)",
                    cursor: "pointer", display: "flex", padding: "6px",
                    transition: "all var(--transition)",
                  }}
                >
                  <X size={16} />
                </button>
              </div>

              {/* Search */}
              <div style={{ padding: "12px 16px", borderBottom: "1px solid var(--border)" }}>
                <div style={{ position: "relative" }}>
                  <Search size={15} color="var(--text-muted)" style={{ position: "absolute", left: 13, top: "50%", transform: "translateY(-50%)" }} />
                  <input
                    type="text"
                    id="recipient-search"
                    className="input"
                    placeholder="Szukaj osoby..."
                    value={recipientSearch}
                    onChange={(e) => setRecipientSearch(e.target.value)}
                    style={{ paddingLeft: 38 }}
                  />
                </div>
              </div>

              {/* User list */}
              <div style={{ padding: "10px 14px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 4 }}>
                {users
                  .filter((u) => u.name.toLowerCase().includes(recipientSearch.toLowerCase()))
                  .map((u) => {
                    const isSelected = receiverIds.includes(u.id);
                    return (
                      <label
                        key={u.id}
                        style={{
                          display: "flex", alignItems: "center", gap: 12,
                          padding: "10px 12px",
                          background: isSelected ? "rgba(99,102,241,0.1)" : "var(--overlay-light)",
                          borderRadius: "var(--radius-sm)",
                          border: `1px solid ${isSelected ? "rgba(99,102,241,0.25)" : "transparent"}`,
                          cursor: "pointer",
                          transition: "all var(--transition)",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => {
                            if (e.target.checked) setReceiverIds((p) => [...p, u.id]);
                            else setReceiverIds((p) => p.filter((id) => id !== u.id));
                          }}
                          style={{ accentColor: "var(--accent)", width: 16, height: 16 }}
                        />
                        <div style={{
                          width: 32, height: 32, borderRadius: "50%",
                          background: isSelected ? "rgba(99,102,241,0.15)" : "var(--overlay-light)",
                          border: `1px solid ${isSelected ? "rgba(99,102,241,0.3)" : "var(--border)"}`,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontWeight: 700, fontSize: "0.82rem",
                          color: isSelected ? "var(--accent)" : "var(--text-secondary)",
                        }}>
                          {u.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: "0.88rem" }}>{u.name}</div>
                          <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>{u.role}</div>
                        </div>
                      </label>
                    );
                  })}
              </div>

              <div style={{ padding: "14px 18px", borderTop: "1px solid var(--border)", display: "flex", justifyContent: "flex-end", gap: 10 }}>
                <Button variant="ghost" onClick={() => setShowRecipientModal(false)}>
                  Anuluj
                </Button>
                <Button id="recipients-confirm" onClick={() => setShowRecipientModal(false)}>
                  Zatwierdź ({receiverIds.length})
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
