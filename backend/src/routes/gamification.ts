import { Router, Response } from "express";
import { db } from "../db/index.js";
import { attendance, grades, homework, remarks, studySessions, userAchievements, users } from "../db/schema.js";
import { eq, and } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/user/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    let userId = parseInt(req.params.userId as string);
    if (isNaN(userId)) {
      userId = req.user?.id || 3;
    }

    const userList = await db.select().from(users).where(eq(users.id, userId));
    const user = userList[0];
    const classId = user?.classId;

    const userGrades = await db.select().from(grades).where(eq(grades.studentId, userId));
    let gradeXp = 0;
    let grade5Count = 0;
    let grade6Count = 0;

    userGrades.forEach((g: any) => {
      const val = parseFloat(g.value);
      if (!isNaN(val)) {
        if (val === 6) { gradeXp += 120; grade6Count++; }
        else if (val === 5) { gradeXp += 80; grade5Count++; }
        else if (val === 4) { gradeXp += 40; }
        else if (val === 3) { gradeXp += 20; }
        else if (val === 2) { gradeXp += 5; }
      }
    });

    const userAttendance = await db.select().from(attendance).where(eq(attendance.studentId, userId));
    const presenceKeywords = ["obecnosc", "obecnosc_szkolna", "spoznienie", "spoznienie_usprawiedliwione"];
    const presentCount = userAttendance.filter((a: any) => presenceKeywords.includes(a.status)).length;
    const totalAttendance = userAttendance.filter((a: any) => a.status !== "zwolnienie").length;
    const attendancePercent = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 100;
    const attendanceXp = presentCount * 10;

    let homeworkCount = 0;
    if (classId) {
      const homeworkList = await db.select().from(homework).where(eq(homework.classId, classId));
      homeworkCount = homeworkList.length;
    }
    const homeworkXp = homeworkCount * 25;

    const userRemarks = await db.select().from(remarks).where(and(eq(remarks.studentId, userId), eq(remarks.type, "pozytywna")));
    const activePositiveRemarks = userRemarks.filter((r: any) => !r.voidedBy).length;
    const remarksXp = activePositiveRemarks * 50;

    const userStudy = await db.select().from(studySessions).where(eq(studySessions.userId, userId));
    const totalStudyMinutes = userStudy.reduce((acc: number, s: any) => acc + s.durationMinutes, 0);
    const studySessionCount = userStudy.length;
    const studyXp = totalStudyMinutes * 2 + studySessionCount * 25;

    const baseXP = 150;
    const xp = baseXP + gradeXp + attendanceXp + homeworkXp + remarksXp + studyXp;

    const xpPerLevel = 250;
    const level = Math.floor(xp / xpPerLevel) + 1;
    const levelXP = xp % xpPerLevel;
    const nextLevelXP = xpPerLevel;
    const levelProgressPercent = Math.min(100, Math.round((levelXP / nextLevelXP) * 100));

    const unlocked = await db.select().from(userAchievements).where(eq(userAchievements.userId, userId));
    const unlockedMap = new Map<string, string>();
    unlocked.forEach((u: any) => unlockedMap.set(u.achievementKey, u.unlockedAt));

    const highGrades = grade5Count + grade6Count;

    const achievementsDef: any[] = [
      {
        id: "first_5", title: "Pierwsza Piątka", desc: "Zdobądź swoją pierwszą ocenę bardzo dobrą (5)",
        category: "oceny", currentValue: grade5Count + grade6Count, targetValue: 1, condition: (grade5Count + grade6Count) >= 1, xpReward: 50, color: "text-amber-400 bg-amber-500/10 border-amber-500/30"
      },
      {
        id: "first_6", title: "Perfekcja", desc: "Zdobądź ocenę celującą (6)",
        category: "oceny", currentValue: grade6Count, targetValue: 1, condition: grade6Count >= 1, xpReward: 100, color: "text-yellow-400 bg-yellow-500/10 border-yellow-500/30"
      },
      {
        id: "grade_master", title: "Koneser Ocen", desc: "Uzyskaj co najmniej 5 bardzo dobrych lub celujących ocen (5 lub 6)",
        category: "oceny", currentValue: highGrades, targetValue: 5, condition: highGrades >= 5, xpReward: 150, color: "text-amber-500 bg-amber-600/10 border-amber-600/30"
      },
      {
        id: "grade_veteran", title: "Weteran Ocen", desc: "Uzyskaj 15 bardzo dobrych lub celujących ocen (5 lub 6)",
        category: "oceny", currentValue: highGrades, targetValue: 15, condition: highGrades >= 15, xpReward: 300, color: "text-orange-400 bg-orange-500/10 border-orange-500/30"
      },
      {
        id: "grade_legend", title: "Legenda Edukacji", desc: "Uzyskaj 30 bardzo dobrych lub celujących ocen (5 lub 6)",
        category: "oceny", currentValue: highGrades, targetValue: 30, condition: highGrades >= 30, xpReward: 600, color: "text-red-400 bg-red-500/10 border-red-500/30"
      },
      {
        id: "study_streak", title: "Początek Drogi", desc: "Uzyskaj co najmniej 5 ocen wpisanych w profilu",
        category: "oceny", currentValue: userGrades.length, targetValue: 5, condition: userGrades.length >= 5, xpReward: 50, color: "text-blue-400 bg-blue-500/10 border-blue-500/30"
      },
      {
        id: "study_marathon", title: "Maraton Naukowy", desc: "Uzyskaj 20 wpisanych ocen",
        category: "oceny", currentValue: userGrades.length, targetValue: 20, condition: userGrades.length >= 20, xpReward: 150, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30"
      },
      {
        id: "academic_weapon", title: "Akademicka Broń", desc: "Uzyskaj 5 celujących ocen (6)",
        category: "oceny", currentValue: grade6Count, targetValue: 5, condition: grade6Count >= 5, xpReward: 400, color: "text-yellow-300 bg-yellow-400/10 border-yellow-400/30"
      },
      {
        id: "genius_mind", title: "Umysł Geniusza", desc: "Uzyskaj 15 celujących ocen (6)",
        category: "oceny", currentValue: grade6Count, targetValue: 15, condition: grade6Count >= 15, xpReward: 1000, color: "text-amber-200 bg-amber-300/10 border-amber-300/30"
      },

      // Frekwencja
      {
        id: "first_day", title: "Pierwszy Dzień", desc: "Uzyskaj pierwszy wpis obecności",
        category: "frekwencja", currentValue: presentCount, targetValue: 1, condition: presentCount >= 1, xpReward: 30, color: "text-emerald-300 bg-emerald-400/10 border-emerald-400/30"
      },
      {
        id: "perfect_attendance", title: "Solidny Fundament", desc: "Utrzymaj frekwencję min. 90% (min. 10 wpisów)",
        category: "frekwencja", currentValue: attendancePercent, targetValue: 90, condition: totalAttendance >= 10 ? attendancePercent >= 90 : (totalAttendance > 0 && attendancePercent >= 90), xpReward: 150, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
      },
      {
        id: "iron_attendance", title: "Żelazna Dyscyplina", desc: "Utrzymaj frekwencję min. 95% przy minimum 30 wpisach",
        category: "frekwencja", currentValue: attendancePercent, targetValue: 95, condition: totalAttendance >= 30 ? attendancePercent >= 95 : false, xpReward: 300, color: "text-teal-400 bg-teal-500/10 border-teal-500/30"
      },
      {
        id: "always_there", title: "Zawsze Obecny", desc: "Zbierz 50 wpisów o obecności",
        category: "frekwencja", currentValue: presentCount, targetValue: 50, condition: presentCount >= 50, xpReward: 250, color: "text-green-400 bg-green-500/10 border-green-500/30"
      },

      // Nauka (Zadania / Hub)
      {
        id: "homework_beginner", title: "Pierwsze Zadanie", desc: "Otrzymaj lub wykonaj 1 zadanie domowe",
        category: "nauka", currentValue: homeworkCount, targetValue: 1, condition: homeworkCount >= 1, xpReward: 50, color: "text-indigo-300 bg-indigo-400/10 border-indigo-400/30"
      },
      {
        id: "homework_pro", title: "Pionier Zadań", desc: "Zrealizuj lub zalicz 5 zadań domowych",
        category: "nauka", currentValue: homeworkCount, targetValue: 5, condition: homeworkCount >= 5, xpReward: 120, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30"
      },
      {
        id: "homework_master", title: "Mistrz Zadań", desc: "Zrealizuj 15 zadań domowych",
        category: "nauka", currentValue: homeworkCount, targetValue: 15, condition: homeworkCount >= 15, xpReward: 300, color: "text-purple-400 bg-purple-500/10 border-purple-500/30"
      },
      {
        id: "first_study", title: "Rozpoczęcie Nauki", desc: "Zrealizuj pierwszą sesję w Pokoju Nauki",
        category: "nauka", currentValue: studySessionCount, targetValue: 1, condition: studySessionCount >= 1, xpReward: 50, color: "text-pink-300 bg-pink-400/10 border-pink-400/30"
      },
      {
        id: "night_owl", title: "Nocna Sowa", desc: "Zrealizuj 5 sesji nauki",
        category: "nauka", currentValue: studySessionCount, targetValue: 5, condition: studySessionCount >= 5, xpReward: 150, color: "text-pink-400 bg-pink-500/10 border-pink-500/30"
      },
      {
        id: "focus_master", title: "Mistrz Skupienia", desc: "Zrealizuj 20 sesji nauki",
        category: "nauka", currentValue: studySessionCount, targetValue: 20, condition: studySessionCount >= 20, xpReward: 350, color: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/30"
      },
      {
        id: "time_bender", title: "Władca Czasu", desc: "Spędź łącznie 500 minut w Pokoju Nauki",
        category: "nauka", currentValue: totalStudyMinutes, targetValue: 500, condition: totalStudyMinutes >= 500, xpReward: 500, color: "text-rose-400 bg-rose-500/10 border-rose-500/30"
      },

      // Aktywność
      {
        id: "model_student", title: "Wzorowa Postawa", desc: "Otrzymaj pierwszą pozytywną uwagę w dzienniku",
        category: "aktywnosc", currentValue: activePositiveRemarks, targetValue: 1, condition: activePositiveRemarks >= 1, xpReward: 100, color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30"
      },
      {
        id: "angelic_behavior", title: "Anielskie Zachowanie", desc: "Otrzymaj 5 pozytywnych uwag",
        category: "aktywnosc", currentValue: activePositiveRemarks, targetValue: 5, condition: activePositiveRemarks >= 5, xpReward: 300, color: "text-cyan-300 bg-cyan-400/10 border-cyan-400/30"
      },
      {
        id: "app_explorer", title: "Odkrywca", desc: "Zaloguj się i używaj aplikacji EduCLI",
        category: "aktywnosc", currentValue: 1, targetValue: 1, condition: true, xpReward: 100, color: "text-lime-400 bg-lime-500/10 border-lime-500/30"
      },
      {
        id: "adept_level", title: "Adept Systemu", desc: "Osiągnij 3 Poziom w systemie doświadczenia",
        category: "aktywnosc", currentValue: level, targetValue: 3, condition: level >= 3, xpReward: 150, color: "text-purple-300 bg-purple-400/10 border-purple-400/30"
      },
      {
        id: "legendary_level", title: "Legenda EduCLI", desc: "Osiągnij 10 Poziom w systemie doświadczenia",
        category: "aktywnosc", currentValue: level, targetValue: 10, condition: level >= 10, xpReward: 500, color: "text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/30"
      },
      {
        id: "mythic_level", title: "Mityczny Status", desc: "Osiągnij 25 Poziom w systemie doświadczenia",
        category: "aktywnosc", currentValue: level, targetValue: 25, condition: level >= 25, xpReward: 1500, color: "text-purple-500 bg-purple-600/10 border-purple-600/30"
      },
    ];

    const now = new Date().toISOString();
    for (const ach of achievementsDef) {
      if (ach.condition && !unlockedMap.has(ach.id)) {
        await db.insert(userAchievements).values({
          userId,
          achievementKey: ach.id,
          unlockedAt: now,
        });
        unlockedMap.set(ach.id, now);
      }
    }

    const achievements = achievementsDef.map((ach) => {
      const isUnlocked = unlockedMap.has(ach.id);
      const dateUnlocked = unlockedMap.get(ach.id);

      let pct = 0;
      if (isUnlocked) {
        pct = 100;
      } else {
        pct = Math.min(100, Math.round((ach.currentValue / ach.targetValue) * 100));
      }

      let progressStr = "";
      if (isUnlocked) {
        progressStr = "Odblokowano ✓";
      } else if (ach.id === "perfect_attendance") {
        progressStr = `${ach.currentValue}% / ${ach.targetValue}% obecności`;
      } else if (ach.id === "legendary_level") {
        progressStr = `${ach.currentValue} / ${ach.targetValue} XP`;
      } else {
        progressStr = `${Math.min(ach.currentValue, ach.targetValue)} / ${ach.targetValue}`;
      }

      return {
        id: ach.id,
        title: ach.title,
        desc: ach.desc,
        category: ach.category,
        unlocked: isUnlocked,
        unlockedAt: dateUnlocked,
        progress: progressStr,
        currentValue: ach.currentValue,
        targetValue: ach.targetValue,
        percentage: pct,
        xpReward: ach.xpReward,
        color: ach.color,
      };
    });

    res.json({
      xp,
      level,
      levelXP,
      nextLevelXP,
      levelProgressPercent,
      unlockedKeys: Array.from(unlockedMap.keys()),
      gradeCount: userGrades.length,
      highGradeCount: highGrades,
      attendancePercent,
      studyMinutes: totalStudyMinutes,
      achievements,
    });
  } catch (error) {
    console.error("Gamification API error:", error);
    res.status(500).json({ error: "Błąd serwera podczas pobierania danych grywalizacji" });
  }
});

router.post("/unlock", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId, achievementKey } = req.body;
    if (!userId || !achievementKey) {
      res.status(400).json({ error: "Brak zakodowanych parametrów" });
      return;
    }

    const existing = await db
      .select()
      .from(userAchievements)
      .where(and(eq(userAchievements.userId, userId), eq(userAchievements.achievementKey, achievementKey)));

    if (existing.length === 0) {
      await db.insert(userAchievements).values({
        userId,
        achievementKey,
        unlockedAt: new Date().toISOString(),
      });
      res.json({ success: true, unlocked: true });
    } else {
      res.json({ success: true, unlocked: false, message: "Już odblokowano" });
    }
  } catch (error) {
    res.status(500).json({ error: "Błąd odblokowywania odznaki" });
  }
});

export default router;
