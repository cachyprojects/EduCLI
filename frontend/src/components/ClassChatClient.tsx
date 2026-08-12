"use client";

import React, { useState, useTransition } from "react";
import { sendClassChatMessage, createClassPoll, voteOnClassPoll } from "@/actions/classChat";
import { MessageSquare, Vote, Send, Plus, CheckCircle2, Users, Sparkles, Flame } from "lucide-react";
import Card from "@/components/ui/Card";
import { toast } from "sonner";
import { motion } from "framer-motion";

export default function ClassChatClient({
  classId,
  user,
  initialMessages,
  initialPolls,
}: {
  classId: number;
  user: any;
  initialMessages: any[];
  initialPolls: any[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [polls, setPolls] = useState(initialPolls);
  const [inputContent, setInputContent] = useState("");
  const [showPollModal, setShowPollModal] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [isPending, startTransition] = useTransition();

  const handleSend = () => {
    if (!inputContent.trim()) return;
    const text = inputContent.trim();
    setInputContent("");

    // Optimistic message UI update
    const optimisticMsg = {
      id: Date.now(),
      content: text,
      createdAt: new Date().toISOString(),
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      senderInitials: user.name ? user.name.substring(0, 2).toUpperCase() : "U",
    };
    setMessages((prev) => [...prev, optimisticMsg]);

    startTransition(async () => {
      try {
        await sendClassChatMessage(classId, parseInt(user.id), text);
      } catch {
        toast.error("Błąd wysyłania wiadomości");
      }
    });
  };

  const handleCreatePoll = () => {
    const validOpts = pollOptions.filter((o) => o.trim() !== "");
    if (!pollQuestion.trim() || validOpts.length < 2) {
      return toast.error("Wpisz pytanie i co najmniej 2 opcje");
    }

    startTransition(async () => {
      try {
        await createClassPoll(classId, parseInt(user.id), pollQuestion, validOpts);
        toast.success("Utworzono ankietę klasową!");
        setShowPollModal(false);
        setPollQuestion("");
        setPollOptions(["", ""]);
      } catch {
        toast.error("Błąd tworzenia ankiety");
      }
    });
  };

  const handleVote = (pollId: number, optionIdx: number) => {
    startTransition(async () => {
      try {
        await voteOnClassPoll(pollId, parseInt(user.id), optionIdx);
        toast.success("Głos zarejestrowany!");
        // Update local poll votes optimistically
        setPolls((prev) =>
          prev.map((p) => {
            if (p.id !== pollId) return p;
            const updatedVotes = p.votes.filter((v: any) => v.userId !== parseInt(user.id));
            updatedVotes.push({ userId: parseInt(user.id), optionIndex: optionIdx });
            return { ...p, votes: updatedVotes };
          })
        );
      } catch {
        toast.error("Błąd zapisywania głosu");
      }
    });
  };

  return (
    <div className="space-y-6 page-enter">
      {/* Header Banner */}
      <div className="wow-card p-6 border border-cyan-500/30">
        <div className="wow-glow" />
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Czat Klasowy Live
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Wiadomości i Ankiety Klasy
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPollModal(true)}
              className="px-4 py-2 bg-indigo-600/30 hover:bg-indigo-600/50 text-cyan-300 border border-indigo-500/40 rounded-xl text-xs font-bold flex items-center gap-2 transition shadow-lg"
            >
              <Vote size={16} />
              Stwórz Ankietę
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Polls & Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Polls */}
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
            <Vote size={16} className="text-cyan-400" />
            Ankiety Klasowe ({polls.length})
          </h3>

          {polls.length === 0 ? (
            <Card className="p-5 text-center text-xs text-slate-400">
              Brak aktywnych ankiet. Kliknij &quot;Stwórz Ankietę&quot; aby utworzyć pierwsze głosowanie!
            </Card>
          ) : (
            polls.map((p) => {
              const totalVotes = p.votes.length;
              const userVote = p.votes.find((v: any) => v.userId === parseInt(user.id));

              return (
                <div key={p.id} className="p-4 rounded-xl bg-slate-900/80 border border-indigo-500/25 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-white">{p.question}</span>
                    <span className="text-[0.68rem] text-cyan-400 font-mono">{totalVotes} głosów</span>
                  </div>

                  <div className="space-y-2">
                    {p.options.map((opt: string, idx: number) => {
                      const count = p.votes.filter((v: any) => v.optionIndex === idx).length;
                      const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                      const isSelected = userVote?.optionIndex === idx;

                      return (
                        <button
                          key={idx}
                          onClick={() => handleVote(p.id, idx)}
                          className={`w-full p-2.5 rounded-lg border text-left text-xs transition relative overflow-hidden flex items-center justify-between ${
                            isSelected
                              ? "bg-indigo-600/30 border-cyan-400/60 text-white font-bold"
                              : "bg-slate-950/60 border-white/10 text-slate-300 hover:border-indigo-500/30"
                          }`}
                        >
                          <div
                            className="absolute inset-y-0 left-0 bg-indigo-500/20 pointer-events-none transition-all duration-500"
                            style={{ width: `${pct}%` }}
                          />
                          <span className="relative z-10 flex items-center gap-2">
                            {isSelected && <CheckCircle2 size={14} className="text-cyan-400 flex-shrink-0" />}
                            {opt}
                          </span>
                          <span className="relative z-10 font-mono text-[0.7rem] text-cyan-300 font-semibold">
                            {pct}% ({count})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right Column: Chat Feed */}
        <div className="lg:col-span-2 space-y-4 flex flex-col h-[560px] p-4 rounded-2xl bg-slate-900/80 border border-indigo-500/25">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <MessageSquare size={18} className="text-cyan-400" />
              <h3 className="text-sm font-bold text-white">Wiadomości Klasowe</h3>
            </div>
            <span className="text-xs text-slate-400 font-mono">
              Naciśnij Enter aby wysłać
            </span>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-2 cli-font text-xs">
            {messages.map((m) => {
              const isMe = parseInt(user.id) === m.senderId;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                >
                  <div className="flex items-center gap-2 mb-1 text-[0.68rem] text-slate-400 font-mono">
                    <span className="font-bold text-slate-300">{m.senderName || "Uczeń"}</span>
                    <span>•</span>
                    <span>{new Date(m.createdAt).toLocaleTimeString("pl-PL", { hour: "2-digit", minute: "2-digit" })}</span>
                  </div>
                  <div
                    className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                      isMe
                        ? "bg-indigo-600/40 border border-indigo-500/40 text-cyan-100 rounded-br-none"
                        : "bg-slate-950/80 border border-white/10 text-slate-200 rounded-bl-none"
                    }`}
                  >
                    {m.content}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Chat Input */}
          <div className="flex items-center gap-2 pt-2 border-t border-white/10">
            <input
              type="text"
              value={inputContent}
              onChange={(e) => setInputContent(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Napisz wiadomość do klasy..."
              className="flex-1 px-4 py-2.5 bg-slate-950/80 border border-white/10 rounded-xl text-xs text-white outline-none focus:border-cyan-400 transition"
            />
            <button
              onClick={handleSend}
              className="p-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold rounded-xl transition flex items-center justify-center"
            >
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Creating Poll */}
      {showPollModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[99990] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-indigo-500/30 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white">Nowa Ankieta Klasowa</h3>
            <input
              type="text"
              value={pollQuestion}
              onChange={(e) => setPollQuestion(e.target.value)}
              placeholder="Pytanie ankiety..."
              className="w-full px-3 py-2 bg-slate-950 border border-white/10 rounded-lg text-xs text-white outline-none"
            />

            <div className="space-y-2">
              <label className="text-xs text-slate-400 font-mono">Opcje odpowiedzi:</label>
              {pollOptions.map((opt, idx) => (
                <input
                  key={idx}
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const newOpts = [...pollOptions];
                    newOpts[idx] = e.target.value;
                    setPollOptions(newOpts);
                  }}
                  placeholder={`Opcja ${idx + 1}...`}
                  className="w-full px-3 py-2 bg-slate-950 border border-white/10 rounded-lg text-xs text-white outline-none"
                />
              ))}
              <button
                onClick={() => setPollOptions([...pollOptions, ""])}
                className="text-xs text-cyan-400 font-mono font-semibold flex items-center gap-1 hover:underline"
              >
                <Plus size={12} /> Dodaj opcję
              </button>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowPollModal(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-semibold"
              >
                Anuluj
              </button>
              <button
                onClick={handleCreatePoll}
                className="px-4 py-2 bg-cyan-500 text-slate-950 font-bold rounded-lg text-xs"
              >
                Opublikuj Ankietę
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
