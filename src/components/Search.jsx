import { useEffect, useRef, useState } from "react";
import { searchProducts, imageUrl } from "../lib/off.js";
import { searchSeeds } from "../data/fallback.js";
import { useLang } from "../lib/i18n.js";
import ProductCard from "./ProductCard.jsx";
import VoiceButton from "./VoiceSearch.jsx";
import { GradeBadge, Pill, ScanIcon, SearchIcon, Spinner } from "./ui.jsx";

const QUICK = ["Parle-G", "Maggi", "Lay's", "Thums Up", "Kurkure"];

function RecentScans({ onOpen }) {
  const { t } = useLang();
  let items = [];
  try {
    items = JSON.parse(localStorage.getItem("fl_recent") || "[]");
  } catch {
    items = [];
  }
  if (!items.length) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-ink/20 bg-surface/60 p-6 text-center text-sm text-stone-400 dark:bg-surface/50 dark:text-stone-500">
        {t("recentEmpty")}
      </div>
    );
  }
  return (
    <div className="mt-10 pb-4">
      <h2 className="text-center text-xl font-bold text-ink">
        {t("recentTitle")}
      </h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p, i) => {
          const img = imageUrl(p);
          return (
            <button
              key={p.code || i}
              type="button"
              onClick={() => onOpen(p)}
              className="flex items-center gap-3 rounded-2xl border border-ink/10 bg-surface p-3 text-left transition hover:border-brand"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-ink/5">
                {img ? (
                  <img
                    src={img}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-xl" aria-hidden="true">
                    📦
                  </span>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-ink">
                  {p.product_name || p.code}
                </span>
                <span className="block truncate text-xs text-ink/50">
                  {[p.brands, p.quantity].filter(Boolean).join(" · ") || p.code}
                </span>
              </span>
              {p._grade && <GradeBadge grade={p._grade} size="sm" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function Search({ onOpen, onScan }) {
  const { t } = useLang();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [offline, setOffline] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const [query, setQuery] = useState(""); // submitted term — searches run on Enter/voice/chips only
  const inputRef = useRef(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setOffline(false);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const prods = await searchProducts(term, ctrl.signal);
        if (ctrl.signal.aborted) return;
        if (prods.length > 0) {
          setOffline(false);
          setResults(prods);
        } else {
          setOffline(false);
          setResults(searchSeeds(term));
        }
      } catch (err) {
        if (err.name === "AbortError" || ctrl.signal.aborted) return;
        setOffline(true);
        setResults(searchSeeds(term));
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query]);

  // Home / no-results states follow the SUBMITTED query, never the raw input,
  // so typing never shows "no results" before Enter.
  const submitted = query.trim();
  const showHome = submitted.length < 2;
  const showNoResults =
    !loading && submitted.length >= 2 && results.length === 0;

  return (
    <div className="fade-in">
      {/* Hero */}
      <section className="mx-auto max-w-3xl px-4 pt-10 text-center sm:pt-14">
        <h1 className="text-[32px] font-bold leading-tight tracking-tight text-ink">
          {t("heroTitle")}
        </h1>

        {/* Search bar */}
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/50">
              <SearchIcon />
            </span>
            <input
              ref={inputRef}
              type="text"
              value={listening ? voiceText : q}
              onChange={(e) => {
                if (!listening) setQ(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !listening) {
                  e.preventDefault();
                  setQuery(e.currentTarget.value);
                }
              }}
              placeholder={
                listening ? t("vsListening") : t("searchPlaceholder")
              }
              aria-label={listening ? t("vsListening") : t("searchPlaceholder")}
              className="h-14 w-full rounded-2xl border border-ink/20 bg-surface pl-12 pr-14 text-base text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/20 dark:bg-surface dark:text-stone-100 dark:placeholder-ink/40 dark:focus:ring-brand/30 sm:rounded-full"
            />
            {q && !listening && (
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  setQuery("");
                  inputRef.current?.focus();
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
                setListening(false);
                setVoiceText("");
                setQ(text);
                setQuery(text);
                inputRef.current?.focus();
              }}
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setQuery(q)}
              className="h-14 flex-1 rounded-2xl bg-brand px-6 text-[16px] font-bold text-white transition hover:bg-brand/90 sm:flex-none sm:rounded-full dark:text-[#12161C]"
            >
              {t("searchBtn")}
            </button>
            <button
              type="button"
              onClick={onScan}
              className="hidden h-14 items-center justify-center gap-2 rounded-2xl bg-brand px-6 font-bold text-white transition hover:bg-brand/90 md:inline-flex md:rounded-full dark:text-[#12161C]"
            >
              <ScanIcon />
              {t("scanBtn")}
            </button>
          </div>
        </div>

        {/* Quick chips */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span className="text-xs font-semibold tracking-wide text-ink/50">
            {t("quickTry")}
          </span>
          {q.trim().length >= 2 && q.trim() !== query.trim() && (
            <p className="mt-2 w-full text-center text-xs font-semibold text-ink/50">
              ⏎ {t("pressEnter")}
            </p>
          )}
          {QUICK.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => {
                setQ(chip);
                setQuery(chip);
              }}
              className="rounded-full border border-ink/10 bg-surface px-3 py-1 text-sm font-medium text-stone-600 transition hover:border-brand hover:text-brand dark:bg-surface dark:text-stone-300 dark:hover:border-brand dark:hover:text-brand"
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
            <Pill tone="amber">⚠ {t("liveDataDown")}</Pill>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-2 py-10 text-ink/60">
            <Spinner />
            <span className="text-sm">{t("loading")}</span>
          </div>
        )}

        {!loading && showNoResults && (
          <div className="fade-in mx-auto max-w-md rounded-2xl border border-dashed border-ink/20 bg-surface p-8 text-center dark:bg-surface">
            <div className="text-4xl">🕵️</div>
            <h3 className="mt-2 font-bold text-ink">{t("noResults")}</h3>
            <p className="mt-1 text-sm text-ink/60">{t("noResultsSub")}</p>
          </div>
        )}

        {!loading && results.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {results.map((p, i) => (
              <div key={`${p.code}-${i}`}>
                <ProductCard product={p} onOpen={onOpen} />
              </div>
            ))}
          </div>
        )}

        {showHome && <RecentScans onOpen={onOpen} />}
      </section>
    </div>
  );
}
