# Submission draft — FoodLens

Fill the two `[ ]` links after deployment. Everything else is ready to paste into the dashboard.

---

**Project name:** FoodLens

**One-line pitch:** Point your camera at any Indian packaged food or type in the barcode number and know whether it deserves a spot in your home.

**Problem it solves:** Packaged food labels are written for regulators, not people — ingredient lists are a wall of INS codes and marketing claims, and shoppers have no instant honest answer at the aisle. Data gaps are real too: our published 30-pack audit could score 29 of 30 real Indian packs, and we report the gap instead of inventing numbers.

**Solution:** FoodLens is a 12-language web app (English, हिंदी, বাংলा, मराठी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, অসমীয়া): tap the mic and SAY the product name (or search / barcode-scan) and get an honest A–F health verdict with an animated score ring, transparent penalty breakdown, 84 additives decoded in plain language, side-by-side Compare, and healthier swap suggestions (all in your language) — verdicts read aloud. Installable as an offline PWA (add to home screen), Enter-to-search per Open Food Facts policy with query caching, recent scans on the home screen, no login, dark mode, shareable product links.

**Live link:** https://foodlens-tawny.vercel.app/

**Repo link:** https://github.com/priyanshi12-ctrl/foodlens

---

## Dashboard field: "How does it work?" (paste-ready)

```
FoodLens answers one question in under 5 seconds: should this go in my cart?

THE 60-SECOND DEMO (one journey, end to end: scan → verdict → reason → better product)
0:00–0:08  Open the live site, type the Parle-G barcode (or search "Parle-G"), press Enter → results with Indian products first
0:08–0:20  Tap the pack → verdict F (26/100): score ring, reason line, colour-coded nutrition with the teaspoon-sugar equivalent
0:20–0:30  Tap "Why this score?" → the exact penalty-by-penalty arithmetic in plain words (sugars, ultra-processing, additives) + WHO/FSSAI source links and the pack's data-updated date
0:30–0:40  Scroll to swaps → tap the linked better pack (real barcode verified in our 30-pack audit: Good Day D vs Parle-G F) → it opens with its own verdict
0:40–0:50  Household profile: switch Diabetes ON → the verdict visibly drops and the reason panel says why ("Extra penalty: sugars matter more")
0:50–0:56  Honest failure, no dead end: an unknown barcode → photograph the label / enter values → verdict from your own entry (photo stays on device)
0:56–1:00  Airplane mode → reload → app still opens offline; mention the published 30-pack audit (30/30 found, 29/30 scored)

Verified by a 21-check Playwright e2e suite (search, Indian-first ranking, voice mic, score ring, breakdown, compare, 12-language menu, i18n, dark mode, deep links) plus 17 scoring-engine unit tests (including profile penalties and the sugary-drink rule) and a published 30-pack field audit. Installable PWA with offline shell. Data: live from Open Food Facts (ODbL) with a curated offline fallback — no login, no API keys.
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
