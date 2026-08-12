import { Router, Response } from "express";
import { db } from "../db/index.js";
import { classes, subjects, holidays } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.get("/classes", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = await db.select().from(classes);
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania klas" });
  }
});

router.post("/classes", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const { name } = req.body;
    const inserted = await db.insert(classes).values({ name }).returning();
    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd tworzenia klasy" });
  }
});

router.delete("/classes/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const id = parseInt(req.params.id as string);
    await db.delete(classes).where(eq(classes.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania klasy" });
  }
});

router.get("/subjects", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = await db.select().from(subjects);
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania przedmiotów" });
  }
});

router.post("/subjects", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const { name } = req.body;
    const inserted = await db.insert(subjects).values({ name }).returning();
    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd tworzenia przedmiotu" });
  }
});

router.delete("/subjects/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const id = parseInt(req.params.id as string);
    await db.delete(subjects).where(eq(subjects.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania przedmiotu" });
  }
});

router.get("/holidays", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const list = await db.select().from(holidays);
    res.json(list);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania dni wolnych" });
  }
});

router.post("/holidays", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const { date, name } = req.body;
    const inserted = await db.insert(holidays).values({ date, name }).returning();
    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd dodawania dnia wolnego" });
  }
});

router.delete("/holidays/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }
    const id = parseInt(req.params.id as string);
    await db.delete(holidays).where(eq(holidays.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania dnia wolnego" });
  }
});

export default router;
