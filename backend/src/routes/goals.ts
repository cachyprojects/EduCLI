import { Router, Response } from "express";
import { db } from "../db/index.js";
import { goals } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/user/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.userId as string);
    const list = await db.select().from(goals).where(eq(goals.userId, userId));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania celów" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subjectId, targetAvg } = req.body;
    const userId = req.user!.id;

    const inserted = await db.insert(goals).values({
      userId,
      subjectId,
      targetAvg: targetAvg || "4.50",
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd zapisywania celu" });
  }
});

export default router;
