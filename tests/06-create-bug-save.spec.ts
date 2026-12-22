import { expect, test } from "@playwright/test";
import {
  buildBug,
  createBugTracker,
  getBugs,
  login,
  uniqueTitle,
} from "../helpers/test-helpers";

const bugs = createBugTracker();

test.beforeEach(async ({ page }) => {
  await login(page);
  // Wait for the board, otherwise the test starts while login is still in flight.
  await expect(page).toHaveURL(/\/board$/);
});

// CB-001 (specs/testing/create-bug.md): create and save a HIGH bug; verify it on the board and after a reload.
test("CB-001 user can create a HIGH bug and see it on the board and after reload", {
  tag: ["@06-create-bug"],
  annotation: { type: "requirement", description: "06-create-bug AC3" },
}, async ({ page, request }) => {
  // Arrange: scenario data (unique title); the owner stays the prefilled signed-in user.
  const bug = buildBug({
    title: uniqueTitle("Login fails with special characters"),
    severity: "high",
    description: "When I use < and > in my password, login fails.",
  });
  // Rows are role=button elements that contain the cells id, severity, title, owner.
  const boardRow = () =>
    page.getByRole("button").filter({ has: page.getByText(bug.title, { exact: true }) });
  const preExistingIds = new Set((await getBugs(request)).map((b) => String(b.id)));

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

    // Step 2: fill the form through the UI, keeping the prefilled Owner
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
    const saved = (await getBugs(request)).filter((b) => b.title === bug.title);
    expect(saved).toHaveLength(1);
    const stored = saved[0]!;
    expect(stored).toMatchObject({ ...bug, severity: "HIGH" });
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
    expect((await getBugs(request)).filter((b) => b.title === bug.title)).toHaveLength(1);
  } finally {
    // Postcondition (always runs): register the UI-created bug by its unique title, then delete
    // only the bugs this test created. Cleanup is attempted even if the lookup throws.
    try {
      await bugs.trackByTitle(request, bug.title);
    } finally {
      await bugs.cleanup(request);
    }
  }

  // Cleanup verification: the bug is gone from the API and from the board.
  expect((await getBugs(request)).some((b) => b.title === bug.title)).toBe(false);
  await page.reload();
  await expect(page.getByText(bug.title, { exact: true })).toHaveCount(0);
});
