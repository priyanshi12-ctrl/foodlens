# FoodLens 🔍

**Know what's really in your food.**

Search any Indian packaged food or scan its barcode — and get an honest health verdict, decoded additives, and healthier swaps in seconds. **12 Indian languages** (English, हिंदी, বাংলা, मराठी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ, অসমীয়া), dark mode, and an **installable offline PWA**. Searches run when you press **Enter** (Open Food Facts asks apps not to search as you type) and are cached for repeat queries.

> **One-line pitch:** Point your camera at any Indian packaged food or type in the barcode number and know whether it deserves a spot in your home.

> ✅ **21 automated e2e checks** (Playwright) · 🎤 voice search & read-aloud verdicts · 🌏 **12 Indian languages** · 🇮🇳 Indian products ranked first · 🌗 light & dark · no login, no keys

---

## 🚨 The problem

Packaged food labels are written for regulators, not people.

- Ingredient lists are a wall of chemical names and INS codes (`E621`, `E472`, `E500`…) that nobody can decode while standing in an aisle.
- "Low fat", "natural", "high fibre" marketing hides the numbers that actually matter — sugar, salt, saturated fat.
- Global label-checker apps exist, but they have **poor coverage of Indian products**. Search for *Kurkure*, *Parle-G*, *Bhujia* or a *Maggi* variant and they return nothing useful.
- Parents, students and shoppers deserve a fast, honest, no-login answer before they buy — not a lecture and not a PDF.

**Result:** people over-buy sugary, salty, ultra-processed food simply because the label doesn't speak their language — literally.

## ✅ The solution

FoodLens is a web app that answers one question in under five seconds: **should this go in my cart?**

| Feature | What it does |
|---|---|
| 🔍 **Search** | Live search across millions of open food products (Open Food Facts) — **Indian products ranked first**, so "Maggi" shows Maggi India, not Maggi France |
| 🎤 **Voice search** | Tap the mic and just say “Parle-G” — live transcript → results, and the **verdict read aloud** (Web Speech API, browser-native, no keys) |
| 📷 **Barcode scan** | Point your phone camera at the pack (BarcodeDetector API) — ZXing fallback on iPhone/Firefox, manual entry everywhere else |
| 🎯 **FoodLens score** | Transparent 0–100 score → letter grade (A–F) with a plain-language verdict and flagged issues |
| 🧾 **Why this score?** | Expandable per-product breakdown: every penalty and bonus that shaped the score, with the exact numbers |
| 📊 **Nutrient panel** | Label-style bars for sugar, sat fat and salt with High / Medium / Low labels — plus “about N teaspoons of sugar per 100 g” |
| ⚔️ **Compare** | Face-off any two products — grade, nutrients and risk-additive count, winner highlighted per row |
| 🧪 **Additives, decoded** | 84 INS/E-number entries with what each one does, risk tier (Common / Caution / Limit), in English **and** Hindi — including "not vegetarian" warnings (E120) |
| 🔄 **Healthier swaps** | Same craving, better option: biscuits → roasted chana & makhana, cola → chaas, instant noodles → poha — word-boundary matched, shown in all 12 languages |
| 📲 **Installable PWA** | Add FoodLens to your home screen; the app shell caches on first visit and keeps working offline |
| 🌏 **12 languages** | Full UI in English, हिंदी, বাংলা, मराठी, తెలుగు, தமிழ், ಕನ್ನಡ, മലയാളം, ગુજરાતી, ਪੰਜਾਬੀ, ଓଡ଼ିଆ & অসমীয়া — verdicts and flags in every language |
| 🌙 **Dark mode** | Follows system preference, toggleable, remembered |
| 🛡️ **Offline fallback** | If the live API is unreachable, a curated dataset of 18 popular Indian products keeps the demo working (labelled as curated estimates) |
| 🔗 **Shareable** | Deep links like `#/product/8901719134845` open straight to a product |

## 🌐 Live demo

**Link:** https://foodlens-tawny.vercel.app/

## 📦 Repository

**Repo:** https://github.com/priyanshi12-ctrl/foodlens

## 📸 Screenshots

| Home | Product verdict | Compare | Dark mode |
|:---:|:---:|:---:|:---:|
| ![FoodLens home](docs/screenshot-home.png) | ![Parle-G verdict](docs/screenshot-product.png) | ![Compare](docs/screenshot-compare.png) | ![Dark mode](docs/screenshot-dark.png) |

## 🛠️ How to run

```bash
git clone <your-repo-url>
cd foodlens
npm install
npm run dev        # start dev server → http://localhost:5173
```

Production build:

```bash
npm run build      # outputs static site to dist/
npm run preview    # serve the production build locally
```

