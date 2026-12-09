import { isAdmin } from "@/lib/admin"
import { getSessionUser } from "@/lib/session"
import { capabilitiesOf, getLeads, getOrders } from "../data"

export const dynamic = "force-dynamic"

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : v instanceof Date ? v.toISOString() : String(v)
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}
const toCsv = (header: string[], rows: unknown[][]) => [header, ...rows].map((r) => r.map(cell).join(",")).join("\n")

export async function GET(request: Request) {
  if (!isAdmin(await getSessionUser().catch(() => null))) return new Response("Not authorized", { status: 403 })
  const type = new URL(request.url).searchParams.get("type") === "messages" ? "messages" : "orders"

  let csv: string
  if (type === "orders") {
    const orders = await getOrders()
    csv = toCsv(
      ["created_at", "order_id", "company", "email", "website", "plan", "requested_plan", "setup_total_usd", "monthly_usd", "add_ons_usd", "paid_usd", "paid_at", "payment_status", "order_status", "capabilities", "referrer", "utm"],
      orders.map((o) => [o.createdAt, o.id, o.companyName, o.contactEmail, o.website, o.plan, o.requestedPlan, o.totalPrice, o.monthlyPrice, o.addOnPrice, o.paidAmount, o.paidAt, o.paymentStatus, o.orderStatus, capabilitiesOf(o).join("; "), o.referrer, o.utm ? JSON.stringify(o.utm) : ""]),
    )
  } else {
    const leads = await getLeads()
    csv = toCsv(
      ["created_at", "id", "name", "email", "phone", "company", "message", "source", "status", "referrer"],
      leads.map((l) => [l.createdAt, l.id, l.name, l.email, l.phone, l.company, l.message, l.source, l.status, l.referrer]),
    )
  }
  const date = new Date().toISOString().slice(0, 10)
  return new Response(csv, {
    headers: { "content-type": "text/csv; charset=utf-8", "content-disposition": `attachment; filename="swift-${type}-${date}.csv"` },
  })
}
