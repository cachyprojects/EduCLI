import { Router, Response } from "express";
import { db } from "../db/index.js";
import { messages, users } from "../db/schema.js";
import { eq, or, and } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/user/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.userId as string);
    const userMessages = await db
      .select({
        id: messages.id,
        senderId: messages.senderId,
        receiverId: messages.receiverId,
        subject: messages.subject,
        content: messages.content,
        parentId: messages.parentId,
        isRead: messages.isRead,
        createdAt: messages.createdAt,
        senderName: users.name,
      })
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(or(eq(messages.senderId, userId), eq(messages.receiverId, userId)));

    res.json(userMessages);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania wiadomości" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { receiverId, subject, content, parentId } = req.body;
    const inserted = await db.insert(messages).values({
      senderId: req.user!.id,
      receiverId,
      subject: subject || null,
      content,
      parentId: parentId || null,
      isRead: 0,
      createdAt: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd wysyłania wiadomości" });
  }
});

export default router;
