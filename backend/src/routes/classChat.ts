import { Router, Response } from "express";
import { db } from "../db/index.js";
import { classMessages, users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/class/:classId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const classId = parseInt(req.params.classId as string);
    const messages = await db
      .select({
        id: classMessages.id,
        classId: classMessages.classId,
        senderId: classMessages.senderId,
        content: classMessages.content,
        createdAt: classMessages.createdAt,
        senderName: users.name,
        senderInitials: users.initials,
      })
      .from(classMessages)
      .innerJoin(users, eq(classMessages.senderId, users.id))
      .where(eq(classMessages.classId, classId));

    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania czatu klasowego" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { classId, content } = req.body;
    const inserted = await db.insert(classMessages).values({
      classId,
      senderId: req.user!.id,
      content,
      createdAt: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd wysyłania wiadomości czatu" });
  }
});

export default router;
