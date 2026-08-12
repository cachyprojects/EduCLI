import { Router, Response } from "express";
import { db } from "../db/index.js";
import { exams } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/class/:classId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const classId = parseInt(req.params.classId as string);
    const items = await db.select().from(exams).where(eq(exams.classId, classId));
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania sprawdzianów" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { subjectId, classId, category, description, date } = req.body;
    const inserted = await db.insert(exams).values({
      subjectId,
      classId,
      category: category || "Sprawdzian",
      description,
      date,
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania sprawdzianu" });
  }
});

router.delete("/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const id = parseInt(req.params.id as string);
    await db.delete(exams).where(eq(exams.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania sprawdzianu" });
  }
});

export default router;
