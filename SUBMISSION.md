# Submission draft — FoodLens

Fill the two `[ ]` links after deployment. Everything else is ready to paste into the dashboard.

---

**Project name:** FoodLens

**One-line pitch:** Point your camera at any Indian packaged food or type in the barcode number and know whether it deserves a spot in your home.

**Problem it solves:** Packaged food labels are written for regulators, not people — ingredient lists are a wall of INS codes and marketing claims, and global label-checker apps barely cover Indian products (search Kurkure or Parle-G and they fail). Shoppers, parents and students can't make fast, informed choices at the aisle.

**Solution:** FoodLens is a bilingual (English/हिंदी) web app: search or barcode-scan any Indian packaged food and get an honest A–F health verdict with a transparent 0–100 score, 84 additives decoded in plain language (including "not vegetarian" flags), and healthier swap suggestions for the same craving. Works offline via a curated fallback dataset, no login, dark mode, shareable product links.

**Live link:** https://foodlens-tawny.vercel.app/

**Repo link:** https://github.com/priyanshi12-ctrl/foodlens

---

## Dashboard field: "How does it work?" (paste-ready)

```
FoodLens answers one question in under 5 seconds: should this go in my cart?

THE 30-SECOND DEMO (for judges)
1. Search "Parle-G" → open it → FoodLens score (0–100 → grade A–F), colour-coded nutrition, every additive decoded (84 INS entries, English + Hindi) and 3 healthier swaps
2. Tap "Why this score?" → the exact penalty-by-penalty arithmetic behind the grade
3. In "Compare", search "Maggi" → Parle-G vs Maggi side by side, winner highlighted per nutrient
4. Click हिंदी (top-right) → the whole app switches to Hindi; 🌙 toggles dark mode
5. Honest failure: try an unknown barcode → we say "not found" / "not enough data" — never a fabricated score
6. Shareable deep link: https://foodlens-tawny.vercel.app/#/product/8901719134845

Verified by a 17-check Playwright e2e suite (search, Indian-first ranking, verdict, breakdown, compare, i18n, dark mode, deep links). Data: live from Open Food Facts (ODbL) with a curated offline fallback — no login, no API keys.
```

## Dashboard field: "Tech stack" (paste-ready)

```
React, Vite, Tailwind CSS, JavaScript, Playwright (e2e tests), Open Food Facts API, BarcodeDetector API
```

---

## Suggested README opening line (already in README)

"Know what's really in your food — search or scan any Indian packaged food for an honest verdict, decoded additives and healthier swaps, in English or Hindi."

## Judging-day checklist

- [ ] Live URL opens without login / VPN
- [ ] Repo URL opens publicly with README visible
- [ ] README states: problem ✅ · solution ✅ · how to run ✅
- [ ] Search works: "Parle-G" → product → verdict + additives + swaps
- [ ] Barcode manual entry works (enter `8901719134845`)
- [ ] हिंदी toggle renders full Hindi UI
- [ ] Dark mode toggle works
- [ ] Deep link works: `<live-url>/#/product/8901719134845`
- [ ] Live link stays up until results day (23 Jan)
