import { sectionTitle } from '@/components/website/productTypography'

interface SectionHeadingProps {
  id?: string
  title: string
  intro: string
}

export function SectionHeading({ id, title, intro }: SectionHeadingProps) {
  return (
    <header className="home-feature-reveal mx-auto grid max-w-3xl gap-2.5 text-center">
      <h2 id={id} className={sectionTitle}>
        {title}
      </h2>
      <p className="mx-auto max-w-[40rem] text-balance text-[15px] leading-relaxed text-muted-foreground md:text-base">
        {intro}
      </p>
    </header>
  )
}
