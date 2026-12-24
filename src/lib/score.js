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

/**
 * Core scoring engine.
 * Points start at 100; sugar, saturated fat, salt, total fat, additives and
 * ultra-processing pull points down; a little fibre pushes back up.
 * Every adjustment is recorded in `breakdown` for the "Why this score?" panel.
 */
export function analyze(product) {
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
    };
  }

  const raw = score;
  score = clamp(Math.round(score), 0, 100);
  const grade = gradeOf(score);
  return {
    insufficient: false,
    partial: missingCore.length > 0,
    missingCore,
    score,
    raw,
    grade,
    level: levelOf(grade),
    nutrients,
    additives,
    flags: [...new Set(flags)],
    breakdown,
    isDrink,
    nova,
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
