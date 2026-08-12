import { Router, Response } from "express";
import { db } from "../db/index.js";
import { schedule, subjects, classes, users, bellTimes, scheduleChanges } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/class/:classId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const classId = parseInt(req.params.classId as string);
    const items = await db
      .select({
        id: schedule.id,
        dayOfWeek: schedule.dayOfWeek,
        lessonNumber: schedule.lessonNumber,
        room: schedule.room,
        topic: schedule.topic,
        subjectId: schedule.subjectId,
        subjectName: subjects.name,
        teacherId: schedule.teacherId,
        teacherName: users.name,
        teacherInitials: users.initials,
      })
      .from(schedule)
      .innerJoin(subjects, eq(schedule.subjectId, subjects.id))
      .innerJoin(users, eq(schedule.teacherId, users.id))
      .where(eq(schedule.classId, classId));

    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania planu lekcji" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { classId, subjectId, teacherId, dayOfWeek, lessonNumber, room } = req.body;
    const inserted = await db.insert(schedule).values({
      classId,
      subjectId,
      teacherId,
      dayOfWeek,
      lessonNumber,
      room,
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania planu lekcji" });
  }
});

router.delete("/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const id = parseInt(req.params.id as string);
    await db.delete(schedule).where(eq(schedule.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania wpisu planu" });
  }
});

// GET bells
router.get("/bells", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const bells = await db.select().from(bellTimes);
    res.json(bells);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania dzwonków" });
  }
});

// POST add bell time
router.post("/bells", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const { lessonNumber, startTime, endTime } = req.body;
    const inserted = await db.insert(bellTimes).values({
      lessonNumber: lessonNumber || 1,
      startTime,
      endTime,
    }).returning();
    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania dzwonka" });
  }
});

// PUT update bell time
router.put("/bells/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const id = parseInt(req.params.id as string);
    const { startTime, endTime, lessonNumber } = req.body;
    
    const updateData: any = {};
    if (startTime !== undefined) updateData.startTime = startTime;
    if (endTime !== undefined) updateData.endTime = endTime;
    if (lessonNumber !== undefined) updateData.lessonNumber = lessonNumber;

    const updated = await db.update(bellTimes).set(updateData).where(eq(bellTimes.id, id)).returning();
    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd edycji dzwonka" });
  }
});

// DELETE bell time
router.delete("/bells/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const id = parseInt(req.params.id as string);
    await db.delete(bellTimes).where(eq(bellTimes.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania dzwonka" });
  }
});

router.get("/changes", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const changes = await db.select().from(scheduleChanges);
    res.json(changes);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania zmian w planie" });
  }
});

export default router;
