import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { pool } from "@/lib/db"
import { PLANS } from "@/lib/pricing"
import { getSessionUser } from "@/lib/session"
import { isAdmin } from "@/lib/admin"
import { SignOutButton } from "./sign-out-button"

export const dynamic = "force-dynamic"

type BriefRow = {
  orderId: string
  companyName: string
  website: string | null
  plan: string
  totalPrice: number
  monthlyPrice: number
  paymentStatus: string
  orderStatus: string
  notes: string | null
  createdAt: Date
}

async function getBriefs(userId: string, email: string): Promise<BriefRow[]> {
  const { rows } = await pool.query<BriefRow>(
    `SELECT o."id" AS "orderId", c."companyName", c."website", o."plan", o."totalPrice", o."monthlyPrice",
            o."paymentStatus", o."orderStatus", o."notes", o."createdAt"
       FROM "orders" o
       JOIN "company" c ON c."id" = o."companyId"
      WHERE c."userId" = $1 OR lower(c."contactEmail") = lower($2)
      ORDER BY o."createdAt" DESC`,
    [userId, email],
  )
  return rows
}

function needsFrom(notes: string | null): string[] {
  try {
    const parsed = notes ? JSON.parse(notes) : null
    return Array.isArray(parsed?.needs) ? parsed.needs : []
  } catch {
    return []
  }
}

const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1).replace(/[-_]/g, " ")

export default async function AccountPage() {
  const user = await getSessionUser()
  if (!user) redirect("/sign-in")

  let briefs: BriefRow[] = []
  let loadError = false
  try {
    briefs = await getBriefs(user.id, user.email)
  } catch (error) {
    console.error("Failed to load briefs", error)
    loadError = true
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-20">
      <div className="flex items-center justify-between gap-4">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#5d4c42] transition-colors hover:text-[#1d1915]">
          <ArrowLeft className="h-4 w-4" />
          Back to main menu
        </Link>
        <div className="flex items-center gap-2">
          {isAdmin(user) && <Link href="/admin" className="rounded-full bg-[#1d1915] px-4 py-2 text-sm text-[#f8f4ef]">Admin dashboard</Link>}
          <SignOutButton />
        </div>
      </div>

      <section className="mt-10 rounded-[2rem] border border-[#1d1915]/10 bg-[#fffdfb] p-6 shadow-[0_20px_60px_rgba(31,22,18,0.04)] sm:p-8">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#5d4c42]">Client account</p>
        <h1 className="display-font mt-4 text-5xl leading-none text-[#1d1915] sm:text-6xl">Hi, {user.name.split(" ")[0]}.</h1>
        <p className="mt-4 text-base leading-7 text-[#5d4c42]">Signed in as {user.email}. Briefs saved with this email appear below.</p>
      </section>

      <section className="mt-8 space-y-4">
        <h2 className="text-xl font-semibold text-[#1d1915]">Your briefs</h2>
        {loadError && <p className="text-sm text-[#af4a33]">We could not load your briefs right now. Please refresh in a moment.</p>}
        {!loadError && briefs.length === 0 && (
          <div className="rounded-[1.6rem] border border-dashed border-[#1d1915]/20 bg-white/60 p-6 text-[#5d4c42]">
            <p>No briefs yet. Tell us what your chatbot should handle and we will put together your proposal.</p>
            <Button asChild size="lg" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1d1915] px-6 text-[#f8f4ef] hover:bg-[#2d251f]">
              <Link href="/configure" className="inline-flex items-center gap-2"><span>Build your bot</span><ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        )}
        {briefs.map((brief) => {
          const plan = PLANS.find((p) => p.id === brief.plan)
          const needs = needsFrom(brief.notes)
          return (
            <article key={brief.orderId} className="rounded-[1.6rem] border border-[#1d1915]/10 bg-white/70 p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-[#1d1915]">{brief.companyName}</h3>
                  <p className="text-sm text-[#5d4c42]">{plan?.name ?? label(brief.plan)} · submitted {new Date(brief.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}</p>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="rounded-full bg-[#f4efe9] px-3 py-1 text-[#4b3b35]">{label(brief.orderStatus)}</span>
                  <span className="rounded-full bg-[#f4efe9] px-3 py-1 text-[#4b3b35]">{label(brief.paymentStatus)}</span>
                </div>
              </div>
              <p className="mt-4 text-sm text-[#1d1915]">
                {plan?.custom ? "Custom investment, we will send a scoped proposal." : `$${brief.totalPrice.toLocaleString()} setup + $${brief.monthlyPrice.toLocaleString()}/month`}
              </p>
              {needs.length > 0 && <p className="mt-2 text-sm text-[#5d4c42]">Capabilities: {needs.join(", ")}</p>}
            </article>
          )
        })}
      </section>
    </main>
  )
}
