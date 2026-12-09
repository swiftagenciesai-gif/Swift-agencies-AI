import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { adminCanBeClaimed, isAdmin } from "@/lib/admin"
import { getSessionUser } from "@/lib/session"
import { AuthForm } from "./auth-form"

export const dynamic = "force-dynamic"

export default async function SignInPage() {
  const user = await getSessionUser().catch(() => null)
  if (user && isAdmin(user)) redirect("/admin")
  const ownerSetup = await adminCanBeClaimed().catch(() => false)

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-20">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#5d4c42] transition-colors hover:text-[#1d1915]">
        <ArrowLeft className="h-4 w-4" />
        Back to main menu
      </Link>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-[2rem] border border-[#1d1915]/10 bg-[#fffdfb] p-6 shadow-[0_20px_60px_rgba(31,22,18,0.04)] sm:p-8">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.22em] text-[#5d4c42]">Client access</p>
          <h1 className="display-font mt-4 text-5xl leading-none text-[#1d1915] sm:text-6xl">Welcome back.</h1>
          <p className="mt-4 text-base leading-7 text-[#5d4c42]">
            Sign in to review your project brief, chat history, or onboarding status. This is the secure area for active clients and partner teams.
          </p>
        </section>

        <section className="rounded-[2rem] border border-[#1d1915]/10 bg-[#f4efe9] p-6 shadow-[0_20px_60px_rgba(31,22,18,0.04)] sm:p-8">
          <AuthForm ownerSetup={ownerSetup} />
        </section>
      </div>
    </main>
  )
}
