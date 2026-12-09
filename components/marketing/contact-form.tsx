"use client"

import { useState } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

const inputClass =
  "w-full rounded-[1rem] border border-[#1d1915]/10 bg-white px-3 py-3 text-[#1d1915] outline-none transition focus:border-[#ef6d53]/40"

export function ContactForm() {
  const [form, setForm] = useState({ name: "", company: "", email: "", message: "" })
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [error, setError] = useState("")
  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }))

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus("sending")
    setError("")
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, referrer: document.referrer || undefined }),
      })
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null
        throw new Error(data?.error ?? "We could not send your message.")
      }
      setStatus("sent")
    } catch (err) {
      setError(err instanceof Error ? err.message : "We could not send your message.")
      setStatus("error")
    }
  }

  if (status === "sent") {
    return (
      <div className="space-y-3">
        <h2 className="display-font text-4xl leading-none text-[#1d1915]">Thanks, we got it.</h2>
        <p className="text-[#5d4c42]">We will reply to {form.email} within one business day.</p>
      </div>
    )
  }

  return (
    <form className="space-y-5" onSubmit={onSubmit}>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block text-sm">
          <span className="mb-2 block text-[#4b3b35]">Your name</span>
          <input value={form.name} onChange={update("name")} autoComplete="name" className={inputClass} placeholder="Jordan Smith" />
        </label>
        <label className="block text-sm">
          <span className="mb-2 block text-[#4b3b35]">Company</span>
          <input value={form.company} onChange={update("company")} autoComplete="organization" className={inputClass} placeholder="Northline Studio" />
        </label>
      </div>

      <label className="block text-sm">
        <span className="mb-2 block text-[#4b3b35]">Email</span>
        <input required type="email" value={form.email} onChange={update("email")} autoComplete="email" className={inputClass} placeholder="hello@company.com" />
      </label>

      <label className="block text-sm">
        <span className="mb-2 block text-[#4b3b35]">What are you hoping the bot handles?</span>
        <textarea required rows={5} value={form.message} onChange={update("message")} className={inputClass} placeholder="We need a bot that answers FAQs, captures leads, and books consultations without sounding robotic." />
      </label>

      {error && <p role="alert" className="text-sm text-[#af4a33]">{error}</p>}

      <Button type="submit" size="lg" disabled={status === "sending"} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1d1915] px-6 text-[#f8f4ef] hover:bg-[#2d251f]">
        <span>{status === "sending" ? "Sending..." : "Send brief"}</span>
        {status !== "sending" && <ArrowRight className="h-4 w-4" />}
      </Button>
    </form>
  )
}
