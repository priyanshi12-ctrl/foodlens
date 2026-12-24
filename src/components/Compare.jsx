import { useEffect, useRef, useState } from "react";
import { searchProducts, imageUrl } from "../lib/off.js";
import { searchSeeds } from "../data/fallback.js";
import { analyze, GRADE_COLORS } from "../lib/score.js";
import { useLang } from "../lib/i18n.js";
import { GradeBadge, Section, Spinner } from "./ui.jsx";

const GRADE_RANK = { A: 0, B: 1, C: 2, D: 3, F: 4 };

function metrics(product) {
  const a = analyze(product);
  const riskAdd = a.additives.filter(
    (x) => x.risk === "caution" || x.risk === "high",
  ).length;
  return { a, riskAdd };
}

const fmt = (v) =>
  v == null
    ? "—"
    : Number.isInteger(v)
      ? String(v)
      : String(Math.round(v * 10) / 10);

/** Numeric comparison: returns 'a', 'b', 'tie', or null (can't compare). */
function winnerOf(key, a, b) {
  const va =
    key === "grade"
      ? GRADE_RANK[a.a.grade]
      : key === "score"
        ? a.a.score
        : key === "riskAdditives"
          ? a.riskAdd
          : a.a.nutrients[key];
  const vb =
    key === "grade"
      ? GRADE_RANK[b.a.grade]
      : key === "score"
        ? b.a.score
        : key === "riskAdditives"
          ? b.riskAdd
          : b.a.nutrients[key];
  if (va == null || vb == null || va === vb) return null;
  const lowerBetter = !["fiber", "protein", "score"].includes(key);
  if (key === "grade") return va < vb ? "a" : "b";
  return (lowerBetter ? va < vb : va > vb) ? "a" : "b";
}

function Cell({ value, isWinner, dim }) {
  return (
    <div
      className={`rounded-lg px-2 py-2 text-center text-sm font-semibold ${
        isWinner
          ? "bg-good/10 font-bold text-good"
          : dim
            ? "text-ink/50"
            : "text-stone-700 dark:text-stone-300"
      }`}
    >
      {value}
      {isWinner && <span className="ml-1">✓</span>}
    </div>
  );
}

