import Marquee from '@/components/website/Marquee'
import { useHomeDesign } from './useHomeDesign'

export default function ProvidersSection() {
  const {
    art,
    copy: { hero }
  } = useHomeDesign()
  const providers = [
    art.providerDeepSeekLogo,
    art.providerQwenLogo,
    art.providerMistral,
    art.providerGrok,
    art.providerLlama,
    art.providerOllama,
    art.providerKimi,
    art.providerGlm,
    art.providerOpenRouter,
    art.providerGroq
  ]
  return (
    <section className="overflow-hidden py-9 text-center sm:py-12">
      <p className="px-6 text-sm leading-6 text-muted-foreground sm:text-[15px]">{hero.providers}</p>
      <div className="mt-5 [mask-image:linear-gradient(90deg,transparent,#000_15%,#000_85%,transparent)]">
        <Marquee seconds={32}>
          {(hidden) => (
            <ul aria-hidden={hidden || undefined} className="flex shrink-0 items-center gap-8 pr-8 sm:gap-10 sm:pr-10">
              {providers.map((src, i) => (
                <li key={src}>
                  <img
                    src={src}
                    className="h-6 w-auto max-w-none light:invert sm:h-[30px]"
                    alt={
                      ['DeepSeek', 'Qwen', 'Mistral', 'Grok', 'Llama', 'Ollama', 'Kimi', 'GLM', 'OpenRouter', 'Groq'][i]
                    }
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
