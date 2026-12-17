import { useState } from 'react'

import { cn } from '@/lib/utils'
import { SectionHeading } from './SectionHeading'
import { useHomeDesign } from './useHomeDesign'

export default function FAQSection() {
  const {
    copy: { faq },
    art
  } = useHomeDesign()
  const [open, setOpen] = useState<number | null>(0)
  return (
    <section id="faq" className="mx-auto max-w-[840px] scroll-mt-4 px-5 py-12 sm:px-8 lg:py-20">
      <SectionHeading {...faq} />
      <div className="mt-9 divide-y divide-foreground/10 border-y border-foreground/10">
        {faq.items.map(({ question, answer }, index) => {
          const expanded = open === index
          const id = `faq-answer-${index}`
          return (
            <div key={question}>
              <h3>
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-[15px] font-medium leading-6 transition-colors hover:text-[#ff898d] sm:text-base"
                  aria-controls={id}
                  aria-expanded={expanded}
                  onClick={() => setOpen(expanded ? null : index)}>
                  {question}
                  <img
                    alt=""
                    src={expanded ? art.faqMinus : art.faqPlus}
                    className={cn(
                      'size-5 shrink-0 light:invert motion-safe:transition-transform motion-safe:duration-300',
                      expanded && 'rotate-180'
                    )}
                  />
                </button>
              </h3>
              <div
                id={id}
                aria-hidden={!expanded}
                className={cn(
                  'grid motion-safe:transition-[grid-template-rows,opacity] motion-safe:duration-300 ease-in-out',
                  expanded ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                )}>
                <div className="min-h-0 overflow-hidden">
                  <p className="max-w-[44rem] pb-5 text-[15px] leading-relaxed text-muted-foreground">{answer}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
