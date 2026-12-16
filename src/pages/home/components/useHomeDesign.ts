import { createContext, useContext } from 'react'
import { useTranslation } from 'react-i18next'

import arcs from '@/assets/images/home/workspace/arcs.png'
import bot from '@/assets/images/home/workspace/bot.svg'
import check from '@/assets/images/home/workspace/check.svg'
import checkZh from '@/assets/images/home/workspace/check-zh.svg'
import clock from '@/assets/images/home/workspace/clock.svg'
import clockZh from '@/assets/images/home/workspace/clock-zh.svg'
import faqMinus from '@/assets/images/home/workspace/faq-minus.svg'
import faqMinusZh from '@/assets/images/home/workspace/faq-minus-zh.svg'
import faqPlus from '@/assets/images/home/workspace/faq-plus.svg'
import faqPlusZh from '@/assets/images/home/workspace/faq-plus-zh.svg'
import fileDownload from '@/assets/images/home/workspace/file-download.svg'
import knowledgeArrowUpRight1 from '@/assets/images/home/workspace/knowledge-arrow-up-right1.svg'
import logo from '@/assets/images/home/workspace/logo.png'
import morePlatforms from '@/assets/images/home/workspace/more-platforms.svg'
import presentation from '@/assets/images/home/workspace/presentation.svg'
import providerDeepSeekLogo from '@/assets/images/home/workspace/provider-deep-seek-logo.svg'
import providerGlm from '@/assets/images/home/workspace/provider-glm.svg'
import providerGrok from '@/assets/images/home/workspace/provider-grok.svg'
import providerGroq from '@/assets/images/home/workspace/provider-groq.svg'
import providerKimi from '@/assets/images/home/workspace/provider-kimi.svg'
import providerKimiZh from '@/assets/images/home/workspace/provider-kimi-zh.svg'
import providerLlama from '@/assets/images/home/workspace/provider-llama.svg'
import providerMistral from '@/assets/images/home/workspace/provider-mistral.svg'
import providerOllama from '@/assets/images/home/workspace/provider-ollama.svg'
import providerOpenRouter from '@/assets/images/home/workspace/provider-open-router.svg'
import providerQwenLogo from '@/assets/images/home/workspace/provider-qwen-logo.svg'
import quickArrowUp from '@/assets/images/home/workspace/quick-arrow-up.svg'
import quickArrowUpZh from '@/assets/images/home/workspace/quick-arrow-up-zh.svg'
import quickFrostedArcsDim from '@/assets/images/home/workspace/quick-frosted-arcs-dim.png'
import quickLanguages from '@/assets/images/home/workspace/quick-languages.svg'
import quickPaperclip from '@/assets/images/home/workspace/quick-paperclip.svg'
import right from '@/assets/images/home/workspace/right.svg'
import sun from '@/assets/images/home/workspace/sun.png'
import toolsFolder1 from '@/assets/images/home/workspace/tools-folder1.png'
import toolsGithub1 from '@/assets/images/home/workspace/tools-github1.png'
import toolsGlobe1 from '@/assets/images/home/workspace/tools-globe1.png'
import toolsSearch from '@/assets/images/home/workspace/tools-search.svg'
import type en from '@/i18n/lang/en.json'

export const HomeDesignContext = createContext<ReturnType<typeof useLocalizedDesign> | null>(null)

export function useHomeDesign() {
  const design = useContext(HomeDesignContext)
  if (!design) throw new Error('HomeDesignContext is missing')
  return design
}

export function useLocalizedDesign() {
  const { t, i18n } = useTranslation()
  const zh = i18n.language.startsWith('zh')
  return {
    zh,
    copy: t('workspace_home', { returnObjects: true }) as typeof en.workspace_home,
    art: {
      arcs,
      check: zh ? checkZh : check,
      sun,
      bot,
      presentation,
      fileDownload,
      clock: zh ? clockZh : clock,
      right,
      providerDeepSeekLogo,
      providerQwenLogo,
      providerMistral,
      providerGrok,
      providerLlama,
      providerOllama,
      providerKimi: zh ? providerKimiZh : providerKimi,
      providerGlm,
      providerOpenRouter,
      providerGroq,
      quickFrostedArcsDim,
      quickLanguages,
      quickPaperclip,
      quickArrowUp: zh ? quickArrowUpZh : quickArrowUp,
      knowledgeArrowUpRight1,
      toolsFolder1,
      toolsGlobe1,
      toolsGithub1,
      toolsSearch,
      faqPlus: zh ? faqPlusZh : faqPlus,
      faqMinus: zh ? faqMinusZh : faqMinus,
      logo,
      morePlatforms
    }
  }
}
