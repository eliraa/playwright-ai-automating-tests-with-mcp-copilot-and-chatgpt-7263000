// spec: specs/testing/board-search.md
// BS-001. Find an existing bug by its title

import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

interface UserCredential {
  username: string;
  password: string;
}

interface Bug {
  id: number | string;
  title: string;
}

const users = JSON.parse(
  readFileSync(new URL("../../users.json", import.meta.url), "utf8"),
) as UserCredential[];
const user = users[0];
if (!user) throw new Error("users.json must contain at least one user.");

test.describe("Board Search", () => {
  // Seed (tests/seed.spec.ts): log in as the first user and land on /board.
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel("Username").fill(user.username);
    await page.getByLabel("Password").fill(user.password);
    await page.getByRole("button", { name: "Login" }).click();
    await expect(page).toHaveURL(/\/board$/);
  });

  test("BS-001 find an existing bug by its title", {
    tag: ["@11-search-board"],
    annotation: { type: "requirement", description: "11-search-board AC2" },
  }, async ({
    page,
    request,
  }) => {
    // Unique, letters-and-digits prefix so punctuation normalization cannot affect it.
    const prefix = `BSQA${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const data = {
      d1: { title: `${prefix} Login fails`, severity: "HIGH" },
      d6: { title: `${prefix} Zeta`, severity: "MID" },
      d7: { title: `${prefix} Beta`, severity: "HIGH" },
    };
    const getBugs = async () => (await (await request.get("/api/bugs")).json()) as Bug[];
    const preExistingIds = new Set((await getBugs()).map((b) => String(b.id)));
    const createdIds: Array<number | string> = [];

    try {
      // Preconditions: create D1, D6, D7 through the API (implementation behavior, RC-09).
      for (const d of Object.values(data)) {
        const response = await request.post("/api/bugs", {
          data: {
            ...d,
            owner: "bsqa-owner",
            description: "bsqa-description-marker",
          },
        });
        expect(response.status()).toBe(201);
        createdIds.push(((await response.json()) as Bug).id);
      }
      await page.reload();

      const search = page.getByRole("search", { name: "Search bugs by title" });
      const rowByTitle = (title: string) =>
        page.getByRole("button").filter({ has: page.getByText(title, { exact: true }) });

      // Positive control: with a blank search D6 and D7 are findable, so a later
      // "absent" result cannot be a false pass.
      await expect(rowByTitle(data.d6.title)).toBeVisible();
      await expect(rowByTitle(data.d7.title)).toBeVisible();

      // Step 1: click the search field and type the query
      await search.click();
      await search.fill(data.d1.title);

      // [Spec AC2] Present: D1
      await expect(rowByTitle(data.d1.title)).toBeVisible();
      // [Spec AC2] Absent: D6 and D7
      await expect(rowByTitle(data.d6.title)).toHaveCount(0);
      await expect(rowByTitle(data.d7.title)).toHaveCount(0);
      // [Spec AC2] Every other shown row is unrelated pre-existing data; the unique
      // prefix means no other row of this run may appear.
      await expect(page.getByText(prefix)).toHaveCount(1);
      // [Spec 11 Design] The clear control appears when the field is not blank
      await expect(page.getByRole("button", { name: "Clear search" })).toBeVisible();
    } finally {
      // Postcondition (always runs): delete exactly the recorded IDs; if an ID is
      // unknown, delete only bugs whose title starts with this run's prefix.
      for (const id of createdIds) await request.delete(`/api/bugs/${id}`);
      for (const b of (await getBugs()).filter((b) => b.title.startsWith(prefix))) {
        await request.delete(`/api/bugs/${b.id}`);
      }
      const after = await getBugs();
      expect(after.some((b) => b.title.startsWith(prefix))).toBe(false);
      // Pre-existing records are untouched.
      for (const id of preExistingIds) {
        expect(after.some((b) => String(b.id) === id)).toBe(true);
      }
    }
  });
});
