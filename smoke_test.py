"""FoodLens end-to-end smoke test (Playwright, headless Chromium).

Covers: home load, live search, Indian-first ranking, product verdict,
Nutri-Score & India pills, score breakdown, product comparison, dark mode,
Hindi toggle, barcode deep links, and JS-error collection.
"""

import os
import sys

from playwright.sync_api import sync_playwright

BASE = os.environ.get("FOODLENS_URL", "http://localhost:5173")
SHOTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), "docs")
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
            # External API hiccups are handled by the app's fallback — warn only.
            resource_warnings.append(m.text)
        else:
            errors.append(f"console.error: {m.text}")

    page.on("console", on_console)

    #1 Home loads
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_timeout(800)
    check("title contains FoodLens", "FoodLens" in page.title())
    hero = page.locator("h1").first.inner_text()
    check("hero heading renders", "food" in hero.lower())

    #2 Search returns results
    page.fill('input[type="text"]', "Parle-G")
    page.keyboard.press("Enter")  # search runs on explicit submit (OFF policy)
    page.wait_for_timeout(4500)  # fetch with retry — OFF can throttle
    cards = page.locator("button.group")
    n = cards.count()
    check(f"search results appear ({n} cards)", n > 0)
    mic = page.locator('button[aria-label*="Voice search"]').count()
    check("voice mic button in search bar", mic > 0)

    #3 Indian-first ranking (Maggi historically returned French products first)
    page.fill('input[type="text"]', "Maggi")
    page.keyboard.press("Enter")
    page.wait_for_timeout(4500)
    order = page.evaluate(
        """() => {
        const cards = [...document.querySelectorAll('button.group[data-india]')]
        const idx = cards.map(c => c.dataset.india)
        return { count: idx.length,
                 firstNon: idx.findIndex(v => v === '0'),
                 lastIndia: idx.lastIndexOf('1') }
    }"""
    )
    ok_order = order["count"] > 0 and (
        order["firstNon"] == -1 or order["lastIndia"] < order["firstNon"]
    )
    check(f"Indian products ranked first ({order['count']} cards)", ok_order)

    #4 Open first product
    page.fill('input[type="text"]', "Parle-G")
    page.keyboard.press("Enter")
    page.wait_for_timeout(4500)
    cards = page.locator("button.group")
    if cards.count() > 0:
        cards.first.click()
        page.wait_for_timeout(2000)
        body = page.locator("body").inner_text()
        check("deep-link hash set", "#/product/" in page.url)
        check("score section renders", "foodlens score" in body.lower())
        check("additives section renders", "Additives, decoded" in body)
        check("swaps section renders", "Healthier swaps" in body)
        check("no unknown additive codes", "Not in our guide yet" not in body)
        check("logo renders as FoodLens", "FoodLens" in page.locator("header").inner_text())
        ring = page.locator('svg[aria-label^="Score"]').count()
        check("animated score ring renders", ring > 0)
        speak_btn = page.locator('button[aria-label="Hear the verdict"]').count()
        check("speak-verdict button renders", speak_btn > 0)
        if "curated estimate" in body.lower():
            print("NOTE - Nutri-Score pill skipped (seed fallback: live API throttled)")
        else:
            check("Nutri-Score cross-check pill", "Nutri-Score" in body)

        # India badge
        try:
            page.get_by_text("India", exact=False).first.wait_for(timeout=3000)
            india_ok = True
        except Exception:
            india_ok = False
        check("India pill", india_ok)

        #5 Score breakdown ("Why this score?")
        try:
            page.locator("summary").first.click()
            page.wait_for_timeout(300)
            body2 = page.locator("body").inner_text()
            check(
                "breakdown lists penalties",
                any(x in body2 for x in ("-30", "-20", "-10")),
            )
        except Exception as e:
            check(f"breakdown expands ({type(e).__name__})", False)

        page.screenshot(path=f"{SHOTS}/screenshot-product.png", full_page=True)

        #6 Compare flow: Parle-G vs Maggi
        try:
            section = page.locator("section").filter(has_text="Compare").first
            section.locator("summary").click()  # Compare collapses by default (user review)
            page.wait_for_timeout(300)
            cmp_input = page.locator('input[aria-label*="compare"]')
            cmp_input.wait_for(timeout=4000)
            cmp_input.fill("Maggi")
            page.keyboard.press("Enter")
            page.wait_for_timeout(4500)
            section = page.locator("section").filter(has_text="Compare").first
            section.locator('button:has-text("Maggi")').first.click(timeout=5000)
            page.wait_for_timeout(600)
            body3 = page.locator("body").inner_text().lower()
            check(
                "compare table renders",
                "risk additives" in body3 and "change" in body3,
            )
            page.screenshot(path=f"{SHOTS}/screenshot-compare.png", full_page=True)
        except Exception as e:
            check(f"compare flow ({type(e).__name__}: {e})", False)
    else:
        check("product card available to open", False)

    #7 Home screenshot + dark mode
    page.goto(BASE + "/", wait_until="load")
    page.wait_for_timeout(800)
    page.screenshot(path=f"{SHOTS}/screenshot-home.png", full_page=True)

    page.click('button[aria-label="Switch to dark mode"]')
    page.wait_for_timeout(400)
    is_dark = page.evaluate("document.documentElement.classList.contains('dark')")
    check("dark mode toggles on", is_dark)
    page.screenshot(path=f"{SHOTS}/screenshot-dark.png", full_page=True)

    #8 Language dropdown → Hindi (12 languages offered)
    page.click('button[aria-label="Language"]')
    page.wait_for_timeout(300)
    menu = page.locator('[role="menu"]')
    opts = menu.locator('[role="menuitemradio"]').count()
    check(f"language menu offers {opts} languages", opts >= 12)
    menu.locator('button:has-text("हिंदी")').first.click()
    page.wait_for_timeout(400)
    body = page.locator("body").inner_text()
    check("Hindi UI renders", "आज़माएँ" in body or "वास्तव में" in body)

    #9 Barcode deep link (manual path used by the scanner)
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
