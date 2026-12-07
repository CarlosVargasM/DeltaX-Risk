"""Prueba de navegador para el panel servido por HTTP."""

import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


def check_panel(url, chromium, screenshot):
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=chromium)
        page = browser.new_page(viewport={"width": 1280, "height": 1000})
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        response = page.goto(url)
        assert response and response.ok
        expect(page.locator("#level")).to_have_text("Alto")
        expect(page.locator("#status-display")).to_have_text("Demo · sintético")
        expect(page.locator("#trace dd")).to_have_text([
            "Ejemplo local de DeltaX", "Sin informar",
            "Puntajes ordinales ilustrativos", "Sin informar",
        ])
        if screenshot:
            page.screenshot(path=screenshot, full_page=True, animations="disabled")
        page.select_option("#language", "en")
        expect(page.locator("html")).to_have_attribute("lang", "en")
        expect(page.locator("#level")).to_have_text("High")

        page.locator("#rows").fill("2")
        page.locator("#columns").fill("2")
        page.get_by_role("button", name="Resize matrix").click()
        expect(page.locator("tbody input")).to_have_count(4)
        page.get_by_role("textbox", name="Level for likelihood 2 and impact 2").fill("Review")
        page.select_option("#status", "projected")
        expect(page.locator("#probability")).to_have_value("")
        expect(page.locator("#source")).to_have_value("")
        page.locator("#probability").fill("2")
        page.locator("#impact").fill("2")
        page.locator("#source").fill("Synthetic QA fixture")
        page.locator("#date").fill("2024-02-29")
        page.get_by_role("button", name="Classify").click()
        expect(page.locator("#level")).to_have_text("Review")
        expect(page.locator("#status-display")).to_have_text("Projected")
        expect(page.locator("#trace dd")).to_have_text([
            "Synthetic QA fixture", "2024-02-29", "Unreported", "Unreported",
        ])
        with page.expect_download() as download:
            page.get_by_role("button", name="Export assessment JSON").click()
        content = json.loads(Path(download.value.path()).read_text(encoding="utf-8"))
        assert content["schemaVersion"] == 1
        assert content["matrix"][1][1] == content["result"]["level"] == "Review"
        assert content["result"]["evidence"]["confidence"] is None

        page.locator("#impact").fill("3")
        page.get_by_role("button", name="Classify").click()
        assert page.locator("#impact").evaluate("(input) => !input.validity.valid")
        expect(page.locator("#export")).to_be_disabled()
        page.get_by_role("button", name="Load example").click()
        expect(page.locator("#level")).to_have_text("High")
        page.locator("#rows").fill("10")
        page.locator("#columns").fill("10")
        page.get_by_role("button", name="Resize matrix").click()
        expect(page.locator("tbody input")).to_have_count(100)
        for width, height in [(820, 1180), (390, 844)]:
            page.set_viewport_size({"width": width, "height": height})
            assert page.locator("body").evaluate("(body) => body.scrollWidth <= innerWidth")
            expect(page.locator("#matrix-title")).to_be_visible()
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:3000/")
    parser.add_argument("--chromium")
    parser.add_argument("--screenshot")
    args = parser.parse_args()
    check_panel(args.url, args.chromium, args.screenshot)
    print("Prueba de interfaz correcta en escritorio, tableta y móvil.")
