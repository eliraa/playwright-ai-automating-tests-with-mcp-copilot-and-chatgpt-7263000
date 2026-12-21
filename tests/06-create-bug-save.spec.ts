import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

interface UserCredential {
  username: string;
  password: string;
}

interface Bug {
  id: number | string;
  title: string;
  severity: string;
  owner: string;
  description: string;
  state: string;
}

const users = JSON.parse(
  readFileSync(new URL("../users.json", import.meta.url), "utf8"),
) as UserCredential[];
const user = users[0];
if (!user) throw new Error("users.json must contain at least one user.");

test.beforeEach(async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Username").fill(user.username);
  await page.getByLabel("Password").fill(user.password);
  await page.getByRole("button", { name: "Login" }).click();
  // Wait for the board, otherwise the test starts while login is still in flight.
  await expect(page).toHaveURL(/\/board$/);
});

// CB-001 (specs/testing/create-bug.md): create and save a HIGH bug; verify it on the board and after a reload.
test("CB-001 user can create a HIGH bug and see it on the board and after reload", {
  tag: ["@06-create-bug"],
  annotation: { type: "requirement", description: "06-create-bug AC3" },
}, async ({
  page,
  request,
}) => {
  // Unique title (timestamp + random) so parallel runs and other tests never collide.
  const unique = `QA-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const bug = {
    title: `Login fails with special characters ${unique}`,
    severity: "HIGH", // value we pick in the dropdown
    owner: user.username, // keep the prefilled value
    description: "When I use < and > in my password, login fails.",
  };

  const getBugs = async () => (await (await request.get("/api/bugs")).json()) as Bug[];
  // Rows are role=button elements that contain the cells id, severity, title, owner.
  const boardRow = () =>
    page.getByRole("button").filter({ has: page.getByText(bug.title, { exact: true }) });

  const preExistingIds = new Set((await getBugs()).map((b) => String(b.id)));

  try {
    // Step 1: open the modal (AC1)
    await page.getByRole("button", { name: "New Bug" }).click();
    // Scope locators to the dialog: the board search box is also labelled "Title".
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByLabel("Title")).toBeVisible();
    await expect(dialog.getByLabel("Severity")).toBeVisible();
    await expect(dialog.getByLabel("Owner")).toBeVisible();
    await expect(dialog.getByLabel("Description")).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Save" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Cancel" })).toBeVisible();

    // Step 2: fill the form, keeping the prefilled Owner
    await expect(dialog.getByLabel("Owner")).toHaveValue(bug.owner);
    await dialog.getByLabel("Title").fill(bug.title);
    await dialog.getByLabel("Severity").selectOption(bug.severity);
    await dialog.getByLabel("Description").fill(bug.description);
    await expect(dialog.getByLabel("Title")).toHaveValue(bug.title);
    await expect(dialog.getByLabel("Severity")).toHaveValue(/^high$/i); // option value casing is not documented
    await expect(dialog.getByLabel("Owner")).toHaveValue(bug.owner);
    await expect(dialog.getByLabel("Description")).toHaveValue(bug.description);
    await expect(dialog.getByRole("alert")).toHaveCount(0);

    // Step 3: save; the modal closes and the URL stays /board
    await dialog.getByRole("button", { name: "Save" }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/\/board$/);

    // Step 4: the row shows ID, severity, title and owner under the default Open filter
    // (exact: true so "bug 17" can't match "bug 170").
    await expect(boardRow()).toHaveCount(1);
    const cells = boardRow().getByRole("cell");
    await expect(cells.nth(1)).toHaveText("HIGH");
    await expect(cells.nth(2)).toHaveText(bug.title);
    await expect(cells.nth(3)).toHaveText(bug.owner);
    const boardId = (await cells.nth(0).innerText()).trim();

    // Step 5: the API proves all four fields were stored
    const saved = (await getBugs()).filter((b) => b.title === bug.title);
    expect(saved).toHaveLength(1);
    const stored = saved[0]!;
    expect(stored).toMatchObject(bug);
    expect(Number.isInteger(Number(stored.id))).toBe(true);
    expect(preExistingIds.has(String(stored.id))).toBe(false);
    expect(boardId).toBe(String(stored.id));
    expect(stored.state.toUpperCase()).toBe("OPEN"); // compare case-insensitively (RC-08)

    // Step 6: after a reload the bug is still listed with the same ID, severity and owner
    await page.reload();
    await expect(boardRow()).toHaveCount(1);
    const reloaded = boardRow().getByRole("cell");
    await expect(reloaded.nth(0)).toHaveText(String(stored.id));
    await expect(reloaded.nth(1)).toHaveText("HIGH");
    await expect(reloaded.nth(3)).toHaveText(bug.owner);
    expect((await getBugs()).filter((b) => b.title === bug.title)).toHaveLength(1);
  } finally {
    // Postcondition: runs even if an assertion fails; deletes only this test's bugs.
    for (const b of (await getBugs()).filter((b) => b.title === bug.title)) {
      await request.delete(`/api/bugs/${b.id}`);
    }
  }

  // Cleanup verification: the bug is gone from the API and from the board.
  expect((await getBugs()).some((b) => b.title === bug.title)).toBe(false);
  await page.reload();
  await expect(page.getByText(bug.title, { exact: true })).toHaveCount(0);
});
