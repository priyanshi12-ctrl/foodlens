# Submission draft — FoodLens

Fill the two `[ ]` links after deployment. Everything else is ready to paste into the dashboard.

---

**Project name:** FoodLens

**One-line pitch:** Point your camera at any Indian packaged food or type in the barcode number and know whether it deserves a spot in your home.

**Problem it solves:** Packaged food labels are written for regulators, not people — ingredient lists are a wall of INS codes and marketing claims, and global label-checker apps barely cover Indian products (search Kurkure or Parle-G and they fail). Shoppers, parents and students can't make fast, informed choices at the aisle.

**Solution:** FoodLens is a 12-language web app (English, हिंदी, বাংলा, मराठी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, অসমীয়া): tap the mic and SAY the product name (or search / barcode-scan) and get an honest A–F health verdict with an animated score ring, transparent penalty breakdown, 84 additives decoded in plain language, side-by-side Compare, and healthier swap suggestions (all in your language) — verdicts read aloud. Installable as an offline PWA (add to home screen), Enter-to-search per Open Food Facts policy with query caching, recent scans on the home screen, no login, dark mode, shareable product links.

**Live link:** https://foodlens-tawny.vercel.app/

**Repo link:** https://github.com/priyanshi12-ctrl/foodlens

---

## Dashboard field: "How does it work?" (paste-ready)

```
FoodLens answers one question in under 5 seconds: should this go in my cart?

THE 45-SECOND DEMO (for judges)
1. Tap the 🎤 mic and just SAY "Parle-G" → live transcript → results appear (voice search)
2. Open it → animated score ring (0–100 → grade A–F), colour-coded nutrition, 84 additives decoded, 3 healthier swaps — tap 🔊 to hear the verdict read aloud
3. Tap "Why this score?" → the exact penalty-by-penalty arithmetic behind the grade
4. In "Compare" (collapsed until opened), search "Maggi" + press Enter → Parle-G vs Maggi side by side, winner highlighted per nutrient
5. Open the 🌐 language menu → pick हिंदी (or বাংলা / தமிழ் — 12 languages) → whole app switches; 🌙 toggles dark mode
6. Honest failure: try an unknown barcode → we say "not found" / "not enough data" — never a fabricated score
7. Shareable deep link: https://foodlens-tawny.vercel.app/#/product/8901719134845

Verified by a 21-check Playwright e2e suite (search, Indian-first ranking, voice mic, score ring, breakdown, compare, 12-language menu, i18n, dark mode, deep links) plus 10 scoring-engine unit tests. Installable PWA with offline shell. Data: live from Open Food Facts (ODbL) with a curated offline fallback — no login, no API keys.
```

## Dashboard field: "Tech stack" (paste-ready)

```
React, Vite, Tailwind CSS, JavaScript, Web Speech API, Playwright (e2e tests), Open Food Facts API, BarcodeDetector API
```

---

## Suggested README opening line (already in README)

"Know what's really in your food — say, search or scan any Indian packaged food for an honest verdict, decoded additives and healthier swaps, in 12 Indian languages."

## Judging-day checklist

- [ ] Live URL opens without login / VPN
- [ ] Repo URL opens publicly with README visible
- [ ] README states: problem ✅ · solution ✅ · how to run ✅
- [ ] Search works: "Parle-G" → product → verdict + additives + swaps
- [ ] Barcode manual entry works (enter `8901719134845`)
- [ ] Language menu (🌐) opens with 12 languages
- [ ] Picking हिंदी renders full Hindi UI
- [ ] Voice mic appears; saying/searching "Parle-G" returns results
- [ ] Score ring animates; 🔊 reads the verdict aloud
- [ ] Compare: Parle-G vs Maggi renders with per-row winners
- [ ] Dark mode toggle works
- [ ] Deep link works: `<live-url>/#/product/8901719134845`
- [ ] Live link stays up until results day (23 Jan)
