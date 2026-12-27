import type { SyntheticEvent } from 'react'

declare const __IMAGE_SRCSETS__: Record<string, string>

type ImageOptions = { srcSet?: string; onError?: () => void }

export function responsiveImage(src: string, options: ImageOptions = {}) {
  const generated = typeof __IMAGE_SRCSETS__ === 'undefined' ? undefined : __IMAGE_SRCSETS__[src]
  return {
    srcSet: options.srcSet ?? generated,
    src,
    onError({ currentTarget: image }: SyntheticEvent<HTMLImageElement>) {
      // A missing srcset candidate doesn't automatically fall back to src during a rollout.
      if (image.srcset && image.currentSrc !== image.src) {
        image.removeAttribute('srcset')
        return
      }
      options.onError?.()
    }
  }
}
