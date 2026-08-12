import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRouter from "./routes/auth.js";
import gamificationRouter from "./routes/gamification.js";
import gradesRouter from "./routes/grades.js";
import attendanceRouter from "./routes/attendance.js";
import scheduleRouter from "./routes/schedule.js";
import homeworkRouter from "./routes/homework.js";
import examsRouter from "./routes/exams.js";
import remarksRouter from "./routes/remarks.js";
import studyRouter from "./routes/study.js";
import messagesRouter from "./routes/messages.js";
import announcementsRouter from "./routes/announcements.js";
import notificationsRouter from "./routes/notifications.js";
import goalsRouter from "./routes/goals.js";
import classChatRouter from "./routes/classChat.js";
import settingsRouter from "./routes/settings.js";
import usersRouter from "./routes/users.js";
import adminRouter from "./routes/admin.js";
import schoolRouter from "./routes/school.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

// Enable CORS for cross-origin requests from Frontend (e.g. localhost:3000 or PWA)
app.use(cors({
  origin: true,
  credentials: true,
}));

app.use(express.json({ limit: "10mb" }));

// Healthcheck endpoint
app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "EduCLI REST API Backend", timestamp: new Date().toISOString() });
});

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/gamification", gamificationRouter);
app.use("/api/grades", gradesRouter);
app.use("/api/attendance", attendanceRouter);
app.use("/api/schedule", scheduleRouter);
app.use("/api/homework", homeworkRouter);
app.use("/api/exams", examsRouter);
app.use("/api/remarks", remarksRouter);
app.use("/api/study", studyRouter);
app.use("/api/messages", messagesRouter);
app.use("/api/announcements", announcementsRouter);
app.use("/api/notifications", notificationsRouter);
app.use("/api/goals", goalsRouter);
app.use("/api/class-chat", classChatRouter);
app.use("/api/settings", settingsRouter);
app.use("/api/users", usersRouter);
app.use("/api/admin", adminRouter);
app.use("/api/school", schoolRouter);

import { initDatabase } from "./db/initDb.js";

// Start server
app.listen(PORT, async () => {
  console.log(`🚀 EduCLI Backend REST API running on http://localhost:${PORT}`);
  await initDatabase();
});
