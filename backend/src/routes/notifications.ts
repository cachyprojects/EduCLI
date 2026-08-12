import { Router, Response } from "express";
import { db } from "../db/index.js";
import { appNotifications } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/user/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.userId as string);
    const list = await db.select().from(appNotifications).where(eq(appNotifications.userId, userId));
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania powiadomień" });
  }
});

router.put("/:id/read", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = parseInt(req.params.id as string);
    await db.update(appNotifications).set({ isRead: 1 }).where(eq(appNotifications.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd oznaczania powiadomienia jako przeczytane" });
  }
});

export default router;
