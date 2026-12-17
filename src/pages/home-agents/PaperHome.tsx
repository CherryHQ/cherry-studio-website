import { useTranslation } from 'react-i18next'

import DemoMount from '@/components/demos/primitives/DemoMount'
import stats from '@/content/product-stats.json'
import { useChinaModels } from '@/hooks/useChinaModels'
import type en from '@/i18n/lang/en.json'
import { cn } from '@/lib/utils'
import { type Copy, paperArt } from './assets'
import { repo } from './Navigation'
import { CommunityGroups, Contributors, Testimonials } from './PaperCommunity'
import { Briefing, Knowledge, Research, Tools } from './PaperPanels'
import { useProductDownload } from './ProductLayout'
import {
  cardTitle,
  Heading,
  invert,
  label,
  ProductCTA,
  ProductFAQ,
  ProviderLogos,
  productContent,
  section,
  small
} from './ProductSections'

const icons = ['local', 'cloud', 'knowledge', 'backup']
const card =
  'flex flex-col justify-center gap-1.5 rounded-[clamp(20px,1.67vw,32px)] border border-[#efeff1] group-data-[dark=true]/site:border-[#292b32] bg-[var(--panel)] px-[clamp(16px,1.36vw,26px)] py-6'
const illustration = '@container grid grid-cols-1 place-items-center rounded-[clamp(20px,1.67vw,32px)] py-5 md:py-4'
export type PaperCopy = typeof en.paper_home

