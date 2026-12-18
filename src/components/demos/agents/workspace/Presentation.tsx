import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Ellipsis,
  FolderOpen,
  List,
  Minimize2,
  PanelRightClose,
  RefreshCw,
  RotateCcw,
  SquareDashedMousePointer,
  X,
  ZoomIn,
  ZoomOut
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import glass from '@/assets/images/home-agents/cherry-glass.webp'
import smallGlass from '@/assets/images/home-agents/cherry-glass.webp?small&url'
import deepseek from '@/assets/images/provider_logo/deepseek-color.svg'
import google from '@/assets/images/provider_logo/google-color.svg'
import mistral from '@/assets/images/provider_logo/mistral-color.svg'
import ollama from '@/assets/images/provider_logo/ollama.svg'
import openai from '@/assets/images/provider_logo/openai.svg'
import qwen from '@/assets/images/provider_logo/qwen-color.svg'
import { chineseModelFamilies } from '@/content/demos/modelFamilies'
import { responsiveImage } from '@/lib/images'
import type { WorkspaceCopy } from './WorkspaceDemo'

const providers = {
  zh: chineseModelFamilies,
  en: { DeepSeek: deepseek, Qwen: qwen, Mistral: mistral, Google: google, OpenAI: openai, Ollama: ollama }
}
const team = [
  [2, '📊'],
  [1, '📒'],
  [9, '🎨']
] as const

/** The same 16:9 slide is used at both thumbnail and PowerPoint preview sizes. */
export function Slide({ copy, index }: { copy: WorkspaceCopy; index: number }) {
  const { i18n } = useTranslation()
  const locale = (i18n.resolvedLanguage || i18n.language).startsWith('en') ? 'en' : 'zh'
  return (
    <div className="@container relative aspect-video w-full overflow-hidden bg-[radial-gradient(circle_at_90%_24%,#a72149,transparent_58%),radial-gradient(circle_at_75%_108%,#eb4f63,transparent_49%)] bg-[#210815] font-[Helvetica_Neue,Arial,sans-serif] text-white">
      <div className="absolute inset-x-[6.75%] top-[8%] flex justify-between text-[1.8cqw] font-medium text-[#f2bbc9]">
        <span>0{index + 1}　/　03</span>
        {index > 0 && <span className="text-[2cqw] text-white">Cherry Studio</span>}
      </div>
      {index === 0 ? (
        <>
          <img
            sizes="(min-width: 1506px) 425px, 30vw"
            {...responsiveImage(glass, { srcSet: `${smallGlass} 480w, ${glass} 960w` })}
            alt=""
            className="absolute top-[10%] left-[46%] w-1/2 -rotate-3"
          />
          <div className="absolute top-[37%] left-[6.5%] text-[7.125cqw] leading-tight font-bold tracking-[-.045em]">
            Cherry Studio
          </div>
          <div className="absolute top-[55%] left-[6.75%] text-[2.875cqw] text-[#ffd6dd]">{copy.slides[0]}</div>
          <div className="absolute bottom-[8%] left-[6.75%] text-[1.875cqw] text-[#ffe4ed]">{copy.domain}</div>
        </>
      ) : (
        <>
          <div className="absolute top-[27%] left-[6.5%] text-[5.25cqw] font-bold tracking-[-.035em]">
            {copy.slides[index]}
          </div>
          <div className="absolute inset-x-[6.75%] top-[49%] flex justify-between">
            {index === 1
              ? Object.entries(providers[locale]).map(([name, logo]) => (
                  <div key={name} className="w-[12.25cqw] text-center text-[2.1cqw]">
                    <div className="mb-[2.5cqw] grid aspect-square place-items-center rounded-[2.9cqw] bg-[#fffafc]">
                      <img src={logo} alt="" className="size-[6.75cqw]" />
                    </div>
                    {name}
                  </div>
                ))
              : team.map(([id, emoji]) => (
                  <div
                    key={id}
                    className="flex h-[20cqw] w-[27.3cqw] flex-col justify-between rounded-[2cqw] bg-[#fff7fa] p-[2.6cqw] text-[2.55cqw] font-semibold text-[#270c1a]">
                    <span className="grid size-[5.6cqw] place-items-center rounded-full bg-[#efe5db] text-[4cqw] leading-none">
                      {emoji}
                    </span>
                    {copy.agents[id]}
                  </div>
                ))}
          </div>
        </>
      )}
    </div>
  )
}

/** ArtifactPane maximized in the chat column, with the file tree collapsed. */
export function PresentationPreview({ copy, children }: { copy: WorkspaceCopy; children: ReactNode }) {
  return (
    <div
      data-part="preview"
      className="absolute inset-0 flex flex-col overflow-hidden bg-background text-muted-foreground opacity-0">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border/60 px-2">
        <List size={16} className="mx-1.5" />
        <div className="flex h-7 max-w-48 items-center gap-1 rounded-lg bg-accent pr-1 pl-2 text-sm text-foreground italic">
          <span className="truncate">{copy.file}</span>
          <X size={12} className="mx-1 shrink-0" />
        </div>
        <Ellipsis className="ml-auto" size={16} />
        <Minimize2 className="mx-1.5" size={16} />
        <PanelRightClose size={16} className="mr-1.5" />
      </div>
      <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border/60 pr-2 pl-3 text-xs tabular-nums [&>svg]:box-content [&>svg]:size-4 [&>svg]:p-1.5">
        <span className="mr-auto truncate text-sm text-foreground">{copy.file}</span>
        <ChevronLeft />
        <span className="flex min-w-14 justify-center gap-1">
          <span className="grid">
            {copy.slides.map((title, i) => (
              <span key={title} data-part="number" className="col-start-1 row-start-1">
                {i + 1}
              </span>
            ))}
          </span>{' '}
          / {copy.slides.length}
        </span>
        <ChevronRight />
        <span className="mx-1 h-4 w-px bg-border" />
        <ZoomOut />
        <span className="min-w-12 text-center">100%</span>
        <ZoomIn />
        <RotateCcw className="opacity-50" />
        <SquareDashedMousePointer />
        <RefreshCw />
        <span className="flex items-center gap-1 px-1.5">
          <FolderOpen size={16} />
          <ChevronDown size={14} />
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">
        <div data-part="pages" className="flex flex-col gap-5">
          {copy.slides.map((title, index) => (
            <div key={title} className="shadow-[0_2px_8px_#00000026]">
              <Slide copy={copy} index={index} />
            </div>
          ))}
        </div>
      </div>
      {children}
    </div>
  )
}
