export interface OrganizationSettings {
  id: string
  showNameInSidebar?: boolean
  name: string
  slug: string
  address?: string | null
  postalCode?: string | null
  street?: string | null
  addressNumber?: string | null
  neighborhood?: string | null
  city?: string | null
  stateCode?: string | null
  email?: string | null
  phone?: string | null
  businessHours?: string | null
  timezone: string
  openingTime?: string | null
  closingTime?: string | null
  logoUrl?: string | null
  unitCount?: number | null
  planId?: string | null
  planName?: string
  amountCents?: number | null
  currency?: string
  canWrite?: boolean
  billingEnabled?: boolean
  billingStatus?: string
  hasBillingSubscription?: boolean
  paidUntil?: string | null
  nextBillingAt?: string | null
  cancelAtPeriodEnd?: boolean
  graceEndsAt?: string | null
  subscriptionStatus?: "legacy" | "pending_verification" | "trialing" | "trial_expired" | "active" | "past_due" | "suspended"
  billingCycle?: "monthly" | "annual"
  serverTime?: string
  purchaseContactUrl?: string | null
  requestedPlanId?: string | null
  requestedBillingCycle?: "monthly" | "annual" | null
  purchaseRequestedAt?: string | null
  trialStartedAt?: string | null
  trialEndsAt?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface UpdateOrganizationSettingsPayload {
  showNameInSidebar?: boolean
  name?: string
  address?: string | null
  email?: string | null
  phone?: string | null
  businessHours?: string | null
  timezone?: string
  openingTime?: string | null
  closingTime?: string | null
  logoUrl?: string | null
}
