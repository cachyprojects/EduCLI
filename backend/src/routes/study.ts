import { Router, Response } from "express";
import { db } from "../db/index.js";
import { studySessions, studyNotes, studyPresence, noteComments, noteReactions, users } from "../db/schema.js";
import { eq, desc, and, sql, inArray } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/user/:userId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = parseInt(req.params.userId as string);
    const sessions = await db.select().from(studySessions).where(eq(studySessions.userId, userId));
    const totalMinutes = sessions.reduce((acc: number, s: any) => acc + s.durationMinutes, 0);

    res.json({
      totalMinutes,
      sessionCount: sessions.length,
      recentSessions: sessions.slice(-5),
    });
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania danych nauki" });
  }
});

router.post("/record", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { userId, durationMinutes, subjectName } = req.body;
    const inserted = await db.insert(studySessions).values({
      userId: userId || req.user!.id,
      durationMinutes: durationMinutes || 15,
      subjectName: subjectName || "Nauka Ogólna",
      createdAt: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd zapisywania sesji nauki" });
  }
});

router.get("/notes", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subjectName } = req.query;
    if (!subjectName || typeof subjectName !== "string") {
      res.status(400).json({ error: "Brak parametru subjectName" });
      return;
    }

    const notes = await db.select({
      id: studyNotes.id,
      content: studyNotes.content,
      createdAt: studyNotes.createdAt,
      updatedAt: studyNotes.updatedAt,
      authorId: studyNotes.authorId,
      authorName: users.name,
    })
      .from(studyNotes)
      .leftJoin(users, eq(studyNotes.authorId, users.id))
      .where(eq(studyNotes.subjectName, subjectName))
      .orderBy(desc(studyNotes.createdAt))
      .limit(30);

    if (notes.length === 0) {
      res.json([]);
      return;
    }

    const noteIds = notes.map((n: any) => n.id);

    const comments = await db.select({
      id: noteComments.id,
      noteId: noteComments.noteId,
      content: noteComments.content,
      createdAt: noteComments.createdAt,
      authorId: noteComments.authorId,
      authorName: users.name,
    })
      .from(noteComments)
      .leftJoin(users, eq(noteComments.authorId, users.id))
      .where(inArray(noteComments.noteId, noteIds));

    const reactions = await db.select({
      id: noteReactions.id,
      noteId: noteReactions.noteId,
      userId: noteReactions.userId,
      emoji: noteReactions.emoji,
      userName: users.name,
    })
      .from(noteReactions)
      .leftJoin(users, eq(noteReactions.userId, users.id))
      .where(inArray(noteReactions.noteId, noteIds));

    // Combine
    const result = notes.map((note: any) => ({
      ...note,
      comments: comments.filter((c: any) => c.noteId === note.id),
      reactions: reactions.filter((r: any) => r.noteId === note.id),
    }));

    res.json(result.reverse());
  } catch (error) {
    console.error("Error fetching notes:", error);
    res.status(500).json({ error: "Błąd pobierania notatek" });
  }
});

router.post("/notes", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subjectName, content } = req.body;
    if (!subjectName || !content) {
      res.status(400).json({ error: "Brak nazwy przedmiotu lub treści" });
      return;
    }

    const inserted = await db.insert(studyNotes).values({
      subjectName,
      content,
      authorId: req.user!.id,
      createdAt: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania notatki" });
  }
});

router.put("/notes/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const noteId = parseInt(req.params.id as string);
    const { content } = req.body;
    
    // check owner
    const existing = await db.select().from(studyNotes).where(eq(studyNotes.id, noteId));
    if (existing.length === 0 || existing[0].authorId !== req.user!.id) {
      res.status(403).json({ error: "Brak uprawnień do edycji" });
      return;
    }

    await db.update(studyNotes)
      .set({ content, updatedAt: new Date().toISOString() })
      .where(eq(studyNotes.id, noteId));

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd edycji notatki" });
  }
});

router.post("/notes/:id/comments", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const noteId = parseInt(req.params.id as string);
    const { content } = req.body;

    const inserted = await db.insert(noteComments).values({
      noteId,
      content,
      authorId: req.user!.id,
      createdAt: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania komentarza" });
  }
});

router.post("/notes/:id/reactions", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const noteId = parseInt(req.params.id as string);
    const { emoji } = req.body;
    const userId = req.user!.id;

    // Check if user already reacted with this emoji
    const existing = await db.select().from(noteReactions).where(
      and(
        eq(noteReactions.noteId, noteId),
        eq(noteReactions.userId, userId),
        eq(noteReactions.emoji, emoji)
      )
    );

    if (existing.length > 0) {
      // Toggle off
      await db.delete(noteReactions).where(eq(noteReactions.id, existing[0].id));
      res.json({ action: "removed" });
    } else {
      // Add reaction
      await db.insert(noteReactions).values({
        noteId,
        userId,
        emoji,
        createdAt: new Date().toISOString(),
      });
      res.json({ action: "added" });
    }
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania reakcji" });
  }
});

router.get("/active", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subjectName } = req.query;
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000).toISOString();
    
    let activeUsersQuery;
    if (subjectName) {
      activeUsersQuery = await db.select({ count: sql<number>`count(*)` })
        .from(studyPresence)
        .where(
          and(
            eq(studyPresence.subjectName, subjectName as string),
            sql`${studyPresence.lastPingAt} > ${twoMinutesAgo}`
          )
        );
    } else {
      activeUsersQuery = await db.select({ count: sql<number>`count(*)` })
        .from(studyPresence)
        .where(sql`${studyPresence.lastPingAt} > ${twoMinutesAgo}`);
    }

    const activeCount = Math.max(1, Number(activeUsersQuery[0]?.count || 0));
    res.json({ activeUsersCount: activeCount });
  } catch (error) {
    console.error("Error fetching active users:", error);
    res.json({ activeUsersCount: 1 });
  }
});

router.post("/ping", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { subjectName } = req.body;
    if (!subjectName) {
      res.status(400).json({ error: "Brak nazwy przedmiotu" });
      return;
    }

    const userId = req.user!.id;
    const now = new Date().toISOString();

    await db.insert(studyPresence)
      .values({ userId, subjectName, lastPingAt: now })
      .onConflictDoUpdate({
        target: studyPresence.userId,
        set: { subjectName, lastPingAt: now }
      });

    res.json({ success: true });
  } catch (error) {
    console.error("Error pinging study presence:", error);
    res.status(500).json({ error: "Błąd aktualizacji statusu" });
  }
});

export default router;

