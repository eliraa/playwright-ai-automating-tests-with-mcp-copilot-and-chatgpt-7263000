// Atomic version of tests/search-bug/search-grand-tour.spec.ts (kept unchanged for comparison).
// The Grand Tour's three search behaviors are three independent tests: each creates its own
// bugs through the API, searches once, asserts, and deletes only the bugs it created.
import { expect, test } from "@playwright/test";
import { createBugTracker, login, uniqueToken, type BugInput } from "../../helpers/test-helpers";

const bugs = createBugTracker();

// The Grand Tour's ten bugs. Titles get a per-test token suffix so that parallel tests do not create
// duplicate titles (which would break the exact-name cell locators). The token does not isolate the
// search results: a search such as "page" can still list matching bugs created by other tests.
// The token contains no "page", "login" or "xyzzy", so it does not change which titles match.
const bugData: (BugInput & { title: string })[] = [
  { title: "Login page crashes on empty password", severity: "high", owner: "buggy", description: "App crashes when submitting an empty password on login." },
  { title: "Login page redirect fails after auth", severity: "mid", owner: "buggy", description: "User is not redirected to board after successful login." },
  { title: "Login page error message not shown", severity: "low", owner: "buggy", description: "No error message appears for invalid credentials." },
  { title: "Login page enter key stops working", severity: "mid", owner: "buggy", description: "Enter key does not submit the login form." },
  { title: "Board page fails to load", severity: "high", owner: "buggy", description: "The bug board is empty even when bugs exist in the database." },
  { title: "Search field disappears on page resize", severity: "low", owner: "buggy", description: "The search input is not visible after resizing the window." },
  { title: "Severity dropdown missing on create page", severity: "mid", owner: "buggy", description: "The severity dropdown does not render in the create bug modal." },
  { title: "Create page modal does not close on cancel", severity: "low", owner: "buggy", description: "The create bug modal stays open after clicking Cancel." },
  { title: "Title bar logo missing on page load", severity: "low", owner: "buggy", description: "The logo image does not appear in the title bar." },
  { title: "Sort resets on page refresh", severity: "mid", owner: "buggy", description: "Sorting order is lost when the page is refreshed." },
];
const LOGIN_BUG_COUNT = 4; // the first four titles contain "Login"

/** Arrange: create the ten bugs with unique titles through the API; returns the titles. */
async function arrangeBugs(request: Parameters<typeof bugs.create>[0]) {
  const token = uniqueToken("SA");
  const titles: string[] = [];
  for (const bug of bugData) {
    const title = `${bug.title} ${token}`;
    await bugs.create(request, { ...bug, title });
    titles.push(title);
  }
  return { loginTitles: titles.slice(0, LOGIN_BUG_COUNT), otherTitles: titles.slice(LOGIN_BUG_COUNT), allTitles: titles };
}

test.describe("Search Bug (atomic)", () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    await page.waitForURL(/\/board$/);
  });

  test.afterEach(async ({ request }) => {
    await bugs.cleanup(request);
  });

  test(
    "search for a term in every title shows all matching bugs",
    {
      tag: ["@11-search-board"],
      annotation: { type: "requirement", description: "11-search-board AC2" },
    },
    async ({ page, request }) => {
      // Arrange: ten bugs whose titles all contain "page"
      const { allTitles } = await arrangeBugs(request);
      await page.reload();
      const cell = (title: string) => page.getByRole("cell", { name: title, exact: true });

      // Act
      await page.getByRole("search", { name: "Search bugs by title" }).fill("page");

      // Assert: all 10 bugs are visible
      for (const title of allTitles) await expect(cell(title)).toBeVisible();
    },
  );

  test(
    "search for a term in some titles shows only the matching bugs",
    {
      tag: ["@11-search-board"],
      annotation: { type: "requirement", description: "11-search-board AC2" },
    },
    async ({ page, request }) => {
      // Arrange: four bugs with "Login" in the title and six without
      const { loginTitles, otherTitles } = await arrangeBugs(request);
      await page.reload();
      const cell = (title: string) => page.getByRole("cell", { name: title, exact: true });

      // Act
      await page.getByRole("search", { name: "Search bugs by title" }).fill("login");

      // Assert: the 4 login bugs are visible, the 6 others are not
      for (const title of loginTitles) await expect(cell(title)).toBeVisible();
      for (const title of otherTitles) await expect(cell(title)).not.toBeVisible();
    },
  );

  test(
    "search for a term that matches nothing shows the no-results message",
    {
      tag: ["@11-search-board"],
      annotation: { type: "requirement", description: "11-search-board AC6" },
    },
    async ({ page, request }) => {
      // Arrange: ten bugs, none of which contains "xyzzy"
      const { allTitles } = await arrangeBugs(request);
      await page.reload();
      const cell = (title: string) => page.getByRole("cell", { name: title, exact: true });

      // Act
      await page.getByRole("search", { name: "Search bugs by title" }).fill("xyzzy");

      // Assert: the no-results message is shown and no bug title is visible
      await expect(page.getByRole("cell", { name: "No bugs matched.", exact: true })).toBeVisible();
      for (const title of allTitles) await expect(cell(title)).not.toBeVisible();
    },
  );
});
