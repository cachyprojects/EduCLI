import { Router, Response } from "express";
import { db } from "../db/index.js";
import { announcements, users } from "../db/schema.js";
import { eq, or, isNull } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const classId = req.user?.classId;
    let list;
    if (classId) {
      list = await db
        .select()
        .from(announcements)
        .where(or(isNull(announcements.classId), eq(announcements.classId, classId)));
    } else {
      list = await db.select().from(announcements);
    }
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania ogłoszeń" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { title, content, classId } = req.body;
    const inserted = await db.insert(announcements).values({
      title,
      content,
      authorId: req.user!.id,
      classId: classId || null,
      createdAt: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania ogłoszenia" });
  }
});

router.delete("/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const id = parseInt(req.params.id as string);
    await db.delete(announcements).where(eq(announcements.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania ogłoszenia" });
  }
});

export default router;
