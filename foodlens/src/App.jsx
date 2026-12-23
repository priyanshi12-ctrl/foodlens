import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { LangContext, t as translate } from './lib/i18n.js'
import Search from './components/Search.jsx'
import ProductPage from './components/ProductPage.jsx'
import BarcodeModal from './components/BarcodeModal.jsx'

function parseHash() {
  const m = window.location.hash.match(/^#\/product\/(.+)$/)
  return m ? decodeURIComponent(m[1]) : null
}

function initDark() {
  try {
    const saved = localStorage.getItem('fl_theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  } catch {
    return false
  }
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('fl_lang') || 'en'
    } catch {
      return 'en'
    }
  })
  const [dark, setDark] = useState(initDark)
  const [productCode, setProductCode] = useState(parseHash)
  const [scanOpen, setScanOpen] = useState(false)
  const pickedRef = useRef({})

  useEffect(() => {
    try {
      localStorage.setItem('fl_lang', lang)
    } catch {
      /* ignore */
    }
  }, [lang])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    try {
      localStorage.setItem('fl_theme', dark ? 'dark' : 'light')
    } catch {
      /* ignore */
    }
  }, [dark])

  useEffect(() => {
    const sync = () => setProductCode(parseHash())
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  const openProduct = useCallback((product) => {
    pickedRef.current[product.code] = product
    window.scrollTo({ top: 0, behavior: 'auto' })
    if (parseHash() === product.code) {
      setProductCode(product.code)
      return
    }
    window.location.hash = `#/product/${encodeURIComponent(product.code)}`
  }, [])

  const goHome = useCallback(() => {
    if (window.location.hash) {
      history.pushState(null, '', window.location.pathname + window.location.search)
    }
    setProductCode(null)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const scanFound = useCallback((raw) => {
    setScanOpen(false)
    const clean = String(raw || '').trim()
    if (!clean) return
    window.scrollTo({ top: 0, behavior: 'auto' })
    if (parseHash() === clean) {
      setProductCode(clean)
      return
    }
    window.location.hash = `#/product/${encodeURIComponent(clean)}`
  }, [])

  const ctx = useMemo(() => ({ lang, setLang, t: (k) => translate(lang, k) }), [lang])

  return (
    <LangContext.Provider value={ctx}>
      <div className="flex min-h-screen flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/85 backdrop-blur dark:border-stone-800 dark:bg-stone-950/85">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <button
              type="button"
              onClick={goHome}
              className="flex items-center gap-2 text-lg font-black tracking-tight text-stone-900 dark:text-stone-100"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-600 text-base text-white shadow-sm">
                🔍
              </span>
              <span>
                Food<span className="text-green-600 dark:text-green-400">Lens</span>
              </span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-300 bg-white text-base transition hover:border-green-500 dark:border-stone-700 dark:bg-stone-900 dark:hover:border-green-600"
                aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={dark ? 'Light mode' : 'Dark mode'}
              >
                {dark ? '☀️' : '🌙'}
              </button>
              <button
                type="button"
                onClick={() => setLang((l) => (l === 'en' ? 'hi' : 'en'))}
                className="rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-bold text-stone-700 transition hover:border-green-500 hover:text-green-700 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:border-green-600 dark:hover:text-green-400"
                aria-label="Toggle language"
              >
                {lang === 'en' ? 'हिंदी' : 'English'}
              </button>
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-10">
          {productCode ? (
            <ProductPage
              key={productCode}
              code={productCode}
              initialProduct={pickedRef.current[productCode]}
              onBack={goHome}
            />
          ) : (
            <Search onOpen={openProduct} onScan={() => setScanOpen(true)} />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900">
          <div className="mx-auto max-w-5xl space-y-1.5 px-4 py-7 text-center text-xs text-stone-400 dark:text-stone-500">
            <p>{translate(lang, 'disclaimer')}</p>
            <p>
              🌿 {translate(lang, 'dataBy')} ·{' '}
              <a
                href="https://world.openfoodfacts.org"
                target="_blank"
                rel="noreferrer"
                className="underline transition hover:text-stone-600 dark:hover:text-stone-300"
              >
                Open Food Facts
              </a>
            </p>
            <p>{translate(lang, 'footerNote')}</p>
          </div>
        </footer>

        {scanOpen && (
          <BarcodeModal onClose={() => setScanOpen(false)} onFound={scanFound} />
        )}
      </div>
    </LangContext.Provider>
  )
}