No API keys, no backend, no environment variables — the app talks directly to the public Open Food Facts API from the browser.

### Tests

```bash
python3 smoke_test.py    # end-to-end smoke test (Playwright + headless Chromium)
```

The suite covers: page load, live search (Enter-to-submit), **voice mic**, **Indian-first ranking**, verdict/**score ring**/additives/swaps rendering, Nutri-Score & India pills, **score breakdown**, **product comparison** (expanding the collapsed panel first), **12-language menu**, dark mode, Hindi switch, and JS-error collection — **21 checks, all green**. External API hiccups are reported as warnings (the app falls back to its curated dataset automatically). The scoring engine additionally has **10 unit tests** (`npm test`) covering sugar tiers, drink-tag exact matching, partial-data labelling, grade boundaries, the additive cap and the breakdown arithmetic.

## 🧱 Tech stack

- **React 19** + **Vite 6** — fast dev, static build
- **Tailwind CSS v4** — design system incl. custom `dark` variant, paper/surface/ink/brand tokens
- **Anek typeface** — one script family per language, loaded on demand (Assamese → Anek Bangla); four-size type scale (32/20/16/13), headings at weight700
- **Palette rule** — brand is indigo; green only ever means “healthy”
- **Open Food Facts API** — free, open, no key (search + product-by-barcode)
- **BarcodeDetector API** — native camera scanning, progressive enhancement
- **Web Speech API** — voice search and read-aloud verdicts (browser-native, no keys)
- Deployed as a fully static site (any static host works)

## 🧮 How the score works

Trust requires transparency. The FoodLens score starts at **100** and is adjusted per 100 g:

| Factor | Penalty |
|---|---|
| Sugars | >5 g −10 · >15 g −20 · >25 g −30 |
| Saturated fat | >1.5 g −10 · >5 g −20 |
| Salt | >0.3 g −10 · >1.5 g −20 |
| Total fat | >3 g −5 · >17.5 g −10 |
| Sugary drinks | extra −10 ("liquid sugar" flag) |
| Additives | each Caution −4 · each Limit −8 (max −24) |
| Ultra-processed (NOVA 4) | −5 |
| Fibre ≥3 g | **+5** bonus |

Score → grade: **A ≥80 · B ≥65 · C ≥50 · D ≥35 · F <35**. When the database lacks core nutrition data, the app honestly says *"Not enough data"* instead of guessing. Every product page shows the exact arithmetic behind its score via **"Why this score?"** — we never fabricate a number we can't defend. Thresholds are inspired by the public [Nutri-Score](https://www.santepubliquefrance.fr/en/nutri-score) algorithm, with our own additive-risk layer on top.

## 🗂️ Project structure

```
foodlens/
├── index.html               # entry + pre-paint theme script
├── src/
│   ├── App.jsx              # shell: header, routing (hash), lang + theme
│   ├── components/
│   │   ├── Search.jsx       # hero, search, results, home sections
│   │   ├── ProductCard.jsx  # result card with grade badge
│   │   ├── ProductPage.jsx  # verdict, nutrition, additives, swaps
│   │   ├── BarcodeModal.jsx # camera scanner + manual entry
│   │   └── ui.jsx           # GradeBadge, Pill, Section…
│   ├── lib/
│   │   ├── off.js           # Open Food Facts client
│   │   ├── score.js         # scoring engine
│   │   └── i18n.js          # EN/HI string tables
│   └── data/
│       ├── additives.js     #84 INS-code entries (EN/HI)
│       ├── swaps.js         # category → healthier alternatives
│       └── fallback.js      # curated Indian product dataset
└── package.json
```

## 📊 Data & sources

- **Nutrition & product data:** [Open Food Facts](https://world.openfoodfacts.org) (ODbL license) — a collaborative open database.
- **Additive knowledge:** curated INS-code table in `src/data/additives.js` (contributions welcome).
- **Fallback dataset:** approximate per-100 g values for popular Indian products, clearly labelled *"curated estimate"* in the UI.
- **Swap suggestions:** curated nutritionist-style guidance, not medical advice.
- **Scoring methodology:** thresholds inspired by [Nutri-Score](https://www.santepubliquefrance.fr/en/nutri-score) (public algorithm), extended with our own additive-risk layer.
- **INS codes:** the international numbering system referenced by [FSSAI](https://fssai.gov.in/) and the Codex Alimentarius.

## ⚠️ Disclaimer

FoodLens is for **education only** and is not medical advice. Always check the physical pack for allergens, and consult a professional for dietary medical conditions.

## 🙏 Acknowledgments

- [Open Food Facts](https://world.openfoodfacts.org) and its thousands of volunteers — without them this project wouldn't exist.
- Built as an original project for the JioCoder hackathon.

## 📄 License

MIT
