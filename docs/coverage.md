# Coverage test — barcodes sourced outside Open Food Facts

Run: 2026-12-24 10:23 UTC

**Why this exists:** the [30-pack audit](pack-audit.md) sourced its barcodes from
Open Food Facts itself, so its "30/30 found" only proves our pipeline works.
This test takes barcodes from *retailer listings and barcode registries*
(bigbasket.com listing, barcodespider.com, eandata.com / barcode.monster, Coca-Cola pack documentation)
and asks Open Food Facts whether it has them — a real coverage measure.

- **Independent barcodes tested:** 9
- **Found in Open Food Facts:** 7/9 (78%)
- **Found with a product name:** 6/9 (67%)
- **Scorable by FoodLens:** 6/9 (67%)

> **Not claimed:** this does not verify that the stored values match the
> physical label. That check needs a human with the pack — use
> [pack-verify.csv](pack-verify.csv).

| # | Barcode | Product (independent source) | In OFF? | OFF name | Grade | Status | Source |
|---|---|---|---|---|---|---|---|
| 1 | 8901719122132 | Parle-G Premium Glucose Biscuits 25g | ❌ | — | – | not in OFF | bigbasket.com listing |
| 2 | 8901058005639 | Maggi 2-Min Masala Noodles 35g | ✅ | 2-Minute Noodles Masala | C | scorable | bigbasket.com listing |
| 3 | 8901063370326 | Britannia Good Day Cashew Cookies 200g | ❌ | — | – | not in OFF | bigbasket.com listing |
| 4 | 7622202818363 | Cadbury Dairy Milk Bar 23g | ✅ | — | – | found, no name | bigbasket.com listing |
| 5 | 8901058851311 | Maggi 2-Min Masala Noodles 280g (3-pack) | ✅ | Maggi Noodles Masala 280Grm Pc | C | scorable | barcodespider.com |
| 6 | 8901058000252 | Maggi 2-Minutes Noodles Masala 420g | ✅ | 8901058000252 | C | scorable | barcodespider.com |
| 7 | 8901058000597 | Nestle Maggi Rich Tomato Ketchup 500g | ✅ | Rich Tomato Sauce No Onion No Garlic | C | scorable | barcodespider.com |
| 8 | 8901764012501 | Coca-Cola PET 2000ml (India) | ✅ | Coke Brand Coca Cola 2ltr | D | scorable | eandata.com / barcode.monster |
| 9 | 8901764011252 | Coca-Cola can 300ml (India) | ✅ | Coca cola Original Taste 300ml can | D | scorable | Coca-Cola pack documentation |

Reproduce: `node tests/coverage_test.mjs`
