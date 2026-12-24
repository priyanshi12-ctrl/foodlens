/**
 * 30-pack audit: fetch real Indian packs from Open Food Facts, run them
 * through the real scoring engine, and publish how many were found and how
 * many had enough label data to score.
 *
 * Run: node tests/pack_test.mjs   (writes docs/pack-audit.md)
 * Informational by design — network/API gaps are reported, not hidden.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { analyze } from "../src/lib/score.js";

const TARGET = 30;
const UA = { "User-Agent": "FoodLens-pack-audit/1.0 (hackathon transparency)" };

// Known-real Indian barcodes (verified via OFF in this audit session).
const SEED = [
  "8901719134845", // Parle-G
  "8901058023800", // Maggi 2-min masala
  "8901058023787", // Maggi 2-min taste
  "8901058017687", "8901058000290", "8901058000306", "8901058000269",
  "8901058009729", // atta noodles
  "8909081005251", // Yippee
  "8906010500337", "8906010500764", "8906010500245", "8906010502232",
  "8906010500627", "8906010502119", "8906010501570", // Balaji
  "8901491100519", "8901491366052", "8901491361026", "8901491001168",
  "8901491366229", "8901491103084", "8901491100533", // Kurkure family
  "89080153", // Maggi masala magic
];

const SEARCH_TERMS = [
  "biscuit", "chocolate", "cola", "juice", "namkeen", "ketchups",
  "dairy milk", "thumbs up", "frooti", " Britannia",
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function jget(url, tries = 4) {
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, { headers: UA });
      if (res.status === 503 || res.status === 429) {
        await sleep(1500 * (i + 1));
        continue;
      }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      await sleep(1200 * (i + 1));
    }
  }
  return null;
}

async function searchMore(codes) {
  for (const term of SEARCH_TERMS) {
    if (Object.keys(codes).length >= TARGET + 6) break;
    const q = new URLSearchParams({
      search_terms: term.trim(),
      search_simple: "1",
      action: "process",
      json: "1",
      page_size: "8",
      fields: "code,product_name",
      "countries_tags_en": "india",
    });
    const data = await jget(`https://world.openfoodfacts.org/cgi/search.pl?${q}`, 3);
    for (const p of data?.products || []) {
      const c = String(p.code || "").trim();
      if (c.length >= 8 && p.product_name && !codes[c]) codes[c] = p.product_name;
    }
    await sleep(600);
  }
}

async function main() {
  const codes = Object.fromEntries(SEED.map((c) => [c, "seed"]));
  await searchMore(codes);

  const rows = [];
  let found = 0,
    named = 0,
    scored = 0,
    partial = 0,
    insufficient = 0,
    errors = 0;

  let i = 0;
  for (const code of Object.keys(codes).slice(0, TARGET + 10)) {
    if (rows.length >= TARGET) break;
    i++;
    const data = await jget(
      `https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=code,product_name,brands,nutriments,additives_tags,categories_tags,allergens_tags,ingredients_text,nova_group,nutriscore_grade,last_modified_t`,
      3,
    );
    const p = data?.product;
    if (!p || !p.product_name) {
      rows.push({ code, status: "not found" });
      continue;
    }
    found++;
    named++;
    let status = "scored";
    try {
      const a = analyze(p);
      if (a.insufficient) {
        status = "insufficient data";
        insufficient++;
      } else {
        scored++;
        if (a.partial) {
          status = "scored (partial)";
          partial++;
        }
      }
      rows.push({
        code,
        name: p.product_name.slice(0, 42),
        grade: a.grade || "–",
        score: a.score ?? "–",
        status,
        updated: p.last_modified_t
          ? new Date(p.last_modified_t * 1000).toISOString().slice(0, 10)
          : "–",
      });
    } catch (e) {
      errors++;
      rows.push({ code, name: p.product_name.slice(0, 42), status: `ERROR: ${e.message}` });
    }
    await sleep(350);
  }

  const total = rows.length;
  const md = [
    `#30-pack audit — real Indian packs`,
    ``,
    `Run: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC · Source: Open Food Facts (live API)`,
    ``,
    `- **Packs tested:** ${total}`,
    `- **Found in the database (fetched with name):** ${found}/${total}`,
    `- **Scored by FoodLens (full or partial label data):** ${scored}/${total}`,
    `- **Label data too thin to score (shown honestly, manual entry offered):** ${insufficient}`,
    `- **Engine errors:** ${errors}`,
    ``,
    `| # | Barcode | Product | Grade | Score | Status | Data updated |`,
    `|---|---|---|---|---|---|---|`,
    ...rows.map((r, n) =>
      `| ${n + 1} | ${r.code} | ${r.name || "—"} | ${r.grade || ""} | ${r.score ?? ""} | ${r.status} | ${r.updated || ""} |`,
    ),
    ``,
    `_“Scored” means the pack carried at least one of sugars/salt/saturated fat per100 g;_`,
    `_“insufficient” is reported to the user as-is — we never invent a number._`,
    ``,
  ].join("\n");

  mkdirSync("docs", { recursive: true });
  writeFileSync("docs/pack-audit.md", md);
  console.log(
    JSON.stringify({ total, found, scored, partial, insufficient, errors }, null, 1),
  );
  console.log("wrote docs/pack-audit.md");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
