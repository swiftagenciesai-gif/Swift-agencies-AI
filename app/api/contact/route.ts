import { NextResponse } from "next/server"
import { pool } from "@/lib/db"
import { newId } from "@/lib/ids"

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
  const message = str("message", 5000)

  if (!email || !EMAIL_RE.test(email) || !message) {
    return NextResponse.json({ error: "Please add a valid email and a short message." }, { status: 400 })
  }

  try {
    await pool.query(
      `INSERT INTO "leads" ("id", "name", "email", "company", "message", "source") VALUES ($1, $2, $3, $4, $5, $6)`,
      [newId("lead"), name || null, email, company || null, message, "contact-form"],
    )
    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (error) {
    console.error("Failed to save contact lead", error)
    return NextResponse.json({ error: "We could not send your message. Please email us instead." }, { status: 500 })
  }
}
