import type { Challenge } from 'altcha/types'

export const tutorialProducts = ['desktop', 'enterprise', 'mobile', 'other'] as const
export const topicLimit = 120
export const descriptionLimit = 500

export interface TutorialRequest {
  product: (typeof tutorialProducts)[number]
  topic: string
  description: string
  email: string
}

export type RequestError = keyof TutorialRequest | 'captcha' | 'rateLimited' | 'failed'

// Ops counts trimmed Unicode code points for text, but bytes for email addresses.
function validateTutorialRequest({ topic, description, email }: TutorialRequest): RequestError | undefined {
  if (!topic || Array.from(topic).length > topicLimit || /\p{Cc}/u.test(topic)) return 'topic'
  if (Array.from(description).length > descriptionLimit || /\p{Cc}/u.test(description.replace(/[\n\t]/g, ''))) {
    return 'description'
  }
  if (email && (new TextEncoder().encode(email).length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
    return 'email'
  }
}

export async function submitTutorialRequest(
  draft: TutorialRequest,
  solve: (challenge: Challenge) => Promise<string | undefined>,
  onSending: () => void
): Promise<'saved' | RequestError> {
  const request = {
    product: draft.product,
    topic: draft.topic.trim(),
    description: draft.description.trim().replace(/\r\n/g, '\n'),
    email: draft.email.trim()
  }
  const error = validateTutorialRequest(request)
  if (error) return error

  let altcha: string | undefined
  try {
    const response = await fetch('/api/captcha/challenge', {
      credentials: 'omit',
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000)
    })
    if (response.status === 429) return 'rateLimited'
    if (response.status !== 200) return 'captcha'
    const challenge = await response.json()
    if (!challenge?.parameters || !challenge.signature) return 'captcha'
    altcha = await solve(challenge)
    if (!altcha?.trim()) return 'captcha'
  } catch {
    return 'captcha'
  }

  onSending()
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15_000)
  try {
    const response = await fetch('/api/website/tutorial-requests', {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...request, altcha }),
      signal: controller.signal
    })
    if (response.status === 429) return 'rateLimited'
    const data = await response.json()
    if (response.status === 200 && data?.ok === true) return 'saved'
    if (data?.error?.code === 'captcha_invalid' || data?.error?.code === 'captcha_unavailable') return 'captcha'
    if (response.status === 400 && data?.error?.code === 'invalid_request') {
      const field = data.error.details?.field
      if (field === 'product' || field === 'topic' || field === 'description' || field === 'email') return field
    }
  } catch {
    // Timeouts, network errors and non-JSON responses must leave the draft intact.
  } finally {
    clearTimeout(timeout)
  }
  return 'failed'
}
