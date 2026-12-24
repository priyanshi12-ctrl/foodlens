import { useEffect, useRef, useState } from 'react'
import { searchProducts, imageUrl } from '../lib/off.js'
import { searchSeeds } from '../data/fallback.js'
import { useLang } from '../lib/i18n.js'
import ProductCard from './ProductCard.jsx'
import VoiceButton from './VoiceSearch.jsx'
import { GradeBadge, Pill, ScanIcon, SearchIcon, Spinner } from './ui.jsx'

const QUICK = ['Parle-G', 'Maggi', "Lay's", 'Thums Up', 'Kurkure']

function RecentScans({ onOpen }) {
  const { t } = useLang()
  let items = []
  try {
    items = JSON.parse(localStorage.getItem('fl_recent') || '[]')
  } catch {
    items = []
  }
  if (!items.length) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-stone-300 bg-white/60 p-6 text-center text-sm text-stone-400 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-500">
        {t('recentEmpty')}
      </div>
    )
  }
  return (
    <div className="mt-10 pb-4">
      <h2 className="text-center text-xl font-black text-stone-900 dark:text-stone-100">
        {t('recentTitle')}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p, i) => {
          const img = imageUrl(p)
          return (
            <button
              key={p.code || i}
              type="button"
              onClick={() => onOpen(p)}
              className="fade-up flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3 text-left shadow-sm transition hover:border-green-400 hover:shadow dark:border-stone-800 dark:bg-stone-900 dark:hover:border-green-700"
              style={{ animationDelay: `${Math.min(i, 6) * 40}ms` }}
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-stone-100 dark:bg-stone-800">
                {img ? (
                  <img src={img} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xl" aria-hidden="true">📦</span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-stone-900 dark:text-stone-100">
                  {p.product_name || p.code}
                </span>
                <span className="block truncate text-xs text-stone-400 dark:text-stone-500">
                  {[p.brands, p.quantity].filter(Boolean).join(' · ') || p.code}
                </span>
              </span>
              {p._grade && <GradeBadge grade={p._grade} size="sm" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function Search({ onOpen, onScan }) {
  const { t } = useLang()
  const [q, setQ] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [offline, setOffline] = useState(false)
  const [listening, setListening] = useState(false)
  const [voiceText, setVoiceText] = useState('')
  const [query, setQuery] = useState('') // submitted term — searches run on Enter/voice/chips only
  const inputRef = useRef(null)

  useEffect(() => {
    const term = query.trim()
    if (term.length < 2) {
      setResults([])
      setOffline(false)
      setLoading(false)
      return
    }
    setLoading(true)
    const ctrl = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const prods = await searchProducts(term, ctrl.signal)
        if (ctrl.signal.aborted) return
        if (prods.length > 0) {
          setOffline(false)
          setResults(prods)
        } else {
          setOffline(false)
          setResults(searchSeeds(term))
        }
      } catch (err) {
        if (err.name === 'AbortError' || ctrl.signal.aborted) return
        setOffline(true)
        setResults(searchSeeds(term))
      } finally {
        if (!ctrl.signal.aborted) setLoading(false)
      }
    }, 300)
    return () => {
      clearTimeout(timer)
      ctrl.abort()
    }
  }, [query])

  const term = q.trim()
  const showHome = term.length < 2
  const showNoResults = !loading && !showHome && results.length === 0

  return (
    <div className="fade-in">
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 pt-10 text-center sm:pt-14">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-bold text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300">
          🌱 {t('tagline')}
        </span>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-stone-900 dark:text-stone-100 sm:text-5xl">
          {t('heroTitle')}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-stone-600 dark:text-stone-400 sm:text-lg">
          {t('heroSub')}
        </p>

        {/* Search bar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-400 dark:text-stone-500">
              <SearchIcon />
            </span>
            <input
              ref={inputRef}
              type="text"
              value={listening ? voiceText : q}
              onChange={(e) => {
                if (!listening) setQ(e.target.value)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !listening) {
                  e.preventDefault()
                  setQuery(e.currentTarget.value)
                }
              }}
              placeholder={listening ? t('vsListening') : t('searchPlaceholder')}
              aria-label={listening ? t('vsListening') : t('searchPlaceholder')}
              className="h-14 w-full rounded-2xl border border-stone-300 bg-white pl-12 pr-14 text-base text-stone-900 shadow-lg shadow-stone-200/60 outline-none transition focus:border-green-500 focus:ring-4 focus:ring-green-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder-stone-500 dark:shadow-none dark:focus:ring-green-900 sm:rounded-full"
            />
            {q && !listening && (
              <button
                type="button"
                onClick={() => {
                  setQ('')
                  setQuery('')
                  inputRef.current?.focus()
                }}
                aria-label="Clear"
                className="absolute right-12 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 hover:text-stone-600 dark:text-stone-500 dark:hover:bg-stone-800 dark:hover:text-stone-300"
              >
                ✕
              </button>
            )}
            <VoiceButton
              listening={listening}
              setListening={setListening}
              onInterim={setVoiceText}
              onFinal={(text) => {
                setListening(false)
                setVoiceText('')
                setQ(text)
                setQuery(text)
                inputRef.current?.focus()
              }}
            />
          </div>
          <button
            type="button"
            onClick={onScan}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-green-600 px-6 font-bold text-white shadow-lg shadow-green-600/25 transition hover:bg-green-700 dark:shadow-none sm:rounded-full"
          >
            <ScanIcon />
            {t('scanBtn')}
          </button>
        </div>

        {/* Quick chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-stone-400 dark:text-stone-500">
            {t('quickTry')}
          </span>
          {q.trim().length >= 2 && q.trim() !== query.trim() && (
            <p className="mt-2 w-full text-center text-xs font-semibold text-stone-400 dark:text-stone-500">
              ⏎ {t('pressEnter')}
            </p>
          )}
          {QUICK.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQ(chip)
                setQuery(chip)
              }}
              className="rounded-full border border-stone-200 bg-white px-3 py-1 text-sm font-medium text-stone-600 transition hover:border-green-400 hover:text-green-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-green-600 dark:hover:text-green-400"
            >
              {chip}
            </button>
          ))}
        </div>
      </section>

      {/* Results / states */}
      <section className="mx-auto mt-8 max-w-5xl px-4">
        {offline && (
          <div className="mb-4 flex justify-center">
            <Pill tone="amber">⚠ {t('liveDataDown')}</Pill>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 py-10 text-stone-500 dark:text-stone-400">
            <Spinner />
            <span className="text-sm">{t('loading')}</span>
          </div>
        )}

        {!loading && showNoResults && (
          <div className="fade-in mx-auto max-w-md rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center dark:border-stone-700 dark:bg-stone-900">
            <div className="text-4xl">🕵️</div>
            <h3 className="mt-2 font-bold text-stone-900 dark:text-stone-100">{t('noResults')}</h3>
            <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{t('noResultsSub')}</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((p, i) => (
              <div key={`${p.code}-${i}`} className="fade-up" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
                <ProductCard product={p} onOpen={onOpen} />
              </div>
            ))}
          </div>
        )}

        {showHome && <RecentScans onOpen={onOpen} />}
      </section>
    </div>
  )
}
