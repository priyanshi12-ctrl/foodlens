/**
 * Healthier swap suggestions, matched by product name / category tags.
 * Each swap: emoji, name (en/hi), one-line why (en/hi).
 * Patterns use word boundaries so e.g. "Seven Up" never matches the
 * snack rule's "sev" and "boats" never matches "oats"; plurals allowed.
 */

const S = (emoji, name_en, name_hi, why_en, why_hi) => ({
  emoji,
  name_en,
  name_hi,
  why_en,
  why_hi,
});

const RULES = [
  {
    re: /\b(?:biscuits?|cookies?|parle|good day|bourbon|marie|hide.?&?seek|glucose|rusk|khari)\b/i,
    // Verified in docs/pack-audit.md: scores better than the trigger pack.
    better: { code: "8901063093522", name: "Britannia Good Day Cashew (D)" },
    swaps: [
      S(
        "🫘",
        "Roasted chana + peanuts",
        "भुना चना + मूँगफली",
        "Fibre and protein, zero added sugar.",
        "फाइबर और प्रोटीन, शून्य ऐडेड शुगर।",
      ),
      S(
        "🫘",
        "Makhana (fox nuts)",
        "मखाना",
        "Crunchy, roasted — same habit, no palm oil.",
        "कुरकुरा, भुना — वही आदत, ताड़ का तेल नहीं।",
      ),
      S(
        "🍎",
        "Fruit + peanut butter",
        "फल + मूँगफली मक्खन",
        "Natural sweetness that actually fills you up.",
        "प्राकृतिक मिठास जो सच में पेट भरती है।",
      ),
    ],
  },
  {
    re: /\b(?:chips?|kurkure|lays?|crisps?|namkeen|bhujia|bingo|mixture|sev|puffs?|fryums)\b/i,
    // Verified in docs/pack-audit.md: C62 vs typical wafers at D.
    better: { code: "8906010501570", name: "Balaji Wafers Crunchex (C)" },
    swaps: [
      S(
        "🍿",
        "Air-popped popcorn",
        "एयर-पॉप्ड पॉपकॉर्न",
        "Whole-grain crunch for a fraction of the fat.",
        "कम वसा में अनाज वाली कुरकुराहट।",
      ),
      S(
        "🫘",
        "Roasted makhana",
        "भुना मखाना",
        "Same munching, none of the frying oil.",
        "वही चटपटाहट, तलने का तेल नहीं।",
      ),
      S(
        "🥗",
        "Roasted chana mix",
        "भुने चने का मिश्रण",
        "Protein-packed and genuinely filling.",
        "प्रोटीन से भरपूर और सच में पेट भरने वाला।",
      ),
    ],
  },
  {
    re: /\b(?:noodles?|maggi|yippee|ramen|pasta|wai wai)\b/i,
    // Verified in docs/pack-audit.md: atta noodles C55 vs instant noodles D.
    better: { code: "8901058009729", name: "Masala Veg Atta Noodles (C)" },
    swaps: [
      S(
        "🍛",
        "Poha",
        "पोहा",
        "Ready in 5 minutes, no frying oil.",
        "5 मिनट में तैयार, तलने का तेल नहीं।",
      ),
      S(
        "🥘",
        "Oats upma",
        "ओट्स उपमा",
        "Whole grain that keeps you full longer.",
        "अनाज पूरा, पेट ज़्यादा देर भरा रहता है।",
      ),
      S(
        "🍜",
        "Veg-loaded atta noodles",
        "सब्ज़ी वाले आटे के नूडल्स",
        "More fibre, twice the vegetables.",
        "ज़्यादा फाइबर, दुगनी सब्ज़ियाँ।",
      ),
    ],
  },
  {
    re: /\b(?:chocolates?|cadbury|dairy milk|perk|eclairs|5 ?star|kit ?kat|munch|melody|candies|candy|toffee|gummy|halwa|sweet meat)\b/i,
    swaps: [
      S(
        "🍫",
        "Dark chocolate ≥70%",
        "डार्क चॉकलेट ≥70%",
        "Less sugar, real antioxidants.",
        "कम चीनी, असली एंटीऑक्सीडेंट।",
      ),
      S(
        "🌴",
        "Dates + walnuts",
        "खजूर + अखरोट",
        "Candy-like sweetness with real fibre.",
        "मिठाई जैसी मिठास, असली फाइबर के साथ।",
      ),
      S(
        "🍎",
        "A piece of fruit",
        "एक फल",
        "Nature’s dessert — no label needed.",
        "कुदरत की मिठाई — लेबल की ज़रूरत नहीं।",
      ),
    ],
  },
  {
    re: /\b(?:colas?|soft drinks?|soda|pepsi|thums|sprite|fanta|coke|carbonated|energy drinks?|mountain dew)\b/i,
    swaps: [
      S(
        "🥛",
        "Buttermilk (chaas)",
        "छाछ",
        "Hydrating, gut-friendly, barely any sugar.",
        "हाइड्रेट करे, पेट के लिए ठीक, चीनी लगभग शून्य।",
      ),
      S(
        "🍋",
        "Nimbu soda (no sugar)",
        "नींबू सोडा (बिना चीनी)",
        "Same fizz, zero cola.",
        "वही फिज़, बिना कोला।",
      ),
      S(
        "🥥",
        "Coconut water",
        "नारियल पानी",
        "Natural electrolytes, natural sweetness.",
        "प्राकृतिक इलेक्ट्रोलाइट, प्राकृतिक मिठास।",
      ),
    ],
  },
  {
    re: /\b(?:juices?|maaza|frooti|nectars?|fruit drinks?|real|tropicana|bikaneri|mango drink)\b/i,
    swaps: [
      S(
        "🍎",
        "Whole fruit",
        "पूरा फल",
        "Fibre slows down the sugar rush.",
        "फाइबर शुगर की रफ़्तार धीमी करता है।",
      ),
      S(
        "💧",
        "Infused water",
        "इन्फ़्यूज़्ड पानी",
        "Flavour without the concentrate.",
        "कंसेंट्रेट के बिना स्वाद।",
      ),
      S(
        "🥥",
        "Fresh coconut / nariyal pani",
        "ताज़ा नारियल",
        "Natural drink, no added sugar.",
        "प्राकृतिक पेय, चीनी नहीं।",
      ),
    ],
  },
  {
    re: /\b(?:cornflakes?|cereals?|chocos|muesli|oats? (?:meal|instant)|breakfast cereal)\b/i,
    swaps: [
      S(
        "🥣",
        "Plain oats",
        "सादा ओट्स",
        "Unprocessed whole grain — add your own fruit.",
        "बिना प्रोसेस अनाज — फल खुद डालें।",
      ),
      S(
        "🍛",
        "Poha / upma",
        "पोहा / उपमा",
        "Home-style, light, ready fast.",
        "घर जैसा, हल्का, जल्दी तैयार।",
      ),
      S(
        "🥚",
        "Eggs + roti",
        "अंडे + रोटी",
        "Protein first thing in the morning.",
        "सुबह पहले प्रोटीन।",
      ),
    ],
  },
  {
    re: /\b(?:jams?|marmalade|ketchups?|chocolate spread|peanut butter \+ sugar|sauces?)\b/i,
    swaps: [
      S(
        "🍓",
        "Fresh fruit chutney",
        "ताज़े फल की चटनी",
        "Same spreadable joy, no added sugar.",
        "वही फैलाने वाली खुशी, ऐडेड शुगर नहीं।",
      ),
      S(
        "🥜",
        "Plain peanut butter",
        "सादा पीनट बटर",
        "Check: ingredients should say only peanuts.",
        "जाँचें: सामग्री में सिर्फ़ मूँगफली हो।",
      ),
      S(
        "🍅",
        "Fresh tomato slice",
        "ताज़ा टमाटर का टुकड़ा",
        "Real flavour, zero preservatives.",
        "असली स्वाद, शून्य संरक्षक।",
      ),
    ],
  },
];

