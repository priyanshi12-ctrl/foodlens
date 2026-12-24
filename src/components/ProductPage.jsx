import { useEffect, useState } from 'react'
import { analyze, levelColor } from '../lib/score.js'
import { fetchByBarcode, imageUrl, productUrl, isIndian } from '../lib/off.js'
import { getSeed } from '../data/fallback.js'
import { getSwaps } from '../data/swaps.js'
import { RISK_ORDER } from '../data/additives.js'
import { useLang, speechLocale } from '../lib/i18n.js'
import { GradeBadge, Pill, ScoreRing, Section, Spinner } from './ui.jsx'
import { speak, ttsSupported, verdictLine } from '../lib/voice.js'
import Compare from './Compare.jsx'

const RISK_TONE = { ok: 'green', caution: 'amber', high: 'red', unknown: 'slate' }
const RISK_BORDER = {
  ok: 'border-green-200 dark:border-green-900',
  caution: 'border-amber-200 dark:border-amber-900',
  high: 'border-red-200 dark:border-red-900',
  unknown: 'border-stone-200 dark:border-stone-700',
}

function categoryEmoji(p) {
  const hay = `${p.product_name || ''} ${(p.categories_tags || []).join(' ')}`
  if (/chip|crisp|snack|namkeen|bhujia|fry|mixture/i.test(hay)) return '🍟'
  if (/biscuit|cookie|rusk|khari/i.test(hay)) return '🍪'
  if (/noodle|pasta|ramen/i.test(hay)) return '🍜'
  if (/chocolate|candy|sweet|toffee/i.test(hay)) return '🍫'
  if (/juice|fruit.?drink|nectar/i.test(hay)) return '🧃'
  if (/drink|soda|cola|beverage/i.test(hay)) return '🥤'
  if (/butter|fat/i.test(hay)) return '🧈'
  if (/jam|spread/i.test(hay)) return '🍓'
  if (/cereal|breakfast/i.test(hay)) return '🥣'
  return '📦'
}

const NUT_BANDS = {
  sugars: [5, 15],
  salt: [0.3, 1.5],
  satFat: [1.5, 5],
  fat: [3, 17.5],
}

/** High / Medium / Low for a nutrient — pairs a text label with the colour. */
function nutLevel(key, v) {
  if (v == null) return null
  const b = NUT_BANDS[key]
  if (!b) return null
  if (v > b[1]) return 'High'
  if (v > b[0]) return 'Medium'
  return 'Low'
}

function nutTone(key, v) {
  if (v == null) return 'text-stone-900 dark:text-stone-100'
  const b = NUT_BANDS[key]
  if (!b) return 'text-stone-900 dark:text-stone-100'
  if (v > b[1]) return 'text-red-600 dark:text-red-400'
  if (v > b[0]) return 'text-amber-700 dark:text-amber-300' // darker yellow (readability)
  return 'text-green-700 dark:text-green-400'
}

const LEVEL_CHIP = {
  High: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
  Medium: 'bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200',
  Low: 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
}

function nutriTone(g) {
  if (g === 'A' || g === 'B') return 'green'
  if (g === 'C') return 'amber'
  return 'red'
}

const fmt = (v) => (Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10))

function NutCell({ label, value, unit, tone, level, levelText }) {
  return (
    <div className="rounded-xl bg-stone-50 p-3 text-center dark:bg-stone-800">
      <div className={`text-lg font-black leading-tight sm:text-xl ${tone}`}>{value}</div>
      <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
        {label}
      </div>
      <div className="text-[10px] text-stone-400 dark:text-stone-500">{unit}</div>
      {level && (
        <span
          className={`mt-1.5 inline-block rounded-full px-2 py-px text-[9px] font-black uppercase tracking-wide ${LEVEL_CHIP[level]}`}
        >
          {levelText}
        </span>
      )}
    </div>
  )
}

