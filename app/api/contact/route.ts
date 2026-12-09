import { NextResponse } from "next/server"
import { pool } from "@/lib/db"
import { newId } from "@/lib/ids"
import { logActivity } from "@/lib/activity"
import { requestInfo } from "@/lib/request-info"
import { getSessionUser } from "@/lib/session"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = (await request.json()) as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 })
  }
  const str = (key: string, max: number) => (typeof body?.[key] === "string" ? (body[key] as string).trim().slice(0, max) : "")
  const name = str("name", 200)
  const company = str("company", 200)
  const email = str("email", 320).toLowerCase()
  const phone = str("phone", 50)
  const message = str("message", 5000)
  const referrer = str("referrer", 500)

  if (!email || !EMAIL_RE.test(email) || !message) {
    return NextResponse.json({ error: "Please add a valid email and a short message." }, { status: 400 })
  }

  const info = requestInfo(request)
  const user = await getSessionUser().catch(() => null)
  const id = newId("lead")
  try {
    await pool.query(
      `INSERT INTO "leads" ("id", "name", "email", "phone", "company", "message", "source", "userId", "ipAddress", "userAgent", "referrer")
       VALUES ($1, $2, $3, $4, $5, $6, 'contact-form', $7, $8, $9, $10)`,
      [id, name || null, email, phone || null, company || null, message, user?.id ?? null, info.ipAddress, info.userAgent, referrer || null],
    )
  } catch (error) {
    console.error("Failed to save contact lead", error)
    return NextResponse.json({ error: "We could not send your message. Please email us instead." }, { status: 500 })
  }
  await logActivity({
    action: "message.received",
    detail: `${name || email}${company ? ` (${company})` : ""} sent a message`,
    userId: user?.id ?? null,
    metadata: { leadId: id, email, country: info.country },
  })
  return NextResponse.json({ ok: true }, { status: 201 })
}
