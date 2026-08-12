import { Router, Response } from "express";
import { db } from "../db/index.js";
import { userSettings } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/user/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.userId as string);
    const existing = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    if (existing.length === 0) {
      res.json({
        userId,
        theme: "system",
        notifyGrades: 1,
        notifyExams: 1,
        notifyHomework: 1,
        notifyAttendance: 1,
        notifySchedule: 1,
        notifyMessages: 1,
        notifyRemarks: 1,
        accentColor: "emerald",
        soundsEnabled: 0,
        showBehaviorPoints: 1,
      });
    } else {
      res.json({
        showBehaviorPoints: 1,
        ...existing[0],
      });
    }
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania ustawień" });
  }
});

router.put("/user/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.userId as string);
    const body = req.body;

    const existing = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
    if (existing.length === 0) {
      const inserted = await db.insert(userSettings).values({
        userId,
        ...body,
      }).returning();
      res.json(inserted[0]);
    } else {
      const updated = await db.update(userSettings).set(body).where(eq(userSettings.userId, userId)).returning();
      res.json(updated[0]);
    }
  } catch (error) {
    res.status(500).json({ error: "Błąd aktualizacji ustawień" });
  }
});

export default router;
