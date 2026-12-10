import { useTranslation } from 'react-i18next'

import deepseek from '@/assets/images/home/deepseek.svg'
import glm from '@/assets/images/home/glm.svg'
import grok from '@/assets/images/home/grok.svg'
import groq from '@/assets/images/home/groq.svg'
import kimi from '@/assets/images/home/kimi.svg'
import llama from '@/assets/images/home/llama.svg'
import mistral from '@/assets/images/home/mistral.svg'
import ollama from '@/assets/images/home/ollama.svg'
import openrouter from '@/assets/images/home/openrouter.svg'
import perplexity from '@/assets/images/home/perplexity.svg'
import qwen from '@/assets/images/home/qwen.svg'
import vertexAi from '@/assets/images/home/vertex-ai.svg'
import vidu from '@/assets/images/home/vidu.svg'
import vllm from '@/assets/images/home/vllm.svg'
import volcengine from '@/assets/images/home/volcengine.svg'
import windsurf from '@/assets/images/home/windsurf.svg'
import workersAi from '@/assets/images/home/workers-ai.svg'
import yi from '@/assets/images/home/yi.svg'
import zai from '@/assets/images/home/zai.svg'
import Marquee from '@/components/website/Marquee'

const providers = [
  { name: 'DeepSeek', logo: deepseek },
  { name: 'Qwen', logo: qwen },
  { name: 'Mistral', logo: mistral },
  { name: 'Grok', logo: grok },
  { name: 'Llama', logo: llama },
  { name: 'Ollama', logo: ollama },
  { name: 'Kimi', logo: kimi },
  { name: 'GLM', logo: glm },
  { name: 'OpenRouter', logo: openrouter },
  { name: 'Groq', logo: groq },
  { name: 'Perplexity', logo: perplexity },
  { name: 'vLLM', logo: vllm },
  { name: 'Workers AI', logo: workersAi },
  { name: 'Z.ai', logo: zai },
  { name: 'Volcengine', logo: volcengine },
  { name: 'Windsurf', logo: windsurf },
  { name: 'Vidu', logo: vidu },
  { name: 'Vertex AI', logo: vertexAi },
  { name: 'Yi', logo: yi }
]

export default function ProvidersSection() {
  const { t } = useTranslation()

  return (
    <section className="overflow-hidden bg-background pt-12 pb-8 min-[1001px]:pt-24">
      <p className="home-container text-center text-[13px] tracking-[0.02em] text-muted-foreground">
        {t('home_page.design.providers')}
      </p>
      <div className="mt-[30px] [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
        <Marquee seconds={46}>
          {(hidden) => (
            <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-10 pr-10">
              {providers.map(({ name, logo }) => (
                <li key={name} className="flex shrink-0 items-center">
                  <img
                    src={logo}
                    alt={name}
                    className="block h-8 w-auto max-w-none opacity-70 light:brightness-[0.62] light:opacity-90 transition-opacity hover:opacity-100"
                  />
                </li>
              ))}
            </ul>
          )}
        </Marquee>
      </div>
    </section>
  )
}