export function PaperHome({ c, docs, language }: { c: Copy; docs: string; language: string }) {
  const { i18n, t } = useTranslation()
  const download = useProductDownload()
  const featured = useChinaModels()
  // Both locales share the logo row. Keep model counts and copy specific to each site.
  const catalog = language.startsWith('zh') ? featured : null
  const list = catalog?.families
    .slice(0, 3)
    .map(({ label }) => label)
    .join('、')
  const copy = i18n.getFixedT(language)('paper_home', {
    returnObjects: true,
    list,
    model: catalog?.families[0]?.label
  }) as PaperCopy
  const figures = [
    catalog?.count ?? stats.labels.models,
    stats.labels.assistants,
    stats.labels.translateLanguages,
    stats.labels.mcpServers
  ]
  const questions = i18n.getFixedT(language)('home_faq.items', { returnObjects: true }) as typeof en.home_faq.items
  const items = [4, 1, 5, 2, 3, 6, 7].map((id) => ({ id, ...questions[id] }))
  return (
    <>
      <div className={productContent}>
        <section className={section}>
          <Heading tag="OVERVIEW" lines={copy.overview} />
          <div className="grid gap-[clamp(12px,1.04vw,20px)] min-[360px]:grid-cols-2 lg:grid-cols-4">
            {copy.stats.map(([title, text], i) => (
              <div
                className={cn(card, 'min-h-[min(13.54vw,260px)] justify-start lg:pt-[min(2.66vw,51px)]')}
                key={title}>
                <p className="text-[clamp(28px,2vw,38px)] font-medium leading-[1.37] tracking-[-.032em]">
                  {figures[i]}
                </p>
                <h3 className="font-semibold text-[clamp(16px,.94vw,18px)] leading-[1.56]">{title}</h3>
                <p className={cn(small, 'text-[clamp(14px,.84vw,16px)] leading-[1.69]')}>{text}</p>
              </div>
            ))}
          </div>
        </section>
        <section id="workspace" className={cn(section, 'lg:space-y-[min(2.71vw,52px)]')}>
          <Heading tag="WORKSPACE" lines={copy.workspace} />
          <div className="relative isolate grid w-full aspect-[1280/809] place-items-center overflow-hidden rounded-[clamp(16px,2.3vw,44px)] bg-[#f1f3fa] group-data-[dark=true]/site:bg-[#10131d]">
            <span className="absolute inset-0 -z-10 group-data-[dark=true]/site:opacity-28 [&>img]:absolute">
              <img alt="" src={paperArt('blue.svg')} className="-left-[20.3%] -top-[31%] w-[75%]" />
              <img alt="" src={paperArt('purple.svg')} className="left-[22.65%] -top-[38.3%] w-[76.2%]" />
              <img alt="" src={paperArt('yellow.svg')} className="left-[11.56%] top-[14.83%] w-[75.47%]" />
              <img alt="" src={paperArt('green.svg')} className="-left-[32%] top-[17.9%] w-[66.88%]" />
            </span>
            <DemoMount
              key={language}
              className="absolute inset-0"
              load={() => import('@/components/demos/agents/workspace/WorkspaceDemo')}
            />
          </div>
        </section>
        <section id="feature-0" className={cn(section, 'lg:py-[min(5.63vw,108px)] lg:space-y-[min(2.86vw,55px)]')}>
          <Heading tag="CHERRY AGENT" lines={copy.agent} />
          <div id="practice" className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6 scroll-mt-24">
            {copy.examples.map(([title, text], i) => (
              <article key={title} id={`example-${i}`} className="scroll-mt-24 lg:pb-2">
                <div className={cn(illustration, 'bg-[#f3f5f9] group-data-[dark=true]/site:bg-[#13161d]')}>
                  <div className="grid grid-cols-1 w-full min-h-[calc(57.32cqw-2.5rem)] place-items-center text-[clamp(11px,2.548cqw,16px)] md:min-h-[calc(57.32cqw-2rem)]">
                    {i ? <Briefing demo={copy.demo} /> : <Research demo={copy.demo} />}
                  </div>
                </div>
                <h3 className={cardTitle}>{title}</h3>
                <p className={small}>{text}</p>
              </article>
            ))}
          </div>
        </section>
        <section
          id="feature-1"
          className={cn(
            section,
            'lg:py-[min(6.04vw,116px)] space-y-[clamp(28px,2.3vw,44px)]',
            catalog && '@container md:space-y-[clamp(28px,2.92vw,44px)]'
          )}>
          <Heading tag="AI MODELS" lines={copy.models} modelSection={!!catalog} />
          <ProviderLogos catalog={featured} />
          <div
            className={cn(
              'grid gap-[clamp(14px,1.15vw,22px)] md:grid-cols-3',
              catalog && 'md:gap-[clamp(14px,1.72cqw,22px)]'
            )}>
            {copy.options.map(([title, text], i) => (
              <div
                key={title}
                className={cn(
                  card,
                  'min-h-[min(13.125vw,252px)] justify-start gap-0 lg:px-[min(1.51vw,29px)] lg:pt-[min(2.4vw,46px)]',
                  catalog && 'lg:min-h-[19.69cqw] lg:rounded-[2.5cqw] lg:px-[2.27cqw] lg:pt-[3.59cqw]'
                )}>
                <p
                  className={cn(
                    label,
                    'lg:whitespace-pre leading-[2.23]',
                    catalog && 'md:text-[clamp(11px,1.02cqw,13px)]'
                  )}>
                  {['01   /   CLOUD', '02   /   LOCAL', '03   /   ASSISTANTS'][i]}
                </p>
                <h3
                  className={cn(
                    'font-semibold text-[clamp(20px,1.36vw,26px)] leading-[1.385] mb-3',
                    catalog && 'md:text-[clamp(20px,2.03cqw,26px)]'
                  )}>
                  {title}
                </h3>
                <p
                  className={cn(
                    small,
                    catalog && 'md:text-[clamp(14px,1.33cqw,17px)]',
                    catalog && i === 0 && 'text-balance'
                  )}>
                  {text}
                </p>
              </div>
            ))}
          </div>
        </section>
        <div className={cn(section, 'lg:py-[min(5.42vw,104px)] space-y-[clamp(56px,3.75vw,72px)]')}>
          {(['knowledge', 'mcp'] as const).map((name, i) => (
            <section
              key={name}
              id={`feature-${i + 2}`}
              className={cn(
                'grid grid-cols-1 scroll-mt-28 items-center justify-between gap-7 md:gap-0',
                i ? 'md:grid-cols-[52.35%_40.15%]' : 'md:grid-cols-[40.15%_52.35%]'
              )}>
              <Heading
                tag={i ? 'MCP TOOLS' : 'KNOWLEDGE BASE'}
                lines={copy[name]}
                href={`${docs}advanced-basic/${i ? 'extensions/mcp' : 'knowledge-content/notes-knowledge-agent'}/`}
              />
              <div
                className={cn(
                  illustration,
                  i
                    ? 'bg-linear-to-b from-[#efeaf9] to-[#e1d5fb] group-data-[dark=true]/site:from-[#251d32] group-data-[dark=true]/site:to-[#34234d] md:order-first'
                    : 'bg-[#e1e8ef] group-data-[dark=true]/site:bg-[#182338]'
                )}>
                <div className="grid grid-cols-1 w-full min-h-[calc(65.97cqw-2.5rem)] place-items-center text-[clamp(11px,2.388cqw,16px)] md:min-h-[calc(65.97cqw-2rem)]">
                  {i ? <Tools c={c} demo={copy.demo} /> : <Knowledge c={c} demo={copy.demo} />}
                </div>
              </div>
            </section>
          ))}
        </div>
        <section className={cn(section, 'lg:py-[min(5.52vw,106px)] lg:space-y-[min(2.92vw,56px)]')}>
          <Heading tag="DATA & PRIVACY" lines={copy.privacy} />
          <div className="grid gap-x-5 gap-y-[18px] md:grid-cols-2">
            {copy.data.map(([title, text], i) => {
              return (
                <div
                  key={title}
                  className="flex flex-col justify-center gap-3 min-h-[min(9.69vw,186px)] rounded-3xl shadow-[0_2px_5px_#24170f0d] bg-[var(--tint)] p-[clamp(22px,1.56vw,30px)]">
                  <h3 className="inline-flex items-center gap-3.5 font-semibold text-[clamp(18px,1.15vw,22px)] leading-[1.64]">
                    <img loading="lazy" alt="" className={invert} src={paperArt(`${icons[i]}.svg`)} />
                    {title}
                  </h3>
                  <p className={cn(small, 'max-w-[558px] leading-[1.706]')}>{text}</p>
                </div>
              )
            })}
          </div>
        </section>
      </div>
      <Testimonials />
      <div className={productContent}>
        <Contributors />
        {language.startsWith('zh') && <CommunityGroups />}
        <ProductFAQ lines={copy.faq} href={docs} items={items} />
      </div>
      <ProductCTA
        primaryDownload
        lines={download.mobile ? [copy.cta[0], t('mobile_showcase.platforms'), copy.cta[2]] : copy.cta}
        downloadLabel={download.label}
        downloadHref={download.href}
        repository={repo}
      />
    </>
  )
}
