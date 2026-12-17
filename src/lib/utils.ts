import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Vite resolves images to URLs, Next.js returns static image metadata.
export const imageUrl = (image: string | { src: string }) => (typeof image === 'string' ? image : image.src)
