import { expect, test } from "@playwright/test";

import enMessages from "../src/i18n/messages/en.json";
import noMessages from "../src/i18n/messages/no.json";

const { christmas, newYear } = noMessages.footer;

// Local time, like the component: months are zero-based.
const days = [
  { name: "30 November", date: new Date(2026, 10, 30, 23, 59), greeting: null },
  { name: "1 December", date: new Date(2026, 11, 1, 0, 0), greeting: christmas },
  { name: "26 December", date: new Date(2026, 11, 26, 23, 59), greeting: christmas },
  { name: "27 December", date: new Date(2026, 11, 27, 0, 0), greeting: newYear },
  { name: "1 January", date: new Date(2027, 0, 1, 23, 59), greeting: newYear },
  { name: "2 January", date: new Date(2027, 0, 2, 0, 0), greeting: null },
];

for (const { name, date, greeting } of days) {
  test(`footer ornament on ${name}: ${greeting ?? "none"}`, async ({ page }) => {
    await page.clock.setFixedTime(date);
    await page.goto("/no", { waitUntil: "networkidle" });

    const buttons = page.locator("footer button");
    await expect(buttons).toHaveCount(greeting ? 1 : 0);
    if (greeting) await expect(buttons).toHaveAccessibleName(greeting);
  });
}

test("clicking the tree greets the visitor and clears the snow afterwards", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 11, 24, 17) });
  await page.goto("/en");
  await page.getByRole("button", { name: enMessages.footer.christmas }).click();

  await expect(page.getByRole("status")).toHaveText(enMessages.footer.christmas);
  await expect(page.locator("body > canvas")).toHaveCount(1);
  await page.clock.runFor(30_000);
  await expect(page.locator("body > canvas")).toHaveCount(0);
});

test("reduced motion gets the greeting without the snow", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date(2026, 11, 24, 17));
  await page.goto("/no", { waitUntil: "networkidle" });
  await page.getByRole("button", { name: christmas }).click();

  await expect(page.getByRole("status")).toHaveText(christmas);
  await page.waitForLoadState("networkidle");
  await expect(page.locator("body > canvas")).toHaveCount(0);
});
