import { motion, useReducedMotion } from 'framer-motion'
import { type FC, useState } from 'react'

// 应用场景页共用的樱桃三步：进入视野后，樱桃按顺序从青变红

const CHERRY_GREEN = '#b9c98e'
const CHERRY_RED = '#dc2626'

export const CherryDot: FC<{ className?: string }> = ({ className }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path d="M12 9 C12 5 14 3 17 2" stroke="#6b8f4e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <circle cx="12" cy="15" r="7" fill={CHERRY_RED} />
    <ellipse cx="9.5" cy="12.5" rx="2" ry="1.2" fill="white" opacity="0.5" />
  </svg>
)

const Cherry: FC<{ ripe: boolean; delay: number; label: string }> = ({ ripe, delay, label }) => {
  const reduce = useReducedMotion() ?? false
  return (
    <svg viewBox="0 0 56 64" className="size-14" aria-hidden="true">
      <path d="M28 22 C28 13 32 7 39 4" stroke="#6b8f4e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M36 6 C41 1 49 2 52 7 C46 10 40 10 36 6 Z" fill="#7da35a" />
      <motion.circle
        cx="28"
        cy="40"
        r="18"
        initial={{ fill: reduce ? CHERRY_RED : CHERRY_GREEN }}
        animate={{ fill: ripe || reduce ? CHERRY_RED : CHERRY_GREEN, scale: ripe && !reduce ? [1, 1.12, 1] : 1 }}
        transition={{ delay: reduce ? 0 : delay, duration: 0.6 }}
        style={{ transformOrigin: '28px 40px' }}
      />
      <ellipse cx="21" cy="33" rx="5" ry="3" fill="white" opacity="0.45" transform="rotate(-30 21 33)" />
      <text x="28" y="46" textAnchor="middle" fontSize="16" fontWeight="700" fill="white">
        {label}
      </text>
    </svg>
  )
}

export const CherrySteps: FC<{ steps: { title: string; body: string }[] }> = ({ steps }) => {
  const reduce = useReducedMotion() ?? false
  const [ripe, setRipe] = useState(false)
  return (
    <motion.div className="relative mt-12" onViewportEnter={() => setRipe(true)} viewport={{ once: true, amount: 0.4 }}>
      {/* 连接三颗樱桃的枝条（桌面） */}
      <svg
        className="pointer-events-none absolute top-6 right-[16.66%] left-[16.66%] hidden h-[30px] md:block"
        viewBox="0 0 650 30"
        preserveAspectRatio="none"
        aria-hidden="true">
        <motion.path
          d="M0 15 C 80 0, 245 0, 325 15 S 570 30, 650 15"
          fill="none"
          stroke="#7da35a"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: reduce ? 1 : 0 }}
          animate={{ pathLength: ripe || reduce ? 1 : 0 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        />
      </svg>
      <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
        {steps.map(({ title, body }, index) => (
          <li key={title} className="flex flex-col items-center text-center">
            <Cherry ripe={ripe} delay={0.4 + index * 0.55} label={String(index + 1)} />
            <h3 className="text-foreground mt-4 text-lg font-semibold">{title}</h3>
            <p className="text-muted-foreground mt-2 max-w-xs text-sm leading-6">{body}</p>
          </li>
        ))}
      </ol>
    </motion.div>
  )
}
