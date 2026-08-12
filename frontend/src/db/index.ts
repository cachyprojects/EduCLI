import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import * as schema from "./schema";
import path from "path";
import fs from "fs";

let activeDb: any = null;

function getSqlitePath() {
  const backendPath = path.join(process.cwd(), "..", "backend", "sqlite.db");
  if (fs.existsSync(backendPath)) return backendPath;
  const localPath = path.join(process.cwd(), "sqlite.db");
  if (fs.existsSync(localPath)) return localPath;
  return backendPath;
}

function initDb() {
  if (activeDb) return activeDb;
  try {
    const dbPath = getSqlitePath();
    const sqlite = new Database(dbPath);
    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS behavior_evaluations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        term TEXT NOT NULL,
        grade TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_settings (
        user_id INTEGER PRIMARY KEY,
        theme TEXT NOT NULL DEFAULT 'system',
        notify_grades INTEGER NOT NULL DEFAULT 1,
        notify_exams INTEGER NOT NULL DEFAULT 1,
        notify_homework INTEGER NOT NULL DEFAULT 1,
        notify_attendance INTEGER NOT NULL DEFAULT 1,
        notify_schedule INTEGER NOT NULL DEFAULT 1,
        notify_messages INTEGER NOT NULL DEFAULT 1,
        notify_remarks INTEGER NOT NULL DEFAULT 1,
        accent_color TEXT DEFAULT 'emerald',
        sounds_enabled INTEGER DEFAULT 0,
        show_behavior_points INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS schedule_changes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        schedule_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        new_teacher_id INTEGER,
        new_room TEXT,
        comment TEXT,
        new_lesson_number INTEGER
      );

      CREATE TABLE IF NOT EXISTS lesson_topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        schedule_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        topic TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS behavior_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL,
        teacher_id INTEGER NOT NULL,
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS class_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_id INTEGER NOT NULL,
        date TEXT NOT NULL,
        start_lesson INTEGER NOT NULL,
        end_lesson INTEGER NOT NULL,
        description TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        subject_id INTEGER NOT NULL,
        target_avg TEXT NOT NULL
      );
    `);

    try {
      sqlite.exec("ALTER TABLE user_settings ADD COLUMN show_behavior_points INTEGER NOT NULL DEFAULT 1");
    } catch (e) {}

    activeDb = drizzleSqlite(sqlite, { schema });
  } catch (e) {
    console.error("Error initializing SQLite in frontend db/index.ts:", e);
  }
  return activeDb;
}

export const db = new Proxy({}, {
  get(target, prop) {
    const instance = initDb();
    if (!instance) return () => [];
    const val = instance[prop];
    return typeof val === "function" ? val.bind(instance) : val;
  }
}) as any;
