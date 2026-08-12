import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import { drizzle as drizzleSqlite } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
import pg from "pg";
import * as pgSchema from "./schema.js";
import * as sqliteSchema from "./sqliteSchema.js";
import path from "path";

const connectionString = process.env.DATABASE_URL || "postgres://educli:educli_pass@localhost:5432/educli_db";

export const pool = new pg.Pool({
  connectionString,
  connectionTimeoutMillis: 1500,
});

let activeDb: any = null;
let activeMode: "pg" | "sqlite" = "pg";

export async function checkAndGetDb() {
  if (activeDb) return { db: activeDb, mode: activeMode };

  try {
    const client = await pool.connect();
    client.release();
    activeDb = drizzlePg(pool, { schema: pgSchema });
    activeMode = "pg";
    console.log("🐘 Połączono z bazą danych PostgreSQL (Port 5432)");
    return { db: activeDb, mode: activeMode };
  } catch (err) {
    console.log("⚠️ Brak lokalnego serwera PostgreSQL (5432). Przełączanie na bazę SQLite (sqlite.db)...");
    const dbPath = path.join(process.cwd(), "sqlite.db");
    const sqlite = new Database(dbPath);
    activeDb = drizzleSqlite(sqlite, { schema: sqliteSchema });
    activeMode = "sqlite";
    return { db: activeDb, mode: activeMode };
  }
}

export const db = new Proxy({}, {
  get(target, prop) {
    if (!activeDb) {
      // Lazy fallback initialization
      const dbPath = path.join(process.cwd(), "sqlite.db");
      const sqlite = new Database(dbPath);
      activeDb = drizzleSqlite(sqlite, { schema: sqliteSchema });
      activeMode = "sqlite";
    }
    const val = activeDb[prop];
    return typeof val === "function" ? val.bind(activeDb) : val;
  }
}) as any;
