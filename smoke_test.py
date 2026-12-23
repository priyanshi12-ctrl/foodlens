"""FoodLens end-to-end smoke test (Playwright, headless Chromium).

Covers: load, search, product page, deep link, dark mode, Hindi toggle,
screenshot capture, and console/page error collection.
"""

import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("FOODLENS_URL", "http://localhost:5173")
SHOTS = "/home/user/foodlens/docs"
os.makedirs(SHOTS, exist_ok=True)

results = []
errors = []
resource_warnings = []


def check(name, cond):
    results.append((name, bool(cond)))
    print(("PASS" if cond else "FAIL"), "-", name)


with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page(viewport={"width": 1280, "height": 900})
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))

    def on_console(m):
        if m.type != "error":
            return
        if "Failed to load resource" in m.text:
            # External API hiccups (e.g. Open Food Facts503) are handled by
            # the app's fallback — surface them as warnings, not failures.
            resource_warnings.append(m.text)
        else:
            errors.append(f"console.error: {m.text}")

    page.on("console", on_console)

    # 1. Home loads
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_timeout(800)
    check("title contains FoodLens", "FoodLens" in page.title())
    hero = page.locator("h1").first.inner_text()
    check(f"hero heading renders ({hero[:30]}…)", "food" in hero.lower())

    # 2. Search returns results
    page.fill('input[type="text"]', "Parle-G")
    page.wait_for_timeout(2500)  # debounce300ms + API fetch
    cards = page.locator("button.group")
    n = cards.count()
    check(f"search results appear ({n} cards)", n > 0)

    # 3. Open first product → verdict + additives
    if n > 0:
        cards.first.click()
        page.wait_for_timeout(2000)
        body = page.locator("body").inner_text()
        check("deep-link hash set", "#/product/" in page.url)
        check("score section renders", "foodlens score" in body.lower())
        check("additives section renders", "Additives, decoded" in body)
        check("swaps section renders", "Healthier swaps" in body)
        check("no unknown additive codes", "Not in our guide yet" not in body)
        check("logo renders as FoodLens", "FoodLens" in page.locator("header").inner_text())
        page.screenshot(path=f"{SHOTS}/screenshot-product.png", full_page=True)

    # 4. Home screenshot + dark mode
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_timeout(800)
    page.screenshot(path=f"{SHOTS}/screenshot-home.png", full_page=True)

    page.click('button[aria-label="Switch to dark mode"]')
    page.wait_for_timeout(400)
    is_dark = page.evaluate("document.documentElement.classList.contains('dark')")
    check("dark mode toggles on", is_dark)
    page.screenshot(path=f"{SHOTS}/screenshot-dark.png", full_page=True)

    # 5. Hindi toggle
    page.click('button[aria-label="Toggle language"]')
    page.wait_for_timeout(400)
    body = page.locator("body").inner_text()
    check("Hindi UI renders", "आज़माएँ" in body or "वास्तव में" in body)

    # 6. Barcode deep link (manual path used by scanner)
    page.goto(BASE + "/#/product/8901719134845", wait_until="load")
    page.wait_for_timeout(2500)
    body = page.locator("body").inner_text()
    check("barcode deep link loads product", "Parle" in body)

    browser.close()

fails = [name for name, ok in results if not ok]
print("\n=== SUMMARY ===")
print(f"{len(results) - len(fails)}/{len(results)} checks passed")
for f in fails:
    print("FAILED:", f)
for e in errors:
    print("JS ERROR:", e)
for w in resource_warnings:
    print("WARN (external, handled by fallback):", w)

sys.exit(1 if (fails or errors) else 0)
