import type { MobileFilesCopy } from '@/content/demos/mobile'

/** The HTML file's own page, rendered as authored rather than in the app theme. */
export function KyotoPage({ copy }: { copy: MobileFilesCopy }) {
  const { page } = copy
  return (
    <article className="min-h-full bg-white px-5 pt-6 pb-16 text-[#1f2328]">
      <div className="rounded-2xl bg-[linear-gradient(135deg,#f6d7b0,#e9967a_55%,#b5543a)] px-5 py-6 text-white">
        <p className="text-[12px] font-semibold tracking-[0.18em] uppercase opacity-85">{page.subtitle}</p>
        <h1 className="mt-2 font-serif text-[30px] leading-9">{page.title}</h1>
      </div>
      <div className="mt-5 flex flex-col gap-3">
        {page.days.map((day) => (
          <section key={day.label} className="rounded-xl border border-[#eadfd6] px-4 py-3.5">
            <p className="text-[12px] font-semibold tracking-wide text-[#b5543a]">{day.label}</p>
            <h2 className="mt-0.5 text-[18px] leading-6 font-semibold">{day.title}</h2>
            <ul className="mt-2 flex flex-col gap-1 text-[15px] leading-[22px] text-[#57606a]">
              {day.stops.map((stop) => (
                <li key={stop} className="flex gap-2">
                  <span aria-hidden="true" className="mt-[9px] size-1.5 shrink-0 rounded-full bg-[#e9967a]" />
                  {stop}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-5 rounded-xl bg-[#fbf3ec] px-4 py-3 text-[14px] leading-5 text-[#7a4b2f]">{page.tip}</p>
    </article>
  )
}
