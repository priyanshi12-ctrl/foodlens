import { useEffect, useRef } from "react";
import { speechSupported, createRecognition } from "../lib/voice.js";
import { useLang, speechLocale } from "../lib/i18n.js";

// Mic button that lives inside the search input.
// Controlled by Search: listening/voiceText state stays there so the input
// can display the live transcript while the mic is active.
export default function VoiceButton({
  listening,
  setListening,
  onInterim,
  onFinal,
}) {
  const { t, lang } = useLang();
  const recRef = useRef(null);

  const stop = () => {
    try {
      recRef.current?.stop();
    } catch {
      /* already stopped */
    }
    recRef.current = null;
  };

  useEffect(() => stop, []); // unmount cleanup

  if (!speechSupported()) return null;

  const toggle = () => {
    if (listening) {
      stop();
      setListening(false);
      onInterim("");
      return;
    }
    let rec;
    try {
      rec = createRecognition({
        lang: speechLocale(lang),
        onInterim,
        onFinal: (text) => {
          setListening(false);
          onInterim("");
          onFinal(text);
        },
        onEnd: () => {
          setListening(false);
          onInterim("");
        },
        onError: () => {
          setListening(false);
          onInterim("");
        },
      });
    } catch {
      setListening(false);
      return;
    }
    recRef.current = rec;
    setListening(true);
    onInterim("");
    try {
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={listening ? t("vsStop") : t("vsStart")}
      title={listening ? t("vsStop") : t("vsStart")}
      className={`absolute right-1.5 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border transition ${
        listening
          ? "border-brand bg-brand text-white dark:text-[#12161C]"
          : "border-ink/20 bg-surface text-stone-500 hover:border-brand hover:text-brand dark:border-stone-600 dark:text-stone-300 dark:hover:border-brand dark:hover:text-brand"
      }`}
    >
      {listening && <span className="voice-pulse" aria-hidden="true" />}
      <svg
        className="relative h-4 w-4"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
      >
        {listening ? (
          <>
            <rect
              x="9"
              y="3"
              width="6"
              height="11"
              rx="3"
              fill="currentColor"
              stroke="none"
            />
            <path d="M5 11a7 7 0 0 0 14 0" />
            <path d="M12 18v3" />
          </>
        ) : (
          <>
            <path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z" />
            <path d="M5 11a7 7 0 0 0 14 0" />
            <path d="M12 18v3" />
          </>
        )}
      </svg>
    </button>
  );
}
