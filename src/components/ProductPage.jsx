import { useEffect, useState } from "react";
import { analyze, levelColor, SOURCES } from "../lib/score.js";
import { fetchByBarcode, imageUrl, productUrl, isIndian } from "../lib/off.js";
import { getSeed } from "../data/fallback.js";
import { getSwaps } from "../data/swaps.js";
import { RISK_ORDER } from "../data/additives.js";
import { useLang, speechLocale } from "../lib/i18n.js";
import { GradeBadge, Pill, ScoreRing, Section, Spinner } from "./ui.jsx";
import { speak, ttsSupported, verdictLine } from "../lib/voice.js";
import Compare from "./Compare.jsx";
import ManualEntry from "./ManualEntry.jsx";

const RISK_TONE = {
  ok: "green",
  caution: "amber",
  high: "red",
  unknown: "slate",
};
const RISK_BORDER = {
  ok: "border-good/30",
  caution: "border-caution/30",
  high: "border-limit/30",
  unknown: "border-ink/10",
};

function categoryEmoji(p) {
  const hay = `${p.product_name || ""} ${(p.categories_tags || []).join(" ")}`;
  if (/chip|crisp|snack|namkeen|bhujia|fry|mixture/i.test(hay)) return "🍟";
  if (/biscuit|cookie|rusk|khari/i.test(hay)) return "🍪";
  if (/noodle|pasta|ramen/i.test(hay)) return "🍜";
  if (/chocolate|candy|sweet|toffee/i.test(hay)) return "🍫";
  if (/juice|fruit.?drink|nectar/i.test(hay)) return "🧃";
  if (/drink|soda|cola|beverage/i.test(hay)) return "🥤";
  if (/butter|fat/i.test(hay)) return "🧈";
  if (/jam|spread/i.test(hay)) return "🍓";
  if (/cereal|breakfast/i.test(hay)) return "🥣";
  return "📦";
}

const NUT_BANDS = {
  sugars: [5, 15],
  salt: [0.3, 1.5],
  satFat: [1.5, 5],
  fat: [3, 17.5],
};

/** High / Medium / Low for a nutrient — pairs a text label with the colour. */
function nutLevel(key, v) {
  if (v == null) return null;
  const b = NUT_BANDS[key];
  if (!b) return null;
  if (v > b[1]) return "High";
  if (v > b[0]) return "Medium";
  return "Low";
}

/** Label-style nutrient row: block bar, value, High/Medium/Low. */
function NutBar({ label, value, unit, max, level, levelText }) {
  const filled = Math.max(
    1,
    Math.min(9, Math.round((Number(value) / max) * 9)),
  );
  const tone =
    level === "High"
      ? "bg-limit"
      : level === "Medium"
        ? "bg-caution"
        : "bg-good";
  const text =
    level === "High"
      ? "text-limit"
      : level === "Medium"
        ? "text-caution"
        : "text-good";
  return (
    <div className="flex items-center gap-3 py-2">
      <span className="w-16 shrink-0 text-[13px] font-medium text-ink/70">
        {label}
      </span>
      <span className="flex gap-px" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => (
          <span
            key={i}
            className={`h-4 w-2.5 rounded-[2px] ${i < filled ? tone : "bg-ink/10"}`}
          />
        ))}
      </span>
      <span className="ml-auto text-[16px] font-bold tabular-nums text-ink">
        {value} {unit}
      </span>
      <span className={`w-16 text-right text-[13px] font-medium ${text}`}>
        {levelText}
      </span>
    </div>
  );
}

function nutriTone(g) {
  if (g === "A" || g === "B") return "green";
  if (g === "C") return "amber";
  return "red";
}

const fmt = (v) =>
  Number.isInteger(v) ? String(v) : String(Math.round(v * 10) / 10);

const ALG_KEY = {
  milk: "algMilk",
  nuts: "algNuts",
  egg: "algEgg",
  gluten: "algGluten",
  peanut: "algPeanut",
  soy: "algSoy",
};

