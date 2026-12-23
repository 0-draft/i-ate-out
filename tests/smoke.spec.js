import { test, expect } from "@playwright/test";

const PLACES = 71;

const score = async (page, id, n) => {
  await page.locator(`.row[data-id="${id}"]`).click();
  await page.locator(`.step[data-score="${n}"]`).click();
  await expect(page.locator("#ed-score")).toHaveText(`${n}.0`);
  await page.locator(".editor__close").click();
};

test("opens on every place, with an empty score box each", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#view-list .row")).toHaveCount(PLACES);
  await expect(page.locator(".row.is-scored")).toHaveCount(0);
  await expect(page.locator("#tagline")).toContainText(`${PLACES} places`);
  await expect(page.locator("#tagline")).toContainText("None scored yet");
});

test("scored places move to the top, best first", async ({ page }) => {
  await page.goto("/");
  await score(page, "mutekiya", 6);
  await score(page, "kairaku", 9);

  const first = page.locator(".block").first();
  await expect(first.locator("h2")).toContainText("Scored");
  await expect(first.locator(".row")).toHaveCount(2);
  await expect(first.locator(".row").nth(0)).toContainText("開楽");
  await expect(first.locator(".row").nth(0).locator(".row__score b")).toHaveText("9.0");
  await expect(first.locator(".row").nth(1)).toContainText("無敵家");
  await expect(page.locator("#view-list .row")).toHaveCount(PLACES);
  await expect(page.locator("#tagline")).toContainText("2 scored so far");
});

test("genre filter narrows the list", async ({ page }) => {
  await page.goto("/");
  await page.locator("#sift-more summary").click();
  await page.locator('.chip[data-genre="curry"]').click();
  await expect(page.locator("#view-list .row")).toHaveCount(9);
  await expect(page.locator('.row[data-id="mutekiya"]')).toHaveCount(0);
  await expect(page.locator('.row[data-id="kasei-curry"]')).toHaveCount(1);
  await page.locator("#sift-more summary").click();
  await expect(page.locator("#sift-more summary")).toHaveText("Filter by food or exit: Curry");
});

test("search matches an English note", async ({ page }) => {
  await page.goto("/");
  await page.locator("#q").fill("biryani");
  await expect(page.locator("#view-list .row")).toHaveCount(1);
});

test("map renders markers", async ({ page }) => {
  await page.goto("/");
  await page.locator('.tab[data-view="map"]').click();
  await expect(page.locator("#map .leaflet-marker-icon").first()).toBeVisible();
});

test("language toggle switches the chrome and back", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('.tab[data-view="list"]')).toHaveText("List");

  await page.locator("#lang").click();
  await expect(page.locator('.tab[data-view="list"]')).toHaveText("一覧");
  await expect(page.locator("html")).toHaveAttribute("lang", "ja");

  await page.locator("#lang").click();
  await expect(page.locator('.tab[data-view="list"]')).toHaveText("List");
});
