#30-pack audit — real Indian packs

> **Method note (read before quoting "30/30"):** these barcodes were sourced *from Open Food Facts search itself*, so this run proves the **pipeline** — fetch → score → grade with 0 engine errors — **not database coverage**. Coverage against barcodes sourced outside OFF is measured separately in [`coverage.md`](coverage.md) (7/9 found,6/9 scorable). And "found/scored" does **not** mean the values match the physical label — verify packs by hand with [`pack-verify.csv`](pack-verify.csv).

Run: 2026-12-24 09:40 UTC · Source: Open Food Facts (live API)

- **Packs tested:** 30
- **Found in the database (fetched with name):** 30/30
- **Scored by FoodLens (full or partial label data):** 29/30
- **Label data too thin to score (shown honestly, manual entry offered):** 1
- **Engine errors:** 0

| # | Barcode | Product | Grade | Score | Status | Data updated |
|---|---|---|---|---|---|---|
| 1 | 89080153 | Maggi masala magic | B | 67 | scored (partial) | 2026-03-22 |
| 2 | 8901719134845 | Parle-G Biscuit | F | 26 | scored | 2026-10-08 |
| 3 | 8901058023800 | Maggi 2-minute noodles Masala | D | 46 | scored | 2026-06-17 |
| 4 | 8901058023787 | 2-minute noodles masala taste | D | 46 | scored | 2026-12-05 |
| 5 | 8901058017687 | maggi | D | 42 | scored | 2026-09-29 |
| 6 | 8901058000290 | maggi | – | – | insufficient data | 2026-09-06 |
| 7 | 8901058000306 | Maggie Masala Noodles 560G | D | 37 | scored | 2026-10-02 |
| 8 | 8901058000269 | Maggi | D | 42 | scored | 2026-10-10 |
| 9 | 8901058009729 | Masala Veg Atta Noodles | C | 55 | scored | 2026-09-03 |
| 10 | 8909081005251 | Yippee Noodles | D | 41 | scored | 2026-10-02 |
| 11 | 8906010500337 | Aloo Sev | C | 55 | scored | 2026-10-03 |
| 12 | 8906010500764 | balaji wafers chataka pataka | D | 42 | scored | 2026-10-03 |
| 13 | 8906010500245 | Balaji Wafers Masala Sev Murmura | D | 36 | scored | 2026-11-06 |
| 14 | 8906010502232 | Balaji wafers panjabi tadka | D | 42 | scored | 2026-10-03 |
| 15 | 8906010500627 | Chataka Pataka Tangy Tomato | D | 37 | scored | 2026-08-06 |
| 16 | 8906010502119 | Chataka pataka | D | 47 | scored | 2026-10-03 |
| 17 | 8906010501570 | Balaji Wafers Crunchex | C | 62 | scored | 2025-11-29 |
| 18 | 8901491100519 | Kurkure | D | 45 | scored | 2026-08-14 |
| 19 | 8901491366052 | Puffcorn | F | 33 | scored | 2026-12-02 |
| 20 | 8901491361026 | Kurkure Masala Munch | D | 41 | scored | 2026-08-21 |
| 21 | 8901491001168 | Masala munch | C | 50 | scored | 2026-10-13 |
| 22 | 8901491366229 | Kurkure Solid Masti Masala Twisteez Crisps | D | 45 | scored | 2026-10-09 |
| 23 | 8901491103084 | Green chutney style | D | 37 | scored | 2026-09-19 |
| 24 | 8901491100533 | Chilli Chatka | C | 50 | scored | 2026-09-22 |
| 25 | 8901719134852 | Parle-G | D | 36 | scored | 2026-10-31 |
| 26 | 8901063139329 | bourbon | F | 27 | scored | 2026-12-11 |
| 27 | 8901063093522 | Good Day - Cashew Cookies | D | 41 | scored | 2026-05-18 |
| 28 | 8901063162914 | Marie Gold Biscuit | F | 32 | scored | 2026-03-27 |
| 29 | 7622202225512 | Original Oreo | F | 25 | scored | 2026-10-28 |
| 30 | 7622202334009 | dairy milk | D | 35 | scored | 2026-11-29 |

_“Scored” means the pack carried at least one of sugars/salt/saturated fat per100 g;_
_“insufficient” is reported to the user as-is — we never invent a number._
