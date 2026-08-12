import { Router, Response } from "express";
import { db } from "../db/index.js";
import { attendance } from "../db/schema.js";
import { eq, and } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/student/:studentId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = parseInt(req.params.studentId as string);
    const records = await db.select().from(attendance).where(eq(attendance.studentId, studentId));
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania frekwencji" });
  }
});

router.post("/upsert", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { studentId, subjectId, status, date } = req.body;

    const existing = await db.select().from(attendance).where(and(
      eq(attendance.studentId, studentId),
      eq(attendance.subjectId, subjectId),
      eq(attendance.date, date)
    ));

    if (existing.length > 0) {
      const updated = await db.update(attendance).set({ status: status as any }).where(eq(attendance.id, existing[0].id)).returning();
      res.json(updated[0]);
    } else {
      const inserted = await db.insert(attendance).values({
        studentId,
        subjectId,
        status: status as any,
        date,
      }).returning();
      res.json(inserted[0]);
    }
  } catch (error) {
    res.status(500).json({ error: "Błąd zapisywania frekwencji" });
  }
});

export default router;
