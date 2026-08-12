"use client";

import React, { useState, useEffect, useRef } from "react";
import Card from "@/components/ui/Card";
import { Users, Play, Pause, RotateCcw, BookOpen, MessageCircle, Headphones, CheckCircle2, Award, Volume2, Plus, Edit2, ThumbsUp, Heart, Laugh, X, Send } from "lucide-react";
import { recordStudySession } from "@/actions/study";
import { toast } from "sonner";
import { apiClient } from "@/lib/apiClient";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";

const RichTextEditor = dynamic(() => import("./RichTextEditor"), { ssr: false });

export default function PeerStudyHub({ userId }: { userId?: number }) {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  
  const [activeUsersCount, setActiveUsersCount] = useState(1);
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("Matematyka");
  
  const [notes, setNotes] = useState<any[]>([]);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null);
  const [noteContent, setNoteContent] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [ambient, setAmbient] = useState<string | null>(null);
  const [todayMinutes, setTodayMinutes] = useState(0);
  const [todayXP, setTodayXP] = useState(0);
  
  const [commentText, setCommentText] = useState<{ [key: number]: string }>({});

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await apiClient<any[]>("/school/subjects");
        if (data && data.length > 0) {
          setSubjects(data);
          setSelectedSubject(data[0].name);
        }
      } catch (err) {}
    };
    fetchSubjects();

    if (userId) {
      apiClient<any>(`/study/user/${userId}`).then(res => {
        if (res && res.totalMinutes) {
          setTodayMinutes(Math.min(res.totalMinutes, 120));
          setTodayXP(Math.min(res.totalMinutes * 2, 240));
        }
      }).catch(() => {});
    }
  }, [userId]);

  const fetchRoomData = async (subject: string) => {
    if (!subject) return;
    try {
      await apiClient("/study/ping", {
        method: "POST",
        body: JSON.stringify({ subjectName: subject })
      }).catch(() => {});

      const activeRes = await apiClient<{ activeUsersCount: number }>(`/study/active?subjectName=${encodeURIComponent(subject)}`);
      setActiveUsersCount(activeRes.activeUsersCount || 1);

      const notesRes = await apiClient<any[]>(`/study/notes?subjectName=${encodeURIComponent(subject)}`);
      setNotes(notesRes || []);
    } catch (err) {}
  };

  useEffect(() => {
    fetchRoomData(selectedSubject);
    const intervalId = setInterval(() => {
      if (selectedSubject) fetchRoomData(selectedSubject);
    }, 10000);
    return () => clearInterval(intervalId);
  }, [selectedSubject]);

  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        if (seconds > 0) {
          setSeconds((s) => s - 1);
        } else if (minutes > 0) {
          setMinutes((m) => m - 1);
          setSeconds(59);
        } else {
          if (!isBreak) {
            setIsBreak(true);
            setMinutes(5);
            setSeconds(0);
            toast.success(`Sesja z ${selectedSubject} ukończona!`);
            if (userId) {
              recordStudySession(userId, 25, selectedSubject);
              setTodayMinutes(m => m + 25);
              setTodayXP(x => x + 50);
            }
          } else {
            setIsBreak(false);
            setMinutes(25);
            setSeconds(0);
            toast.info("Przerwa zakończona.");
          }
          setIsActive(false);
        }
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isActive, minutes, seconds, isBreak, userId, selectedSubject]);

  const resetTimer = () => {
    setIsActive(false);
    setIsBreak(false);
    setMinutes(25);
    setSeconds(0);
  };

  const handleSaveNote = async () => {
    if (!noteContent.trim() || !selectedSubject) return;
    setLoading(true);
    try {
      if (editingNoteId) {
        await apiClient(`/study/notes/${editingNoteId}`, {
          method: "PUT",
          body: JSON.stringify({ content: noteContent })
        });
        toast.success("Notatka zaktualizowana");
      } else {
        await apiClient("/study/notes", {
          method: "POST",
          body: JSON.stringify({ subjectName: selectedSubject, content: noteContent }),
        });
        toast.success("Notatka dodana");
      }
      setIsNoteModalOpen(false);
      setNoteContent("");
      setEditingNoteId(null);
      fetchRoomData(selectedSubject);
    } catch (err) {
      toast.error("Błąd zapisu notatki");
    } finally {
      setLoading(false);
    }
  };

  const handleEditNote = (note: any) => {
    setEditingNoteId(note.id);
    setNoteContent(note.content);
    setIsNoteModalOpen(true);
  };

  const handleReaction = async (noteId: number, emoji: string) => {
    try {
      await apiClient(`/study/notes/${noteId}/reactions`, {
        method: "POST",
        body: JSON.stringify({ emoji })
      });
      fetchRoomData(selectedSubject);
    } catch (err) {}
  };

  const handlePostComment = async (noteId: number) => {
    const content = commentText[noteId];
    if (!content?.trim()) return;
    try {
      await apiClient(`/study/notes/${noteId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content })
      });
      setCommentText(prev => ({ ...prev, [noteId]: "" }));
      fetchRoomData(selectedSubject);
    } catch (err) {
      toast.error("Nie udało się dodać komentarza");
    }
  };

  const totalSeconds = isBreak ? 5 * 60 : 25 * 60;
  const currentSeconds = minutes * 60 + seconds;
  const progress = 1 - (currentSeconds / totalSeconds);
  const circleRadius = 70;
  const circleCircumference = 2 * Math.PI * circleRadius;
  const strokeDashoffset = circleCircumference - progress * circleCircumference;

  return (
    <div className="flex flex-col gap-6 w-full min-h-[calc(100vh-8rem)] animate-fade-in relative pb-10">
      
      {/* HEADER SECTION */}
      <Card className="p-6 md:p-8 border border-cyan-500/30 overflow-hidden relative shrink-0">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-white shadow-[0_0_20px_rgba(6,182,212,0.4)]">
              <BookOpen size={28} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded text-[0.65rem] font-bold tracking-widest uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Study Room
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight">
                Peer Study Hub
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-2 bg-slate-900/80 border border-white/10 rounded-xl">
              <span className="text-xs text-slate-400 font-semibold">Przedmiot:</span>
              <select 
                value={selectedSubject} 
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setIsActive(false);
                }}
                disabled={isActive}
                className="bg-transparent text-cyan-300 font-bold text-sm outline-none cursor-pointer"
              >
                {subjects.length > 0 ? (
                  subjects.map(s => <option key={s.id} value={s.name} className="bg-slate-900">{s.name}</option>)
                ) : (
                  <option value="Matematyka" className="bg-slate-900">Matematyka</option>
                )}
              </select>
            </div>
            
            <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/30 rounded-xl text-sm font-bold text-indigo-300">
              <Users size={16} />
              <span>{activeUsersCount} <span className="font-medium text-slate-400 text-xs ml-1">uczy się z tobą</span></span>
            </div>
          </div>
        </div>
      </Card>

      {/* MAIN CONTENT GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 flex-1">
        
        {/* LEFT COLUMN: TIMER & STATS (Span 3/12) */}
        <div className="flex flex-col gap-6 lg:col-span-3">
          {/* POMODORO TIMER */}
          <Card className="p-8 border border-white/5 flex flex-col items-center justify-center relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-950/80 z-0 pointer-events-none" />
            
            <h2 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-6 relative z-10 flex items-center gap-2">
              {isBreak ? (
                <><span className="text-amber-400">☕ Przerwa</span></>
              ) : (
                <><span className="text-cyan-400">🧠 Skupienie</span></>
              )}
            </h2>

            {/* Circular Progress */}
            <div className="relative flex items-center justify-center z-10 mb-8">
              <svg width="200" height="200" viewBox="0 0 160 160" className="transform -rotate-90">
                <circle cx="80" cy="80" r={circleRadius} stroke="rgba(255,255,255,0.05)" strokeWidth="8" fill="none" />
                <circle 
                  cx="80" cy="80" r={circleRadius} 
                  stroke={isBreak ? "#fbbf24" : "#06b6d4"} 
                  strokeWidth="8" fill="none" 
                  strokeLinecap="round"
                  strokeDasharray={circleCircumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black font-mono text-white tracking-tighter" style={{ textShadow: "0 0 20px rgba(255,255,255,0.3)" }}>
                  {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                </span>
                <span className="text-[0.65rem] text-slate-400 font-mono mt-1">
                  {isBreak ? "ODPOCZNIJ" : "POZOSTAŁO"}
                </span>
              </div>
            </div>

            {/* Timer Controls */}
            <div className="flex items-center gap-3 relative z-10 w-full px-4">
              <button
                onClick={() => setIsActive(!isActive)}
                className={`flex-1 py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                  isActive 
                    ? "bg-slate-800 text-slate-300 hover:bg-slate-700" 
                    : isBreak 
                      ? "bg-amber-500 text-amber-950 hover:bg-amber-400 shadow-[0_0_15px_rgba(251,191,36,0.3)]"
                      : "bg-cyan-500 text-cyan-950 hover:bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                }`}
              >
                {isActive ? <Pause size={18} /> : <Play size={18} />}
                {isActive ? "Pauza" : "Start"}
              </button>
              <button
                onClick={resetTimer}
                className="w-12 h-12 bg-slate-800/80 hover:bg-slate-700 border border-white/5 rounded-xl flex items-center justify-center text-slate-300 transition-colors"
                title="Zresetuj czas"
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </Card>

          {/* QUICK STATS */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/60 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <CheckCircle2 size={18} />
              </div>
              <div>
                <div className="text-[0.65rem] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Dzisiaj (Min)</div>
                <div className="text-xl font-black text-white">{todayMinutes}</div>
              </div>
            </div>
            <div className="bg-slate-900/60 border border-white/5 p-4 rounded-2xl flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Award size={18} />
              </div>
              <div>
                <div className="text-[0.65rem] text-slate-400 font-bold uppercase tracking-wider mb-0.5">Zdobyte XP</div>
                <div className="text-xl font-black text-white">{todayXP}</div>
              </div>
            </div>
          </div>

          {/* AMBIENT NOISE PLAYER (MOCKUP) */}
          <Card className="p-5 border border-white/5">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-300 mb-4">
              <Headphones size={16} className="text-indigo-400" />
              Dźwięki Skupienia
            </div>
            <div className="flex flex-col gap-2">
              {['Lofi', 'Deszcz', 'Kawiarnia'].map(sound => (
                <button
                  key={sound}
                  onClick={() => setAmbient(ambient === sound ? null : sound)}
                  className={`w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors border ${
                    ambient === sound
                      ? "bg-indigo-500 text-white border-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.4)]"
                      : "bg-slate-900 text-slate-400 border-white/5 hover:bg-slate-800"
                  }`}
                >
                  {ambient === sound && <Volume2 size={14} className="animate-pulse" />}
                  {sound}
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* RIGHT COLUMN: RICH NOTES / CHAT (Span 9/12) */}
        <Card className="lg:col-span-9 p-0 border border-white/10 flex flex-col bg-slate-950/50 relative overflow-hidden flex-1 h-[800px]">
          
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-slate-900/80 backdrop-blur-md z-10 relative shrink-0">
            <div className="flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <MessageCircle size={20} className="text-cyan-400" />
                <h3 className="font-black text-white text-lg">Baza Wiedzy & Notatki ({selectedSubject})</h3>
              </div>
              <span className="text-xs text-slate-400">Podziel się wiedzą z innymi uczniami, dodaj obrazki, materiały i zadawaj pytania.</span>
            </div>
            <button 
              onClick={() => {
                setEditingNoteId(null);
                setNoteContent("");
                setIsNoteModalOpen(true);
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold rounded-xl flex items-center gap-2 transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            >
              <Plus size={18} />
              Dodaj Notatkę
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent bg-[#060d1f]">
            {notes.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-60">
                <BookOpen size={64} className="mb-4 text-slate-600" />
                <p className="text-lg font-bold">Brak notatek w tym pokoju.</p>
                <p className="text-sm mt-2">Bądź pierwszy i podziel się wiedzą, sformatuj tekst i dodaj zdjęcia!</p>
              </div>
            ) : (
              notes.map(note => {
                const isMe = userId && note.authorId === userId;
                const initials = (note.authorName || "U").substring(0, 2).toUpperCase();
                const colors = ['bg-rose-500', 'bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-cyan-500'];
                const colorClass = colors[(note.authorName || "").length % colors.length];

                // Group reactions
                const reactionCounts: { [emoji: string]: number } = {};
                const myReactions = new Set<string>();
                (note.reactions || []).forEach((r: any) => {
                  reactionCounts[r.emoji] = (reactionCounts[r.emoji] || 0) + 1;
                  if (r.userId === userId) myReactions.add(r.emoji);
                });

                return (
                  <div key={note.id} className="flex gap-4">
                    <div className={`w-10 h-10 rounded-full ${colorClass} text-white flex items-center justify-center text-sm font-black shrink-0 shadow-md`}>
                      {initials}
                    </div>
                    <div className="flex flex-col gap-2 flex-1 max-w-4xl">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-slate-200">{note.authorName}</span>
                        <span className="text-xs text-slate-500 font-mono">
                          {new Date(note.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                        {note.updatedAt && (
                          <span className="text-[0.65rem] text-slate-500 bg-white/5 px-2 py-0.5 rounded-full">(edytowane)</span>
                        )}
                        {isMe && (
                          <button 
                            onClick={() => handleEditNote(note)}
                            className="ml-auto text-slate-400 hover:text-cyan-400 text-xs flex items-center gap-1"
                          >
                            <Edit2 size={12} /> Edytuj
                          </button>
                        )}
                      </div>
                      
                      {/* Note Content (Rich Text / HTML) */}
                      <div 
                        className="bg-slate-900/80 border border-white/5 text-slate-300 p-5 rounded-2xl rounded-tl-sm leading-relaxed shadow-sm break-words prose prose-invert prose-p:my-1 prose-img:rounded-xl prose-img:max-h-96"
                        dangerouslySetInnerHTML={{ __html: note.content }}
                      />
                      
                      {/* Reactions */}
                      <div className="flex items-center gap-2 mt-1">
                        {['👍', '❤️', '😂', '👏'].map(emoji => {
                          const count = reactionCounts[emoji] || 0;
                          const hasReacted = myReactions.has(emoji);
                          return (
                            <button 
                              key={emoji}
                              onClick={() => handleReaction(note.id, emoji)}
                              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border transition ${
                                hasReacted 
                                  ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-300" 
                                  : "bg-slate-900 border-white/5 text-slate-400 hover:bg-slate-800"
                              }`}
                            >
                              <span>{emoji}</span>
                              {count > 0 && <span>{count}</span>}
                            </button>
                          );
                        })}
                      </div>

                      {/* Comments Section */}
                      <div className="mt-3 pl-4 border-l-2 border-white/5 flex flex-col gap-3">
                        {(note.comments || []).map((c: any) => (
                          <div key={c.id} className="flex gap-2.5 items-start">
                            <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[0.55rem] font-bold text-white shrink-0">
                              {(c.authorName || "U").substring(0, 2).toUpperCase()}
                            </div>
                            <div className="bg-slate-900 border border-white/5 px-3 py-2 rounded-xl rounded-tl-sm flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[0.65rem] font-bold text-slate-300">{c.authorName}</span>
                                <span className="text-[0.6rem] text-slate-500 font-mono">
                                  {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <div className="text-xs text-slate-400">{c.content}</div>
                            </div>
                          </div>
                        ))}

                        <div className="flex items-center gap-2 mt-1">
                          <input 
                            type="text" 
                            value={commentText[note.id] || ""}
                            onChange={(e) => setCommentText(prev => ({ ...prev, [note.id]: e.target.value }))}
                            placeholder="Napisz komentarz..."
                            className="flex-1 bg-slate-950 border border-white/5 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500/50 transition-colors"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handlePostComment(note.id);
                            }}
                          />
                          <button 
                            onClick={() => handlePostComment(note.id)}
                            disabled={!commentText[note.id]?.trim()}
                            className="p-1.5 bg-indigo-600/20 text-indigo-400 rounded-lg disabled:opacity-50 hover:bg-indigo-600/40 transition"
                          >
                            <Send size={14} className="ml-0.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </Card>
      </div>

      {/* Note Editor Modal */}
      <AnimatePresence>
        {isNoteModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[9998]"
              onClick={() => setIsNoteModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-4xl bg-slate-900 border border-white/10 rounded-2xl shadow-2xl z-[9999] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-5 border-b border-white/10 flex items-center justify-between bg-slate-950/50">
                <h3 className="text-lg font-black text-white flex items-center gap-2">
                  <Edit2 size={18} className="text-cyan-400" />
                  {editingNoteId ? "Edytuj notatkę" : "Dodaj nową notatkę"}
                </h3>
                <button 
                  onClick={() => setIsNoteModalOpen(false)}
                  className="p-2 text-slate-400 hover:text-white rounded-full hover:bg-white/5 transition"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto flex-1 bg-[#0b1329]">
                <div className="mb-4 text-sm text-slate-400">
                  Użyj edytora poniżej, aby sformatować tekst, dodać listy, cytaty, a nawet wkleić link do obrazka.
                </div>
                <RichTextEditor 
                  content={noteContent} 
                  onChange={(html) => setNoteContent(html)} 
                />
              </div>

              <div className="p-5 border-t border-white/10 bg-slate-950/80 flex items-center justify-end gap-3">
                <button
                  onClick={() => setIsNoteModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl font-bold text-sm text-slate-300 hover:bg-white/5 transition"
                >
                  Anuluj
                </button>
                <button
                  onClick={handleSaveNote}
                  disabled={loading || !noteContent.trim() || noteContent === "<p></p>"}
                  className="px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl transition shadow-[0_0_15px_rgba(6,182,212,0.4)] disabled:opacity-50 flex items-center gap-2"
                >
                  <Send size={16} />
                  {editingNoteId ? "Zapisz zmiany" : "Opublikuj notatkę"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
