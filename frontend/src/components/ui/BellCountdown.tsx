"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface LessonTime {
  lessonNumber: number;
  startTime: string;
  endTime?: string;
  subjectName?: string;
}

export default function BellCountdown({
  activeLesson,
  nextLesson
}: {
  activeLesson: LessonTime | null;
  nextLesson: LessonTime | null;
}) {
  const [timeLeft, setTimeLeft] = useState<string>("");
  const [percentLeft, setPercentLeft] = useState<number>(100);

  useEffect(() => {
    if (!activeLesson && !nextLesson) return;

    const parseTime = (timeStr: string) => {
      const [h, m] = timeStr.split(":").map(Number);
      const now = new Date();
      now.setHours(h, m, 0, 0);
      return now.getTime();
    };

    const updateCountdown = () => {
      const nowTime = new Date().getTime();
      let targetTime = 0;
      let startTime = 0;

      if (activeLesson && activeLesson.endTime) {
        targetTime = parseTime(activeLesson.endTime);
        startTime = parseTime(activeLesson.startTime);
      } else if (nextLesson) {
        targetTime = parseTime(nextLesson.startTime);
        startTime = nowTime - 1000 * 60 * 10; // default 10min break window
      }

      const diff = targetTime - nowTime;
      const total = targetTime - startTime;

      if (total > 0 && diff > 0) {
        const pct = Math.min(100, Math.max(0, (diff / total) * 100));
        setPercentLeft(pct);
      }

      if (diff <= 0) {
        setTimeout(() => window.location.reload(), 2000);
        setTimeLeft("00:00");
        setPercentLeft(0);
        return;
      }

      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft(`${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, [activeLesson, nextLesson]);

  if (!activeLesson && !nextLesson) return null;

  // SVG Circular Ring parameters
  const strokeWidth = 3;
  const radius = 12;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentLeft / 100) * circumference;

  if (activeLesson) {
    return (
      <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-emerald-950/40 border border-emerald-500/30 rounded-full text-xs font-bold text-emerald-400 shadow-md backdrop-blur-md">
        <div className="relative w-7 h-7 flex items-center justify-center">
          <svg className="w-7 h-7 transform -rotate-90">
            <circle
              cx="14"
              cy="14"
              r={radius}
              stroke="rgba(34, 197, 94, 0.2)"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            <circle
              cx="14"
              cy="14"
              r={radius}
              stroke="#4ade80"
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              className="transition-all duration-1000"
            />
          </svg>
          <Clock size={11} className="absolute text-emerald-400" />
        </div>
        <span>
          Teraz: <strong className="text-white">{activeLesson.subjectName}</strong> · Koniec za{" "}
          <span className="font-mono text-emerald-300">{timeLeft}</span>
        </span>
      </div>
    );
  }

  if (nextLesson) {
    return (
      <div className="inline-flex items-center gap-2.5 px-3 py-1.5 bg-indigo-950/40 border border-indigo-500/30 rounded-full text-xs font-semibold text-indigo-300 shadow-md backdrop-blur-md">
        <Clock size={14} className="text-cyan-400" />
        <span>
          Następna: <strong className="text-white">{nextLesson.subjectName}</strong> o {nextLesson.startTime}{" "}
          {timeLeft && <span className="font-mono text-cyan-300">(za {timeLeft})</span>}
        </span>
      </div>
    );
  }

  return null;
}
