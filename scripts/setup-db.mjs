// Creates/updates the database tables. Runs before `next build` so every
// Vercel deploy keeps the schema in place. Skips quietly when no database
// is configured (e.g. a local build without env vars).
import { readFile } from "node:fs/promises"
import pg from "pg"
import { getMigrations } from "better-auth/db/migration"

const url = process.env.DATABASE_URL || process.env.POSTGRES_URL
if (!url) {
  console.warn("[setup-db] DATABASE_URL is not set; skipping schema setup.")
  process.exit(0)
}

const pool = new pg.Pool({ connectionString: url, max: 1 })
try {
  // 1. Better Auth tables. Keep these options in sync with the schema-related
  //    parts of lib/auth.ts (database + user.additionalFields).
  const { runMigrations, toBeCreated, toBeAdded } = await getMigrations({
    database: pool,
    emailAndPassword: { enabled: true },
    user: {
      additionalFields: {
        role: { type: "string", required: false, defaultValue: "client", input: false },
      },
    },
  })
  if (toBeCreated.length || toBeAdded.length) {
    await runMigrations()
    console.log(
      `[setup-db] Better Auth: created ${toBeCreated.map((t) => t.table).join(", ") || "none"}; updated ${toBeAdded.map((t) => t.table).join(", ") || "none"}.`,
    )
  }

  // 2. App tables.
  const sql = await readFile(new URL("../db/schema.sql", import.meta.url), "utf8")
  await pool.query(sql)
  console.log("[setup-db] Database schema is up to date.")
} catch (error) {
  console.error("[setup-db] Failed to apply schema:", error)
  process.exitCode = 1
} finally {
  await pool.end().catch(() => {})
}
