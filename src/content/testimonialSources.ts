import reviewGithub from '@/assets/images/home/workspace/review-github.svg'
import reviewGithubZh from '@/assets/images/home/workspace/review-github-zh.svg'
import reviewInstagram from '@/assets/images/home/workspace/review-instagram.svg'
import reviewInstagramZh from '@/assets/images/home/workspace/review-instagram-zh.svg'
import reviewMedium from '@/assets/images/home/workspace/review-medium.svg'
import reviewMediumZh from '@/assets/images/home/workspace/review-medium-zh.svg'
import reviewYoutube from '@/assets/images/home/workspace/review-youtube.svg'
import type { TestimonialPlatform } from './testimonials'

export const platformNames: Record<TestimonialPlatform, string> = {
  producthunt: 'Product Hunt',
  medium: 'Medium',
  alternativeto: 'AlternativeTo'
}

export const communitySources = (isEn: boolean) => [
  { label: 'GitHub', icon: isEn ? reviewGithub : reviewGithubZh, url: 'https://github.com/CherryHQ/cherry-studio' },
  {
    label: 'Instagram',
    icon: isEn ? reviewInstagram : reviewInstagramZh,
    url: 'https://www.instagram.com/cherrystudio_official/'
  },
  {
    label: 'YouTube',
    icon: reviewYoutube,
    url: 'https://www.youtube.com/results?search_query=Cherry+Studio+AI+reviews'
  },
  {
    label: 'Medium',
    icon: isEn ? reviewMedium : reviewMediumZh,
    url: 'https://medium.com/@PowerUpSkills/the-one-ai-client-to-rule-them-all-cherry-studio-in-2025-ac71837eb892'
  }
]
