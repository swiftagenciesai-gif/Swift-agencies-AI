/** Basic request metadata stored with orders and messages. */
export function requestInfo(request: Request) {
  const h = request.headers
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || null
  return {
    ipAddress: ip,
    userAgent: h.get("user-agent")?.slice(0, 500) ?? null,
    country: h.get("x-vercel-ip-country") ?? null,
  }
}
