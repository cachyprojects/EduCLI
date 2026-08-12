import { pool, checkAndGetDb } from "./index.js";
import { users, classes, bellTimes, subjects } from "./schema.js";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import Database from "better-sqlite3";
import path from "path";

export async function initDatabase() {
  const { db, mode } = await checkAndGetDb();

  if (mode === "sqlite") {
    console.log("🌱 Inicjalizacja bazy danych SQLite dla EduCLI...");
    const dbPath = path.join(process.cwd(), "sqlite.db");
    const sqlite = new Database(dbPath);

    sqlite.exec(`
      CREATE TABLE IF NOT EXISTS classes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        supervisor_id INTEGER
      );

      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        class_id INTEGER REFERENCES classes(id),
        permissions TEXT,
        base_behavior_points INTEGER DEFAULT 100,
        initials TEXT,
        avatar_base64 TEXT
      );

      CREATE TABLE IF NOT EXISTS groups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS group_students (
        group_id INTEGER NOT NULL REFERENCES groups(id),
        student_id INTEGER NOT NULL REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS grade_columns (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        name TEXT NOT NULL,
        description TEXT,
        weight INTEGER NOT NULL DEFAULT 1,
        date TEXT NOT NULL,
        category TEXT DEFAULT 'inne'
      );

      CREATE TABLE IF NOT EXISTS grades (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL REFERENCES users(id),
        column_id INTEGER NOT NULL REFERENCES grade_columns(id),
        value TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL REFERENCES users(id),
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        status TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS bell_times (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lesson_number INTEGER NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS holidays (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS schedule (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        group_id INTEGER REFERENCES groups(id),
        day_of_week INTEGER NOT NULL,
        lesson_number INTEGER NOT NULL,
        room TEXT,
        topic TEXT
      );

      CREATE TABLE IF NOT EXISTS schedule_changes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        schedule_id INTEGER NOT NULL REFERENCES schedule(id),
        type TEXT NOT NULL,
        new_teacher_id INTEGER,
        new_room TEXT,
        comment TEXT,
        new_lesson_number INTEGER
      );

      CREATE TABLE IF NOT EXISTS behavior_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL REFERENCES users(id),
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS web_push_subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        endpoint TEXT NOT NULL,
        p256dh TEXT NOT NULL,
        auth TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS homework (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        description TEXT NOT NULL,
        due_date TEXT NOT NULL,
        date_assigned TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS exams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        category TEXT NOT NULL DEFAULT 'Sprawdzian',
        description TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        sender_id INTEGER NOT NULL REFERENCES users(id),
        receiver_id INTEGER NOT NULL REFERENCES users(id),
        subject TEXT,
        content TEXT NOT NULL,
        parent_id INTEGER,
        is_read INTEGER DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lesson_topics (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        schedule_id INTEGER NOT NULL REFERENCES schedule(id),
        date TEXT NOT NULL,
        topic TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS remarks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL REFERENCES users(id),
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        points INTEGER,
        date TEXT NOT NULL,
        voided_by INTEGER,
        void_reason TEXT,
        voided_at TEXT
      );

      CREATE TABLE IF NOT EXISTS behavior_evaluations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_id INTEGER NOT NULL REFERENCES users(id),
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

      CREATE TABLE IF NOT EXISTS class_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        date TEXT NOT NULL,
        start_lesson INTEGER NOT NULL,
        end_lesson INTEGER NOT NULL,
        description TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        target_avg TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS announcements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        author_id INTEGER NOT NULL REFERENCES users(id),
        class_id INTEGER REFERENCES classes(id),
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS app_notifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT NOT NULL,
        link TEXT,
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_achievements (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        achievement_key TEXT NOT NULL,
        unlocked_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS study_sessions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        duration_minutes INTEGER NOT NULL,
        subject_name TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS study_notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        subject_name TEXT NOT NULL,
        content TEXT NOT NULL,
        author_id INTEGER NOT NULL REFERENCES users(id),
        created_at TEXT NOT NULL,
        updated_at TEXT
      );

      CREATE TABLE IF NOT EXISTS note_comments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        note_id INTEGER NOT NULL REFERENCES study_notes(id) ON DELETE CASCADE,
        author_id INTEGER NOT NULL REFERENCES users(id),
        content TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS note_reactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        note_id INTEGER NOT NULL REFERENCES study_notes(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL REFERENCES users(id),
        emoji TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS study_presence (
        user_id INTEGER PRIMARY KEY REFERENCES users(id),
        subject_name TEXT NOT NULL,
        last_ping_at TEXT NOT NULL
      );



      CREATE TABLE IF NOT EXISTS class_polls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        author_id INTEGER NOT NULL REFERENCES users(id),
        question TEXT NOT NULL,
        options_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS class_poll_votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        poll_id INTEGER NOT NULL REFERENCES class_polls(id),
        user_id INTEGER NOT NULL REFERENCES users(id),
        option_index INTEGER NOT NULL,
        voted_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS class_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        sender_id INTEGER NOT NULL REFERENCES users(id),
        content TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    try { sqlite.exec("ALTER TABLE user_settings ADD COLUMN show_behavior_points INTEGER NOT NULL DEFAULT 1"); } catch (e) {}

    const adminCheck = sqlite.prepare("SELECT * FROM users WHERE email = ?").get("admin@educli.local");
    if (!adminCheck) {
      const passwordHash = bcrypt.hashSync("admin123", 10);
      sqlite.prepare("INSERT INTO classes (name) VALUES ('1A')").run();
      sqlite.prepare(`
        INSERT INTO users (name, email, password, role, permissions)
        VALUES ('Administrator', 'admin@educli.local', ?, 'admin', '["ALL"]')
      `).run(passwordHash);
      sqlite.prepare(`
        INSERT INTO users (name, email, password, role, initials)
        VALUES ('Jan Nauczyciel', 'nauczyciel@educli.local', ?, 'teacher', 'JN')
      `).run(passwordHash);
      sqlite.prepare(`
        INSERT INTO users (name, email, password, role, class_id, initials)
        VALUES ('Maciej Uczeń', 'uczen@educli.local', ?, 'student', 1, 'MU')
      `).run(passwordHash);
      console.log("✅ Konta testowe zostały utworzone w SQLite (admin@educli.local / admin123)");
    } else {
      console.log("✅ Baza danych SQLite jest gotowa (konta aktywne).");
    }
    return;
  }

  // PostgreSQL Mode
  try {
    console.log("🌱 Inicjalizacja bazy danych PostgreSQL dla EduCLI...");

    await pool.query(`
      CREATE TABLE IF NOT EXISTS classes (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        supervisor_id INTEGER
      );

      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        password TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        class_id INTEGER REFERENCES classes(id),
        permissions TEXT,
        base_behavior_points INTEGER DEFAULT 100,
        initials TEXT,
        avatar_base64 TEXT
      );

      CREATE TABLE IF NOT EXISTS groups (
        id SERIAL PRIMARY KEY,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS group_students (
        group_id INTEGER NOT NULL REFERENCES groups(id),
        student_id INTEGER NOT NULL REFERENCES users(id)
      );

      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS grade_columns (
        id SERIAL PRIMARY KEY,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        name TEXT NOT NULL,
        description TEXT,
        weight INTEGER NOT NULL DEFAULT 1,
        date TEXT NOT NULL,
        category TEXT DEFAULT 'inne'
      );

      CREATE TABLE IF NOT EXISTS grades (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES users(id),
        column_id INTEGER NOT NULL REFERENCES grade_columns(id),
        value TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS attendance (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES users(id),
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        status TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS bell_times (
        id SERIAL PRIMARY KEY,
        lesson_number INTEGER NOT NULL,
        start_time TEXT NOT NULL,
        end_time TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS holidays (
        id SERIAL PRIMARY KEY,
        date TEXT NOT NULL,
        name TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS schedule (
        id SERIAL PRIMARY KEY,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        group_id INTEGER REFERENCES groups(id),
        day_of_week INTEGER NOT NULL,
        lesson_number INTEGER NOT NULL,
        room TEXT,
        topic TEXT
      );

      CREATE TABLE IF NOT EXISTS schedule_changes (
        id SERIAL PRIMARY KEY,
        date TEXT NOT NULL,
        schedule_id INTEGER NOT NULL REFERENCES schedule(id),
        type TEXT NOT NULL,
        new_teacher_id INTEGER,
        new_room TEXT,
        comment TEXT,
        new_lesson_number INTEGER
      );

      CREATE TABLE IF NOT EXISTS behavior_notes (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES users(id),
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS web_push_subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        endpoint TEXT NOT NULL,
        p256dh TEXT NOT NULL,
        auth TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS homework (
        id SERIAL PRIMARY KEY,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        description TEXT NOT NULL,
        due_date TEXT NOT NULL,
        date_assigned TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS exams (
        id SERIAL PRIMARY KEY,
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        class_id INTEGER NOT NULL REFERENCES classes(id),
        category TEXT NOT NULL DEFAULT 'Sprawdzian',
        description TEXT NOT NULL,
        date TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        sender_id INTEGER NOT NULL REFERENCES users(id),
        receiver_id INTEGER NOT NULL REFERENCES users(id),
        subject TEXT,
        content TEXT NOT NULL,
        parent_id INTEGER,
        is_read INTEGER DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lesson_topics (
        id SERIAL PRIMARY KEY,
        schedule_id INTEGER NOT NULL REFERENCES schedule(id),
        date TEXT NOT NULL,
        topic TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS remarks (
        id SERIAL PRIMARY KEY,
        student_id INTEGER NOT NULL REFERENCES users(id),
        teacher_id INTEGER NOT NULL REFERENCES users(id),
        type TEXT NOT NULL,
        content TEXT NOT NULL,
        points INTEGER,
        date TEXT NOT NULL,
        voided_by INTEGER,
        void_reason TEXT,
        voided_at TEXT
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
        sounds_enabled INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS class_events (
        id SERIAL PRIMARY KEY,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        date TEXT NOT NULL,
        start_lesson INTEGER NOT NULL,
        end_lesson INTEGER NOT NULL,
        description TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS goals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        subject_id INTEGER NOT NULL REFERENCES subjects(id),
        target_avg TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS announcements (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        author_id INTEGER NOT NULL REFERENCES users(id),
        class_id INTEGER REFERENCES classes(id),
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS app_notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        title TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT NOT NULL,
        link TEXT,
        is_read INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_achievements (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        achievement_key TEXT NOT NULL,
        unlocked_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS study_sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id),
        duration_minutes INTEGER NOT NULL,
        subject_name TEXT,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS class_polls (
        id SERIAL PRIMARY KEY,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        author_id INTEGER NOT NULL REFERENCES users(id),
        question TEXT NOT NULL,
        options_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS class_poll_votes (
        id SERIAL PRIMARY KEY,
        poll_id INTEGER NOT NULL REFERENCES class_polls(id),
        user_id INTEGER NOT NULL REFERENCES users(id),
        option_index INTEGER NOT NULL,
        voted_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS class_messages (
        id SERIAL PRIMARY KEY,
        class_id INTEGER NOT NULL REFERENCES classes(id),
        sender_id INTEGER NOT NULL REFERENCES users(id),
        content TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    const existingAdmin = await db.select().from(users).where(eq(users.email, "admin@educli.local"));

    if (existingAdmin.length === 0) {
      console.log("🔑 Tworzenie kont testowych w PostgreSQL...");
      const passwordHash = bcrypt.hashSync("admin123", 10);

      const cls = await db.insert(classes).values({ name: "1A" }).returning();
      const classId = cls[0]?.id || 1;

      await db.insert(users).values([
        {
          name: "Administrator",
          email: "admin@educli.local",
          password: passwordHash,
          role: "admin",
          permissions: JSON.stringify(["ALL"]),
        },
        {
          name: "Jan Nauczyciel",
          email: "nauczyciel@educli.local",
          password: passwordHash,
          role: "teacher",
          initials: "JN",
        },
        {
          name: "Maciej Uczeń",
          email: "uczen@educli.local",
          password: passwordHash,
          role: "student",
          classId,
          initials: "MU",
        },
      ]);

      console.log("✅ Konta testowe zostały utworzone w PostgreSQL!");
    } else {
      console.log("✅ Konta w bazie danych PostgreSQL są gotowe.");
    }
  } catch (error) {
    console.error("Błąd podczas inicjalizacji bazy danych PostgreSQL:", error);
  }
}
