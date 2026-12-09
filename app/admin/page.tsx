import Link from "next/link"
import { redirect } from "next/navigation"
import { adminCanBeClaimed, isAdmin } from "@/lib/admin"
import { PLANS } from "@/lib/pricing"
import { getSessionUser } from "@/lib/session"
import { LEAD_STATUSES, ORDER_STATUSES, PAYMENT_STATUSES } from "@/lib/statuses"
import { claimAdmin, deleteRecord, updateLead, updateOrder } from "./actions"
import { capabilitiesOf, getActivity, getLeads, getOrders, getUsers } from "./data"

export const dynamic = "force-dynamic"
export const metadata = { title: "Admin · Swift Agencies", robots: { index: false } }

const usd = (n: number) => `$${n.toLocaleString("en-US")}`
// Defaults to Pacific time; override with ADMIN_TIMEZONE, e.g. "America/New_York".
const TZ = process.env.ADMIN_TIMEZONE || "America/Los_Angeles"
const when = (d: Date | null) =>
  d ? new Date(d).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: TZ }) : "—"
const nice = (s: string) => s.replace(/_/g, " ")
const planName = (id: string | null) => PLANS.find((p) => p.id === id)?.name ?? id ?? "—"

const card = "rounded-[1.4rem] border border-[#1d1915]/10 bg-white/80 p-5"
const th = "px-3 py-2 text-left text-[0.68rem] font-semibold uppercase tracking-wider text-[#5d4c42]"
const td = "px-3 py-3 align-top text-sm text-[#1d1915]"
const select = "rounded-md border border-[#1d1915]/15 bg-white px-2 py-1 text-xs"

