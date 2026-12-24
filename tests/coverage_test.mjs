/**
 * Coverage test — measures Open Food Facts found-rate against barcodes
 * sourced OUTSIDE Open Food Facts (retailer listings and barcode registries),
 * so the number proves database coverage instead of restating the database.
 *
 * It does NOT verify that values match the physical label — that requires a
 * human with the pack in hand (docs/pack-verify.csv).
 *
 * Run: node tests/coverage_test.mjs   (writes docs/coverage.md)
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { analyze } from "../src/lib/score.js";

const UA = { "User-Agent": "FoodLens-coverage-test/1.0" };

// Barcodes with an independent source (never Open Food Facts).
const CODES = [
  { code: "8901719122132", name: "Parle-G Premium Glucose Biscuits 25g", source: "bigbasket.com listing" },
  { code: "8901058005639", name: "Maggi 2-Min Masala Noodles 35g", source: "bigbasket.com listing" },
  { code: "8901063370326", name: "Britannia Good Day Cashew Cookies 200g", source: "bigbasket.com listing" },
  { code: "7622202818363", name: "Cadbury Dairy Milk Bar 23g", source: "bigbasket.com listing" },
  { code: "8901058851311", name: "Maggi 2-Min Masala Noodles 280g (3-pack)", source: "barcodespider.com" },
  { code: "8901058000252", name: "Maggi 2-Minutes Noodles Masala 420g", source: "barcodespider.com" },
  { code: "8901058000597", name: "Nestle Maggi Rich Tomato Ketchup 500g", source: "barcodespider.com" },
  { code: "8901764012501", name: "Coca-Cola PET 2000ml (India)", source: "eandata.com / barcode.monster" },
  { code: "8901764011252", name: "Coca-Cola can 300ml (India)", source: "Coca-Cola pack documentation" },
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

async function main() {
  const rows = [];
  let found = 0;
  let named = 0;
  let scorable = 0;

  for (const c of CODES) {
    const data = await jget(
      `https://world.openfoodfacts.org/api/v2/product/${c.code}.json?fields=code,product_name,brands,nutriments,categories_tags,ingredients_text,allergens_tags,last_modified_t`,
    );
    const p = data?.product;
    if (!p) {
      rows.push({ ...c, grade: "–", status: "not in OFF" });
      continue;
    }
    found++;
    const hasName = Boolean(p.product_name && String(p.product_name).trim());
    if (hasName) named++;
    let status = "found, no name";
    let grade = "–";
    if (hasName) {
      const a = analyze(p);
      if (a.insufficient) {
        status = "found, data too thin";
      } else {
        scorable++;
        status = "scorable";
        grade = a.grade;
      }
    }
    rows.push({
      ...c,
      offName: hasName ? String(p.product_name).slice(0, 40) : "—",
      grade,
      status,
    });
    await sleep(400);
  }

  const total = CODES.length;
  const pct = (n) => `${Math.round((n / total) * 100)}%`;
  const md = [
    `# Coverage test — barcodes sourced outside Open Food Facts`,
    ``,
    `Run: ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC`,
    ``,
    `**Why this exists:** the [30-pack audit](pack-audit.md) sourced its barcodes from`,
    `Open Food Facts itself, so its "30/30 found" only proves our pipeline works.`,
    `This test takes barcodes from *retailer listings and barcode registries*`,
    `(` + [...new Set(CODES.map((c) => c.source))].join(", ") + `)`,
    `and asks Open Food Facts whether it has them — a real coverage measure.`,
    ``,
    `- **Independent barcodes tested:** ${total}`,
    `- **Found in Open Food Facts:** ${found}/${total} (${pct(found)})`,
    `- **Found with a product name:** ${named}/${total} (${pct(named)})`,
    `- **Scorable by FoodLens:** ${scorable}/${total} (${pct(scorable)})`,
    ``,
    `> **Not claimed:** this does not verify that the stored values match the`,
    `> physical label. That check needs a human with the pack — use`,
    `> [pack-verify.csv](pack-verify.csv).`,
    ``,
    `| # | Barcode | Product (independent source) | In OFF? | OFF name | Grade | Status | Source |`,
    `|---|---|---|---|---|---|---|---|`,
    ...rows.map((r, i) =>
      `| ${i + 1} | ${r.code} | ${r.name} | ${r.offName ? "✅" : "❌"} | ${r.offName || "—"} | ${r.grade} | ${r.status} | ${r.source} |`,
    ),
    ``,
    `Reproduce: \`node tests/coverage_test.mjs\``,
    ``,
  ].join("\n");

  mkdirSync("docs", { recursive: true });
  writeFileSync("docs/coverage.md", md);
  console.log(JSON.stringify({ total, found, named, scorable }, null, 1));
  console.log("wrote docs/coverage.md");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
