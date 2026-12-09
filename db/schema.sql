-- Swift Agencies database schema (PostgreSQL / Neon).
-- Idempotent: safe to run on every deploy. Mirrors the app tables in lib/db/schema.ts.

-- Better Auth tables (user, session, account, verification) are created by
-- scripts/setup-db.mjs using Better Auth's own migration planner.

-- App tables ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "company" (
  "id" text PRIMARY KEY,
  "userId" text,
  "companyName" text NOT NULL,
  "website" text,
  "industry" text,
  "contactName" text,
  "contactEmail" text,
  "contactPhone" text,
  "companySize" text,
  "description" text,
  "targetCustomers" text,
  "locations" text,
  "businessHours" text,
  "address" text,
  "socialLinks" jsonb,
  "status" text NOT NULL DEFAULT 'lead',
  "notes" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS "company_contactEmail_lower_idx" ON "company" (lower("contactEmail"));

CREATE TABLE IF NOT EXISTS "orders" (
  "id" text PRIMARY KEY,
  "companyId" text NOT NULL,
  "userId" text,
  "plan" text NOT NULL,
  "basePrice" integer NOT NULL DEFAULT 0,
  "monthlyPrice" integer NOT NULL DEFAULT 0,
  "addOnPrice" integer NOT NULL DEFAULT 0,
  "totalPrice" integer NOT NULL DEFAULT 0,
  "paymentStatus" text NOT NULL DEFAULT 'unpaid',
  "orderStatus" text NOT NULL DEFAULT 'lead',
  "deliveryDate" timestamp,
  "notes" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "orders_companyId_idx" ON "orders" ("companyId");

CREATE TABLE IF NOT EXISTS "leads" (
  "id" text PRIMARY KEY,
  "name" text,
  "email" text,
  "phone" text,
  "company" text,
  "message" text,
  "source" text NOT NULL DEFAULT 'website',
  "status" text NOT NULL DEFAULT 'new',
  "qualification" text,
  "createdAt" timestamp NOT NULL DEFAULT now(),
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "activity_log" (
  "id" text PRIMARY KEY,
  "companyId" text,
  "userId" text,
  "action" text NOT NULL,
  "detail" text,
  "createdAt" timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS "settings" (
  "key" text PRIMARY KEY,
  "value" jsonb NOT NULL,
  "updatedAt" timestamp NOT NULL DEFAULT now()
);

-- Tracking columns (added later; safe to re-run) ---------------------------
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "requestedPlan" text;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "items" jsonb;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "clientEstimate" integer;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "currency" text NOT NULL DEFAULT 'USD';
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paidAmount" integer NOT NULL DEFAULT 0;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "paidAt" timestamp;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "ipAddress" text;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "userAgent" text;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "referrer" text;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "utm" jsonb;
CREATE INDEX IF NOT EXISTS "orders_createdAt_idx" ON "orders" ("createdAt" DESC);

ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "userId" text;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "ipAddress" text;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "userAgent" text;
ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "referrer" text;
CREATE INDEX IF NOT EXISTS "leads_createdAt_idx" ON "leads" ("createdAt" DESC);

ALTER TABLE "activity_log" ADD COLUMN IF NOT EXISTS "metadata" jsonb;
CREATE INDEX IF NOT EXISTS "activity_log_createdAt_idx" ON "activity_log" ("createdAt" DESC);

-- One-time cleanup of deploy-check test data (only matches claude-test-*@example.com).
DELETE FROM "orders" WHERE "companyId" IN (SELECT "id" FROM "company" WHERE "contactEmail" LIKE 'claude-test-%@example.com');
DELETE FROM "company" WHERE "contactEmail" LIKE 'claude-test-%@example.com';
DELETE FROM "leads" WHERE "email" LIKE 'claude-test-%@example.com';
DELETE FROM "user" WHERE "email" LIKE 'claude-test-%@example.com';
