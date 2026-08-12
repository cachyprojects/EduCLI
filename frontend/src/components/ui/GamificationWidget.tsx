"use client";

import React, { useEffect, useState } from "react";
import Card from "@/components/ui/Card";
import {
  Trophy,
  Star,
  ShieldCheck,
  Flame,
  Award,
  Clock,
  Sparkles,
  BookOpen,
  Terminal,
  Crown,
  Lock,
  CheckCircle2,
  X,
  Zap,
  Info,
  ChevronDown,
  ChevronUp,
  Target,
  Brain,
  Rocket
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { getUserGamificationData, AchievementItem } from "@/actions/gamification";

const ICON_MAP: Record<string, any> = {
  first_5: Star,
  first_6: Crown,
  grade_master: Star,
  grade_veteran: ShieldCheck,
  grade_legend: Crown,
  study_streak: Flame,
  study_marathon: Sparkles,
  academic_weapon: Target,
  genius_mind: Brain,
  first_day: BookOpen,
  perfect_attendance: ShieldCheck,
  iron_attendance: ShieldCheck,
  always_there: Flame,
  homework_beginner: BookOpen,
  homework_pro: Award,
  homework_master: Trophy,
  first_study: BookOpen,
  night_owl: Clock,
  focus_master: Target,
  time_bender: Clock,
  model_student: Sparkles,
  angelic_behavior: Sparkles,
  app_explorer: Zap,
  adept_level: Rocket,
  legendary_level: Zap,
  mythic_level: Crown,
};

type FilterType = "all" | "unlocked" | "locked" | "oceny" | "frekwencja" | "nauka" | "aktywnosc";

export default function GamificationWidget({ userId }: { userId?: number }) {
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<FilterType>("all");
  const [selectedAch, setSelectedAch] = useState<AchievementItem | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  const [data, setData] = useState<{
    xp: number;
    level: number;
    levelXP: number;
    nextLevelXP: number;
    levelProgressPercent: number;
    unlockedKeys: string[];
    gradeCount: number;
    highGradeCount: number;
    attendancePercent: number;
    studyMinutes: number;
    achievements: AchievementItem[];
  }>({
    xp: 0,
    level: 1,
    levelXP: 0,
    nextLevelXP: 250,
    levelProgressPercent: 0,
    unlockedKeys: [],
    gradeCount: 0,
    highGradeCount: 0,
    attendancePercent: 100,
    studyMinutes: 0,
    achievements: [],
  });

  const fetchData = () => {
    if (userId) {
      setLoading(true);
      getUserGamificationData(userId)
        .then((res) => {
          setData(res);
        })
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  };

  useEffect(() => {
    fetchData();
  }, [userId]);

  const levelTitles: Record<number, string> = {
    1: "Początkujący Uczeń",
    2: "Adept Wiedzy",
    3: "Pionier Klasowy",
    4: "Cyber-Uczeń",
    5: "Ekspert EduCLI",
    6: "Mistrz Kodowania",
    7: "Wirtualny Legenda",
  };

  const levelTitle = levelTitles[data.level] || `Legenda Poziom ${data.level}`;

  const triggerConfetti = () => {
    confetti({
      particleCount: 75,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#6366f1", "#06b6d4", "#10b981", "#f59e0b", "#ec4899"],
    });
  };

  const handleAchClick = (ach: AchievementItem) => {
    setSelectedAch(ach);
    if (ach.unlocked) {
      triggerConfetti();
    }
  };

  const filteredAchievements = data.achievements.filter((ach) => {
    if (filter === "unlocked") return ach.unlocked;
    if (filter === "locked") return !ach.unlocked;
    if (filter === "oceny") return ach.category === "oceny";
    if (filter === "frekwencja") return ach.category === "frekwencja";
    if (filter === "nauka") return ach.category === "nauka";
    if (filter === "aktywnosc") return ach.category === "aktywnosc";
    return true;
  });

  const displayedAchievements = isExpanded ? filteredAchievements : filteredAchievements.slice(0, 4);

  const unlockedCount = data.achievements.filter((a) => a.unlocked).length;

  return (
    <Card className="wow-card p-6 border border-indigo-500/30 relative overflow-hidden" delay={0.08}>
      <div className="wow-glow" />

      {/* Header with Level Badge */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-indigo-600 via-cyan-500 to-emerald-400 flex items-center justify-center text-white shadow-lg shadow-indigo-500/30">
            <Trophy size={22} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Poziom {data.level}
              </span>
              <span className="px-2 py-0.5 text-[0.68rem] font-bold text-amber-300 bg-amber-950/60 border border-amber-500/30 rounded-full shadow-sm">
                {levelTitle}
              </span>
            </div>
            <h2 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
              Osiągnięcia & Realne XP
              <span className="text-xs font-mono font-normal text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/20">
                {unlockedCount}/{data.achievements.length} Odblokowane
              </span>
            </h2>
          </div>
        </div>

        <div className="text-right">
          <div className="flex items-center justify-end gap-1 text-indigo-300 font-mono font-extrabold text-base">
            <Zap size={16} className="text-amber-400 fill-amber-400" />
            <span>{data.xp} XP</span>
          </div>
          <p className="text-[0.75rem] text-slate-400 font-mono">
            {data.levelXP} / {data.nextLevelXP} XP do Lvl {data.level + 1}
          </p>
        </div>
      </div>

      {/* XP Progress Bar */}
      <div className="mb-5">
        <div className="w-full h-3.5 bg-slate-950/80 rounded-full overflow-hidden border border-white/10 p-0.5 relative shadow-inner">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${data.levelProgressPercent}%` }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 shadow-md shadow-cyan-500/50"
          />
        </div>
        <div className="flex justify-between text-[0.7rem] font-mono text-slate-400 mt-1.5">
          <span>Lvl {data.level}</span>
          <span className="text-cyan-400 font-bold">{data.levelProgressPercent}% do Lvl {data.level + 1}</span>
          <span>Lvl {data.level + 1}</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 mb-4 overflow-x-auto pb-1 scrollbar-none">
        {[
          { id: "all", label: "Wszystkie" },
          { id: "unlocked", label: `Odblokowane (${unlockedCount})` },
          { id: "locked", label: "W trakcie" },
          { id: "oceny", label: "Oceny" },
          { id: "frekwencja", label: "Frekwencja" },
          { id: "nauka", label: "Nauka" },
          { id: "aktywnosc", label: "Aktywność" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setFilter(t.id as FilterType)}
            className={`px-2.5 py-1 text-[0.72rem] font-mono rounded-lg border transition-all whitespace-nowrap ${
              filter === t.id
                ? "bg-indigo-600/30 text-cyan-300 border-cyan-500/50 shadow-sm"
                : "bg-slate-900/50 text-slate-400 border-white/5 hover:bg-slate-800/60 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Achievements Grid */}
      {loading ? (
        <div className="py-8 text-center text-slate-400 font-mono text-xs animate-pulse">
          Ładowanie osiągnięć z bazy danych...
        </div>
      ) : filteredAchievements.length === 0 ? (
        <div className="py-8 text-center text-slate-400 font-mono text-xs border border-dashed border-white/10 rounded-xl">
          Brak osiągnięć w wybranej kategorii.
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayedAchievements.map((ach) => {
              const IconComp = ICON_MAP[ach.id] || Award;
              return (
                <motion.div
                  key={ach.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => handleAchClick(ach)}
                  className={`p-3.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer relative overflow-hidden group ${
                    ach.unlocked
                      ? "bg-slate-900/80 border-cyan-500/30 hover:border-cyan-400 shadow-sm shadow-cyan-950"
                      : "bg-slate-950/40 border-white/5 opacity-70 hover:opacity-90 hover:border-white/20"
                  }`}
                >
                  {/* Background glow on hover */}
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 via-cyan-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

                  <div className={`p-2 rounded-lg border ${ach.color} flex-shrink-0 relative`}>
                    <IconComp size={18} />
                    {!ach.unlocked && (
                      <div className="absolute -bottom-1 -right-1 p-0.5 bg-slate-900 rounded-full border border-slate-700 text-slate-400">
                        <Lock size={10} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1 relative">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-white truncate group-hover:text-cyan-300 transition-colors">
                        {ach.title}
                      </h4>
                      {ach.unlocked ? (
                        <span className="text-[0.65rem] text-emerald-400 font-mono font-bold flex items-center gap-0.5">
                          <CheckCircle2 size={10} />
                          ODBLOKOWANE
                        </span>
                      ) : (
                        <span className="text-[0.65rem] text-amber-400 font-mono font-semibold">
                          +{ach.xpReward} XP
                        </span>
                      )}
                    </div>

                    <p className="text-[0.72rem] text-slate-400 line-clamp-1 mt-0.5">
                      {ach.desc}
                    </p>

                    {/* Progress Bar inside Item */}
                    <div className="mt-2">
                      <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            ach.unlocked
                              ? "bg-gradient-to-r from-emerald-400 to-cyan-400"
                              : "bg-gradient-to-r from-indigo-500 to-cyan-500"
                          }`}
                          style={{ width: `${ach.percentage}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[0.65rem] font-mono text-cyan-400 mt-1">
                        <span>{ach.progress}</span>
                        <span>{ach.percentage}%</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          
          {filteredAchievements.length > 4 && (
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="mt-2 py-2 flex items-center justify-center gap-2 text-xs font-mono text-cyan-400 bg-cyan-950/30 hover:bg-cyan-900/40 border border-cyan-500/20 rounded-xl transition-colors"
            >
              {isExpanded ? (
                <>Zwiń listę osiągnięć <ChevronUp size={14} /></>
              ) : (
                <>Pokaż resztę ({filteredAchievements.length - 4} więcej) <ChevronDown size={14} /></>
              )}
            </button>
          )}
        </div>
      )}

      {/* Achievement Detail Modal */}
      <AnimatePresence>
        {selectedAch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-slate-900 border border-cyan-500/40 p-6 rounded-2xl max-w-md w-full shadow-2xl relative text-white"
            >
              <button
                onClick={() => setSelectedAch(null)}
                className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
              >
                <X size={18} />
              </button>

              <div className="flex items-center gap-4 mb-4">
                <div className={`p-4 rounded-xl border ${selectedAch.color} flex-shrink-0`}>
                  {React.createElement(ICON_MAP[selectedAch.id] || Award, { size: 32 })}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[0.68rem] font-mono uppercase font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-500/30">
                      {selectedAch.category}
                    </span>
                    <span className="text-[0.68rem] font-mono font-bold text-amber-300 bg-amber-950 px-2 py-0.5 rounded border border-amber-500/30">
                      +{selectedAch.xpReward} XP
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-white mt-1">{selectedAch.title}</h3>
                </div>
              </div>

              <p className="text-sm text-slate-300 mb-5 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-white/5">
                {selectedAch.desc}
              </p>

              {/* Status and Progress */}
              <div className="space-y-3 mb-6 font-mono text-xs">
                <div className="flex justify-between items-center bg-slate-950/80 p-2.5 rounded-lg border border-white/5">
                  <span className="text-slate-400">Status odznaki:</span>
                  {selectedAch.unlocked ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <CheckCircle2 size={14} /> ODBLOKOWANO
                    </span>
                  ) : (
                    <span className="text-amber-400 font-bold flex items-center gap-1">
                      <Lock size={14} /> W TRAKCIE
                    </span>
                  )}
                </div>

                {selectedAch.unlockedAt && (
                  <div className="flex justify-between items-center bg-slate-950/80 p-2.5 rounded-lg border border-white/5">
                    <span className="text-slate-400">Data odblokowania:</span>
                    <span className="text-cyan-300">
                      {new Date(selectedAch.unlockedAt).toLocaleDateString("pl-PL", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                )}

                <div className="bg-slate-950/80 p-3 rounded-lg border border-white/5">
                  <div className="flex justify-between text-slate-300 mb-1.5">
                    <span>Postęp wymagania:</span>
                    <span className="text-cyan-400 font-bold">{selectedAch.progress}</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 rounded-full"
                      style={{ width: `${selectedAch.percentage}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                {selectedAch.unlocked && (
                  <button
                    onClick={triggerConfetti}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-white text-xs font-mono font-bold hover:brightness-110 transition-all shadow-md shadow-cyan-900/40"
                  >
                    🎉 Świętuj Sukces (Confetti)
                  </button>
                )}
                <button
                  onClick={() => setSelectedAch(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono hover:bg-slate-700 hover:text-white transition-colors"
                >
                  Zamknij
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </Card>
  );
}

