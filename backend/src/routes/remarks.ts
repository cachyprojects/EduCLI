import { Router, Response } from "express";
import { db } from "../db/index.js";
import { remarks, behaviorEvaluations, users } from "../db/schema.js";
import { eq, and } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/student/:studentId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = parseInt(req.params.studentId as string);
    const items = await db.select().from(remarks).where(eq(remarks.studentId, studentId));
    res.json(items);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania uwag" });
  }
});

router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { studentId, type, content, points } = req.body;
    const inserted = await db.insert(remarks).values({
      studentId,
      teacherId: req.user!.id,
      type,
      content,
      points: points || null,
      date: new Date().toISOString(),
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania uwagi" });
  }
});

router.put("/:id/void", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const remarkId = parseInt(req.params.id as string);
    const { reason } = req.body;

    const updated = await db.update(remarks).set({
      voidedBy: req.user!.id,
      voidReason: reason || "Unieważnienie przez wychowawcę/admina",
      voidedAt: new Date().toISOString(),
    }).where(eq(remarks.id, remarkId)).returning();

    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd unieważniania uwagi" });
  }
});

router.get("/evaluations/:studentId", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const studentId = parseInt(req.params.studentId as string);
    const evals = await db.select().from(behaviorEvaluations).where(eq(behaviorEvaluations.studentId, studentId));
    
    const evalMap: Record<string, string> = {};
    evals.forEach((e: any) => {
      evalMap[e.term] = e.grade;
    });

    res.json({
      midtermProposed: evalMap["srodroczna_prop"] || null,
      midtermFinal: evalMap["srodroczna"] || null,
      annualProposed: evalMap["roczna_prop"] || null,
      annualFinal: evalMap["roczna"] || null,
    });
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania ocen zachowania" });
  }
});

router.post("/evaluations", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role === "student") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { studentId, term, grade } = req.body;
    if (!studentId || !term || !grade) {
      res.status(400).json({ error: "Brak wymaganych parametrów" });
      return;
    }

    const existing = await db
      .select()
      .from(behaviorEvaluations)
      .where(and(eq(behaviorEvaluations.studentId, studentId), eq(behaviorEvaluations.term, term)));

    if (existing.length === 0) {
      const inserted = await db.insert(behaviorEvaluations).values({
        studentId,
        term,
        grade,
        updatedAt: new Date().toISOString(),
      }).returning();
      res.json(inserted[0]);
    } else {
      const updated = await db.update(behaviorEvaluations).set({
        grade,
        updatedAt: new Date().toISOString(),
      }).where(and(eq(behaviorEvaluations.studentId, studentId), eq(behaviorEvaluations.term, term))).returning();
      res.json(updated[0]);
    }
  } catch (error) {
    res.status(500).json({ error: "Błąd zapisywania oceny zachowania" });
  }
});

export default router;
