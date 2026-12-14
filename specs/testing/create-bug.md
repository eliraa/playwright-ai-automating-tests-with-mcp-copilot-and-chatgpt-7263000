# Create Bug End-to-End Test Plan

BuggyBoard is a bug tracker. A signed-in user opens the Create bug modal with the "New Bug" button in the title bar of /board and fills Title, Severity (HIGH/MID/LOW), Owner and Description. All text fields are required. Save stores the bug (state OPEN, auto-generated ID) and closes the modal; Cancel, the X button ("Close") and Escape close it without saving; clicking the backdrop does not close it. Observed on the live app (Chromium, seed user from users.json, owner default "buggy"): modal role=dialog titled "Create bug"; Severity options HIGH/MID/LOW with MID preselected (not stated in the spec); Owner prefilled with the signed-in username; empty Title/Description; validation errors appear in role=alert as "Title is required.", "Owner is required.", "Description is required." (all missing fields listed together); whitespace-only text is treated as blank; leading/trailing whitespace is trimmed on save; a 325-char title and 5000-char description were accepted (no limit found); duplicate titles are accepted; HTML in the title is rendered as text. Conventions for all scenarios: start from the seed (logged in on /board, no dialog open); the board and DB are never empty and existing records must not be touched; use a unique title per run (e.g. "QA-<timestamp>-<label>"); scope field locators to the dialog because the board search box is also labelled "Title" (getByLabel('Title') is ambiguous page-wide); verify persistence via GET /api/bugs (fields id, title, severity, owner, description, state); delete every bug a scenario creates via DELETE /api/bugs/{id} (204) in a finally/cleanup step; never assert absolute row counts. Cleanup may use `DELETE /api/bugs/{id}` or, for a manual run, the board's own delete action (`specs/features/12-delete-bug.md`) on the exact test bug only. Items marked [Observed, not in spec] reflect current behavior and should be confirmed with the product owner.

## Suite: Create Bug

### Seed

`tests/seed.spec.ts` (logs in as the first user from `users.json` and lands on `/board`). Existing automated test for reference: `tests/06-create-bug-save.spec.ts`. The whole-application plan is `specs/testing/BUGGYBOARD_TEST_PLAN.md`; requirements come from `specs/features/06-create-bug.md` and `specs/features/08-board-severity.md`.

### Scenarios

#### 1. Create and save a HIGH bug; verify it on the board and after a page reload

**Suggested file:** `tests/create-bug/save-high-all-fields.spec.ts` (reference: `tests/06-create-bug-save.spec.ts`)

**Preconditions:** seed login done as the first user in `users.json`, on `/board`, no dialog open. The database already contains other bugs; do not touch them.

**Test data:** title `QA-<timestamp>-high` (unique per run); severity `HIGH`; owner = signed-in username (keep the prefilled value); description `When I use < and > in my password, login fails.`

**Steps:**
  1. Click `New Bug` in the title bar.
    - expect: The `Create bug` dialog is visible with `Title`, `Severity`, `Owner`, `Description`, `Cancel` and `Save`
  2. In the dialog, fill `Title`, select `HIGH` in `Severity`, keep the prefilled `Owner`, and fill `Description` with the test data.
    - expect: Fields show the entered values
    - expect: `Severity` shows `HIGH` with terracotta styling
    - expect: No validation alert is shown
  3. Click `Save`.
    - expect: The dialog closes
    - expect: The URL stays `/board`
  4. Look for the unique title on the board (exact text match).
    - expect: A row with the exact title is visible, with severity `HIGH` and the signed-in user as owner
  5. Verify the stored record with `GET /api/bugs`.
    - expect: The bug has an integer `id`, the exact title, severity `HIGH`, the owner, the exact description, and state `OPEN`
  6. Reload the page and look for the unique title again.
    - expect: The page stays on `/board` and the row with the exact title, `HIGH` and the owner is still displayed
    - expect: `GET /api/bugs` still returns exactly one record with that title
  7. Cleanup: delete only this test's bug with `DELETE /api/bugs/{id}`.
    - expect: The response is `204` and the title no longer appears in `GET /api/bugs` or on the board

