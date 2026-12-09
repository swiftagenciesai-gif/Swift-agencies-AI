// Central pricing configuration. These values are the defaults; the admin
// settings table can override them at runtime (see lib/settings.ts).

export type Plan = {
  id: string
  name: string
  price: number // one-time setup price in USD, 0 = custom
  monthlyPrice: number // recurring maintenance price in USD, 0 = custom
  botCount: string
  tagline: string
  popular?: boolean
  custom?: boolean
  features: string[]
}

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 1500,
    monthlyPrice: 329,
    botCount: "1 website chatbot",
    tagline: "A focused website chatbot with the essentials handled for you.",
    features: [
      "Rapid customer support",
      "Lead generation",
      "Custom AI chatbot",
      "FAQ answering",
      "Basic knowledge base",
      "Custom personality",
      "Deployment support",
      "Basic chatbot management",
      "Monthly support and tuning",
    ],
  },
  {
    id: "growth",
    name: "Growth",
    price: 2900,
    monthlyPrice: 699,
    botCount: "Up to 2 website chatbots",
    popular: true,
    tagline: "Smarter AI behavior, better management, and workflows for growing teams.",
    features: [
      "Everything in Starter",
      "Ongoing support and optimization",
      "Appointment booking",
      "Advanced AI behavior",
      "Advanced knowledge base",
      "Lead qualification",
      "Human escalation",
      "Bot management dashboard",
      "Analytics and conversation review",
      "Custom workflows",
      "Integrations",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: 5900,
    monthlyPrice: 999,
    botCount: "Up to 5 website chatbots",
    tagline: "Advanced AI systems, multiple bots, and hands-on management at scale.",
    features: [
      "Everything in Growth",
      "Sophisticated AI behavior",
      "AI-to-AI workflows",
      "Advanced chatbot management",
      "Up to 5 coordinated chatbots",
      "Multiple workflows",
      "Advanced integrations",
      "CRM integration",
      "Custom API integrations",
      "Advanced analytics",
      "Multiple knowledge sources",
      "Advanced automation",
      "Custom development",
      "Dedicated support and optimization",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 0,
    monthlyPrice: 0,
    botCount: "Custom AI system — requires 5 or more chatbots",
    custom: true,
    tagline: "Custom AI systems, strategy, and dedicated ongoing support.",
    features: [
      "Everything in Pro",
      "Custom integrations",
      "API access",
      "Advanced automation",
      "Dedicated support",
      "Custom AI systems",
    ],
  },
]

export type AddOn = {
  id: string
  name: string
  price: number
  description: string
}

export const ADD_ONS: AddOn[] = [
  { id: "additional-chatbot", name: "Additional chatbot", price: 399, description: "Add another custom chatbot." },
  { id: "crm-integration", name: "CRM integration", price: 250, description: "Sync leads to your CRM." },
  { id: "calendar-integration", name: "Calendar integration", price: 150, description: "Let customers book time." },
  { id: "custom-api", name: "Custom API", price: 500, description: "Connect to your systems." },
  { id: "advanced-analytics", name: "Advanced analytics", price: 200, description: "Deeper insight dashboards." },
  { id: "custom-workflow", name: "Custom workflow", price: 300, description: "Bespoke conversation flows." },
  { id: "multilingual", name: "Multilingual support", price: 250, description: "Speak to global customers." },
  { id: "priority-development", name: "Priority development", price: 400, description: "Jump the build queue." },
  { id: "monthly-maintenance", name: "Monthly maintenance", price: 99, description: "Ongoing tuning & updates." },
  { id: "advanced-knowledge", name: "Advanced knowledge base", price: 200, description: "More sources & documents." },
]

// Features shown in the wizard. Some carry a price impact.
export type FeatureOption = {
  id: string
  name: string
  price: number
}

export const FEATURES: FeatureOption[] = [
  { id: "faq", name: "FAQ answering", price: 0 },
  { id: "lead-capture", name: "Lead capture", price: 0 },
  { id: "lead-qualification", name: "Lead qualification", price: 100 },
  { id: "appointment-booking", name: "Appointment booking", price: 150 },
  { id: "calendar-integration", name: "Calendar integration", price: 150 },
  { id: "email-notifications", name: "Email notifications", price: 0 },
  { id: "crm-integration", name: "CRM integration", price: 250 },
  { id: "quote-requests", name: "Quote requests", price: 100 },
  { id: "product-recommendations", name: "Product recommendations", price: 100 },
  { id: "order-tracking", name: "Order tracking", price: 150 },
  { id: "human-handoff", name: "Human handoff", price: 0 },
  { id: "human-escalation", name: "Human escalation", price: 0 },
  { id: "customer-feedback", name: "Customer feedback", price: 0 },
  { id: "review-collection", name: "Review collection", price: 50 },
  { id: "multilingual", name: "Multilingual support", price: 250 },
  { id: "analytics", name: "Analytics", price: 100 },
  { id: "conversation-history", name: "Conversation history", price: 0 },
  { id: "custom-workflows", name: "Custom workflows", price: 300 },
  { id: "api-integrations", name: "API integrations", price: 500 },
  { id: "webhooks", name: "Webhooks", price: 100 },
  { id: "custom-forms", name: "Custom forms", price: 50 },
  { id: "file-uploads", name: "File uploads", price: 50 },
  { id: "knowledge-base", name: "Knowledge base", price: 0 },
  { id: "website-knowledge", name: "Website knowledge", price: 0 },
  { id: "automated-follow-ups", name: "Automated follow-ups", price: 100 },
  { id: "business-hours", name: "Business-hours behavior", price: 0 },
  { id: "emergency-escalation", name: "Emergency escalation", price: 50 },
  { id: "custom-integrations", name: "Custom integrations", price: 500 },
]

export const GOALS = [
  "Customer support",
  "FAQ",
  "Lead generation",
  "Sales",
  "Appointment booking",
  "Lead qualification",
  "Product recommendations",
  "Service recommendations",
  "Order tracking",
  "Quote generation",
  "Contact collection",
  "Technical support",
  "Employee support",
  "Website navigation",
  "Review collection",
  "Feedback",
  "Customer onboarding",
  "Custom",
]

export type Integration = {
  id: string
  name: string
  available: boolean
}

export const INTEGRATIONS: Integration[] = [
  { id: "google-calendar", name: "Google Calendar", available: false },
  { id: "calendly", name: "Calendly", available: false },
  { id: "hubspot", name: "HubSpot", available: false },
  { id: "salesforce", name: "Salesforce", available: false },
  { id: "slack", name: "Slack", available: false },
  { id: "gmail", name: "Gmail", available: false },
  { id: "outlook", name: "Outlook", available: false },
  { id: "zapier", name: "Zapier", available: false },
  { id: "make", name: "Make", available: false },
  { id: "stripe", name: "Stripe", available: false },
  { id: "shopify", name: "Shopify", available: false },
  { id: "wordpress", name: "WordPress", available: false },
  { id: "webflow", name: "Webflow", available: false },
  { id: "wix", name: "Wix", available: false },
  { id: "gohighlevel", name: "GoHighLevel", available: false },
  { id: "custom-api", name: "Custom API", available: false },
  { id: "webhooks", name: "Webhooks", available: false },
]

export const INDUSTRIES = [
  "Restaurants",
  "Real Estate",
  "Dental",
  "Law",
  "Home Services",
  "E-commerce",
  "SaaS",
  "Automotive",
  "Hotels",
  "Marketing Agencies",
  "Professional Services",
  "Local Businesses",
  "Other",
]

export const COMPANY_STATUSES = [
  "lead",
  "consultation",
  "configuring",
  "awaiting-payment",
  "paid",
  "building",
  "testing",
  "client-review",
  "delivered",
  "live",
  "paused",
  "cancelled",
]

export function calcTotal(opts: {
  basePrice: number
  featureIds?: string[]
  addOnIds?: string[]
}): { base: number; addOns: number; total: number } {
  const base = opts.basePrice
  const featureTotal = (opts.featureIds ?? []).reduce((sum, id) => {
    const f = FEATURES.find((x) => x.id === id)
    return sum + (f?.price ?? 0)
  }, 0)
  const addOnTotal = (opts.addOnIds ?? []).reduce((sum, id) => {
    const a = ADD_ONS.find((x) => x.id === id)
    return sum + (a?.price ?? 0)
  }, 0)
  const addOns = featureTotal + addOnTotal
  return { base, addOns, total: base + addOns }
}

export function planById(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id)
}