export default function ProductPage({ code, initialProduct, onBack, profile = null }) {
  const { t, lang } = useLang();
  const [product, setProduct] = useState(initialProduct || null);
  const [status, setStatus] = useState(initialProduct ? "ready" : "loading");

  useEffect(() => {
    if (initialProduct && initialProduct.code === code) {
      setProduct(initialProduct);
      setStatus("ready");
      return;
    }
    let cancelled = false;
    setStatus("loading");
    setProduct(null);
    (async () => {
      try {
        const p = await fetchByBarcode(code);
        if (cancelled) return;
        if (p && p.product_name) {
          setProduct(p);
          setStatus("ready");
          return;
        }
        const seed = getSeed(code);
        if (seed) {
          setProduct(seed);
          setStatus("ready");
        } else {
          setStatus("notfound");
        }
      } catch {
        if (cancelled) return;
        const seed = getSeed(code);
        if (seed) {
          setProduct(seed);
          setStatus("ready");
        } else {
          setStatus("notfound");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  // Remember recent scans (local, no login) for the home screen.
  useEffect(() => {
    if (status !== "ready" || !product) return;
    try {
      const snap = {
        ...product,
        _grade: analyze(product).grade,
        _ts: Date.now(),
      };
      const list = JSON.parse(localStorage.getItem("fl_recent") || "[]").filter(
        (x) => x.code !== product.code,
      );
      list.unshift(snap);
      localStorage.setItem("fl_recent", JSON.stringify(list.slice(0, 10)));
    } catch {
      /* storage full or blocked — history is best-effort */
    }
  }, [status, product]); // eslint-disable-line react-hooks/exhaustive-deps

  if (status === "loading") {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-24 text-ink/60">
        <Spinner className="h-8 w-8" />
        <span className="text-sm">{t("loading")}</span>
      </div>
    );
  }

  if (status === "notfound" || !product) {
    return (
      <div className="fade-in mx-auto mt-12 max-w-md rounded-2xl border border-ink/10 bg-surface p-6">
        <h1 className="text-[20px] font-bold">{t("manualTitle")}</h1>
        <p className="mt-1 text-[13px] text-ink/60">{t("manualSub")}</p>
        <ManualEntry
          code={code}
          onDone={(p) => {
            setProduct(p);
            setStatus("ready");
          }}
        />
        <button
          type="button"
          onClick={onBack}
          className="mt-5 w-full rounded-full border border-ink/20 py-2.5 text-[16px] font-bold text-ink/70 transition hover:border-brand hover:text-brand"
        >
          ← {t("back")}
        </button>
      </div>
    );
  }

  const a = analyze(product, profile);
  const color = levelColor(a.level);
  const img = imageUrl(product);
  const swaps = getSwaps(product, lang);
  const additives = [...a.additives].sort(
    (x, y) => (RISK_ORDER[x.risk] ?? 9) - (RISK_ORDER[y.risk] ?? 9),
  );
  const nutriGrade = /^[A-F]$/.test(
    String(product.nutriscore_grade || "").toUpperCase(),
  )
    ? String(product.nutriscore_grade).toUpperCase()
    : null;

  // Signature nutrient panel — label-style rows for the core nutrients.
  const PANEL_MAX = { sugars: 30, satFat: 12, salt: 2, fat: 20 };
  const panelRows = [];
  for (const key of ["sugars", "satFat", "salt", "fat"]) {
    const v = a.nutrients[key];
    const level = nutLevel(key, v);
    if (v == null || !level) continue;
    panelRows.push({
      id: key,
      label: t(key),
      value: fmt(v),
      unit: t("g"),
      max: PANEL_MAX[key],
      level,
      levelText: t(`lvl${level}`),
    });
  }
  const otherParts = [];
  if (a.nutrients.kcal != null)
    otherParts.push(
      `${t("energy")} ${Math.round(a.nutrients.kcal)} ${t("kcal")}`,
    );
  if (a.nutrients.fiber != null)
    otherParts.push(`${t("fiber")} ${fmt(a.nutrients.fiber)} ${t("g")}`);
  if (a.nutrients.protein != null)
    otherParts.push(`${t("protein")} ${fmt(a.nutrients.protein)} ${t("g")}`);

  const name =
    lang === "hi" && product.product_name_hi
      ? product.product_name_hi
      : product.product_name;

  return (
    <div className="fade-in mx-auto max-w-3xl pt-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-surface px-4 py-1.5 text-sm font-bold text-ink/80 transition hover:border-ink/20 hover:text-ink/80 dark:bg-surface"
      >
        ← {t("back")}
      </button>

      {/* Product header */}
      <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-surface p-4 dark:bg-surface">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink/5 sm:h-28 sm:w-28">
          {img ? (
            <img
              src={img}
              alt={product.product_name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-5xl">{categoryEmoji(product)}</span>
          )}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            {product._manual && (
              <Pill tone="amber">{t("manualPill")}</Pill>
            )}
            {product._seed && (
              <Pill tone="amber">{t("curatedEstimate")}</Pill>
            )}
            {a.partial && <Pill tone="amber">{t("partialData")}</Pill>}
            {isIndian(product) && <Pill tone="white">{t("india")}</Pill>}
            {nutriGrade && (
              <Pill tone={nutriTone(nutriGrade)}>
                {t("nutri")}: {nutriGrade}
              </Pill>
            )}
            {product.serving_size && (
              <Pill tone="slate">{product.serving_size}</Pill>
            )}
          </div>
          <h1 className="mt-1 text-xl font-bold leading-tight text-ink sm:text-2xl">
            {name}
          </h1>
          <p className="mt-0.5 truncate text-sm text-ink/60">
            {[product.brands, product.quantity].filter(Boolean).join(" · ") ||
              "—"}
          </p>
          <p className="mt-0.5 font-mono text-xs text-ink/50">{product.code}</p>
        </div>
      </div>

      {/* Verdict */}
      <div
        className="mt-4 overflow-hidden rounded-2xl border bg-surface dark:bg-surface"
        style={{ borderColor: `${color}40` }}
      >
        <div
          className="flex items-center gap-4 p-5"
          style={{ background: `${color}12` }}
        >
          {a.insufficient ? (
            <GradeBadge grade="?" size="lg" />
          ) : (
            <ScoreRing score={a.score} color={color} />
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold tracking-wider" style={{ color }}>
                {t("scoreLabel")}
              </p>
              {!a.insufficient && ttsSupported() && (
                <button
                  type="button"
                  onClick={() =>
                    speak(
                      verdictLine(product, a, a.grade, t),
                      speechLocale(lang),
                    )
                  }
                  aria-label={t("speakBtn")}
                  title={t("speakBtn")}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 bg-surface text-sm text-ink/60 transition hover:border-ink/20 hover:text-ink/80"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6" /></svg>
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              {!a.insufficient && (
                <span className="pop inline-flex">
                  <GradeBadge grade={a.grade} size="sm" />
                </span>
              )}
              <h2 className="text-2xl font-bold leading-tight text-ink">
                {t(`verdict_${a.level}_t`)}
              </h2>
            </div>
            <p className="mt-0.5 text-sm text-ink/70">
              {t(`verdict_${a.level}_s`)}
            </p>
          </div>
        </div>
        {a.avoid && (
          <div className="mx-5 mb-3 rounded-xl border border-limit/40 bg-limit/10 px-4 py-3 text-[16px] font-bold text-limit">
            {t("profAvoid").replace("{a}", t(ALG_KEY[a.avoidAllergen] || "algMilk"))}
          </div>
        )}
        {a.allergenUnknown && (
          <div className="mx-5 mb-3 rounded-xl border border-caution/40 bg-caution/5 px-4 py-3 text-[13px] font-bold text-caution">
            {t("allergensUnknown")}
          </div>
        )}
        {a.profileNotes.length > 0 && (
          <div className="mx-5 mb-3 rounded-xl border border-caution/40 bg-caution/5 p-3">
            <p className="text-[13px] font-bold text-caution">{t("profileTitle")}</p>
            <ul className="mt-1 space-y-0.5">
              {a.profileNotes.map((n) => (
                <li
                  key={n.key}
                  className="flex items-center justify-between gap-2 text-[13px] text-ink/70"
                >
                  <span>{t(n.key)}</span>
                  <span className="font-bold text-caution">{n.amount}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {!a.insufficient && (
          <div className="px-5 pb-4 pt-3">
            {a.flags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {a.flags.map((f) => (
                  <Pill
                    key={f}
                    tone={
                      [
                        "highSugar",
                        "highSalt",
                        "highSatFat",
                        "highFat",
                      ].includes(f)
                        ? "red"
                        : "amber"
                    }
                  >
                    {t(`flag_${f}`)}
                  </Pill>
                ))}
              </div>
            )}

            {/* Score breakdown — full transparency */}
            {a.breakdown.length > 0 && (
              <details className="mt-3 rounded-xl border border-ink/10 bg-ink/5 px-3 py-2">
                <summary className="cursor-pointer list-none select-none text-xs font-bold text-ink/80 [&::-webkit-details-marker]:hidden">
                  ▸ {t("bd_title")}
                </summary>
                <ul className="mt-2 space-y-1">
                  {a.breakdown.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="text-ink/70">
                        {t(b.labelKey)}
                        {b.note ? ` (${b.note})` : ""}
                      </span>
                      <span
                        className="font-bold"
                        style={{ color: b.amount > 0 ? "#16a34a" : "#dc2626" }}
                      >
                        {b.amount > 0 ? "+" : ""}
                        {b.amount}
                      </span>
                    </li>
                  ))}
                  <li className="mt-1 flex items-center justify-between border-t border-ink/10 pt-1 text-xs ">
                    <span className="font-bold text-ink">
                      {t("scoreLabel")}
                    </span>
                    <span className="font-bold" style={{ color }}>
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
      {!a.insufficient && panelRows.length > 0 && (
        <Section
          className="mt-4"
          title={t("nutrition")}
          subtitle={t("per100g")}
        >
          <div className="divide-y divide-ink/10">
            {panelRows.map((r) => (
              <NutBar key={r.id} {...r} />
            ))}
          </div>
          {a.nutrients.sugars != null && (
            <p className="mt-3 text-[13px] text-ink/60">
              {t("tspSugar").replace(
                "{n}",
                String(Math.floor(a.nutrients.sugars / 4)),
              )}
            </p>
          )}
          {otherParts.length > 0 && (
            <p className="mt-1.5 text-[13px] text-ink/60">
              {otherParts.join(" · ")}
            </p>
          )}
          <p className="mt-3 text-[13px] text-ink/50">{t("servingNote")}</p>
        </Section>
      )}

      {/* Swaps */}
      <Section
        className="mt-4"
        title={t("swapsTitle")}
        subtitle={t("swapsSub")}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {swaps.map((s, i) => (
            <div
              key={i}
              className="rounded-xl border border-good/20 bg-good/5 p-4 dark:border-good/30 dark:bg-good/10"
            >
              <p className="mt-1.5 text-sm font-bold text-ink">
                {lang === "hi" ? s.name_hi : s.name_en}
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-ink/60">
                {lang === "hi" ? s.why_hi : s.why_en}
              </p>
              {s.better && (
                <button
                  type="button"
                  onClick={() => {
                    window.location.hash = `#/product/${s.better.code}`;
                  }}
                  className="mt-2 block text-[13px] font-bold text-brand transition hover:underline"
                >
                  {t("tryInstead")}: {s.better.name} →
                </button>
              )}
            </div>
          ))}
        </div>
      </Section>

      {/* Additives */}
      <Section
        className="mt-4"
        title={t("additivesTitle")}
        subtitle={t("additivesSub")}
        collapsed
      >
        {additives.length === 0 ? (
          <p className="text-sm text-ink/60">
            {product.ingredients_text || (product.ingredients_tags || []).length
              ? t("noAdditives")
              : t("noIngredientData")}
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2">
            {additives.map((ad, i) => (
              <div
                key={`${ad.code || "x"}-${i}`}
                className={`rounded-xl border p-3 ${RISK_BORDER[ad.risk] || "border-ink/10"}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-ink">
                    {ad.code || "—"}
                  </span>
                  <Pill tone={RISK_TONE[ad.risk] || "slate"}>
                    {t(`risk_${ad.risk}`)}
                  </Pill>
                </div>
                <p className="mt-1 text-sm font-semibold text-ink">
                  {lang === "hi" && ad.hi ? ad.hi : ad.en}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-ink/60">
                  {lang === "hi" && ad.why_hi ? ad.why_hi : ad.why_en}
                </p>
                <p className="mt-1.5 text-[13px] font-bold tracking-wider text-ink/50">
                  {ad.group}
                </p>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Compare */}
      <Compare current={product} />

      {/* Source & disclaimer */}
      <div className="mt-6 space-y-1.5 pb-6 text-center text-xs text-ink/50">
        <p>
          📦{" "}
          <a
            href={productUrl(product.code)}
            target="_blank"
            rel="noreferrer"
            className="underline transition hover:text-ink/80"
          >
            {t("viewOnOff")}
          </a>
        </p>
        <p>{t("dataBy")}</p>
        {product.last_modified_t && (
          <p>
            {t("dataUpdated").replace(
              "{d}",
              new Date(product.last_modified_t * 1000).toISOString().slice(0, 10),
            )}
          </p>
        )}
        <p className="mx-auto max-w-xl">
          {SOURCES.map((s, i) => (
            <span key={s.url}>
              {i > 0 && " · "}
              <a
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="underline transition hover:text-ink/80"
              >
                {s.label}
              </a>
            </span>
          ))}
        </p>
        <p>{t("disclaimer")}</p>
      </div>
    </div>
  );
}
