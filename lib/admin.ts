import { pool } from "@/lib/db"
import type { SessionUser } from "@/lib/session"

/** Comma-separated list of emails that are always admins (optional Vercel env var). */
function adminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdmin(user: SessionUser | null): boolean {
  if (!user) return false
  return user.role === "admin" || adminEmails().includes(user.email.toLowerCase())
}

/** True when nobody is an admin yet, so the first signed-in visitor to /admin can claim it. */
export async function adminCanBeClaimed(): Promise<boolean> {
  if (adminEmails().length > 0) return false
  const { rows } = await pool.query(`SELECT 1 FROM "user" WHERE "role" = 'admin' LIMIT 1`)
  return rows.length === 0
}