// Capabilities offered on /configure. Setup/monthly cost scales with how much
// work each one is to build and maintain. `includedFrom` is the lowest plan
// tier that bundles it. Shared by the configure page and /api/onboarding so the
// saved quote always matches what the customer saw.
export type Capability = {
  label: string
  setup: number
  monthly: number
  includedFrom: string
}

export const CAPABILITIES: Capability[] = [
  { label: "Lead generation", setup: 20, monthly: 5, includedFrom: "starter" },
  { label: "Rapid customer support", setup: 20, monthly: 5, includedFrom: "starter" },
  { label: "Appointment booking", setup: 40, monthly: 10, includedFrom: "growth" },
  { label: "Ongoing support and optimization", setup: 30, monthly: 10, includedFrom: "growth" },
  { label: "Sophisticated AI behavior", setup: 60, monthly: 15, includedFrom: "pro" },
  { label: "AI-to-AI workflows", setup: 100, monthly: 25, includedFrom: "pro" },
  { label: "Advanced chatbot management", setup: 45, monthly: 12, includedFrom: "pro" },
]

export const TIER_ORDER = ["starter", "growth", "pro", "enterprise"]

/** Same quote logic as the configure page: auto-upgrades the plan when a picked capability needs a higher tier. */
export function quote(planId: string, needLabels: string[]) {
  const picked = CAPABILITIES.filter((c) => needLabels.includes(c.label))
  const chosen = PLANS.find((p) => p.id === planId)
  if (!chosen) return null
  const requiredIndex = picked.reduce((max, c) => Math.max(max, TIER_ORDER.indexOf(c.includedFrom)), 0)
  const chosenIndex = TIER_ORDER.indexOf(chosen.id)
  const plan = requiredIndex > chosenIndex ? PLANS.find((p) => p.id === TIER_ORDER[requiredIndex]) ?? chosen : chosen
  const addOnSetup = picked.reduce((sum, c) => sum + c.setup, 0)
  const addOnMonthly = picked.reduce((sum, c) => sum + c.monthly, 0)
  return {
    plan,
    needs: picked.map((c) => c.label),
    setupPrice: plan.custom ? 0 : plan.price + addOnSetup,
    monthlyPrice: plan.custom ? 0 : plan.monthlyPrice + addOnMonthly,
    addOnPrice: plan.custom ? 0 : addOnSetup,
  }
}