export default function Compare({ current }) {
  const { t } = useLang();
  const [q, setQ] = useState("");
  const [query, setQuery] = useState(""); // submitted term — search runs on Enter only
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [other, setOther] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const term = query.trim();
    if (term.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const prods = await searchProducts(term, ctrl.signal);
        if (ctrl.signal.aborted) return;
        // Fall back to the curated dataset when the API is down or empty.
        const list = prods.length > 0 ? prods : searchSeeds(term);
        setResults(list.filter((p) => p.code !== current.code).slice(0, 8));
      } catch (err) {
        if (err.name !== "AbortError" && !ctrl.signal.aborted) {
          setResults(
            searchSeeds(term)
              .filter((p) => p.code !== current.code)
              .slice(0, 8),
          );
        }
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      ctrl.abort();
    };
  }, [query, current.code]);

  const mA = metrics(current);
  const mB = other ? metrics(other) : null;

  const rows = [
    { key: "grade", label: t("grade"), grade: true },
    { key: "score", label: `${t("score")} /100` },
    { key: "kcal", label: t("energy"), unit: t("kcal") },
    { key: "sugars", label: t("sugars"), unit: t("g") },
    { key: "fat", label: t("fat"), unit: t("g") },
    { key: "satFat", label: t("satFat"), unit: t("g") },
    { key: "salt", label: t("salt"), unit: t("g") },
    { key: "fiber", label: t("fiber"), unit: t("g") },
    { key: "protein", label: t("protein"), unit: t("g") },
    { key: "riskAdditives", label: t("cmp_additives") },
  ];

  const header = (p, m) => (
    <div className="flex min-w-0 flex-col items-center gap-1 px-1 text-center">
      <GradeBadge grade={m.a.insufficient ? "?" : m.a.grade} size="sm" />
      <span className="line-clamp-2 text-xs font-bold leading-tight text-ink">
        {p.product_name}
      </span>
    </div>
  );

  return (
    <Section
      className="mt-4"
      title={t("cmp_title")}
      subtitle={t("cmp_sub")}
      collapsed
    >
      {!other && (
        <>
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  setQuery(e.currentTarget.value);
                }
              }}
              placeholder={t("cmp_placeholder")}
              aria-label={t("cmp_placeholder")}
              className="h-12 w-full rounded-xl border border-ink/20 bg-surface pl-4 pr-4 text-sm text-stone-900 outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20 dark:text-stone-100 dark:placeholder-ink/40 dark:focus:ring-brand/30"
            />
          </div>
          <div className="mt-3">
            {loading && (
              <div className="flex items-center gap-2 py-3 text-sm text-ink/60">
                <Spinner /> {t("loading")}
              </div>
            )}
            {!loading && results.length === 0 && (
              <p className="py-2 text-sm text-ink/50">{t("cmp_pick")}</p>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
              {results.map((p) => {
                const m = metrics(p);
                return (
                  <button
                    key={p.code}
                    type="button"
                    onClick={() => {
                      setOther(p);
                      setQ("");
                      setQuery("");
                      setResults([]);
                    }}
                    className="flex items-center justify-between gap-2 rounded-xl border border-ink/10 bg-surface px-3 py-2.5 text-left transition hover:border-brand dark:hover:border-brand"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-ink">
                        {p.product_name}
                      </span>
                      <span className="block truncate text-xs text-ink/60">
                        {p.brands || "—"}
                      </span>
                    </span>
                    <GradeBadge
                      grade={m.a.insufficient ? "?" : m.a.grade}
                      size="sm"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      {other && mB && (
        <div className="fade-in">
          {/* Headers */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-start gap-2">
            {header(current, mA)}
            <span className="mt-6 rounded-full bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-500 dark:text-stone-400">
              {t("cmp_vs")}
            </span>
            {header(other, mB)}
          </div>

          {/* Rows */}
          <div className="mt-3 space-y-1">
            {rows.map((row) => {
              const w = winnerOf(row.key, mA, mB);
              const va =
                row.key === "grade"
                  ? mA.a.insufficient
                    ? "?"
                    : mA.a.grade
                  : row.key === "score"
                    ? (mA.a.score ?? "—")
                    : row.key === "riskAdditives"
                      ? mA.riskAdd
                      : fmt(mA.a.nutrients[row.key]);
              const vb =
                row.key === "grade"
                  ? mB.a.insufficient
                    ? "?"
                    : mB.a.grade
                  : row.key === "score"
                    ? (mB.a.score ?? "—")
                    : row.key === "riskAdditives"
                      ? mB.riskAdd
                      : fmt(mB.a.nutrients[row.key]);
              const unit = row.unit ? ` ${row.unit}` : "";
              return (
                <div
                  key={row.key}
                  className="grid grid-cols-[1fr_auto_1fr] items-center gap-2"
                >
                  <Cell
                    value={`${va}${va === "—" ? "" : unit}`}
                    isWinner={w === "a"}
                    dim={va === "—"}
                  />
                  <div className="w-28 truncate px-1 text-center text-[13px] font-bold tracking-wide text-ink/50 sm:w-36">
                    {row.label}
                  </div>
                  <Cell
                    value={`${vb}${vb === "—" ? "" : unit}`}
                    isWinner={w === "b"}
                    dim={vb === "—"}
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setOther(null);
                setQ("");
                setQuery("");
                setTimeout(() => inputRef.current?.focus(), 0);
              }}
              className="rounded-full border border-ink/20 bg-surface px-4 py-1.5 text-xs font-bold text-stone-600 transition hover:border-brand hover:text-brand dark:border-stone-600 dark:text-stone-300 dark:hover:border-brand dark:hover:text-brand"
            >
              ↻ {t("cmp_change")}
            </button>
          </div>
        </div>
      )}
    </Section>
  );
}
