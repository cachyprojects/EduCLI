import { Router, Response } from "express";
import { db } from "../db/index.js";
import { users, classes } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";
import bcrypt from "bcryptjs";

const router = Router();

// GET all users (admin)
router.get("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const allUsers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        classId: users.classId,
        permissions: users.permissions,
        initials: users.initials,
      })
      .from(users);

    res.json(allUsers);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania użytkowników" });
  }
});

// GET students for class
router.get("/class/:classId/students", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const classId = parseInt(req.params.classId as string);
    const students = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        classId: users.classId,
        initials: users.initials,
      })
      .from(users)
      .where(eq(users.classId, classId));

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania listy uczniów" });
  }
});

// GET teachers
router.get("/teachers", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const teachers = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        initials: users.initials,
      })
      .from(users)
      .where(eq(users.role, "teacher"));

    res.json(teachers);
  } catch (error) {
    res.status(500).json({ error: "Błąd pobierania nauczycieli" });
  }
});

// POST create user (admin)
router.post("/", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const { name, email, password, role, classId, permissions } = req.body;
    const passwordHash = await bcrypt.hash(password || "educli123", 10);
    const initials = name ? name.split(" ").map((n: string) => n[0]).join("").toUpperCase() : "US";

    const inserted = await db.insert(users).values({
      name,
      email,
      passwordHash,
      role: role || "student",
      classId: classId || null,
      permissions: permissions ? JSON.stringify(permissions) : null,
      initials,
    }).returning();

    res.json(inserted[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd tworzenia użytkownika" });
  }
});

// PUT update permissions/role (admin)
router.put("/:id/permissions", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const userId = parseInt(req.params.id as string);
    const { role, permissions } = req.body;

    const updated = await db.update(users).set({
      role: role as any,
      permissions: permissions ? JSON.stringify(permissions) : null,
    }).where(eq(users.id, userId)).returning();

    res.json(updated[0]);
  } catch (error) {
    res.status(500).json({ error: "Błąd aktualizacji uprawnień" });
  }
});

// DELETE user (admin)
router.delete("/:id", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (req.user?.role !== "admin") {
      res.status(403).json({ error: "Brak uprawnień" });
      return;
    }

    const id = parseInt(req.params.id as string);
    await db.delete(users).where(eq(users.id, id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: "Błąd usuwania użytkownika" });
  }
});

export default router;