#### 2. Open the Create bug modal and inspect fields and defaults

**Suggested file:** `tests/create-bug/open-modal-defaults.spec.ts`

**Preconditions:** seed login done, on /board, no dialog open.

**Test data:** none

**Steps:**
  1. Click the "New Bug" button in the title bar.
    - expect: A dialog (aria-modal) with heading "Create bug" is visible
    - expect: Close (X) button with accessible name "Close" is visible
    - expect: Title textbox is empty; Description textarea is empty
    - expect: Severity dropdown offers exactly HIGH, MID, LOW (no blank option); MID is selected [Observed, not in spec]
    - expect: Owner textbox is prefilled with the signed-in username (observed "buggy"; read it from users.json, do not hard-code)
    - expect: Cancel and Save buttons are visible and enabled
    - expect: No validation alert is shown
  2. Click Cancel, then GET /api/bugs.
    - expect: Dialog is gone; the board remains on /board
    - expect: No bug was created

#### 3. Severity options show the board colour coding

**Suggested file:** `tests/create-bug/severity-colors.spec.ts`

**Preconditions:** modal open.

**Test data:** severities HIGH, MID, LOW

**Steps:**
  1. Inspect the Severity select before changing it.
    - expect: MID is shown with amber/tan text rgb(166, 124, 71) (#a67c47) and a tint background of the same colour
  2. Select HIGH, check the computed style, then select LOW and check again.
    - expect: HIGH uses terracotta #b84a2e text with tint background
    - expect: LOW uses muted sage #4a6b5e text with tint background
    - expect: Other fields keep their values and no alert appears
  3. Click Cancel.
    - expect: Dialog closes; no bug is created

**Note:** `specs/features/06-create-bug.md` requires the selected severity to use the board colour coding (HIGH `#b84a2e`, MID `#a67c47`, LOW `#4a6b5e`, per `specs/features/08-board-severity.md`). That spec describes the badge background as a tint of the same colour "e.g. ~22% opacity", which is an example, not a fixed requirement; compare the tint visually (same hue as the text, clearly lighter) rather than asserting an exact opacity.

#### 4. Save with default severity MID and default owner

**Suggested file:** `tests/create-bug/save-default-mid-owner.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-default", description "Default values test"

**Steps:**
  1. Fill only Title and Description; leave Severity and Owner untouched, then click Save.
    - expect: Dialog closes
    - expect: Board row shows severity MID and the signed-in user as owner
    - expect: API record has severity "MID" and owner equal to the signed-in username
  2. Cleanup: DELETE the created bug.
    - expect: 204; bug no longer returned

#### 5. Save a LOW bug with a custom owner and minimum one-character values

**Suggested file:** `tests/create-bug/save-low-min-values.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-low-min" (unique), severity LOW, owner "Q", description "x"

**Steps:**
  1. Fill all fields, replacing the prefilled owner, then click Save.
    - expect: Dialog closes with no alert
    - expect: Board row shows LOW and owner "Q"
    - expect: API record has owner "Q", description "x", severity "LOW"
  2. Cleanup: DELETE the created bug.
    - expect: 204; bug no longer returned

#### 6. Block save when Title is blank

**Suggested file:** `tests/create-bug/required-title.spec.ts`

**Preconditions:** modal open.

**Test data:** title empty, severity HIGH, owner default, description "desc"

**Steps:**
  1. Fill Description, select HIGH, leave Title empty, click Save.
    - expect: Dialog stays open
    - expect: Alert shows "Title is required." and no other message
    - expect: Entered Severity, Owner and Description values are preserved
    - expect: GET /api/bugs shows no new bug (compare the list before and after by ID set)

#### 7. Block save when Owner is blank

**Suggested file:** `tests/create-bug/required-owner.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-no-owner", description "desc"

**Steps:**
  1. Fill Title and Description, clear the Owner field, click Save.
    - expect: Dialog stays open
    - expect: Alert shows "Owner is required." only
    - expect: Title and Description are preserved; Owner stays empty
    - expect: No bug titled "QA-<ts>-no-owner" exists in GET /api/bugs

#### 8. Block save when Description is blank

**Suggested file:** `tests/create-bug/required-description.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-no-desc", description empty

**Steps:**
  1. Fill Title only and click Save.
    - expect: Dialog stays open
    - expect: Alert shows "Description is required." only
    - expect: Title is preserved
    - expect: No bug with that title exists in GET /api/bugs

#### 9. Show every missing field when all text fields are blank

**Suggested file:** `tests/create-bug/required-multiple.spec.ts`

**Preconditions:** modal open.

**Test data:** Title and Description empty, Owner cleared, severity left as MID

**Steps:**
  1. Click Save immediately after clearing Owner.
    - expect: Dialog stays open
    - expect: Alert lists "Title is required.", "Owner is required." and "Description is required." (observed: Title+Description when Owner is prefilled)
    - expect: Severity is never reported as missing
    - expect: No bug is created

#### 10. Reject whitespace-only values in required fields

**Suggested file:** `tests/create-bug/required-whitespace.spec.ts`

**Preconditions:** modal open.

**Test data:** Title "   ", Owner "   ", Description two spaces plus a newline

**Steps:**
  1. Fill the fields and click Save.
    - expect: Dialog stays open
    - expect: Alert lists Title, Owner and Description as required (whitespace counts as blank)
    - expect: No bug is created

#### 11. Severity cannot be left blank

**Suggested file:** `tests/create-bug/severity-required.spec.ts`

**Preconditions:** modal open.

**Test data:** none

**Steps:**
  1. Open the Severity dropdown and read all options.
    - expect: Only HIGH, MID, LOW exist; a blank option is not offered
    - expect: A valid severity is always submitted, so "Severity is required" cannot be produced through the UI [Observed]
  2. Click Cancel.
    - expect: Dialog closes; no bug is created

**Note:** The spec says each field is required but does not define a blank severity choice. If a blank choice ever appears, select it, fill the other fields validly, click Save, and expect the modal to stay open with a severity-required message and no bug created. Do not force an invalid state with developer tools.

#### 12. Trim surrounding whitespace on save

**Suggested file:** `tests/create-bug/trim-whitespace.spec.ts`

**Preconditions:** modal open.

**Test data:** title "  QA-<ts>-trim  ", owner "  Q  ", description "  padded  "

**Steps:**
  1. Fill the fields and click Save.
    - expect: Dialog closes with no alert
    - expect: API record has title "QA-<ts>-trim", owner "Q", description "padded" with no leading or trailing spaces [Observed; trimming is not in the spec]
  2. Cleanup: DELETE the created bug.
    - expect: 204; bug no longer returned

#### 13. Accept very long values without truncation

**Suggested file:** `tests/create-bug/long-values.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-long-" followed by 300 "T" characters (about 325 total), severity LOW, owner "Q", description of 5000 "D" characters

**Steps:**
  1. Fill the fields and click Save.
    - expect: Dialog closes with no alert (observed: no length limit reached at these sizes)
    - expect: API record title length is 325 and description length is 5000 (no truncation)
    - expect: Board row is displayed without breaking the page layout
  2. Cleanup: DELETE the created bug.
    - expect: 204; bug no longer returned

**Note:** No spec defines a maximum length for any field, so no limit is a requirement. If a save is rejected at some length, keep the entered values, record the actual limit and error as a finding for the product owner, and do not retry with different data in the same run.

#### 14. Special and HTML characters are stored and rendered as plain text

**Suggested file:** `tests/create-bug/special-characters.spec.ts`

**Preconditions:** modal open.

**Test data:** title `QA-<ts>-special <b>bold</b> & "q"`, description "When I use < and > in my password, login fails."

**Steps:**
  1. Fill the fields, select HIGH and click Save.
    - expect: Dialog closes
    - expect: Board shows the title literally including the angle brackets and ampersand; no <b> element is injected into the table
    - expect: API record stores the exact title and description
  2. Cleanup: DELETE the created bug.
    - expect: 204; bug no longer returned

#### 15. Duplicate titles are allowed and get distinct IDs

**Suggested file:** `tests/create-bug/duplicate-titles.spec.ts`

**Preconditions:** seed state.

**Test data:** title "QA-<ts>-dup", severity HIGH, description "dup", entered twice

**Steps:**
  1. Create the bug twice in a row with identical values.
    - expect: Both saves succeed and the modal closes each time [Observed, not in spec]
    - expect: The board shows two rows with the exact title
    - expect: GET /api/bugs returns two records with that title and different IDs
  2. Cleanup: DELETE both records by ID.
    - expect: Both return 204; no record with the title remains

#### 16. Saved bug persists after a page reload

**Suggested file:** `tests/create-bug/persists-after-reload.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-persist", severity MID, description "persist"

**Steps:**
  1. Create the bug with Save, then reload the page.
    - expect: After reload the exact title row is still on the board (state Open filter)
    - expect: Row severity and owner match what was saved
  2. Cleanup: DELETE the created bug.
    - expect: 204; bug no longer returned

#### 17. Correct a validation error and save successfully

**Suggested file:** `tests/create-bug/fix-error-then-save.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-fix", description "fixed"

**Steps:**
  1. Click Save with Title and Description empty, observe the alert, then fill both and click Save again.
    - expect: First attempt: modal stays open with required-field alert
    - expect: Second attempt: modal closes and the bug is on the board and in the API
    - expect: The alert state after correction is not verified yet; record the behavior when the scenario is first run
  2. Cleanup: DELETE the created bug.
    - expect: 204; bug no longer returned

#### 18. Cancel closes the modal without saving

**Suggested file:** `tests/create-bug/cancel.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-cancel", severity LOW, description "cancel"

**Steps:**
  1. Fill the fields, then click Cancel.
    - expect: Dialog closes; board remains on /board
    - expect: No bug titled "QA-<ts>-cancel" in GET /api/bugs or on the board

#### 19. X (Close) closes the modal without saving

**Suggested file:** `tests/create-bug/close-x.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-close-x"

**Steps:**
  1. Fill Title and Description, then click the X button named "Close".
    - expect: Dialog closes; no bug titled "QA-<ts>-close-x" exists

#### 20. Escape closes the modal without saving

**Suggested file:** `tests/create-bug/escape.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-escape"

**Steps:**
  1. Fill Title and Description, then press Escape.
    - expect: Dialog closes; no bug titled "QA-<ts>-escape" exists

#### 21. Clicking the backdrop keeps the modal and the entered data

**Suggested file:** `tests/create-bug/backdrop.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-backdrop", severity LOW

**Steps:**
  1. Fill Title, select LOW, then click the dimmed area outside the panel (e.g. page.mouse.click(5, 300)).
    - expect: Dialog remains open
    - expect: Title and Severity values are preserved; no alert appears
  2. Click Cancel.
    - expect: Dialog closes; no bug titled "QA-<ts>-backdrop" exists

#### 22. Reopening the modal resets the form

**Suggested file:** `tests/create-bug/reset-on-reopen.spec.ts`

**Preconditions:** modal open.

**Test data:** title "QA-<ts>-reset", severity LOW, owner "someone-else", description "probe"

**Steps:**
  1. Enter the data, press Escape, then click "New Bug" again without reloading.
    - expect: Title and Description are empty
    - expect: Severity is MID
    - expect: Owner is the signed-in username, not "someone-else"
    - expect: No alert is shown
  2. Click Cancel.
    - expect: Dialog closes; no bug titled "QA-<ts>-reset" exists

