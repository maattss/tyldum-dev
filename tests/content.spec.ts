import { expect, test, type Page } from "@playwright/test";

import enMessages from "../src/i18n/messages/en.json";
import noMessages from "../src/i18n/messages/no.json";

/**
 * Screenshot comparisons only cover the viewport and tolerate a small pixel
 * budget, so a text-only change (e.g. a new job title) can slip through them.
 * These assertions check the rendered content itself, across the whole page and
 * in both locales.
 */
const locales = [
  { locale: "no", messages: noMessages },
  { locale: "en", messages: enMessages },
] as const;

/** Text of every CV entry, so repeated values (a school that also appears as an
 *  employer) can be asserted per entry instead of page-wide. */
async function entryTexts(page: Page): Promise<string[]> {
  const texts = await page.locator("article").allTextContents();
  return texts.map((text) => text.replace(/\s+/g, " ").trim());
}

function expectEntryContaining(entries: string[], ...parts: string[]): void {
  const match = entries.find((entry) =>
    parts.every((part) => entry.includes(part)),
  );
  expect(match, `no CV entry contains all of: ${parts.join(" + ")}`).toBeDefined();
}

for (const { locale, messages } of locales) {
  test(`home renders hero content (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`);

    await expect(
      page.getByRole("heading", { level: 1, name: messages.hero.name }),
    ).toBeVisible();
    // Exact: the same words also open the first experience line.
    await expect(page.getByText(messages.hero.tagline, { exact: true })).toBeVisible();
    // The intro is rich text; its links are checked separately below.
    const intro = messages.hero.description.replace(/<\/?\w+>/g, "");
    await expect(page.getByText(intro)).toBeVisible();

    await expect(page.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/mtyldum/",
    );
    await expect(page.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/maattss",
    );

    // The page shows the five newest notes.
    const notes = messages.home.notes.items.slice(0, 5);
    const noteList = page.locator('section[aria-labelledby="home-notes"]');
    await expect(noteList.locator("article")).toHaveCount(notes.length);
    for (const note of notes) {
      await expect(noteList).toContainText(note.title);
      for (const paragraph of note.body) await expect(noteList).toContainText(paragraph);
      for (const link of note.links) {
        await expect(noteList.getByRole("link", { name: link.text })).toHaveAttribute(
          "href",
          link.href,
        );
      }
    }
    const projects = page.locator('section[aria-labelledby="home-projects"] article');
    const projectItems = messages.home.projects.items;
    await expect(projects).toHaveCount(projectItems.length);
    for (const [index, project] of projectItems.entries()) {
      await expect(projects.nth(index)).toContainText(project.description);
      if (project.url) {
        await expect(
          projects.nth(index).getByRole("link", { name: project.name, exact: true }),
        ).toHaveAttribute("href", project.url);
      }
      if (project.source) {
        await expect(
          projects.nth(index).getByRole("link", { name: messages.home.projects.source }),
        ).toHaveAttribute("href", project.source);
      }
    }

    // Same order in both languages.
    const sections = await page
      .locator("main section[aria-labelledby]")
      .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-labelledby")));
    expect(sections).toEqual(["home-experience", "home-notes", "home-projects"]);

    // The overview mirrors the four most recent CV roles and links to the CV.
    const roles = page.locator("#home-experience + ul > li");
    const items = messages.cv.experience.items.slice(0, 4);
    await expect(roles).toHaveCount(items.length);
    for (const [index, job] of items.entries()) {
      await expect(roles.nth(index)).toContainText(job.role);
      await expect(roles.nth(index)).toContainText(job.company);
    }
    await page.getByRole("link", { name: messages.home.fullCv }).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}/cv$`));
  });

  test(`cv renders every experience, education and course entry (${locale})`, async ({
    page,
  }) => {
    await page.goto(`/${locale}/cv`);

    await expect(
      page.getByRole("heading", { level: 1, name: messages.cv.name }),
    ).toBeVisible();
    // Scoped to the CV's own header: the first role reads the same words.
    await expect(
      page.locator("main header").getByText(messages.cv.subtitle, { exact: true }),
    ).toBeVisible();
    await expect(page.getByText(messages.cv.summary)).toBeVisible();

    // Earlier roles live behind a toggle; expand it before asserting on them.
    await page
      .getByRole("button", { name: messages.cv.experience.showMore })
      .click();

    const entries = await entryTexts(page);

    for (const job of messages.cv.experience.items) {
      expectEntryContaining(entries, job.role, job.company, ...job.highlights);
    }

    await expect(page.getByRole("link", { name: "Inside NEXT" })).toHaveAttribute(
      "href",
      "https://insidenext.no",
    );

    for (const edu of messages.cv.education.items) {
      expectEntryContaining(entries, edu.degree, edu.school);
    }

    for (const course of messages.cv.courses.items) {
      expectEntryContaining(entries, course.name, course.provider, course.period);
    }

    const skills = page.locator('section[aria-labelledby="cv-skills"]');
    for (const category of messages.cv.skills.categories) {
      await expect(skills).toContainText(category.name);
      for (const skill of category.items) {
        await expect(skills).toContainText(skill);
      }
    }
  });

  test(`cv structured data points at its own locale (${locale})`, async ({
    page,
  }) => {
    await page.goto(`/${locale}/cv`);

    const blocks = await page
      .locator('script[type="application/ld+json"]')
      .allTextContents();
    const profile = blocks
      .map((block) => JSON.parse(block))
      .find((data) => data["@type"] === "ProfilePage");

    expect(profile?.url).toBe(`https://tyldum.dev/${locale}/cv`);
  });

  test(`page titles are not double-prefixed (${locale})`, async ({ page }) => {
    for (const path of ["", "/cv"]) {
      await page.goto(`/${locale}${path}`);
      expect(await page.title()).not.toMatch(/tyldum\.dev.*tyldum\.dev/);
    }
  });

  test(`each page's link preview points at itself (${locale})`, async ({
    page,
  }) => {
    for (const path of ["", "/cv"]) {
      await page.goto(`/${locale}${path}`);
      const og = (property: string) =>
        page.locator(`meta[property="og:${property}"]`).getAttribute("content");

      expect(await page.title()).toContain("Mats Tyldum");
      expect(await og("url")).toBe(`https://tyldum.dev/${locale}${path}`);
      expect(await og("title")).toBe(await page.title());
      expect(await og("image")).toContain(`/${locale}${path}/opengraph-image`);
    }
  });
}

