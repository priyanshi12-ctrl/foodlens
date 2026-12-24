/**
 * Curated fallback dataset — used when the live Open Food Facts API is
 * unreachable or has no match. Values are approximate per-100g estimates
 * for demo reliability, clearly labelled in the UI as "curated estimate".
 * Shape mirrors OFF product objects so the scoring engine works identically.
 */

const seed = (
  code,
  name,
  brand,
  nutriments,
  additives_tags,
  categories_tags,
  serving,
) => ({
  code,
  product_name: name,
  brands: brand,
  nutriments,
  additives_tags,
  categories_tags,
  countries_tags: ["en:india"],
  serving_size: serving || "",
  _seed: true,
});

export const SEEDS = [
  seed(
    "8901719134845",
    "Parle-G Biscuit",
    "Parle",
    {
      "energy-kcal_100g": 480,
      sugars_100g: 22,
      fat_100g: 20,
      "saturated-fat_100g": 10,
      salt_100g: 0.6,
      fiber_100g: 2,
      proteins_100g: 6.5,
    },
    ["en:e500", "en:e503", "en:e472"],
    ["en:biscuits"],
    "2 biscuits (25g)",
  ),

  seed(
    "8902080000227",
    "Maggi 2-Minute Noodles",
    "Nestlé",
    {
      "energy-kcal_100g": 448,
      sugars_100g: 3,
      fat_100g: 17,
      "saturated-fat_100g": 8.5,
      salt_100g: 1.8,
      fiber_100g: 3,
      proteins_100g: 9,
    },
    ["en:e500", "en:e627", "en:e631"],
    ["en:instant-noodles"],
    "70g pack",
  ),

  seed(
    "8901501000017",
    "Lay's Classic Salted Chips",
    "Frito-Lay",
    {
      "energy-kcal_100g": 535,
      sugars_100g: 0.5,
      fat_100g: 34,
      "saturated-fat_100g": 3,
      salt_100g: 1.5,
      fiber_100g: 3,
      proteins_100g: 6,
    },
    ["en:e500"],
    ["en:chips"],
    "52g pack",
  ),

  seed(
    "8901765000019",
    "Kurkure Masala Munch",
    "PepsiCo",
    {
      "energy-kcal_100g": 540,
      sugars_100g: 4,
      fat_100g: 34,
      "saturated-fat_100g": 5,
      salt_100g: 2.2,
      fiber_100g: 2,
      proteins_100g: 7,
    },
    ["en:e621", "en:e631", "en:e500"],
    ["en:snacks"],
    "90g pack",
  ),

  seed(
    "7622210449283",
    "Cadbury Dairy Milk",
    "Cadbury",
    {
      "energy-kcal_100g": 534,
      sugars_100g: 56,
      fat_100g: 30,
      "saturated-fat_100g": 19,
      salt_100g: 0.2,
      fiber_100g: 2,
      proteins_100g: 7,
    },
    ["en:e322"],
    ["en:chocolates"],
    "50g",
  ),

  seed(
    "8901063139329",
    "Thums Up",
    "Coca-Cola",
    {
      "energy-kcal_100g": 54,
      sugars_100g: 10.6,
      fat_100g: 0,
      "saturated-fat_100g": 0,
      salt_100g: 0.01,
      fiber_100g: 0,
      proteins_100g: 0,
    },
    ["en:e338", "en:e150d", "en:e211"],
    ["en:carbonated-drinks"],
    "250ml",
  ),

  seed(
    "8901063093522",
    "Sprite",
    "Coca-Cola",
    {
      "energy-kcal_100g": 44,
      sugars_100g: 10.6,
      fat_100g: 0,
      "saturated-fat_100g": 0,
      salt_100g: 0.01,
      fiber_100g: 0,
      proteins_100g: 0,
    },
    ["en:e338", "en:e211"],
    ["en:carbonated-drinks"],
    "250ml",
  ),

  seed(
    "8901063162914",
    "Maaza Mango Drink",
    "Coca-Cola",
    {
      "energy-kcal_100g": 60,
      sugars_100g: 13,
      fat_100g: 0,
      "saturated-fat_100g": 0,
      salt_100g: 0.01,
      fiber_100g: 0.2,
      proteins_100g: 0.1,
    },
    ["en:e330", "en:e415"],
    ["en:fruit-juices"],
    "250ml",
  ),

  seed(
    "8901764042911",
    "Britannia Good Day Cashew",
    "Britannia",
    {
      "energy-kcal_100g": 480,
      sugars_100g: 25,
      fat_100g: 21,
      "saturated-fat_100g": 10,
      salt_100g: 0.7,
      fiber_100g: 2,
      proteins_100g: 6,
    },
    ["en:e500", "en:e503", "en:e472"],
    ["en:biscuits"],
    "2 biscuits (24g)",
  ),

  seed(
    "8901058017687",
    "Haldiram's Aloo Bhujia",
    "Haldiram",
    {
      "energy-kcal_100g": 570,
      sugars_100g: 3,
      fat_100g: 38,
      "saturated-fat_100g": 15,
      salt_100g: 1.6,
      fiber_100g: 4,
      proteins_100g: 8,
    },
    ["en:e500"],
    ["en:namkeen"],
    "200g pack",
  ),

  seed(
    "8901719130111",
    "Bournvita",
    "Cadbury",
    {
      "energy-kcal_100g": 400,
      sugars_100g: 70,
      fat_100g: 5,
      "saturated-fat_100g": 3,
      salt_100g: 0.5,
      fiber_100g: 3,
      proteins_100g: 5,
    },
    ["en:e330"],
    ["en:chocolate-powders"],
    "500g jar",
  ),

  seed(
    "8901063100112",
    "Kellogg’s Corn Flakes",
    "Kellogg’s",
    {
      "energy-kcal_100g": 378,
      sugars_100g: 8,
      fat_100g: 0.9,
      "saturated-fat_100g": 0.2,
      salt_100g: 1.3,
      fiber_100g: 3,
      proteins_100g: 7,
    },
    ["en:e300"],
    ["en:cereals"],
    "30g serving",
  ),

  seed(
    "8901063110111",
    "Kissan Mixed Fruit Jam",
    "Kissan",
    {
      "energy-kcal_100g": 250,
      sugars_100g: 65,
      fat_100g: 0,
      "saturated-fat_100g": 0,
      salt_100g: 0.1,
      fiber_100g: 1,
      proteins_100g: 0.2,
    },
    ["en:e330", "en:e440"],
    ["en:jams"],
    "30g single serve",
  ),

  seed(
    "8901063120119",
    "Yippee Long Noodles",
    "ITC",
    {
      "energy-kcal_100g": 450,
      sugars_100g: 3,
      fat_100g: 17,
      "saturated-fat_100g": 8,
      salt_100g: 1.9,
      fiber_100g: 3,
      proteins_100g: 9,
    },
    ["en:e500", "en:e627"],
    ["en:instant-noodles"],
    "60g",
  ),

  seed(
    "8901063130118",
    "Bingo Mad Angles",
    "Frito-Lay",
    {
      "energy-kcal_100g": 520,
      sugars_100g: 5,
      fat_100g: 30,
      "saturated-fat_100g": 6,
      salt_100g: 2,
      fiber_100g: 3,
      proteins_100g: 8,
    },
    ["en:e621", "en:e500"],
    ["en:snacks"],
    "66g",
  ),

  seed(
    "8901063140117",
    "Amul Butter",
    "Amul",
    {
      "energy-kcal_100g": 720,
      sugars_100g: 0.5,
      fat_100g: 80,
      "saturated-fat_100g": 51,
      salt_100g: 1.5,
      fiber_100g: 0,
      proteins_100g: 0.5,
    },
    [],
    ["en:butters"],
    "100g",
  ),

  seed(
    "8901063150116",
    "Real Mixed Fruit Juice",
    "Dabur",
    {
      "energy-kcal_100g": 54,
      sugars_100g: 12,
      fat_100g: 0,
      "saturated-fat_100g": 0,
      salt_100g: 0.01,
      fiber_100g: 0.2,
      proteins_100g: 0.3,
    },
    ["en:e330"],
    ["en:fruit-juices"],
    "200ml",
  ),

  seed(
    "8901063160115",
    "Perk Chocolate",
    "Cadbury",
    {
      "energy-kcal_100g": 540,
      sugars_100g: 55,
      fat_100g: 31,
      "saturated-fat_100g": 19,
      salt_100g: 0.3,
      fiber_100g: 2,
      proteins_100g: 6,
    },
    ["en:e322"],
    ["en:chocolates"],
    "35g",
  ),
];

/** Case-insensitive name/brand search across seeds. */
export function searchSeeds(term) {
  const q = String(term || "")
    .trim()
    .toLowerCase();
  if (!q) return [];
  return SEEDS.filter(
    (p) =>
      p.product_name.toLowerCase().includes(q) ||
      (p.brands || "").toLowerCase().includes(q),
  );
}

export function getSeed(code) {
  return SEEDS.find((p) => p.code === String(code)) || null;
}
