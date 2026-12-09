"use client"

import { useRouter } from "next/navigation"
import { useState } from "react"
import { signOut } from "@/lib/auth-client"

export function SignOutButton() {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true)
        await signOut().catch(() => {})
        router.push("/")
        router.refresh()
      }}
      className="rounded-full border border-[#1d1915]/15 px-4 py-2 text-sm text-[#1d1915] transition hover:bg-[#1d1915] hover:text-[#f8f4ef] disabled:opacity-50"
    >
      {pending ? "Signing out..." : "Sign out"}
    </button>
  )
}
