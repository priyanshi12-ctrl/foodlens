import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LangContext, t as translate, LANGS } from "./lib/i18n.js";
import { applyFont } from "./lib/fonts.js";
import Search from "./components/Search.jsx";
import ProductPage from "./components/ProductPage.jsx";
import BarcodeModal from "./components/BarcodeModal.jsx";
import ProfileDialog from "./components/ProfileDialog.jsx";
import { loadProfile, saveProfile, profileActive } from "./lib/profile.js";

function parseHash() {
  const m = window.location.hash.match(/^#\/product\/(.+)$/);
  return m ? decodeURIComponent(m[1]) : null;
}

function initDark() {
  try {
    const saved = localStorage.getItem("fl_theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("fl_lang") || "en";
    } catch {
      return "en";
    }
  });
  const [dark, setDark] = useState(initDark);
  const [productCode, setProductCode] = useState(parseHash);
  const [scanOpen, setScanOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const pickedRef = useRef({});
  const [profile, setProfile] = useState(loadProfile);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem("fl_lang", lang);
    } catch {
      /* ignore */
    }
    applyFont(lang); // load only the Anek family for the selected language
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    try {
      localStorage.setItem("fl_theme", dark ? "dark" : "light");
    } catch {
      /* ignore */
    }
  }, [dark]);

  useEffect(() => {
    if (!langOpen) return;
    const close = (e) => {
      if (
        e.target.closest?.('[aria-label="Language"]') ||
        e.target.closest?.('[role="menu"]')
      ) {
        return;
      }
      setLangOpen(false);
    };
    const esc = (e) => {
      if (e.key === "Escape") setLangOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [langOpen]);

  useEffect(() => {
    const sync = () => setProductCode(parseHash());
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
    };
  }, []);

  const openProduct = useCallback((product) => {
    pickedRef.current[product.code] = product;
    window.scrollTo({ top: 0, behavior: "auto" });
    if (parseHash() === product.code) {
      setProductCode(product.code);
      return;
    }
    window.location.hash = `#/product/${encodeURIComponent(product.code)}`;
  }, []);

  const goHome = useCallback(() => {
    if (window.location.hash) {
      history.pushState(
        null,
        "",
        window.location.pathname + window.location.search,
      );
    }
    setProductCode(null);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  const scanFound = useCallback((raw) => {
    setScanOpen(false);
    const clean = String(raw || "").trim();
    if (!clean) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    if (parseHash() === clean) {
      setProductCode(clean);
      return;
    }
    window.location.hash = `#/product/${encodeURIComponent(clean)}`;
  }, []);

  const ctx = useMemo(
    () => ({ lang, setLang, t: (k) => translate(lang, k) }),
    [lang],
  );

  return (
    <LangContext.Provider value={ctx}>
      <div className="flex min-h-screen flex-col">
        {/* Header */}
        <header className="sticky top-0 z-40 border-b border-ink/10 bg-surface/85 backdrop-blur dark:bg-surface/85">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <button
              type="button"
              onClick={goHome}
              className="flex items-center gap-2 text-lg font-bold tracking-tight text-ink"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-base text-white">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" /></svg>
              </span>
              <span>
                Food<span className="text-brand">Lens</span>
              </span>
            </button>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDark((d) => !d)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 bg-surface text-base transition hover:border-brand dark:bg-surface dark:hover:border-brand"
                aria-label={
                  dark ? "Switch to light mode" : "Switch to dark mode"
                }
                title={dark ? "Light mode" : "Dark mode"}
              >
                {dark ? (<svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></svg>) : (<svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z" /></svg>)}
              </button>
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                aria-label={translate(lang, "profileBtn")}
                title={translate(lang, "profileBtn")}
                className={`relative flex h-9 w-9 items-center justify-center rounded-full border border-ink/20 bg-surface transition hover:border-brand dark:bg-surface ${
                  profileActive(profile) ? "text-brand" : "text-ink/60"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 20a8 8 0 0 1 16 0" />
                </svg>
                {profileActive(profile) && (
                  <span
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-brand ring-2 ring-surface"
                    aria-hidden="true"
                  />
                )}
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setLangOpen((o) => !o)}
                  aria-label="Language"
                  aria-haspopup="menu"
                  aria-expanded={langOpen}
                  className="flex items-center gap-1.5 rounded-full border border-ink/20 bg-surface px-3.5 py-1.5 text-xs font-bold text-ink/80 transition hover:border-brand hover:text-brand dark:bg-surface dark:hover:border-brand dark:hover:text-brand"
                >
                  {LANGS.find((l) => l.code === lang)?.native || "English"}
                  <span className="text-[13px] opacity-60" aria-hidden="true">
                    ▼
                  </span>
                </button>
                {langOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full z-50 mt-2 max-h-80 w-44 overflow-y-auto rounded-xl border border-ink/10 bg-surface py-1 dark:bg-surface"
                  >
                    {LANGS.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        role="menuitemradio"
                        aria-checked={lang === l.code}
                        onClick={() => {
                          setLang(l.code);
                          setLangOpen(false);
                        }}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-semibold text-ink/80 transition hover:bg-ink/5"
                      >
                        <span>{l.native}</span>
                        {lang === l.code && (
                          <span className="text-brand" aria-hidden="true">
                            ✓
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 md:pb-10">
          {productCode ? (
            <ProductPage
              key={productCode}
              code={productCode}
              initialProduct={pickedRef.current[productCode]}
              onBack={goHome}
              profile={profile}
            />
          ) : (
            <Search onOpen={openProduct} onScan={() => setScanOpen(true)} />
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-ink/10 bg-surface dark:bg-surface">
          <div className="mx-auto max-w-5xl space-y-1.5 px-4 pb-24 pt-7 text-center text-xs text-ink/50 md:pb-7">
            <p>{translate(lang, "disclaimer")}</p>
            <p>
              {translate(lang, "dataBy")} ·{" "}
              <a
                href="https://world.openfoodfacts.org"
                target="_blank"
                rel="noreferrer"
                className="underline transition hover:text-ink/80"
              >
                Open Food Facts
              </a>
            </p>
            <p>{translate(lang, "footerNote")}</p>
          </div>
        </footer>

        {/* Thumb-reachable scan action — mobile only (user review) */}
        <button
          type="button"
          onClick={() => setScanOpen(true)}
          aria-label={translate(lang, "scanBtn")}
          className="fixed inset-x-4 bottom-4 z-40 flex h-14 items-center justify-center gap-2 rounded-2xl bg-brand text-base font-bold text-white transition active:scale-[0.98] dark:bg-brand dark:text-[#12161C] md:hidden"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.7a1 1 0 0 0 .83-.45l.94-1.4A1 1 0 0 1 9.76 3.7h4.48a1 1 0 0 1 .83.45l.94 1.4a1 1 0 0 0 .83.45h1.7A2.5 2.5 0 0 1 21 8.5v9A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5z" />
            <circle cx="12" cy="13" r="3.2" />
          </svg>
          {translate(lang, "scanBtn")}
        </button>

        {scanOpen && (
          <BarcodeModal
            onClose={() => setScanOpen(false)}
            onFound={scanFound}
          />
        )}
        {profileOpen && (
          <ProfileDialog
            profile={profile}
            setProfile={setProfile}
            onClose={() => setProfileOpen(false)}
          />
        )}
      </div>
    </LangContext.Provider>
  );
}