export default async function AdminPage() {
  const user = await getSessionUser()
  if (!user) redirect("/sign-in")

  if (!isAdmin(user)) {
    const claimable = await adminCanBeClaimed().catch(() => false)
    return (
      <main className="mx-auto max-w-xl px-4 py-20">
        <div className={card}>
          <h1 className="display-font text-4xl text-[#1d1915]">Admin</h1>
          {claimable ? (
            <>
              <p className="mt-3 text-sm text-[#5d4c42]">
                Nobody has admin access yet. Signed in as <b>{user.email}</b>. Claim it now to see every order, message and payment. Only the first person can do this.
              </p>
              <form action={claimAdmin} className="mt-5">
                <button className="rounded-full bg-[#1d1915] px-5 py-2 text-sm text-[#f8f4ef]">Make me the admin</button>
              </form>
            </>
          ) : (
            <p className="mt-3 text-sm text-[#5d4c42]">This area is only for the Swift Agencies team. <Link href="/account" className="underline">Go to your account</Link>.</p>
          )}
        </div>
      </main>
    )
  }

  const [orders, leads, activity, users] = await Promise.all([getOrders(), getLeads(), getActivity(), getUsers()])
  const live = orders.filter((o) => o.orderStatus !== "cancelled")
  const pipelineSetup = live.reduce((s, o) => s + o.totalPrice, 0)
  const pipelineMonthly = live.reduce((s, o) => s + o.monthlyPrice, 0)
  const collected = orders.reduce((s, o) => s + (o.paidAmount ?? 0), 0)
  const activeMrr = orders.filter((o) => ["paid", "deposit_paid"].includes(o.paymentStatus) && o.orderStatus !== "cancelled").reduce((s, o) => s + o.monthlyPrice, 0)
  const newMessages = leads.filter((l) => l.status === "new").length

  const stats = [
    { label: "Orders", value: orders.length.toString(), sub: `${orders.filter((o) => o.orderStatus === "new").length} new` },
    { label: "Quoted setup (open)", value: usd(pipelineSetup), sub: `+ ${usd(pipelineMonthly)}/mo quoted` },
    { label: "Collected", value: usd(collected), sub: `${orders.filter((o) => o.paymentStatus === "paid").length} fully paid` },
    { label: "Monthly recurring", value: usd(activeMrr), sub: "from paying clients" },
    { label: "Messages", value: leads.length.toString(), sub: `${newMessages} unanswered` },
    { label: "Client accounts", value: users.length.toString(), sub: `${users.filter((u) => u.orders > 0).length} with orders` },
  ]

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#5d4c42]">Swift Agencies</p>
          <h1 className="display-font text-5xl leading-none text-[#1d1915]">Admin dashboard</h1>
        </div>
        <div className="flex gap-2 text-sm">
          <a href="/admin/export?type=orders" className="rounded-full border border-[#1d1915]/15 px-4 py-2 hover:bg-white">Export orders CSV</a>
          <a href="/admin/export?type=messages" className="rounded-full border border-[#1d1915]/15 px-4 py-2 hover:bg-white">Export messages CSV</a>
          <Link href="/" className="rounded-full border border-[#1d1915]/15 px-4 py-2 hover:bg-white">View site</Link>
        </div>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label} className={card}>
            <p className="text-xs text-[#5d4c42]">{s.label}</p>
            <p className="mt-1 text-2xl font-semibold text-[#1d1915]">{s.value}</p>
            <p className="mt-1 text-xs text-[#5d4c42]">{s.sub}</p>
          </div>
        ))}
      </section>

      <section id="orders" className="mt-10">
        <h2 className="text-xl font-semibold text-[#1d1915]">Orders ({orders.length})</h2>
        <div className="mt-3 overflow-x-auto rounded-[1.4rem] border border-[#1d1915]/10 bg-white/80">
          <table className="w-full min-w-[1000px]">
            <thead className="border-b border-[#1d1915]/10"><tr>
              <th className={th}>Received</th><th className={th}>Customer</th><th className={th}>Package & items</th><th className={th}>Price</th><th className={th}>Status & payment</th><th className={th} />
            </tr></thead>
            <tbody className="divide-y divide-[#1d1915]/5">
              {orders.length === 0 && <tr><td className={td} colSpan={6}>No orders yet.</td></tr>}
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className={td}><div>{when(o.createdAt)}</div><div className="text-xs text-[#5d4c42]">#{o.id.slice(0, 8)}</div></td>
                  <td className={td}>
                    <div className="font-medium">{o.companyName}</div>
                    <div className="text-xs"><a href={`mailto:${o.contactEmail}`} className="underline">{o.contactEmail}</a></div>
                    {o.website && <div className="text-xs text-[#5d4c42]">{o.website}</div>}
                    {(o.referrer || o.utm) && <div className="mt-1 text-[11px] text-[#5d4c42]">From: {o.utm?.utm_source ?? o.referrer}</div>}
                  </td>
                  <td className={td}>
                    <div className="font-medium">{planName(o.plan)}{o.requestedPlan && o.requestedPlan !== o.plan && <span className="text-xs text-[#af4a33]"> (picked {planName(o.requestedPlan)}, upgraded)</span>}</div>
                    {o.items ? (
                      <ul className="mt-1 space-y-0.5 text-xs text-[#5d4c42]">
                        {o.items.map((i, idx) => <li key={idx}>{i.label}: {usd(i.setup)} + {usd(i.monthly)}/mo</li>)}
                      </ul>
                    ) : (
                      <div className="mt-1 text-xs text-[#5d4c42]">{capabilitiesOf(o).join(", ") || "No add-ons"}</div>
                    )}
                  </td>
                  <td className={td}>
                    <div className="font-medium">{usd(o.totalPrice)} setup</div>
                    <div className="text-xs">{usd(o.monthlyPrice)}/mo</div>
                    <div className="text-xs text-[#5d4c42]">Paid: {usd(o.paidAmount ?? 0)}{o.paidAt ? ` on ${when(o.paidAt)}` : ""}</div>
                    {o.clientEstimate !== null && o.clientEstimate !== o.totalPrice && <div className="text-[11px] text-[#af4a33]">Customer saw {usd(o.clientEstimate)}</div>}
                  </td>
                  <td className={td}>
                    <form action={updateOrder} className="flex flex-col gap-1.5">
                      <input type="hidden" name="orderId" value={o.id} />
                      <select name="orderStatus" defaultValue={ORDER_STATUSES.includes(o.orderStatus) ? o.orderStatus : "new"} className={select}>
                        {ORDER_STATUSES.map((s) => <option key={s} value={s}>{nice(s)}</option>)}
                      </select>
                      <select name="paymentStatus" defaultValue={o.paymentStatus} className={select}>
                        {PAYMENT_STATUSES.map((s) => <option key={s} value={s}>{nice(s)}</option>)}
                      </select>
                      <label className="flex items-center gap-1 text-xs text-[#5d4c42]">Paid $<input name="paidAmount" defaultValue={o.paidAmount ?? 0} inputMode="numeric" className={`${select} w-20`} /></label>
                      <button className="rounded-md bg-[#1d1915] px-2 py-1 text-xs text-[#f8f4ef]">Save</button>
                    </form>
                  </td>
                  <td className={td}>
                    <form action={deleteRecord}><input type="hidden" name="kind" value="order" /><input type="hidden" name="id" value={o.id} /><button className="text-xs text-[#af4a33] underline">Delete</button></form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="messages" className="mt-10">
        <h2 className="text-xl font-semibold text-[#1d1915]">Messages ({leads.length})</h2>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {leads.length === 0 && <p className="text-sm text-[#5d4c42]">No messages yet.</p>}
          {leads.map((l) => (
            <article key={l.id} className={card}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-[#1d1915]">{l.name || "Unnamed"}{l.company ? ` · ${l.company}` : ""}</p>
                  <p className="text-xs"><a href={`mailto:${l.email}`} className="underline">{l.email}</a>{l.phone ? ` · ${l.phone}` : ""}</p>
                  <p className="text-xs text-[#5d4c42]">{when(l.createdAt)} · {l.source}</p>
                </div>
                <div className="flex items-center gap-2">
                  <form action={updateLead} className="flex gap-1">
                    <input type="hidden" name="leadId" value={l.id} />
                    <select name="status" defaultValue={l.status} className={select}>{LEAD_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
                    <button className="rounded-md bg-[#1d1915] px-2 py-1 text-xs text-[#f8f4ef]">Save</button>
                  </form>
                  <form action={deleteRecord}><input type="hidden" name="kind" value="lead" /><input type="hidden" name="id" value={l.id} /><button className="text-xs text-[#af4a33] underline">Delete</button></form>
                </div>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm text-[#1d1915]">{l.message}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section id="customers">
          <h2 className="text-xl font-semibold text-[#1d1915]">Client accounts ({users.length})</h2>
          <div className="mt-3 overflow-x-auto rounded-[1.4rem] border border-[#1d1915]/10 bg-white/80">
            <table className="w-full">
              <thead className="border-b border-[#1d1915]/10"><tr><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Joined</th><th className={th}>Orders</th></tr></thead>
              <tbody className="divide-y divide-[#1d1915]/5">
                {users.map((u) => (
                  <tr key={u.id}><td className={td}>{u.name}{u.role === "admin" && <span className="ml-1 text-xs text-[#af4a33]">admin</span>}</td><td className={td}>{u.email}</td><td className={td}>{when(u.createdAt)}</td><td className={td}>{u.orders}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="activity">
          <h2 className="text-xl font-semibold text-[#1d1915]">Activity log</h2>
          <ul className="mt-3 max-h-[480px] divide-y divide-[#1d1915]/5 overflow-y-auto rounded-[1.4rem] border border-[#1d1915]/10 bg-white/80">
            {activity.length === 0 && <li className="p-4 text-sm text-[#5d4c42]">Nothing yet.</li>}
            {activity.map((a) => (
              <li key={a.id} className="px-4 py-3 text-sm">
                <span className="font-medium text-[#1d1915]">{nice(a.action.replace(".", " "))}</span>
                {a.detail && <span className="text-[#5d4c42]"> · {a.detail}</span>}
                <div className="text-xs text-[#5d4c42]">{when(a.createdAt)}{a.email ? ` · ${a.email}` : ""}</div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className="mt-8 text-xs text-[#5d4c42]">Times shown in {TZ === "America/Los_Angeles" ? "Pacific time" : TZ}. All data is stored in your Neon Postgres database.</p>
    </main>
  )
}
