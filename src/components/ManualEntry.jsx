import { useState } from "react";
import { useLang } from "../lib/i18n.js";
import { analyze } from "../lib/score.js";

const numOr = (s) => {
  const v = parseFloat(String(s).replace(",", "."));
  return Number.isFinite(v) ? v : null;
};

const FIELDS = [
  ["sugars", "mSugars"],
  ["satFat", "mSatFat"],
  ["salt", "mSalt"],
  ["fat", "mFat"],
];

/**
 * Missing-product fallback: photograph the label (stays on device) and enter
 * the per-100 g values — scored locally by the same engine as the database.
 */
export default function ManualEntry({ code, onDone }) {
  const { t } = useLang();
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState(null);
  const [vals, setVals] = useState({ sugars: "", satFat: "", salt: "", fat: "" });
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErr(t("mName"));
      return;
    }
    const product = {
      code,
      product_name: name.trim(),
      nutriments: {
        sugars_100g: numOr(vals.sugars),
        "saturated-fat_100g": numOr(vals.satFat),
        salt_100g: numOr(vals.salt),
        fat_100g: numOr(vals.fat),
      },
      _manual: true,
      _entryDate: Date.now(),
    };
    if (analyze(product).insufficient) {
      setErr(t("mNeed"));
      return;
    }
    setErr("");
    onDone(product);
  };

  const field = (key, labelKey) => (
    <label key={key} className="flex items-center justify-between gap-3">
      <span className="text-[13px] font-medium text-ink/70">{t(labelKey)}</span>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="0.1"
        value={vals[key]}
        onChange={(e) => setVals({ ...vals, [key]: e.target.value })}
        className="h-9 w-24 rounded-lg border border-ink/20 bg-surface px-2 text-right text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
      />
    </label>
  );

  return (
    <form onSubmit={submit} className="mt-4 space-y-3">
      <label className="block">
        <span className="text-[13px] font-medium text-ink/70">{t("mName")}</span>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t("mName")}
          className="mt-1 h-11 w-full rounded-xl border border-ink/20 bg-surface px-3 text-[16px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </label>

      <div className="rounded-xl border border-ink/10 bg-paper p-3">
        <div className="space-y-2">{FIELDS.map(([k, lk]) => field(k, lk))}</div>
      </div>

      <div className="flex items-center gap-3">
        <label className="cursor-pointer rounded-full border border-ink/20 px-4 py-1.5 text-[13px] font-bold text-ink/70 transition hover:border-brand hover:text-brand">
          {t("mPhoto")}
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files && e.target.files[0];
              if (f) setPhoto(URL.createObjectURL(f));
            }}
          />
        </label>
        {photo && (
          <img
            src={photo}
            alt={t("mPhoto")}
            className="h-14 w-14 rounded-lg border border-ink/10 object-cover"
          />
        )}
      </div>

      {err && <p className="text-[13px] font-bold text-limit">{err}</p>}

      <button
        type="submit"
        className="h-11 w-full rounded-xl bg-brand text-[16px] font-bold text-white transition hover:bg-brand/90 dark:text-[#12161C]"
      >
        {t("mSubmit")}
      </button>
    </form>
  );
}
