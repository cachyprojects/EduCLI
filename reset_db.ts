import { db } from "./src/db";
import { sql } from "drizzle-orm";
import { users, classes, subjects, bellTimes } from "./src/db/schema";
import { hashSync } from "bcryptjs";

async function run() {
  console.log("Dropping tables...");
  await db.run(sql`PRAGMA foreign_keys = OFF`);
  
  await db.run(sql`DROP TABLE IF EXISTS messages`);
  await db.run(sql`DROP TABLE IF EXISTS attendance`);
  await db.run(sql`DROP TABLE IF EXISTS grades`);
  await db.run(sql`DROP TABLE IF EXISTS homework`);
  await db.run(sql`DROP TABLE IF EXISTS exams`);
  await db.run(sql`DROP TABLE IF EXISTS schedule`);
  await db.run(sql`DROP TABLE IF EXISTS schedule_changes`);
  await db.run(sql`DROP TABLE IF EXISTS web_push_subscriptions`);
  await db.run(sql`DROP TABLE IF EXISTS group_students`);
  await db.run(sql`DROP TABLE IF EXISTS groups`);
  await db.run(sql`DROP TABLE IF EXISTS behavior_notes`);
  await db.run(sql`DROP TABLE IF EXISTS users`);
  await db.run(sql`DROP TABLE IF EXISTS holidays`);
  await db.run(sql`DROP TABLE IF EXISTS bell_times`);
  await db.run(sql`DROP TABLE IF EXISTS classes`);
  await db.run(sql`DROP TABLE IF EXISTS subjects`);

  await db.run(sql`PRAGMA foreign_keys = ON`);
  
  console.log("Pushing schema...");
  // We'll let drizzle push handle schema creation right after we drop.
}

run();
