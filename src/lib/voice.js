// Web Speech API helpers: recognition (search by voice) + synthesis (speak verdicts).
// Progressive enhancement — every function degrades silently when unsupported.

export function speechSupported() {
  return (
    typeof window !== "undefined" &&
    !!(window.SpeechRecognition || window.webkitSpeechRecognition)
  );
}

export function ttsSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

// Create a one-shot recognizer. Caller owns start()/stop().
export function createRecognition({
  lang,
  onInterim,
  onFinal,
  onEnd,
  onError,
}) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const rec = new SR();
  rec.lang = lang; // 'en-IN' | 'hi-IN'
  rec.interimResults = true;
  rec.continuous = false;
  rec.maxAlternatives = 1;

  rec.onresult = (event) => {
    let interim = "";
    let final = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const r = event.results[i];
      if (r.isFinal) final += r[0].transcript;
      else interim += r[0].transcript;
    }
    if (interim && onInterim) onInterim(interim);
    if (final && onFinal) onFinal(final.trim());
  };
  rec.onerror = (event) => onError && onError(event.error);
  rec.onend = () => onEnd && onEnd();
  return rec;
}

// Speak a short line (verdict read-aloud). Cancels any ongoing speech first.
export function speak(text, lang = "en-IN") {
  if (!ttsSupported() || !text) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 1.03;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  } catch {
    /* never let TTS break the page */
  }
}

// Build a plain-language verdict sentence for text-to-speech.
// Localised through the shared t() so every UI language can be spoken.
export function verdictLine(product, a, grade, t) {
  const name = product.product_name || "FoodLens";
  if (a.insufficient) {
    return `${name}: ${t("insufficientTitle")}. ${t("insufficientSub")}`;
  }
  const reasons = (a.flags || [])
    .slice(0, 2)
    .map((f) => t(`flag_${f}`))
    .join(", ");
  return (
    `${name}. ${t(`verdict_${a.level}_t`)}. ` +
    `${t("scoreLabel")}: ${a.score}. ${t("grade")}: ${grade}.` +
    (reasons ? ` ${reasons}` : "")
  );
}
