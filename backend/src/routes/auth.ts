import { Router, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../db/index.js";
import { users } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { JWT_SECRET, authenticateToken, AuthenticatedRequest } from "../middleware/auth.js";

const router = Router();

router.post("/login", async (req, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Podaj email i hasło" });
      return;
    }

    const userRecords = await db.select().from(users).where(eq(users.email, email));
    const user = userRecords[0];

    if (!user) {
      res.status(401).json({ error: "Nieprawidłowy email lub hasło" });
      return;
    }

    const passwordsMatch = await bcrypt.compare(password, user.password);
    if (!passwordsMatch) {
      res.status(401).json({ error: "Nieprawidłowy email lub hasło" });
      return;
    }

    let perms: string[] = [];
    try {
      if (user.permissions) perms = JSON.parse(user.permissions);
    } catch (e) {}

    const payload = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role || "student",
      classId: user.classId,
      permissions: perms,
      avatarBase64: user.avatarBase64,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });

    res.json({ token, user: payload });
  } catch (error: any) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Błąd serwera podczas logowania" });
  }
});

router.get("/me", authenticateToken, (req: AuthenticatedRequest, res: Response) => {
  res.json({ user: req.user });
});

export default router;
