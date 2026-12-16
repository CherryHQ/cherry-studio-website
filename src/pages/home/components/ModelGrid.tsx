import { useTranslation } from 'react-i18next'

import logo from '@/assets/images/home/workspace/logo.png'
import model from '@/assets/images/home/workspace/model.svg'
import modelGroup from '@/assets/images/home/workspace/model-group.svg'
import modelGroup1 from '@/assets/images/home/workspace/model-group1.svg'
import modelZh from '@/assets/images/home/workspace/model-zh.svg'
import model1 from '@/assets/images/home/workspace/model1.svg'
import model1Zh from '@/assets/images/home/workspace/model1-zh.svg'
import model2 from '@/assets/images/home/workspace/model2.svg'
import model3 from '@/assets/images/home/workspace/model3.svg'
import model3Zh from '@/assets/images/home/workspace/model3-zh.svg'
import model4 from '@/assets/images/home/workspace/model4.svg'
import model4Zh from '@/assets/images/home/workspace/model4-zh.svg'
import model5 from '@/assets/images/home/workspace/model5.svg'
import model6 from '@/assets/images/home/workspace/model6.svg'
import { featureHoldMs, useFeatureSteps } from '@/components/demos/primitives/useCenteredPlayback'
import { cn } from '@/lib/utils'

const modelOrder = [5, 2, 1, 0, 3, 6, 7, 8]
const modelDurations = [...modelOrder.map(() => 2000), featureHoldMs]

export function ModelGrid({ className }: { className?: string }) {
  const { ref, step } = useFeatureSteps(modelDurations)
  const active = modelOrder[step]
  const { i18n } = useTranslation()
  const zh = i18n.language.startsWith('zh')
  const icons = [
    zh ? modelZh : model,
    zh ? model1Zh : model1,
    model2,
    zh ? model3Zh : model3,
    logo,
    zh ? model4Zh : model4,
    modelGroup1,
    model5,
    model6
  ]
  return (
    <div
      ref={ref}
      id="ai-models"
      aria-hidden="true"
      className={cn(
        'relative grid aspect-square w-full max-w-[490px] grid-cols-5 grid-rows-5 gap-[3.25%] rounded-3xl bg-[radial-gradient(ellipse,#ffffff14,transparent_58%)] p-[3%] [mask-image:radial-gradient(ellipse,#000_24%,transparent_72%)]',
        className
      )}>
      {Array.from({ length: 25 }, (_, index) => {
        const i = [6, 7, 8, 11, 12, 13, 16, 17, 18].indexOf(index)
        const lit = i === active
        const center = i === 4
        return (
          <div
            key={index}
            className={cn(
              'relative grid aspect-square place-items-center rounded-[22%] border border-white/8 bg-[#101115]/50 shadow-[0_0_20px_#0006] motion-safe:transition-all duration-700',
              center && 'border-white/25 bg-neutral-900 shadow-[0_0_40px_#ffffff1f]',
              lit && 'scale-110 border-white/75 bg-neutral-800 shadow-[0_0_30px_#ffffff40]'
            )}>
            {center && active !== undefined && (
              <span
                key={step}
                className="absolute inset-0 rounded-[inherit] border border-white/50 motion-safe:animate-[ping_2s_ease-out_both]"
              />
            )}
            {i >= 0 && (
              <img
                alt=""
                src={icons[i]}
                style={{
                  width: `${[35, 40, 40, 50, 52.5, 50, 42.5, 40, 45][i]}%`,
                  maskImage: i === 6 ? `url(${modelGroup})` : undefined
                }}
                className={cn(
                  'aspect-square object-contain [mask-size:contain] motion-safe:transition duration-700',
                  center && 'rounded-[25%]',
                  lit &&
                    'scale-110 [filter:drop-shadow(0_0_0_white)_drop-shadow(0_0_0_white)_drop-shadow(0_0_5px_#fff6)]'
                )}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
