import { pool } from "@/lib/db"

export type OrderRow = {
  id: string
  createdAt: Date
  companyName: string
  contactEmail: string | null
  website: string | null
  plan: string
  requestedPlan: string | null
  totalPrice: number
  monthlyPrice: number
  addOnPrice: number
  paidAmount: number
  paidAt: Date | null
  paymentStatus: string
  orderStatus: string
  items: { type: string; label: string; setup: number; monthly: number }[] | null
  notes: string | null
  clientEstimate: number | null
  referrer: string | null
  utm: Record<string, string> | null
  ipAddress: string | null
  userId: string | null
}

export type LeadRow = {
  id: string
  createdAt: Date
  name: string | null
  email: string | null
  phone: string | null
  company: string | null
  message: string | null
  source: string
  status: string
  referrer: string | null
}

export type ActivityRow = { id: string; createdAt: Date; action: string; detail: string | null; email: string | null }
export type UserRow = { id: string; createdAt: Date; name: string; email: string; role: string | null; orders: number }

export async function getOrders(): Promise<OrderRow[]> {
  const { rows } = await pool.query<OrderRow>(
    `SELECT o.*, c."companyName", c."contactEmail", c."website"
       FROM "orders" o LEFT JOIN "company" c ON c."id" = o."companyId"
      ORDER BY o."createdAt" DESC LIMIT 1000`,
  )
  return rows
}

export async function getLeads(): Promise<LeadRow[]> {
  const { rows } = await pool.query<LeadRow>(`SELECT * FROM "leads" ORDER BY "createdAt" DESC LIMIT 1000`)
  return rows
}

export async function getActivity(): Promise<ActivityRow[]> {
  const { rows } = await pool.query<ActivityRow>(
    `SELECT a."id", a."createdAt", a."action", a."detail", u."email"
       FROM "activity_log" a LEFT JOIN "user" u ON u."id" = a."userId"
      ORDER BY a."createdAt" DESC LIMIT 200`,
  )
  return rows
}

export async function getUsers(): Promise<UserRow[]> {
  const { rows } = await pool.query<UserRow>(
    `SELECT u."id", u."createdAt", u."name", u."email", u."role",
            (SELECT count(*)::int FROM "orders" o JOIN "company" c ON c."id" = o."companyId"
              WHERE o."userId" = u."id" OR lower(c."contactEmail") = lower(u."email")) AS "orders"
       FROM "user" u ORDER BY u."createdAt" DESC LIMIT 1000`,
  )
  return rows
}

export function capabilitiesOf(order: OrderRow): string[] {
  if (order.items) return order.items.filter((i) => i.type === "capability").map((i) => i.label)
  try {
    const parsed = order.notes ? JSON.parse(order.notes) : null
    return Array.isArray(parsed?.needs) ? parsed.needs : []
  } catch {
    return []
  }
}
