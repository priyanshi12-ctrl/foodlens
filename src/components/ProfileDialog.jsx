import { useLang } from "../lib/i18n.js";
import { EMPTY_PROFILE } from "../lib/profile.js";

const CONCERNS = [
  ["diabetes", "profDiabetes"],
  ["bp", "profBp"],
  ["child", "profChild"],
  ["allergy", "profAllergy"],
];

const ALLERGENS = [
  ["milk", "algMilk"],
  ["nuts", "algNuts"],
  ["egg", "algEgg"],
  ["gluten", "algGluten"],
  ["peanut", "algPeanut"],
  ["soy", "algSoy"],
];

function Switch({ on, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition ${
        on ? "bg-brand" : "bg-ink/20"
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${
          on ? "left-[22px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

/** Household profile picker — auto-saves to localStorage on every change. */
export default function ProfileDialog({ profile, setProfile, onClose }) {
  const { t } = useLang();
  const set = (patch) => setProfile({ ...profile, ...patch });
  const allergyOn = !!profile.allergySwitch || (profile.allergens || []).length > 0;

  const toggleAllergen = (a) => {
    const cur = new Set(profile.allergens || []);
    if (cur.has(a)) cur.delete(a);
    else cur.add(a);
    set({ allergens: [...cur] });
  };

  return (
    <div
      className="fade-in fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t("profileTitle")}
    >
      <div
        className="pop w-full max-w-md rounded-3xl bg-surface p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] font-bold">{t("profileTitle")}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t("close")}
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink/60 hover:bg-ink/5"
          >
            ✕
          </button>
        </div>
        <p className="mt-1 text-[13px] text-ink/60">{t("profileSub")}</p>

        <div className="mt-4 space-y-3">
          {CONCERNS.map(([key, labelKey]) => {
            const on =
              key === "allergy"
                ? (profile.allergens || []).length > 0
                : !!profile[key];
            return (
              <div
                key={key}
                className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper p-3"
              >
                <span className="text-[16px] font-medium">{t(labelKey)}</span>
                <Switch
                  on={on}
                  label={t(labelKey)}
                  onChange={(v) => {
                    if (key === "allergy") set({ allergens: v ? ["milk"] : [] });
                    else set({ [key]: v });
                  }}
                />
              </div>
            );
          })}
        </div>

        {(profile.allergens || []).length > 0 && (
          <div className="mt-3 rounded-xl border border-limit/30 bg-limit/5 p-3">
            <p className="text-[13px] font-bold text-limit">
              {t("profAllergy")}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ALLERGENS.map(([a, labelKey]) => {
                const on = (profile.allergens || []).includes(a);
                return (
                  <button
                    key={a}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleAllergen(a)}
                    className={`rounded-full border px-3 py-1 text-[13px] font-medium transition ${
                      on
                        ? "border-limit bg-limit/10 text-limit"
                        : "border-ink/20 bg-surface text-ink/70 hover:border-brand"
                    }`}
                  >
                    {t(labelKey)}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setProfile({ ...EMPTY_PROFILE })}
            className="rounded-full border border-ink/20 px-4 py-1.5 text-[13px] font-bold text-ink/70 hover:border-brand hover:text-brand"
          >
            {t("profClear")}
          </button>
        </div>
      </div>
    </div>
  );
}
