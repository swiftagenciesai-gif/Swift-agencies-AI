import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import * as schema from "./schema"

// Vercel's Neon integration provides DATABASE_URL (and POSTGRES_URL).
const connectionString = process.env.DATABASE_URL ?? process.env.POSTGRES_URL

// Reuse one pool across hot reloads / warm serverless invocations.
const globalForDb = globalThis as unknown as { __swiftPool?: Pool }

export const pool =
  globalForDb.__swiftPool ?? new Pool({ connectionString, max: 5 })

if (process.env.NODE_ENV !== "production") globalForDb.__swiftPool = pool

export const db = drizzle(pool, { schema })
