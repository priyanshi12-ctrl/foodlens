/**
 * Anek typeface loading — one script family per selected language,
 * loaded on demand (never all families at once).
 * Anek has no Tamil cut; Tamil falls back to Noto Sans Tamil (closest
 * Google Fonts sibling in the same design language).
 */
const FAMILY = {
  en: "Anek Latin",
  hi: "Anek Devanagari",
  mr: "Anek Devanagari",
  bn: "Anek Bangla",
  as: "Anek Bangla", // Assamese uses Anek Bangla
  te: "Anek Telugu",
  kn: "Anek Kannada",
  ml: "Anek Malayalam",
  gu: "Anek Gujarati",
  pa: "Anek Gurmukhi",
  or: "Anek Odia",
  ta: "Noto Sans Tamil", // Anek ships no Tamil — nearest match
};

const LINK_ID = "foodlens-font";

/** Point the app at the Anek family for `lang`, fetching only that one. */
export function applyFont(lang) {
  if (typeof document === "undefined") return;
  const family = FAMILY[lang] || FAMILY.en;
  document.documentElement.style.setProperty(
    "--font-sans",
    `"${family}", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Noto Sans", sans-serif`,
  );
  const spec = family.replace(/ /g, "+");
  const href = `https://fonts.googleapis.com/css2?family=${spec}:wght@400;500;600;700&display=swap`;
  let link = document.getElementById(LINK_ID);
  if (!link) {
    link = document.createElement("link");
    link.id = LINK_ID;
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }
  if (link.getAttribute("href") !== href) link.setAttribute("href", href);
}
