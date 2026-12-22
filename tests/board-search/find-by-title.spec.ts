// spec: specs/testing/board-search.md
// BS-001. Find an existing bug by its title

import { expect, test } from "@playwright/test";
import {
  buildBug,
  createBugTracker,
  getBugs,
  login,
  uniqueToken,
} from "../../helpers/test-helpers";

const bugs = createBugTracker();

test.describe("Board Search", () => {
  // Seed (tests/seed.spec.ts): log in as the first user and land on /board.
  test.beforeEach(async ({ page }) => {
    await login(page);
    await expect(page).toHaveURL(/\/board$/);
  });

  test("BS-001 find an existing bug by its title", {
    tag: ["@11-search-board"],
    annotation: { type: "requirement", description: "11-search-board AC2" },
  }, async ({ page, request }) => {
    // Arrange: unique letters-and-digits prefix, so punctuation normalization cannot affect it.
    const prefix = uniqueToken("BSQA");
    const common = { owner: "bsqa-owner", description: "bsqa-description-marker" };
    const d1 = buildBug({ ...common, title: `${prefix} Login fails`, severity: "high" });
    const d6 = buildBug({ ...common, title: `${prefix} Zeta`, severity: "mid" });
    const d7 = buildBug({ ...common, title: `${prefix} Beta`, severity: "high" });
    const preExistingIds = new Set((await getBugs(request)).map((b) => String(b.id)));

    try {
      // Preconditions: create D1, D6, D7 through the API (implementation behavior, RC-09).
      for (const d of [d1, d6, d7]) await bugs.create(request, d, { expectedStatus: 201 });
      await page.reload();

      const search = page.getByRole("search", { name: "Search bugs by title" });
      const rowByTitle = (title: string) =>
        page.getByRole("button").filter({ has: page.getByText(title, { exact: true }) });

      // Positive control: with a blank search D6 and D7 are findable, so a later
      // "absent" result cannot be a false pass.
      await expect(rowByTitle(d6.title)).toBeVisible();
      await expect(rowByTitle(d7.title)).toBeVisible();

      // Step 1: click the search field and type the query
      await search.click();
      await search.fill(d1.title);

      // [Spec AC2] Present: D1
      await expect(rowByTitle(d1.title)).toBeVisible();
      // [Spec AC2] Absent: D6 and D7
      await expect(rowByTitle(d6.title)).toHaveCount(0);
      await expect(rowByTitle(d7.title)).toHaveCount(0);
      // [Spec AC2] Every other shown row is unrelated pre-existing data; the unique
      // prefix means no other row of this run may appear.
      await expect(page.getByText(prefix)).toHaveCount(1);
      // [Spec 11 Design] The clear control appears when the field is not blank
      await expect(page.getByRole("button", { name: "Clear search" })).toBeVisible();
    } finally {
      // Postcondition (always runs): delete the bugs this test created (tracked by id). If an id
      // is unknown (setup failed partway), also register bugs with this run's unique prefix. Cleanup
      // is attempted even if that lookup throws.
      try {
        await bugs.trackByPrefix(request, prefix);
      } finally {
        await bugs.cleanup(request);
      }
      const after = await getBugs(request);
      expect(after.some((b) => b.title.startsWith(prefix))).toBe(false);
      // Pre-existing records are untouched.
      for (const id of preExistingIds) {
        expect(after.some((b) => String(b.id) === id)).toBe(true);
      }
    }
  });
});
