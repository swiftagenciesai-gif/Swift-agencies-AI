import { pool } from "@/lib/db"
import { newId } from "@/lib/ids"

/** Append an entry to the activity log. Never throws: tracking must not break the user's request. */
export async function logActivity(opts: {
  action: string
  detail?: string
  companyId?: string | null
  userId?: string | null
  metadata?: Record<string, unknown>
}) {
  try {
    await pool.query(
      `INSERT INTO "activity_log" ("id", "action", "detail", "companyId", "userId", "metadata") VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        newId("act"),
        opts.action,
        opts.detail ?? null,
        opts.companyId ?? null,
        opts.userId ?? null,
        opts.metadata ? JSON.stringify(opts.metadata) : null,
      ],
    )
  } catch (err) {
    console.error("[activity] failed to log activity:", (err as Error).message)
  }
}
