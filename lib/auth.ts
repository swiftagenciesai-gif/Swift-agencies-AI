import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { createHmac } from "node:crypto"
import { pool } from "@/lib/db"
import { logActivity } from "@/lib/activity"

// Prefer BETTER_AUTH_SECRET. If it isn't set, derive a stable server-only
// secret from the database URL (which contains the DB password), so sign-in
// works without extra setup. Setting BETTER_AUTH_SECRET later will sign
// everyone out once, which is harmless.
function resolveSecret(): string | undefined {
  const explicit = process.env.BETTER_AUTH_SECRET?.trim() || process.env.AUTH_SECRET?.trim()
  if (explicit) return explicit
  const dbUrl = process.env.DATABASE_URL ?? process.env.POSTGRES_URL
  if (!dbUrl) return undefined
  return createHmac("sha256", dbUrl).update("swift-agencies/better-auth-secret/v1").digest("base64")
}

export const auth = betterAuth({
  database: pool,
  secret: resolveSecret(),
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "client",
        input: false,
      },
    },
  },
  trustedOrigins: [
    ...(process.env.BETTER_AUTH_URL ? [process.env.BETTER_AUTH_URL] : []),
    ...(process.env.NODE_ENV === "development"
      ? [
          "http://localhost:3000",
          ...(process.env.V0_RUNTIME_URL ? [process.env.V0_RUNTIME_URL] : []),
          ...(process.env.V0_DEV_APP_URL ? [process.env.V0_DEV_APP_URL] : []),
          ...(process.env.V0_BUILD_URL ? [process.env.V0_BUILD_URL] : []),
          ...(process.env.V0_SANDBOX_URL ? [process.env.V0_SANDBOX_URL] : []),
        ]
      : []),
    ...(process.env.NODE_ENV === "production"
      ? [
          ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
          ...(process.env.VERCEL_PROJECT_PRODUCTION_URL
            ? [`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`]
            : []),
        ]
      : []),
  ],
  databaseHooks: {
    user: {
      create: {
        // Owner-only site: the very first account becomes the admin, and
        // sign-ups are closed after that.
        before: async (user) => {
          const { rows } = await pool.query(`SELECT 1 FROM "user" WHERE "role" = 'admin' LIMIT 1`)
          if (rows.length > 0) {
            throw new APIError("FORBIDDEN", { message: "Sign-ups are closed." })
          }
          return { data: { ...user, role: "admin" } }
        },
        after: async (user) => {
          await logActivity({ action: "user.signed_up", detail: `${user.email} created an account`, userId: user.id, metadata: { email: user.email } })
        },
      },
    },
    session: {
      create: {
        after: async (session) => {
          await logActivity({ action: "user.signed_in", userId: session.userId, metadata: { ipAddress: session.ipAddress ?? null } })
        },
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
  ...(process.env.NODE_ENV === "development"
    ? {
        advanced: {
          // Required by the cross-site v0 preview iframe. Without these
          // attributes, login succeeds but the next request appears signed out.
          defaultCookieAttributes: {
            sameSite: "none" as const,
            secure: true,
          },
        },
      }
    : {}),
})
