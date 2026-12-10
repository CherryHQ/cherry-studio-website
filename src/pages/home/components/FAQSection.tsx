import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

interface FAQItem {
  question: string
  answer: string
}

export default function FAQSection() {
  const { t } = useTranslation()
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const items = t('home_page.copy.home_faq.items', { returnObjects: true }) as FAQItem[]
  const midpoint = Math.ceil(items.length / 2)

  return (
    <section id="faq" aria-labelledby="home-faq-heading" className="home-section bg-background">
      <div className="home-container">
        <header className="text-center">
          <h2 id="home-faq-heading" className="home-heading">
            {t('home_page.design.faq_title')}
          </h2>
          <p className="home-subtitle mt-4">{t('home_page.design.faq_subtitle')}</p>
        </header>
        <div className="home-section-content grid min-[1001px]:grid-cols-2 min-[1001px]:gap-x-16">
          {[items.slice(0, midpoint), items.slice(midpoint)].map((column, columnIndex) => (
            <div key={columnIndex}>
              {column.map(({ question, answer }, index) => {
                const itemIndex = columnIndex * midpoint + index
                const isOpen = openIndex === itemIndex
                const panelId = `home-faq-answer-${itemIndex}`
                return (
                  <div key={question} className="border-t border-border">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => setOpenIndex(isOpen ? null : itemIndex)}
                        className="group flex min-h-20 w-full cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-6 text-left text-base font-medium leading-[1.5] text-white/90 light:text-foreground transition-colors hover:text-white aria-expanded:text-[#ffd4d8] light:hover:text-[#86354c] light:aria-expanded:text-[#9c324e] light:focus-visible:outline-primary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white min-[1001px]:text-[19px]">
                        {question}
                        <span
                          aria-hidden="true"
                          className="grid size-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.025] text-muted-foreground transition-colors group-hover:border-white/25 group-hover:text-white group-aria-expanded:border-[#ff7f89]/30 group-aria-expanded:bg-[#ff7580]/10 group-aria-expanded:text-[#ff9da5] light:bg-card light:border-border light:group-hover:border-hairline-strong light:group-hover:text-foreground light:group-aria-expanded:bg-[#f9e5e5] light:group-aria-expanded:text-[#9c324e] light:group-aria-expanded:border-[#e4bec7]">
                          <Plus
                            aria-hidden="true"
                            className={cn(
                              'size-4 shrink-0 transition-transform duration-300 ease-in-out motion-reduce:transition-none',
                              isOpen && 'rotate-45'
                            )}
                          />
                        </span>
                      </button>
                    </h3>
                    <div
                      id={panelId}
                      aria-hidden={!isOpen}
                      className={cn(
                        'grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none',
                        isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                      )}>
                      <div className="min-h-0 overflow-hidden">
                        <p className="max-w-[60ch] pr-6 pb-6 pl-2.5 text-[15px] leading-[1.7] text-muted-foreground">
                          {answer}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