export default function ProductPage({ code, initialProduct, onBack }) {
  const { t, lang } = useLang()
  const [product, setProduct] = useState(initialProduct || null)
  const [status, setStatus] = useState(initialProduct ? 'ready' : 'loading')

  useEffect(() => {
    if (initialProduct && initialProduct.code === code) {
      setProduct(initialProduct)
      setStatus('ready')
      return
    }
    let cancelled = false
    setStatus('loading')
    setProduct(null)
    ;(async () => {
      try {
        const p = await fetchByBarcode(code)
        if (cancelled) return
        if (p && p.product_name) {
          setProduct(p)
          setStatus('ready')
          return
        }
        const seed = getSeed(code)
        if (seed) {
          setProduct(seed)
          setStatus('ready')
        } else {
          setStatus('notfound')
        }
      } catch {
        if (cancelled) return
        const seed = getSeed(code)
        if (seed) {
          setProduct(seed)
          setStatus('ready')
        } else {
          setStatus('notfound')
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [code]) // eslint-disable-line react-hooks/exhaustive-deps

  // Remember recent scans (local, no login) for the home screen.
  useEffect(() => {
    if (status !== 'ready' || !product) return
    try {
      const snap = { ...product, _grade: analyze(product).grade, _ts: Date.now() }
      const list = JSON.parse(localStorage.getItem('fl_recent') || '[]').filter(
        (x) => x.code !== product.code,
      )
      list.unshift(snap)
      localStorage.setItem('fl_recent', JSON.stringify(list.slice(0, 10)))
    } catch {
      /* storage full or blocked — history is best-effort */
    }
  }, [status, product]) // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-stone-500 dark:text-stone-400">
        <Spinner className="h-8 w-8" />
        <span className="text-sm">{t('loading')}</span>
      </div>
    )
  }

  if (status === 'notfound' || !product) {
    return (
      <div className="fade-in mx-auto mt-12 max-w-md rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="text-4xl">🔍</div>
        <h1 className="mt-2 text-xl font-black dark:text-stone-100">{t('notFound')}</h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">{t('notFoundSub')}</p>
        <p className="mt-3 font-mono text-xs text-stone-400 dark:text-stone-500">{code}</p>
        <button
          type="button"
          onClick={onBack}
          className="mt-5 rounded-full bg-green-600 px-6 py-2.5 font-bold text-white transition hover:bg-green-700"
        >
          {t('back')}
        </button>
      </div>
    )
  }

  const a = analyze(product)
  const color = levelColor(a.level)
  const img = imageUrl(product)
  const swaps = getSwaps(product, lang)
  const additives = [...a.additives].sort(
    (x, y) => (RISK_ORDER[x.risk] ?? 9) - (RISK_ORDER[y.risk] ?? 9),
  )
  const nutriGrade = /^[A-F]$/.test(String(product.nutriscore_grade || '').toUpperCase())
    ? String(product.nutriscore_grade).toUpperCase()
    : null

  const cells = []
  const withLevel = (key) => {
    const lv = nutLevel(key, a.nutrients[key])
    return lv ? { level: lv, levelText: t(`lvl${lv}`) } : {}
  }
  if (a.nutrients.kcal != null)
    cells.push({ label: t('energy'), value: Math.round(a.nutrients.kcal), unit: t('kcal'), tone: 'text-stone-900 dark:text-stone-100' })
  if (a.nutrients.sugars != null)
    cells.push({ label: t('sugars'), value: fmt(a.nutrients.sugars), unit: t('g'), tone: nutTone('sugars', a.nutrients.sugars), ...withLevel('sugars') })
  if (a.nutrients.fat != null)
    cells.push({ label: t('fat'), value: fmt(a.nutrients.fat), unit: t('g'), tone: nutTone('fat', a.nutrients.fat), ...withLevel('fat') })
  if (a.nutrients.satFat != null)
    cells.push({ label: t('satFat'), value: fmt(a.nutrients.satFat), unit: t('g'), tone: nutTone('satFat', a.nutrients.satFat), ...withLevel('satFat') })
  if (a.nutrients.salt != null)
    cells.push({ label: t('salt'), value: fmt(a.nutrients.salt), unit: t('g'), tone: nutTone('salt', a.nutrients.salt), ...withLevel('salt') })
  if (a.nutrients.fiber != null)
    cells.push({ label: t('fiber'), value: fmt(a.nutrients.fiber), unit: t('g'), tone: 'text-stone-900 dark:text-stone-100' })
  if (a.nutrients.protein != null)
    cells.push({ label: t('protein'), value: fmt(a.nutrients.protein), unit: t('g'), tone: 'text-stone-900 dark:text-stone-100' })

  const name = lang === 'hi' && product.product_name_hi ? product.product_name_hi : product.product_name

  return (
    <div className="fade-in mx-auto max-w-3xl pt-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-4 py-1.5 text-sm font-bold text-stone-600 transition hover:border-stone-300 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
      >
        ← {t('back')}
      </button>

      {/* Product header */}
      <div className="flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-stone-100 dark:bg-stone-800 sm:h-28 sm:w-28">
          {img ? (
            <img src={img} alt={product.product_name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-5xl">{categoryEmoji(product)}</span>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {product._seed && <Pill tone="amber">📊 {t('curatedEstimate')}</Pill>}
            {a.partial && <Pill tone="amber">⚠ {t('partialData')}</Pill>}
            {isIndian(product) && <Pill tone="white">🇮🇳 {t('india')}</Pill>}
            {nutriGrade && (
              <Pill tone={nutriTone(nutriGrade)}>
                {t('nutri')}: {nutriGrade}
              </Pill>
            )}
            {product.serving_size && <Pill tone="slate">{product.serving_size}</Pill>}
          </div>
          <h1 className="mt-1 text-xl font-black leading-tight text-stone-900 dark:text-stone-100 sm:text-2xl">
            {name}
          </h1>
          <p className="mt-0.5 truncate text-sm text-stone-500 dark:text-stone-400">
            {[product.brands, product.quantity].filter(Boolean).join(' · ') || '—'}
          </p>
          <p className="mt-0.5 font-mono text-xs text-stone-400 dark:text-stone-500">{product.code}</p>
        </div>
      </div>

      {/* Mobile-first: verdict + top two reasons on the first screen */}
      <div
        className="mt-3 rounded-2xl border p-4 md:hidden"
        style={{ borderColor: `${color}40`, background: `${color}0d` }}
      >
        <div className="flex items-start gap-3">
          <GradeBadge grade={a.insufficient ? '?' : a.grade} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-black leading-snug" style={{ color }}>
              {t(`verdict_${a.level}_t`)}
            </p>
            <p className="mt-0.5 text-xs leading-snug text-stone-600 dark:text-stone-300">
              {t(`verdict_${a.level}_s`)}
            </p>
          </div>
        </div>
        {!a.insufficient && a.flags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {a.flags.slice(0, 2).map((f) => (
              <Pill
                key={f}
                tone={['highSugar', 'highSalt', 'highSatFat', 'highFat'].includes(f) ? 'red' : 'amber'}
              >
                ⚠ {t(`flag_${f}`)}
              </Pill>
            ))}
          </div>
        )}
        {!a.insufficient && a.flags.length === 0 && a.breakdown.length > 0 && (
          <ul className="mt-2.5 space-y-1">
            {a.breakdown.slice(0, 2).map((b, i) => (
              <li key={i} className="flex items-center justify-between gap-2 text-xs">
                <span className="text-stone-600 dark:text-stone-400">{t(b.labelKey)}</span>
                <span
                  className="font-black"
                  style={{ color: b.amount > 0 ? '#16a34a' : '#dc2626' }}
                >
                  {b.amount > 0 ? '+' : ''}
                  {b.amount}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Verdict */}
      <div
        className="mt-4 overflow-hidden rounded-2xl border bg-white shadow-sm dark:bg-stone-900"
        style={{ borderColor: `${color}40` }}
      >
        <div className="flex items-center gap-4 p-5" style={{ background: `${color}12` }}>
          {a.insufficient ? (
            <GradeBadge grade="?" size="lg" />
          ) : (
            <ScoreRing score={a.score} color={color} />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-black uppercase tracking-wider" style={{ color }}>
                {t('scoreLabel')}
              </p>
              {!a.insufficient && ttsSupported() && (
                <button
                  type="button"
                  onClick={() => speak(verdictLine(product, a, a.grade, t), speechLocale(lang))}
                  aria-label={t('speakBtn')}
                  title={t('speakBtn')}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-stone-200 bg-white text-sm text-stone-500 transition hover:border-stone-300 hover:text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:text-stone-100"
                >
                  🔊
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!a.insufficient && (
                <span className="pop inline-flex">
                  <GradeBadge grade={a.grade} size="sm" />
                </span>
              )}
              <h2 className="text-2xl font-black leading-tight text-stone-900 dark:text-stone-100">
                {t(`verdict_${a.level}_t`)}
              </h2>
            </div>
            <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-300">{t(`verdict_${a.level}_s`)}</p>
          </div>
        </div>
        {!a.insufficient && (
          <div className="px-5 pb-4 pt-3">
            {a.flags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {a.flags.map((f) => (
                  <Pill
                    key={f}
                    tone={['highSugar', 'highSalt', 'highSatFat', 'highFat'].includes(f) ? 'red' : 'amber'}
                  >
                    ⚠ {t(`flag_${f}`)}
                  </Pill>
                ))}
              </div>
            )}

            {/* Score breakdown — full transparency */}
            {a.breakdown.length > 0 && (
              <details className="mt-3 rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 dark:border-stone-700 dark:bg-stone-800/60">
                <summary className="cursor-pointer list-none select-none text-xs font-bold text-stone-600 [&::-webkit-details-marker]:hidden dark:text-stone-300">
                  ▸ {t('bd_title')}
                </summary>
                <ul className="mt-2 space-y-1">
                  {a.breakdown.map((b, i) => (
                    <li key={i} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-stone-600 dark:text-stone-400">
                        {t(b.labelKey)}
                        {b.note ? ` (${b.note})` : ''}
                      </span>
                      <span
                        className="font-black"
                        style={{ color: b.amount > 0 ? '#16a34a' : '#dc2626' }}
                      >
                        {b.amount > 0 ? '+' : ''}
                        {b.amount}
                      </span>
                    </li>
                  ))}
                  <li className="mt-1 flex items-center justify-between border-t border-stone-200 pt-1 text-xs dark:border-stone-700">
                    <span className="font-black text-stone-800 dark:text-stone-200">{t('scoreLabel')}</span>
                    <span className="font-black" style={{ color }}>
                      {a.score}/100
                    </span>
                  </li>
                </ul>
              </details>
            )}
          </div>
        )}
      </div>

      {/* Nutrition */}
      {!a.insufficient && cells.length > 0 && (
        <Section className="mt-4" title={t('nutrition')} subtitle={t('per100g')}>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {cells.map((c) => (
              <NutCell key={c.label} {...c} />
            ))}
          </div>
          <p className="mt-3 text-xs text-stone-400 dark:text-stone-500">{t('servingNote')}</p>
        </Section>
      )}

      {/* Compare */}
      <Compare current={product} />

      {/* Additives */}
      <Section className="mt-4" title={t('additivesTitle')} subtitle={t('additivesSub')} collapsed>
        {additives.length === 0 ? (
          <p className="text-sm text-stone-500 dark:text-stone-400">
            {product.ingredients_text || (product.ingredients_tags || []).length
              ? t('noAdditives')
              : t('noIngredientData')}
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {additives.map((ad, i) => (
              <div
                key={`${ad.code || 'x'}-${i}`}
                className={`rounded-xl border p-3 ${RISK_BORDER[ad.risk] || 'border-stone-200 dark:border-stone-700'}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-sm text-stone-900 dark:text-stone-100">
                    {ad.code || '—'}
                  </span>
                  <Pill tone={RISK_TONE[ad.risk] || 'slate'}>{t(`risk_${ad.risk}`)}</Pill>
                </div>
                <p className="mt-1 text-sm font-semibold text-stone-800 dark:text-stone-200">
                  {lang === 'hi' && ad.hi ? ad.hi : ad.en}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                  {lang === 'hi' && ad.why_hi ? ad.why_hi : ad.why_en}
                </p>
                <p className="mt-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500">
                  {ad.group}
                </p>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Swaps */}
      <Section className="mt-4" title={t('swapsTitle')} subtitle={t('swapsSub')}>
        <div className="grid gap-3 sm:grid-cols-3">
          {swaps.map((s, i) => (
            <div
              key={i}
              className="rounded-xl border border-green-100 bg-green-50/60 p-4 dark:border-green-900 dark:bg-green-950/50"
            >
              <div className="text-3xl">{s.emoji}</div>
              <p className="mt-1.5 text-sm font-bold text-stone-800 dark:text-stone-100">
                {lang === 'hi' ? s.name_hi : s.name_en}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                {lang === 'hi' ? s.why_hi : s.why_en}
              </p>
            </div>
          ))}
        </div>
      </Section>

      {/* Source & disclaimer */}
      <div className="mt-6 space-y-1.5 pb-6 text-center text-xs text-stone-400 dark:text-stone-500">
        <p>
          📦{' '}
          <a
            href={productUrl(product.code)}
            target="_blank"
            rel="noreferrer"
            className="underline transition hover:text-stone-600 dark:hover:text-stone-300"
          >
            {t('viewOnOff')}
          </a>
        </p>
        <p>{t('dataBy')}</p>
        <p>{t('disclaimer')}</p>
      </div>
    </div>
  )
}
