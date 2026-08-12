"use server";

import { apiClient } from "@/lib/apiClient";

export interface AchievementItem {
  id: string;
  title: string;
  desc: string;
  category: "oceny" | "frekwencja" | "nauka" | "aktywnosc";
  unlocked: boolean;
  unlockedAt?: string;
  progress: string;
  currentValue: number;
  targetValue: number;
  percentage: number;
  xpReward: number;
  color: string;
}

export async function getUserGamificationData(userId: number) {
  try {
    return await apiClient(`/gamification/user/${userId}`);
  } catch (error) {
    console.error("Error fetching gamification data from API:", error);
    return {
      xp: 150,
      level: 1,
      levelXP: 150,
      nextLevelXP: 250,
      levelProgressPercent: 60,
      unlockedKeys: [],
      gradeCount: 0,
      highGradeCount: 0,
      attendancePercent: 100,
      studyMinutes: 0,
      achievements: [],
    };
  }
}

export async function unlockAchievement(userId: number, achievementKey: string) {
  try {
    return await apiClient("/gamification/unlock", {
      method: "POST",
      body: JSON.stringify({ userId, achievementKey }),
    });
  } catch (error) {
    console.error("Error unlocking achievement via API:", error);
    return { success: false };
  }
}


