import { NextResponse } from "next/server"
import { pool } from "@/lib/db"
import { CAPABILITIES, quote } from "@/lib/pricing"
import { getSessionUser } from "@/lib/session"
import { logActivity } from "@/lib/activity"
import { requestInfo } from "@/lib/request-info"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "")

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL && !process.env.POSTGRES_URL) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 500 })
  }

  let payload: Record<string, unknown>
  try {
    const body = await request.json()
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error()
    payload = body as Record<string, unknown>
  } catch {
    return NextResponse.json({ error: "Request body must be a JSON object." }, { status: 400 })
  }

  const companyName = str(payload.companyName, 200)
  const contactEmail = str(payload.contactEmail, 320).toLowerCase()
  const website = str(payload.website, 500)
  const requestedPlan = str(payload.tier, 50) || str(payload.planId, 50)
  const requestedNeeds = Array.isArray(payload.needs)
    ? payload.needs.filter((n: unknown): n is string => typeof n === "string").slice(0, 30)
    : []
  const clientEstimate = typeof payload.estimatePrice === "number" && Number.isFinite(payload.estimatePrice) ? Math.round(payload.estimatePrice) : null
  const referrer = str(payload.referrer, 500) || null
  const utm = payload.utm && typeof payload.utm === "object" && !Array.isArray(payload.utm) ? payload.utm : null
  const q = quote(requestedPlan, requestedNeeds)

  if (!companyName || !contactEmail || !EMAIL_RE.test(contactEmail) || !q || (website && !/^https?:\/\//i.test(website))) {
    return NextResponse.json({ error: "Company, valid email, and package are required." }, { status: 400 })
  }

  const { plan, needs, setupPrice, monthlyPrice, addOnPrice } = q
  const items = [
    { type: "plan", id: plan.id, label: plan.name, setup: plan.custom ? 0 : plan.price, monthly: plan.custom ? 0 : plan.monthlyPrice },
    ...CAPABILITIES.filter((c) => needs.includes(c.label)).map((c) => ({
      type: "capability",
      label: c.label,
      setup: plan.custom ? 0 : c.setup,
      monthly: plan.custom ? 0 : c.monthly,
    })),
  ]
  const info = requestInfo(request)
  const sessionUser = await getSessionUser().catch(() => null)
  const userId = sessionUser?.id ?? null
  const orderId = crypto.randomUUID()
  let companyId: string = crypto.randomUUID()
  let returningCustomer = false

  const client = await pool.connect()
  try {
    await client.query("BEGIN")
    // One company per contact email; repeat orders attach to it.
    const existing = await client.query<{ id: string }>(
      `SELECT "id" FROM "company" WHERE lower("contactEmail") = $1 LIMIT 1 FOR UPDATE`,
      [contactEmail],
    )
    if (existing.rows[0]) {
      returningCustomer = true
      companyId = existing.rows[0].id
      await client.query(
        `UPDATE "company" SET "companyName" = $2, "website" = COALESCE($3, "website"), "userId" = COALESCE("userId", $4), "updatedAt" = now() WHERE "id" = $1`,
        [companyId, companyName, website || null, userId],
      )
    } else {
      await client.query(
        `INSERT INTO "company" ("id", "userId", "companyName", "contactEmail", "website", "status") VALUES ($1, $2, $3, $4, $5, 'lead')`,
        [companyId, userId, companyName, contactEmail, website || null],
      )
    }
    await client.query(
      `INSERT INTO "orders" (
        "id", "companyId", "userId", "plan", "requestedPlan", "basePrice", "monthlyPrice", "addOnPrice", "totalPrice",
        "items", "clientEstimate", "paymentStatus", "orderStatus", "notes", "ipAddress", "userAgent", "referrer", "utm"
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'unpaid', 'new', $12, $13, $14, $15, $16)`,
      [
        orderId, companyId, userId, plan.id, requestedPlan, plan.custom ? 0 : plan.price, monthlyPrice, addOnPrice, setupPrice,
        JSON.stringify(items), clientEstimate, JSON.stringify({ needs }), info.ipAddress, info.userAgent, referrer,
        utm ? JSON.stringify(utm) : null,
      ],
    )
    await client.query("COMMIT")
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {})
    console.error("Failed to save order", error)
    return NextResponse.json({ error: "Unable to save your brief. Please try again." }, { status: 500 })
  } finally {
    client.release()
  }

  await logActivity({
    action: "order.created",
    detail: `${companyName} ordered ${plan.name}: $${setupPrice.toLocaleString()} setup + $${monthlyPrice.toLocaleString()}/mo`,
    companyId,
    userId,
    metadata: {
      orderId, contactEmail, requestedPlan, plan: plan.id, setupPrice, monthlyPrice, needs, returningCustomer,
      upgraded: requestedPlan !== plan.id, clientEstimate, estimateMismatch: clientEstimate !== null && clientEstimate !== setupPrice,
      country: info.country,
    },
  })

  return NextResponse.json({ companyId, orderId, setupPrice, monthlyPrice }, { status: 201 })
}