import { SWAP_I18N } from "./swapsLang.js";

/** Localise swap strings for a UI language (en/hi live in this file). */
function localize(list, lang) {
  if (!lang || lang === "en" || lang === "hi") return list;
  return list.map((s) => {
    const row = SWAP_I18N[`${s.name_en}||${s.why_en}`]?.[lang];
    return row ? { ...s, name_en: row[0], why_en: row[1] } : s;
  });
}

const DEFAULT_SWAPS = [
  S(
    "🍎",
    "Whole fruit",
    "पूरा फल",
    "Nature’s packaged food — and it ships with fibre.",
    "कुदरत का पैकेज्ड खाना — फाइबर के साथ।",
  ),
  S(
    "🫘",
    "Roasted makhana or chana",
    "भुना मखाना या चना",
    "Crunchy, protein-rich, no palm oil.",
    "कुरकुरा, प्रोटीन वाला, ताड़ का तेल नहीं।",
  ),
  S(
    "🥜",
    "A small handful of nuts",
    "थोड़े से नट्स",
    "Fat that actually works for you.",
    "ऐसी वसा जो शरीर के काम आए।",
  ),
];

/** Return up to 3 swap suggestions for a product, localised to `lang`. */
export function getSwaps(product, lang = "en") {
  const hay = `${product?.product_name || ""} ${(product?.categories_tags || []).join(" ")}`;
  for (const rule of RULES) {
    if (rule.re.test(hay)) {
      // Forward the verified better-product link onto the first card.
      return localize(rule.swaps, lang).map((s, i) =>
        i === 0 && rule.better ? { ...s, better: rule.better } : s,
      );
    }
  }
  return localize(DEFAULT_SWAPS, lang);
}
