import { Router, Response } from "express";
import { db } from "../db/index.js";
import { homework, subjects } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/class/:classId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const classId = parseInt(req.params.classId as string);
    const items = await db.select().from(homework).where(eq(homework.classId, classId));
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania zadań domowych" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { subjectId, classId, description, dueDate } = req.body;
    const inserted = await db.insert(homework).values({
      subjectId,
      classId,
      description,
      dueDate,
      dateAssigned: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania zadania domowego" });
  }
});

router.delete("/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const id = parseInt(req.params.id as string);
    await db.delete(homework).where(eq(homework.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania zadania" });
  }
});

export default router;
