import { Check } from 'lucide-react'

import { isPreviewEnvironment } from '@/utils/urls'

export type SubscriptionPlanKey = 'plus' | 'flash'

function parseBooleanFlag(value?: string | null): boolean | undefined {
  const normalized = value?.trim().toLowerCase()
  if (normalized === 'true' || normalized === '1') return true
  if (normalized === 'false' || normalized === '0') return false
  return undefined
}

/**
 * Controls visibility of the official Cherry Relay remote-control benefit on subscription price cards.
 * Enabled by default; can be overridden via build-time env vars (per-plan or shared)
 * or locally/on branch previews via `?remote_control=0|1`.
 */
export function isRemoteControlBenefitEnabled(plan: SubscriptionPlanKey, search?: string): boolean {
  if (isPreviewEnvironment()) {
    const query = search ?? (typeof window !== 'undefined' ? window.location.search : '')
    const previewFlag = parseBooleanFlag(new URLSearchParams(query).get('remote_control'))
    if (previewFlag !== undefined) return previewFlag
  }

  const planFlag =
    plan === 'plus'
      ? parseBooleanFlag(import.meta.env.VITE_PLUS_REMOTE_CONTROL_ENABLED)
      : parseBooleanFlag(import.meta.env.VITE_FLASH_REMOTE_CONTROL_ENABLED)

  if (planFlag !== undefined) return planFlag

  return parseBooleanFlag(import.meta.env.VITE_SUBSCRIPTION_REMOTE_CONTROL_ENABLED) ?? true
}

interface PricingCardBenefitsProps {
  items: string[]
}

export default function PricingCardBenefits({ items }: PricingCardBenefitsProps) {
  if (items.length === 0) return null

  return (
    <ul className="mx-auto mt-5 flex w-fit max-w-full flex-col items-start gap-2 text-sm leading-6 text-foreground">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2 text-left">
          <Check className="mt-1 size-4 shrink-0 text-primary" strokeWidth={2.2} aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}
