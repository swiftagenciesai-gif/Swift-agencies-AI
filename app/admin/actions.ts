"use server"

import { revalidatePath } from "next/cache"
import { pool } from "@/lib/db"
import { logActivity } from "@/lib/activity"
import { adminCanBeClaimed, isAdmin } from "@/lib/admin"
import { getSessionUser } from "@/lib/session"

import { LEAD_STATUSES, ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/statuses"

async function requireAdmin() {
  const user = await getSessionUser()
  if (!isAdmin(user)) throw new Error("Not authorized")
  return user!
}

export async function claimAdmin() {
  const user = await getSessionUser()
  if (!user) throw new Error("Sign in first")
  if (!(await adminCanBeClaimed())) throw new Error("Admin access has already been claimed")
  await pool.query(`UPDATE "user" SET "role" = 'admin', "updatedAt" = now() WHERE "id" = $1`, [user.id])
  await logActivity({ action: "admin.claimed", detail: `${user.email} became the admin`, userId: user.id })
  revalidatePath("/admin")
}

export async function updateOrder(formData: FormData) {
  const admin = await requireAdmin()
  const id = String(formData.get("orderId") ?? "")
  const orderStatus = String(formData.get("orderStatus") ?? "")
  const paymentStatus = String(formData.get("paymentStatus") ?? "")
  const paidAmountRaw = String(formData.get("paidAmount") ?? "").replace(/[$,\s]/g, "")
  const paidAmount = paidAmountRaw === "" ? null : Math.max(0, Math.round(Number(paidAmountRaw)))
  if (!ORDER_STATUSES.includes(orderStatus) || !PAYMENT_STATUSES.includes(paymentStatus) || (paidAmount !== null && !Number.isFinite(paidAmount))) {
    throw new Error("Invalid update")
  }
  const before = await pool.query<{ orderStatus: string; paymentStatus: string; paidAmount: number; companyId: string }>(
    `SELECT "orderStatus", "paymentStatus", "paidAmount", "companyId" FROM "orders" WHERE "id" = $1`,
    [id],
  )
  const prev = before.rows[0]
  if (!prev) throw new Error("Order not found")
  const newPaid = paidAmount ?? prev.paidAmount
  await pool.query(
    `UPDATE "orders" SET "orderStatus" = $2, "paymentStatus" = $3, "paidAmount" = $4,
       "paidAt" = CASE WHEN $4 > 0 AND "paidAt" IS NULL THEN now() WHEN $4 = 0 THEN NULL ELSE "paidAt" END,
       "updatedAt" = now()
     WHERE "id" = $1`,
    [id, orderStatus, paymentStatus, newPaid],
  )
  const changes: Record<string, [unknown, unknown]> = {}
  if (prev.orderStatus !== orderStatus) changes.orderStatus = [prev.orderStatus, orderStatus]
  if (prev.paymentStatus !== paymentStatus) changes.paymentStatus = [prev.paymentStatus, paymentStatus]
  if (prev.paidAmount !== newPaid) changes.paidAmount = [prev.paidAmount, newPaid]
  if (Object.keys(changes).length) {
    await logActivity({
      action: "order.updated",
      detail: Object.entries(changes).map(([k, [a, b]]) => `${k}: ${a} → ${b}`).join(", "),
      companyId: prev.companyId,
      userId: admin.id,
      metadata: { orderId: id, changes },
    })
  }
  revalidatePath("/admin")
}

export async function updateLead(formData: FormData) {
  const admin = await requireAdmin()
  const id = String(formData.get("leadId") ?? "")
  const status = String(formData.get("status") ?? "")
  if (!LEAD_STATUSES.includes(status)) throw new Error("Invalid status")
  const { rowCount } = await pool.query(`UPDATE "leads" SET "status" = $2, "updatedAt" = now() WHERE "id" = $1`, [id, status])
  if (rowCount) await logActivity({ action: "message.updated", detail: `Message marked ${status}`, userId: admin.id, metadata: { leadId: id, status } })
  revalidatePath("/admin")
}

export async function deleteRecord(formData: FormData) {
  const admin = await requireAdmin()
  const kind = String(formData.get("kind") ?? "")
  const id = String(formData.get("id") ?? "")
  if (kind === "order") await pool.query(`DELETE FROM "orders" WHERE "id" = $1`, [id])
  else if (kind === "lead") await pool.query(`DELETE FROM "leads" WHERE "id" = $1`, [id])
  else throw new Error("Invalid kind")
  await logActivity({ action: `${kind}.deleted`, userId: admin.id, metadata: { id } })
  revalidatePath("/admin")
}
