import { toNextJsHandler } from "better-auth/next-js"

// Load auth lazily so a misconfiguration (e.g. missing BETTER_AUTH_SECRET)
// returns a readable JSON error instead of a blank 500.
async function handle(request: Request, method: "GET" | "POST") {
  try {
    const { auth } = await import("@/lib/auth")
    return await toNextJsHandler(auth)[method](request)
  } catch (error) {
    console.error("[auth] request failed", error)
    const message = error instanceof Error ? error.message : "Unknown auth error"
    return Response.json({ error: "Auth is not configured correctly.", detail: message }, { status: 500 })
  }
}

export const GET = (request: Request) => handle(request, "GET")
export const POST = (request: Request) => handle(request, "POST")
