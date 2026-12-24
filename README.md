# FoodLens

**Know what's really in your food.** Search or scan any Indian packaged food and get an honest health verdict — grade, reasons, decoded additives, and a better product you can actually buy — in seconds.

> **A shopper's thirty seconds:** It's evening at the kirana. Ravi picks up a ₹10 pack of Parle-G for his daughter's tiffin and a packet of instant noodles for tomorrow. He scans both — Parle-G comes back **F (26/100)** with the sugar spelled out in teaspoons; the atta-noodles variant scores **C (55)** with a link to open it right there. He puts back one pack, keeps the other, gets no lecture.

**Live demo:** https://foodlens-tawny.vercel.app/ · **60-second demo script:** [`SUBMISSION.md`](SUBMISSION.md)

## Features

- **Search & scan** — live Open Food Facts search with Indian products ranked first; camera barcode scan (BarcodeDetector + ZXing fallback); voice search with the verdict read aloud
- **Transparent score** — 0–100 → grade A–F, plus "Why this score?" showing every penalty and the exact numbers
- **Household profile** — diabetes / high BP / child / allergy changes the verdict *and says why* (saved on-device, not medical advice)
- **Nutrient panel** — label-style bars for sugar, sat fat and salt with High/Medium/Low and "about N teaspoons of sugar"
- **Compare** — any two products head-to-head, winner highlighted per row
- **84 additives decoded** — what each INS code does and its risk tier, in English and Hindi
- **Real better-product links** — swaps link to a verified barcode that scores better (see the [30-pack audit](docs/pack-audit.md): atta noodles C vs instant noodles D)
- **No dead ends** — a missing product lets you photograph the label and type three numbers for a local verdict (photo never leaves your phone)
- **12 Indian languages**, dark mode, installable **offline PWA**, shareable deep links

## Screenshots

| Home | Product verdict | Compare | Dark mode |
|:---:|:---:|:---:|:---:|
| ![FoodLens home](docs/screenshot-home.png) | ![Parle-G verdict](docs/screenshot-product.png) | ![Compare](docs/screenshot-compare.png) | ![Dark mode](docs/screenshot-dark.png) |

## The problem

Packaged food labels are written for regulators, not people:

- INS codes (`E621`, `E472`…) and marketing claims hide the numbers that actually matter — sugar, salt, saturated fat.
- There is no instant, honest answer at the aisle — and the data itself has gaps. Our published audit scored 29 of 30 real Indian packs; we report the gap instead of inventing numbers.
- Parents, students and shoppers deserve a fast, no-login verdict before they buy.

## How to run

```bash
git clone <your-repo-url>
cd foodlens
npm install
npm run dev        # http://localhost:5173
```

No API keys, no backend, no environment variables. Tests:

```bash
npm test                 # scoring-engine unit tests
python3 smoke_test.py    # e2e main path (Playwright)
node tests/pack_test.mjs # re-runs the 30-pack field audit
```

## How the score works

Starts at **100**, adjusted per 100 g:

| Factor | Penalty |
|---|---|
| Sugars | >5 g −10 · >15 g −20 · >25 g −30 |
| Saturated fat | >1.5 g −10 · >5 g −20 |
| Salt | >0.3 g −10 · >1.5 g −20 |
| Total fat | >3 g −5 · >17.5 g −10 |
| Sugary drink ≥8 g/100 ml | extra −35 (WHO: free sugars <10% of energy) |
| Additives | each Caution −4 · each Limit −8 (max −24) |
| Ultra-processed (NOVA 4) | −5 · Fibre ≥3 g **+5** bonus |
| Household profile | extra penalty per concern, each shown with its reason |

Grades: **A ≥80 · B ≥65 · C ≥50 · D ≥35 · F <35**. Missing core data → "Not enough data", never a guess. Every score screen links its sources (WHO, FSSAI, Nutri-Score) and shows the pack's data-updated date.

## Limitations

- **Not medical advice.** The household profile applies simple WHO/FSSAI-informed rules and shows every reason — it is not a clinician.
- **Crowdsourced label data** (Open Food Facts): our [30-pack audit](docs/pack-audit.md) proves the pipeline (29/30 scorable); a separate [coverage test](docs/coverage.md) checks barcodes sourced *outside* OFF (7/9 found, 6/9 scorable); values still need a human eyeball-check against the physical pack via [pack-verify.csv](docs/pack-verify.csv).
- **Additive explanations are English and Hindi only**; the interface is in 12 languages (Tamil renders in Noto Sans Tamil).
- **No on-device OCR yet** — you type the three numbers yourself; your photo never leaves the phone.
- **Offline** works after the first visit; scanning an uncached barcode needs a network.

## Data & sources

- **Nutrition data:** [Open Food Facts](https://world.openfoodfacts.org) (ODbL) — data date shown on every product page.
- **Thresholds:** [WHO free sugars](https://www.who.int/publications/i/item/9789241549028) · [WHO sodium](https://www.who.int/news-room/fact-sheets/detail/sodium-reduction) · [FSSAI](https://www.fssai.gov.in/) · [Nutri-Score](https://www.santepubliquefrance.fr/en/nutri-score) — linked on every score screen.
- **Field audits:** [`docs/pack-audit.md`](docs/pack-audit.md) (pipeline, barcodes from OFF) and [`docs/coverage.md`](docs/coverage.md) (coverage, barcodes from retailers/registries) — both reproducible: `node tests/pack_test.mjs`, `node tests/coverage_test.mjs`.

---

Built for the JioCoder hackathon · MIT
