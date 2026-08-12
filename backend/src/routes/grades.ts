import { Router, Response } from "express";
import { db } from "../db/index.js";
import { grades, gradeColumns, subjects, users, classes } from "../db/schema.js";
import { eq, and } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

// GET grades for student
router.get("/student/:studentId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = parseInt(req.params.studentId as string);
    const userGrades = await db
      .select({
        id: grades.id,
        studentId: grades.studentId,
        columnId: grades.columnId,
        value: grades.value,
        date: grades.date,
        columnName: gradeColumns.name,
        columnWeight: gradeColumns.weight,
        columnCategory: gradeColumns.category,
        subjectId: gradeColumns.subjectId,
      })
      .from(grades)
      .innerJoin(gradeColumns, eq(grades.columnId, gradeColumns.id))
      .where(eq(grades.studentId, studentId));

    res.json(userGrades);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania ocen" });
  }
});

// POST grade column (teachers/admin)
router.post("/column", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { subjectId, classId, name, description, weight, date, category } = req.body;
    const result = await db.insert(gradeColumns).values({
      subjectId,
      classId,
      name,
      description: description || null,
      weight: weight || 1,
      date: date || new Date().toISOString(),
      category: category || "inne",
    }).returning();

    res.json(result[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania kolumny ocen" });
  }
});

// DELETE grade column
router.delete("/column/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const id = parseInt(req.params.id as string);
    await db.delete(grades).where(eq(grades.columnId, id));
    await db.delete(gradeColumns).where(eq(gradeColumns.id, id));

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania kolumny ocen" });
  }
});

// POST insert/update grade for student
router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { studentId, columnId, value, date } = req.body;
    
    const existing = await db
      .select()
      .from(grades)
      .where(and(eq(grades.studentId, studentId), eq(grades.columnId, columnId)));

    if (existing.length > 0) {
      const updated = await db
        .update(grades)
        .set({ value, date: date || new Date().toISOString() })
        .where(eq(grades.id, existing[0].id))
        .returning();
      res.json(updated[0]);
    } else {
      const inserted = await db
        .insert(grades)
        .values({
          studentId,
          columnId,
          value,
          date: date || new Date().toISOString(),
        })
        .returning();
      res.json(inserted[0]);
    }
  } catch (error) {
    res.status(500).json({ error: "Błąd wstawiania oceny" });
  }
});

export default router;
