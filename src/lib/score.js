import { additiveCode, getAdditive } from "../data/additives.js";

function num(v) {
  if (v === undefined || v === null || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

function gradeOf(score) {
  if (score >= 80) return "A";
  if (score >= 65) return "B";
  if (score >= 50) return "C";
  if (score >= 35) return "D";
  return "F";
}

function levelOf(grade) {
  if (grade === "A" || grade === "B") return "good";
  if (grade === "C") return "ok";
  if (grade === "D") return "meh";
  return "bad";
}

// ── Household profile: allergens + condition-aware penalties (local only) ──
const ALLERGEN_TAGS = {
  milk: ["en:milk"],
  nuts: ["en:nuts", "en:tree-nuts"],
  egg: ["en:eggs"],
  gluten: ["en:gluten", "en:wheat", "en:barley", "en:rye"],
  peanut: ["en:peanuts"],
  soy: ["en:soybeans", "en:soy"],
};
const ALLERGEN_WORDS = {
  milk: /\b(milk|casein|whey|curd|paneer|cheese|cream|buttermilk|khoya)\b/i,
  nuts: /\b(almond|cashew|walnut|hazelnut|pistachio|pecan|macadamia|badam|kaju)\b/i,
  egg: /\b(egg|albumin|ovalbumin|anda)\b/i,
  gluten: /\b(gluten|wheat|atta|barley|rye|maida)\b/i,
  peanut: /\b(peanut|groundnut|moongphali)\b/i,
  soy: /\b(soy|soya|tofu)\b/i,
};

/** Return the first selected allergen present in the product, or null. */
function matchAllergen(product, list) {
  const tags = ((product && product.allergens_tags) || []).map((s) =>
    String(s).toLowerCase(),
  );
  const text = `${(product && product.ingredients_text) || ""} ${(
    (product && product.ingredients_tags) || []
  ).join(" ")}`;
  for (const a of list) {
    if ((ALLERGEN_TAGS[a] || []).some((t) => tags.includes(t))) return a;
    if (ALLERGEN_WORDS[a] && ALLERGEN_WORDS[a].test(text)) return a;
  }
  return null;
}

/**
 * Core scoring engine.
 * Points start at 100; sugar, saturated fat, salt, total fat, additives and
 * ultra-processing pull points down; a little fibre pushes back up.
 * Every adjustment is recorded in `breakdown` for the "Why this score?" panel.
 * `profile` (optional, local) adds household-specific penalties and allergen
 * avoidance — every profile adjustment is reported in `profileNotes`.
 */
export function analyze(product, profile = null) {
  const n = (product && product.nutriments) || {};
  const nutrients = {
    kcal: num(n["energy-kcal_100g"]),
    sugars: num(n.sugars_100g),
    fat: num(n.fat_100g),
    satFat: num(n["saturated-fat_100g"]),
    salt: num(n.salt_100g),
    fiber: num(n.fiber_100g),
    protein: num(n.proteins_100g),
  };

  const additives = ((product && product.additives_tags) || []).map((tag) => {
    const code = additiveCode(tag);
    return { code, ...getAdditive(code) };
  });

  const categories = (product && product.categories_tags) || [];
  // Exact tag matching only — substring regexes falsely matched
  // "plant-based-foods-and-beverages" (solid food) and "steaks" (via "tea").
  const DRINK_TAGS = new Set([
    "en:beverages",
    "en:drinks",
    "en:juices",
    "en:fruit-juices",
    "en:nectars",
    "en:sodas",
    "en:soft-drinks",
    "en:colas",
    "en:waters",
    "en:teas",
    "en:coffees",
    "en:hot-beverages",
    "en:cold-beverages",
    "en:milk-drinks",
    "en:plant-based-beverages",
    "en:energy-drinks",
    "en:iced-teas",
    "en:smoothies",
    "en:fruit-juits", // (typo-safe: not a real tag)
  ]);
  const isDrink = categories.some((c) =>
    DRINK_TAGS.has(String(c).toLowerCase()),
  );

  // A score computed from an incomplete core trio must be labelled partial —
  // skipping sugar/salt/sat-fat silently would inflate the score.
  const coreKeys = [
    ["sugars", nutrients.sugars],
    ["salt", nutrients.salt],
    ["satFat", nutrients.satFat],
  ];
  const missingCore = coreKeys.filter(([, v]) => v === null).map(([k]) => k);
  const hasCore = missingCore.length < coreKeys.length;

  let score = 100;
  const flags = [];
  const breakdown = [];

  // Sugars
  if (nutrients.sugars !== null) {
    const s = nutrients.sugars;
    if (s > 25) {
      score -= 30;
      breakdown.push({ labelKey: "sugars", amount: -30, note: `${s} g` });
      flags.push("highSugar");
    } else if (s > 15) {
      score -= 20;
      breakdown.push({ labelKey: "sugars", amount: -20, note: `${s} g` });
      flags.push("highSugar");
    } else if (s > 5) {
      score -= 10;
      breakdown.push({ labelKey: "sugars", amount: -10, note: `${s} g` });
    }
    // Liquid sugar in drinks is extra punishing
    if (isDrink && s > 5) {
      score -= 10;
      breakdown.push({
        labelKey: "flag_liquidSugar",
        amount: -10,
        note: `${s} g/100 ml`,
      });
      flags.push("liquidSugar");
    }
    // Heavy sugar for a drink (≥8 g/100 ml): WHO advises limiting free-sugar
    // drinks, and Nutri-Score grades beverages on a separate harsher scale —
    // a cola must never read better than the biscuit next to it.
    if (isDrink && s > 8) {
      score -= 35;
      breakdown.push({
        labelKey: "flag_heavySugar",
        amount: -35,
        note: `${s} g/100 ml`,
      });
      flags.push("heavySugar");
    }
  }

  // Saturated fat
  if (nutrients.satFat !== null) {
    const sf = nutrients.satFat;
    if (sf > 5) {
      score -= 20;
      breakdown.push({ labelKey: "satFat", amount: -20, note: `${sf} g` });
      flags.push("highSatFat");
    } else if (sf > 1.5) {
      score -= 10;
      breakdown.push({ labelKey: "satFat", amount: -10, note: `${sf} g` });
      flags.push("highSatFat");
    }
  }

  // Salt
  if (nutrients.salt !== null) {
    const sa = nutrients.salt;
    if (sa > 1.5) {
      score -= 20;
      breakdown.push({ labelKey: "salt", amount: -20, note: `${sa} g` });
      flags.push("highSalt");
    } else if (sa > 0.3) {
      score -= 10;
      breakdown.push({ labelKey: "salt", amount: -10, note: `${sa} g` });
    }
  }

  // Total fat
  if (nutrients.fat !== null) {
    const f = nutrients.fat;
    if (f > 17.5) {
      score -= 10;
      breakdown.push({ labelKey: "fat", amount: -10, note: `${f} g` });
      flags.push("highFat");
    } else if (f > 3) {
      score -= 5;
      breakdown.push({ labelKey: "fat", amount: -5, note: `${f} g` });
    }
  }

  // Fibre bonus
  if (nutrients.fiber !== null && nutrients.fiber >= 3) {
    score += 5;
    breakdown.push({
      labelKey: "fiber",
      amount: 5,
      note: `${nutrients.fiber} g`,
    });
  }

  // Additives
  let cautionCount = 0;
  let highCount = 0;
  for (const a of additives) {
    if (a.risk === "caution") cautionCount += 1;
    if (a.risk === "high") highCount += 1;
  }
  const additivePenalty = Math.min(24, cautionCount * 4 + highCount * 8);
  if (additivePenalty > 0) {
    score -= additivePenalty;
    breakdown.push({
      labelKey: "bd_additives",
      amount: -additivePenalty,
      note: `${cautionCount} caution · ${highCount} limit`,
    });
  }
  if (cautionCount + highCount >= 3) flags.push("manyAdditives");

  // Ultra-processing (NOVA 4) when available
  const nova = num(product && product.nova_group);
  if (nova === 4) {
    score -= 5;
    breakdown.push({ labelKey: "flag_ultra", amount: -5 });
    flags.push("ultra");
  }

  // Household profile layer — safety first: allergen avoidance applies even
  // when nutrition data is incomplete; the rest needs core data.
  const profileNotes = [];
  let avoid = false;
  let avoidAllergen = null;
  let allergenUnknown = false;
  if (profile) {
    const sel = profile.allergens || [];
    if (sel.length) {
      // Silence is not safety: if the pack declares no ingredient or allergen
      // data at all, say so instead of letting an empty result read as "safe".
      const hasAllergenData =
        ((product && product.allergens_tags) || []).length > 0 ||
        Boolean(
          product &&
            product.ingredients_text &&
            String(product.ingredients_text).trim(),
        );
      if (!hasAllergenData) allergenUnknown = true;
      const hit = matchAllergen(product, sel);
      if (hit) {
        avoid = true;
        avoidAllergen = hit;
      }
    }
    if (!avoid && hasCore) {
      if (profile.diabetes && nutrients.sugars !== null && nutrients.sugars > 5) {
        const pen = -Math.min(15, Math.round(nutrients.sugars * 0.6));
        score += pen;
        profileNotes.push({ key: "profNoteDiabetes", amount: pen });
      }
      if (profile.bp && nutrients.salt !== null && nutrients.salt > 0.3) {
        const pen = -Math.min(15, Math.round(nutrients.salt * 8));
        score += pen;
        profileNotes.push({ key: "profNoteBp", amount: pen });
      }
      if (profile.child) {
        if (nutrients.sugars !== null && nutrients.sugars > 5) {
          score -= 10;
          profileNotes.push({ key: "profNoteChildSugar", amount: -10 });
        }
        if (cautionCount + highCount > 0) {
          score -= 5;
          profileNotes.push({ key: "profNoteChildAdd", amount: -5 });
        }
      }
    }
  }

  if (!hasCore) {
    return {
      insufficient: true,
      partial: false,
      missingCore: [],
      score: null,
      grade: null,
      level: "insufficient",
      nutrients,
      additives,
      flags: [],
      breakdown: [],
      isDrink,
      nova,
      profileNotes,
      avoid,
      avoidAllergen,
      allergenUnknown,
    };
  }

  const raw = score;
  score = clamp(Math.round(score), 0, 100);
  // An allergen hit under the allergy profile always reads "Avoid".
  const grade = avoid ? "F" : gradeOf(score);
  return {
    insufficient: false,
    partial: missingCore.length > 0,
    missingCore,
    score: avoid ? Math.min(score, 34) : score,
    raw,
    grade,
    level: avoid ? "bad" : levelOf(grade),
    nutrients,
    additives,
    flags: [...new Set(flags)],
    breakdown,
    isDrink,
    nova,
    profileNotes,
    avoid,
    avoidAllergen,
    allergenUnknown,
  };
}

/** Grade letter → hex color tokens (for inline use). */
export const GRADE_COLORS = {
  A: "#1f7a4d",
  B: "#1f7a4d",
  C: "#9a5b00",
  D: "#b3261e",
  F: "#b3261e",
};

export const GRADE_BG = {
  A: "bg-good",
  B: "bg-good",
  C: "bg-caution",
  D: "bg-limit",
  F: "bg-limit",
};

export function levelColor(level) {
  return (
    {
      good: "#1f7a4d",
      ok: "#9a5b00",
      meh: "#b3261e",
      bad: "#b3261e",
      insufficient: "#a8a29e",
    }[level] || "#a8a29e"
  );
}

/** Public sources for the thresholds and risk tiers used above. */
export const SOURCES = [
  {
    label: "WHO: free sugars <10% of energy (2015)",
    url: "https://www.who.int/publications/i/item/9789241549028",
  },
  {
    label: "WHO: sodium reduction (<2 g/day)",
    url: "https://www.who.int/news-room/fact-sheets/detail/sodium-reduction",
  },
  {
    label: "FSSAI: food additive regulations",
    url: "https://www.fssai.gov.in/",
  },
  {
    label: "Nutri-Score (Santé publique France)",
    url: "https://www.santepubliquefrance.fr/en/nutri-score",
  },
];
