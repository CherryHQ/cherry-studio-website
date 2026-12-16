import { ArrowUp, CircleCheck, Ellipsis, FileText, Folder, Plus } from 'lucide-react'

import mark from '@/assets/images/home/cherry-relief.svg'
import deepseek from '@/assets/images/provider_logo/deepseek-color.svg'
import qwen from '@/assets/images/provider_logo/qwen-color.svg'
import type en from '@/i18n/lang/en.json'
import { cn } from '@/lib/utils'

export type Copy = typeof en.light_home
const card =
  'rounded-[18px] border border-black/10 bg-white shadow-[0_1.4cqw_3.6cqw_rgb(0_0_0/0.08)] max-sm:p-[19px] sm:absolute sm:rounded-[2.4cqw]'
const line = 'flex items-center gap-2 sm:gap-[1.2cqw]'

export function Compare({ copy: { compare } }: { copy: Copy }) {
  return (
    <>
      <div className={cn(card, 'left-[3%] top-[7%] sm:h-[82%] sm:w-[89%] p-[3.8cqw]')}>
        <div className="flex items-center justify-between font-medium max-sm:text-base">
          {compare.name}
          <Ellipsis className="hidden sm:block size-[2.5cqw]" />
        </div>
        <div className="my-4 ml-auto w-fit rounded-xl bg-[#f4f4f5] px-3 py-2.5 sm:my-[3cqw] sm:rounded-[1.8cqw] sm:px-[2cqw] sm:py-[1.5cqw]">
          {compare.prompt}
        </div>
        <div className="grid sm:grid-cols-2 sm:gap-[2cqw]">
          {['DeepSeek', 'Qwen'].map((model, i) => (
            <div
              key={model}
              className="border-black/10 max-sm:even:mt-4 max-sm:even:border-t max-sm:even:pt-4 sm:min-h-[16.6cqw] sm:rounded-[1.6cqw] sm:border sm:p-[2.3cqw]">
              <div className={cn(line, 'mb-[1.5cqw] font-semibold')}>
                <img src={i ? qwen : deepseek} alt="" className="size-[19px] sm:size-[3cqw]" />
                {model}
              </div>
              <p className="text-[#444]">{compare.answers[i]}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={cn(card, line, 'max-sm:hidden top-[76%] right-[4%] w-[74%] p-[2.4cqw] text-[#838383]')}>
        <Plus className="size-[2.6cqw]" />
        {compare.follow}
        <ArrowUp className="ml-auto size-[4.3cqw] rounded-full bg-[#161616] p-[1cqw] text-white" />
      </div>
    </>
  )
}

const minutes = [82, 124, 91, 161, 182, 117, 60]

export function Research({ copy: { report } }: { copy: Copy }) {
  return (
    <>
      <div className={cn(card, 'max-sm:hidden right-[6.5%] top-[7%] w-[61%] p-[4.2cqw]')}>
        <p className="text-[3cqw] font-medium">{report.title}</p>
        <p className="mt-[1cqw] text-[#636363]">{report.unit}</p>
        <div className="mt-[4cqw] flex items-end justify-between">
          {minutes.map((height, i) => (
            <div key={height} className="text-center text-[1.7cqw] text-[#636363]">
              <div
                style={{ height: `${height / 8.4}cqw` }}
                className={cn(
                  'mb-[1cqw] w-[5.1cqw] rounded-[.8cqw] bg-linear-to-b from-[#ffb6ba] to-[#ffdadd]',
                  i === 4 && 'from-[#ff5363] to-[#f51b3d]'
                )}
              />
              {report.days[i]}
            </div>
          ))}
        </div>
      </div>
      <div className={cn(card, 'left-[3%] bottom-[8%] grid gap-4 sm:w-[43%] sm:gap-[2.1cqw] p-[3cqw]')}>
        <div className={cn(line, 'font-medium max-sm:text-base')}>
          <img alt="" src={mark} className="w-[22px] sm:w-[3cqw]" />
          {report.name}
        </div>
        {report.steps.map((task) => (
          <div key={task} className={line}>
            <CircleCheck className="size-[17px] sm:size-[2.3cqw] text-emerald-600" />
            {task}
          </div>
        ))}
        <div className={cn(line, 'rounded-[10px] bg-[#f6f6f6] p-3 sm:rounded-[1.2cqw] sm:p-[1.7cqw] font-medium')}>
          <FileText className="size-[18px] sm:size-[2.4cqw] text-rose-500" />
          {report.file}
          <span aria-hidden="true" className="ml-auto flex items-end gap-1 sm:hidden">
            {minutes.map((value) => (
              <span
                key={value}
                className={cn('w-1.5 rounded-sm', value === 182 ? 'bg-rose-500' : 'bg-rose-200')}
                style={{ height: value * 0.16 }}
              />
            ))}
          </span>
        </div>
      </div>
    </>
  )
}

export function Library({ copy: { library } }: { copy: Copy }) {
  return (
    <>
      <div className={cn(card, 'max-sm:hidden top-[7.5%] left-[3%] grid w-1/2 gap-[2cqw] p-[3.6cqw]')}>
        <div className={cn(line, 'text-[2.5cqw] font-medium')}>
          <Folder className="size-[2.8cqw]" />
          {library.title}
        </div>
        {library.files.map((file, i) => (
          <div
            key={file}
            className={cn(line, 'rounded-[1.3cqw] p-[2.15cqw] font-medium', i ? 'bg-[#fafafa]' : 'bg-[#fff2f3]')}>
            <FileText className={cn('size-[2.6cqw]', ['text-rose-500', 'text-violet-500', 'text-blue-500'][i])} />
            {file}
          </div>
        ))}
      </div>
      <div
        className={cn(
          card,
          'right-[5%] bottom-[8%] grid gap-4 sm:min-h-[61%] sm:w-[54%] content-between sm:gap-[2cqw] p-[3.6cqw]'
        )}>
        <div className="flex items-center gap-2 text-base font-medium sm:hidden">
          <Folder size={18} />
          {library.title}
        </div>
        <p className="text-lg sm:text-[2.6cqw] font-medium">{library.question}</p>
        <p className="text-[15px] sm:text-[2.15cqw] leading-relaxed text-[#414141]">{library.answer}</p>
        <div className={cn(line, 'border-t border-black/10 pt-4 sm:pt-[2.3cqw] font-medium')}>
          <FileText className="size-[18px] sm:size-[2.4cqw] text-rose-500" />
          {library.files[0]} · {library.source}
        </div>
      </div>
    </>
  )
}
