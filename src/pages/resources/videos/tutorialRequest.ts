export interface TutorialRequest {
  product?: 'desktop' | 'enterprise' | 'mobile' | 'other'
  topic: string
  details?: string
  email?: string
}

export const tutorialTopicLimit = 120
export const tutorialDetailsLimit = 500

// Clear the draft only on 'saved'. A proxy error or SPA fallback must never look like success.
export async function submitTutorialRequest(
  { product = 'desktop', topic, details, email }: TutorialRequest,
  signal?: AbortSignal
): Promise<
  'saved' | 'invalid_product' | 'invalid_topic' | 'invalid_details' | 'invalid_email' | 'rate_limited' | 'failed'
> {
  try {
    const response = await fetch('/api/website/tutorial-requests', {
      method: 'POST',
      credentials: 'omit',
      redirect: 'error',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ product, topic: topic.trim(), details: details?.trim(), email: email?.trim() }),
      signal
    })
    if (response.status === 429) return 'rate_limited'
    const data = await response.json()
    if (response.status === 200 && data?.ok === true) return 'saved'
    if (response.status === 400) {
      const code = data?.error?.code
      if (
        code === 'invalid_product' ||
        code === 'invalid_topic' ||
        code === 'invalid_details' ||
        code === 'invalid_email'
      ) {
        return code
      }
    }
  } catch {
    // Keep the draft for retry on network, abort or malformed response errors.
  }
  return 'failed'
}