test("active nav link is marked for assistive technology", async ({ page }) => {
  await page.goto("/no/cv");

  await expect(page.getByRole("link", { name: "CV" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(
    page.getByRole("link", { name: "tyldum.dev" }),
  ).not.toHaveAttribute("aria-current", "page");
});

test("skip link becomes visible on focus and targets main", async ({ page }) => {
  await page.goto("/no");

  const skipLink = page.getByRole("link", { name: "Hopp til innhold" });
  await skipLink.focus();

  await expect(skipLink).toBeVisible();
  await expect(skipLink).toHaveAttribute("href", "#main");
  await expect(page.locator("main#main")).toBeAttached();
});

test("llms.txt is generated from the CV messages", async ({ request }) => {
  const response = await request.get("/llms.txt");

  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("text/plain");

  const body = await response.text();
  for (const job of enMessages.cv.experience.items) {
    expect(body).toContain(`${job.role} at ${job.company} (${job.period})`);
  }
  for (const edu of enMessages.cv.education.items) {
    expect(body).toContain(`${edu.degree}, ${edu.school} (${edu.period})`);
  }
  for (const course of enMessages.cv.courses.items) {
    expect(body).toContain(`${course.name}, ${course.provider} (${course.period})`);
  }
});

test("removed and unknown routes are 404s, not on-demand renders", async ({ request }) => {
  for (const path of ["/no/blog", "/en/blog/some-post", "/de", "/no/does-not-exist"]) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(404);
  }
});

test("unknown routes get the site's own 404 page, in both languages", async ({ page }) => {
  const response = await page.goto("/no/does-not-exist");
  expect(response?.status()).toBe(404);

  // Not Next's bare default: the site's styles, wordmark and both languages.
  await expect(page.getByRole("banner").getByRole("link", { name: "tyldum.dev" })).toBeVisible();
  for (const { locale, messages } of locales) {
    await expect(page.getByRole("heading", { level: 1, name: messages.notFound.title })).toBeVisible();
    await expect(page.getByRole("link", { name: messages.notFound.home })).toHaveAttribute("href", `/${locale}`);
  }
});
