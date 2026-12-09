"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { signIn, signUp } from "@/lib/auth-client"

const inputClass =
  "w-full rounded-[1rem] border border-[#1d1915]/10 bg-white px-3 py-3 text-[#1d1915] outline-none transition focus:border-[#ef6d53]/40"

export function AuthForm({ initialMode }: { initialMode: "sign-in" | "sign-up" }) {
  const router = useRouter()
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [rememberMe, setRememberMe] = useState(true)
  const [error, setError] = useState("")
  const [pending, setPending] = useState(false)
  const isSignUp = mode === "sign-up"

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")
    setPending(true)
    try {
      const result = isSignUp
        ? await signUp.email({ name: name.trim() || email.split("@")[0], email: email.trim(), password })
        : await signIn.email({ email: email.trim(), password, rememberMe })
      if (result.error) {
        setError(result.error.message ?? "Something went wrong. Please try again.")
        return
      }
      router.push("/account")
      router.refresh()
    } catch {
      setError("We could not reach the server. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div className="flex gap-2 rounded-full bg-white/70 p-1 text-sm">
        {(["sign-in", "sign-up"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => { setMode(m); setError("") }}
            className={`flex-1 rounded-full px-4 py-2 transition ${mode === m ? "bg-[#1d1915] text-[#f8f4ef]" : "text-[#5d4c42] hover:text-[#1d1915]"}`}
          >
            {m === "sign-in" ? "Sign in" : "Create account"}
          </button>
        ))}
      </div>

      {isSignUp && (
        <label className="block text-sm">
          <span className="mb-2 block text-[#4b3b35]">Your name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" className={inputClass} placeholder="Jordan Smith" />
        </label>
      )}

      <label className="block text-sm">
        <span className="mb-2 block text-[#4b3b35]">Email address</span>
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" className={inputClass} placeholder="you@company.com" />
      </label>

      <label className="block text-sm">
        <span className="mb-2 block text-[#4b3b35]">Password</span>
        <input
          required
          type="password"
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={isSignUp ? "new-password" : "current-password"}
          className={inputClass}
          placeholder={isSignUp ? "At least 8 characters" : "Enter your password"}
        />
      </label>

      <div className="flex items-center justify-between gap-4 text-sm text-[#5d4c42]">
        {isSignUp ? <span /> : (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="h-4 w-4 accent-[#ef6d53]" />
            Keep me signed in
          </label>
        )}
        <Link href="/contact" className="hover:text-[#1d1915]">Need help?</Link>
      </div>

      {error && <p role="alert" className="text-sm text-[#af4a33]">{error}</p>}

      <Button type="submit" size="lg" disabled={pending} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1d1915] px-6 text-[#f8f4ef] hover:bg-[#2d251f]">
        <span>{pending ? "Please wait..." : isSignUp ? "Create account" : "Continue"}</span>
        {!pending && <ArrowRight className="h-4 w-4" />}
      </Button>
    </form>
  )
}
