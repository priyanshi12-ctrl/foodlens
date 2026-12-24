import { useEffect, useState } from 'react'
import { GRADE_COLORS } from '../lib/score.js'

// Animated count-up for score displays (respects reduced-motion).
export function useCountUp(target, duration = 1100) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    if (target == null) return
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setValue(target)
      return
    }
    let raf
    let start
    const step = (ts) => {
      if (!start) start = ts
      const p = Math.min((ts - start) / duration, 1)
      const eased = 1 - Math.pow(1 - p, 3)
      setValue(Math.round(target * eased))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return value
}

// Circular score ring that fills to the score on mount (soft, palette-matched).
export function ScoreRing({ score, color, size = 112 }) {
  const [armed, setArmed] = useState(false)
  const shown = useCountUp(score, 1100)
  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    if (reduced) {
      setArmed(true)
      return
    }
    const id = requestAnimationFrame(() => setArmed(true))
    return () => cancelAnimationFrame(id)
  }, [reduced])

  const r = size / 2 - 9
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, score)) / 100
  const offset = c * (1 - (armed ? pct : 0))

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="shrink-0"
      role="img"
      aria-label={`Score ${score} of 100`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth="9"
        className="text-stone-200 dark:text-stone-700"
        stroke="currentColor"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        style={{
          transition: reduced ? 'none' : 'stroke-dashoffset 1.1s cubic-bezier(.4,0,.2,1)',
          transform: 'rotate(-90deg)',
          transformOrigin: '50% 50%',
        }}
      />
      <text
        x="50%"
        y="46%"
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize={size * 0.28}
        fontWeight="900"
        fill={color}
      >
        {shown}
      </text>
      <text
        x="50%"
        y="70%"
        textAnchor="middle"
        fontSize={size * 0.1}
        fontWeight="700"
        className="text-stone-400 dark:text-stone-500"
        fill="currentColor"
      >
        /100
      </text>
    </svg>
  )
}

export function GradeBadge({ grade, size = 'md' }) {
  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-11 h-11 text-lg',
    lg: 'w-16 h-16 sm:w-20 sm:h-20 text-3xl sm:text-4xl',
  }
  return (
    <span
      className={`${sizes[size]} shrink-0 inline-flex items-center justify-center rounded-full font-black text-white shadow-md`}
      style={{ backgroundColor: GRADE_COLORS[grade] || '#a8a29e' }}
      aria-label={`Grade ${grade}`}
    >
      {grade || '?'}
    </span>
  )
}

const TONES = {
  green:
    'bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-900',
  amber:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900',
  red: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950 dark:text-red-300 dark:border-red-900',
  slate:
    'bg-stone-100 text-stone-600 border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700',
  white:
    'bg-white text-stone-700 border-stone-200 dark:bg-stone-800 dark:text-stone-200 dark:border-stone-700',
}

export function Pill({ tone = 'slate', children, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONES[tone] || TONES.slate} ${className}`}
    >
      {children}
    </span>
  )
}

export function Section({ title, subtitle, children, className = '', collapsed = false }) {
  const shell = `rounded-2xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-900 ${className}`
  if (collapsed) {
    // Collapsed by default (user review): header is a disclosure, content on tap.
    return (
      <section className={shell}>
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block text-lg font-bold text-stone-900 dark:text-stone-100">
                {title}
              </span>
              {subtitle && (
                <span className="mt-0.5 block text-sm text-stone-500 dark:text-stone-400">
                  {subtitle}
                </span>
              )}
            </span>
            <span
              aria-hidden="true"
              className="shrink-0 text-sm text-stone-400 transition group-open:rotate-90 dark:text-stone-500"
            >
              ▸
            </span>
          </summary>
          <div className="mt-4">{children}</div>
        </details>
      </section>
    )
  }
  return (
    <section className={shell}>
      <div className="mb-4">
        <h2 className="text-lg font-bold text-stone-900 dark:text-stone-100">{title}</h2>
        {subtitle && (
          <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">{subtitle}</p>
        )}
      </div>
      {children}
    </section>
  )
}

export function Spinner({ className = '' }) {
  return (
    <svg
      className={`h-5 w-5 animate-spin text-stone-400 dark:text-stone-500 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-20" />
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}

export function SearchIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export function ScanIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
      <path d="M3 12h18" />
    </svg>
  )
}
