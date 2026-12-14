# Create Bug End-to-End Test Plan

BuggyBoard is a bug tracker. A signed-in user opens the Create bug modal with the `New Bug` button in the title bar of `/board`, fills `Title`, `Severity` (HIGH / MID / LOW), `Owner` and `Description`, and saves. Requirements come from `specs/features/06-create-bug.md` (the source of truth), `07-bug-board.md`, `08-board-severity.md` and `13-bug-status.md`. Behavior seen on the live app or in the code is recorded separately and is never treated as a requirement.

## Suite: Create Bug

### Seed

`tests/seed.spec.ts` (logs in as the first user from `users.json` and lands on `/board`). Existing automated test for reference: `tests/06-create-bug-save.spec.ts`. The whole-application plan is `specs/testing/BUGGYBOARD_TEST_PLAN.md`.

### Conventions

**Expected-result tags.** Every expected result carries one tag:

| Tag | Meaning |
| --- | --- |
| **[Spec]** | Confirmed requirement from a feature spec (reference given). A failure is a defect. |
| **[Observed]** | Behavior seen on the live app (Chromium, local, 2026-12-14). Not a requirement. A difference is a finding to review, not automatically a defect. |
| **[Impl]** | Implementation behavior found by code inspection (not documented, not run end to end). Not a requirement. |
| **[Exploratory]** | Record the behavior; do not pass or fail on it. |
| **[Requirement clarification needed]** | The spec is silent or ambiguous. See `RC-xx` in the final section. |

**Recording results.**
- Specification-based scenarios: **PASS** only when every `[Spec]` result is verified; **FAIL** when any `[Spec]` result is violated; **BLOCKED** or **NOT EXECUTED** otherwise.
- `[Observed]` and `[Impl]` results are recorded as evidence. A difference from them is a finding to review, not a failure by itself.
- Exploratory scenarios (and any step whose expected behavior is `[Requirement clarification needed]`) never receive PASS. Record the status **OBSERVED** together with the actual behavior. If an observation violates a confirmed `[Spec]` requirement, record **FAIL** for that requirement and flag it as a defect candidate.
- Do not turn an observation into an expectation without a product owner decision (see the clarifications at the end).

**Acceptance criteria (AC) numbering** follows the order in `specs/features/06-create-bug.md`: AC1 open the modal, AC2 default owner, AC3 save with all required fields, AC4 cancel, AC5 X button, AC6 Escape, AC7 backdrop, AC8 save blocked when required fields are blank, AC9 each required field (title, severity, owner, description) must not be blank. `WD` means the "Workflow Design" and "Bug Data" sections of that spec.

**General rules**
- Test case IDs (`CB-001`, `CB-002`, ...) are permanent. Never renumber or reuse one; new scenarios take the next number.
- Start each scenario from the seed: logged in, on `/board`, no dialog open. Scenarios that need the modal open it as step 1.
- The database is never empty and holds other bugs. Never edit or delete records the scenario did not create, and never assert absolute row counts.
- Unique test data: titles use `QA-<timestamp>-<random>-<label>` (timestamp plus random suffix, so parallel runs cannot collide).
- Scope field locators to the dialog. The board search box is also labelled "Title", so a page-wide `Title` locator is ambiguous.
- "Nothing was saved" means the set of bug IDs from `GET /api/bugs` is unchanged. Do not rely on a title lookup, which misses a bug saved under a changed title.
- API facts. **[Spec]**: API paths start with `/api` (`specs/engineering/api-conventions.md`); that is the only documented API requirement. The request and response shapes, status codes, severity and state casing, and authentication are not documented (RC-08). Compare severity and state case-insensitively. **[Impl]**: `POST /api/bugs` responds `201` with `id`, `title`, `severity`, `owner`, `description`, `state`; validation failures respond `400`; severity is stored upper case and state as `OPEN`; `GET /api/bugs` lists bugs; `DELETE /api/bugs/{id}` removes one (used for cleanup only).
- Cleanup is a postcondition, not a test step. Every scenario that can create data lists a **Postcondition / cleanup**, which must run even when an earlier step fails (a `finally`-style teardown). Delete only the bugs this scenario created, found by their unique title, and confirm they are gone.

### Scenarios

#### CB-001. Create and save a HIGH bug; verify it on the board and after a page reload

**Type:** Specification-based (happy path). **Traces to:** AC3; 07 (board rows); 13 (new bug is Open); WD (ID auto-set, saved to the database).

**Suggested file:** `tests/create-bug/save-high-all-fields.spec.ts` (reference: `tests/06-create-bug-save.spec.ts`)

**Preconditions:** Seed login done as the first user in `users.json`; on `/board`; no dialog open.

**Test data:** title `Login fails with special characters QA-<timestamp>-<random>` (the AC3 title plus a unique suffix); severity `HIGH`; owner = signed-in username (keep the prefilled value); description `When I use < and > in my password, login fails.` (the AC3 description).

**Steps:**
  1. Click `New Bug` in the title bar.
    - expect: [Spec AC1] The create-bug modal is displayed with `Title`, `Severity`, `Owner`, `Description`, `Save` and `Cancel`
  2. In the dialog, fill `Title`, select `HIGH` in `Severity`, keep the prefilled `Owner`, fill `Description`.
    - expect: [Observed] Fields show the entered values and no validation message is shown
  3. Click `Save`.
    - expect: [Spec AC3] The modal is closed
    - expect: [Observed] The URL stays `/board`
  4. Look for the unique title on the board (exact text match; the default `Open` filter stays selected).
    - expect: [Spec 07, 13] A row for the bug shows its ID, severity `HIGH` (upper case), title and owner, and it is listed under the default `Open` filter
  5. Verify the stored record with `GET /api/bugs`.
    - expect: [Spec AC3, WD] The bug is saved with the entered title, severity, owner and description; its `id` is an integer that differs from every pre-existing ID; the ID on the board equals the stored ID
    - expect: [Spec 13] The bug's state is Open (compare case-insensitively; RC-08)
    - expect: [Impl] `severity` is `HIGH` and `state` is `OPEN` (exact casing is not documented)
  6. Reload the page and look for the unique title again.
    - expect: [Spec AC3] The saved bug is still listed on `/board` with the same ID, severity and owner, and `GET /api/bugs` returns exactly one record with that title

**Postcondition / cleanup (always performed, even on failure):** delete the bug(s) with the unique title via `DELETE /api/bugs/{id}`; expect the title to be gone from `GET /api/bugs` and from the board.

#### CB-002. Open the Create bug modal and inspect fields, defaults and buttons

**Type:** Specification-based. **Traces to:** AC1; AC2 (default owner); WD; 13 ("New Bug" modal has no state field).

**Suggested file:** `tests/create-bug/open-modal-defaults.spec.ts`

**Preconditions:** Seed login done; on `/board`; no dialog open.

**Test data:** none.

**Steps:**
  1. Click `New Bug` in the title bar.
    - expect: [Spec AC1] A dialog is displayed with fields for title, severity, owner and description, a `Save` button and a `Cancel` button
    - expect: [Spec WD] An X (Close) control is in the upper right corner of the modal
    - expect: [Spec 13, WD] There is no state field and no ID field (the ID is set automatically)
    - expect: [Spec AC2, WD] `Owner` is prefilled with the signed-in user's name (read it from `users.json`; never hard-code it)
    - expect: [Spec WD] `Severity` is a dropdown that offers `HIGH`, `MID` and `LOW`
    - expect: [Observed] The dialog heading is `Create bug`; `Title` and `Description` are empty; `Cancel` and `Save` are enabled; no validation message is shown
    - expect: [Observed, RC-02] `MID` is preselected and no blank option exists
  2. Click `Cancel`.
    - expect: [Spec AC4] The modal is closed and no bug was saved (ID set unchanged)

**Postcondition / cleanup:** none expected (no data created). If the modal is still open after a failure, close it with `Cancel`.

#### CB-003. Default owner follows the signed-in user

**Type:** Specification-based. **Traces to:** AC2 (the spec example uses user `alice`); WD ("defaults to the current user").

**Suggested file:** `tests/create-bug/default-owner-per-user.spec.ts`

**Preconditions:** `users.json` contains at least two users; the seed user is signed in on `/board`.

**Test data:** the first and second users from `users.json`.

**Steps:**
  1. Open the modal as the first user.
    - expect: [Spec AC2] `Owner` shows the first user's name
  2. Cancel, log out, log in as the second user, and open the modal.
    - expect: [Spec AC2] `Owner` shows the second user's name, not the first user's (a hard-coded default would fail)
  3. Click `Cancel`.
    - expect: [Spec AC4] The modal is closed and no bug was saved (ID set unchanged)

**Postcondition / cleanup:** none (no data created). Do not edit `users.json`.

#### CB-004. Severity choices use the board colour coding

**Type:** Specification-based. **Traces to:** WD (the selected severity uses the same colour coding as the board); 08 (colours and tint).

**Suggested file:** `tests/create-bug/severity-colors.spec.ts`

**Preconditions:** Modal open (step 1 of CB-002).

**Test data:** severities `HIGH`, `MID`, `LOW`.

**Steps:**
  1. Select `HIGH` and read the dropdown's computed text colour, then do the same for `MID` and `LOW`.
    - expect: [Spec 08] Text colours are terracotta `#b84a2e` for `HIGH`, amber `#a67c47` for `MID` and muted sage `#4a6b5e` for `LOW`
    - expect: [Spec WD] Each colour equals the colour the board uses for that severity (compare with a board badge of the same severity when one exists)
    - expect: [Spec 08] The background is a tint of the same hue as the text. The spec gives "~22% opacity" only as an example, so check it visually and do not assert an exact opacity
    - expect: [Observed] The other fields keep their values and no validation message appears
  2. Click `Cancel`.
    - expect: [Spec AC4] The modal is closed and no bug was saved (ID set unchanged)

**Postcondition / cleanup:** none (no data created).

#### CB-005. Save a bug leaving the default severity and owner untouched

**Type:** Specification-based with a clarification. **Traces to:** AC2; AC3; WD.

**Suggested file:** `tests/create-bug/save-default-severity-owner.spec.ts`

**Preconditions:** Modal open.

**Test data:** title `QA-<timestamp>-<random>-default`; description `Default values test`.

**Steps:**
  1. Note the severity shown in the dropdown. Fill only `Title` and `Description`, then click `Save`.
    - expect: [Spec AC2, AC3] The modal is closed and the bug is saved with the current user as owner
    - expect: [Spec WD] The saved severity equals the value that was shown in the dropdown (compare case-insensitively; RC-08)
    - expect: [Requirement clarification needed, RC-02] Whether a preselected default severity is intended. Observed: `MID`
  2. Find the bug on the board.
    - expect: [Spec 07] The row shows the saved severity (upper case) and the owner

**Postcondition / cleanup (always performed, even on failure):** delete the bug(s) with the unique title.

#### CB-006. Save a LOW bug with a custom owner and minimum one-character values

**Type:** Specification-based with a clarification. **Traces to:** AC3; AC9 (non-blank values); WD.

**Suggested file:** `tests/create-bug/save-low-min-values.spec.ts`

**Preconditions:** Modal open.

**Test data:** title `QA-<timestamp>-<random>-low-min`; severity `LOW`; owner `Q` (replaces the prefilled value); description `x`.

**Steps:**
  1. Fill all fields and click `Save`.
    - expect: [Spec AC3] The modal is closed and the bug is saved with the entered data (severity compared case-insensitively)
    - expect: [Requirement clarification needed, RC-04] Whether `Owner` may be any text or must be an existing user (the spec says "the name of the user who owns the bug")
  2. Find the bug on the board.
    - expect: [Spec 07, 08] The row shows `LOW` (upper case) and the owner

**Postcondition / cleanup (always performed, even on failure):** delete the bug(s) with the unique title.

#### CB-007. Block save when Title is blank

**Type:** Specification-based. **Traces to:** AC8; AC9 (title).

**Suggested file:** `tests/create-bug/required-title.spec.ts`

**Preconditions:** Modal open; ID set from `GET /api/bugs` recorded.

**Test data:** `Title` empty; severity `HIGH`; owner left as prefilled; description `desc`.

**Steps:**
  1. Fill `Description`, select `HIGH`, leave `Title` empty, click `Save`.
    - expect: [Spec AC8] The bug is not saved (ID set unchanged) and the modal remains open
    - expect: [Spec AC8] The user is informed that the title is required
    - expect: [Observed, RC-06] The message reads `Title is required.` and names no other field; the entered values are preserved

**Postcondition / cleanup (always performed, even on failure):** close the modal with `Cancel`; delete any bug unexpectedly created (compare ID sets).

#### CB-008. Block save when Owner is blank

**Type:** Specification-based. **Traces to:** AC8; AC9 (owner).

**Suggested file:** `tests/create-bug/required-owner.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-no-owner`; description `desc`; `Owner` cleared.

**Steps:**
  1. Fill `Title` and `Description`, clear `Owner`, click `Save`.
    - expect: [Spec AC8] The bug is not saved (ID set unchanged) and the modal remains open
    - expect: [Spec AC8] The user is informed that the owner is required
    - expect: [Observed, RC-06] The message reads `Owner is required.` and names no other field; the entered values are preserved

**Postcondition / cleanup (always performed, even on failure):** close the modal; delete any bug unexpectedly created.

#### CB-009. Block save when Description is blank

**Type:** Specification-based. **Traces to:** AC8; AC9 (description).

**Suggested file:** `tests/create-bug/required-description.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-no-desc`; `Description` empty.

**Steps:**
  1. Fill `Title` only and click `Save`.
    - expect: [Spec AC8] The bug is not saved (ID set unchanged) and the modal remains open
    - expect: [Spec AC8] The user is informed that the description is required
    - expect: [Observed, RC-06] The message reads `Description is required.` and names no other field; the title is preserved

**Postcondition / cleanup (always performed, even on failure):** close the modal; delete any bug unexpectedly created.

#### CB-010. Report every missing field when several required fields are blank

**Type:** Specification-based. **Traces to:** AC8; AC9.

**Suggested file:** `tests/create-bug/required-multiple.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** `Title` empty, `Owner` cleared, `Description` empty; the dropdown value left as shown.

**Steps:**
  1. Clear `Owner` (leave `Title` and `Description` empty) and click `Save`.
    - expect: [Spec AC8] The bug is not saved (ID set unchanged) and the modal remains open
    - expect: [Spec AC8] The user is informed which fields are required: title, owner and description are all identified
    - expect: [Observed, RC-06] The three messages appear together in one alert; severity is not reported because a value is selected

**Postcondition / cleanup (always performed, even on failure):** close the modal; delete any bug unexpectedly created.

#### CB-011. Reject whitespace-only values in required fields

**Type:** Specification-based with a clarification. **Traces to:** AC8; AC9; WD ("cannot be left blank").

**Suggested file:** `tests/create-bug/required-whitespace.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** `Title` = three spaces; `Owner` = three spaces; `Description` = two spaces and a newline.

**Steps:**
  1. Enter the whitespace-only values and click `Save`.
    - expect: [Requirement clarification needed, RC-05] Whitespace-only counts as blank (the spec says fields cannot be left blank but does not define "blank")
    - expect: [Spec AC8, if whitespace is blank] The bug is not saved (ID set unchanged), the modal remains open and the user is informed that title, owner and description are required
    - expect: [Observed] All three fields are reported as required

**Postcondition / cleanup (always performed, even on failure):** close the modal; delete any bug unexpectedly created.

#### CB-012. Severity cannot be left blank (UI path)

**Type:** Specification-based; the UI path is blocked, see CB-013. **Traces to:** AC9 (severity row); WD (each field is required).

**Suggested file:** `tests/create-bug/severity-required-ui.spec.ts`

**Preconditions:** Modal open.

**Test data:** none.

**Steps:**
  1. Read all options of the `Severity` dropdown, then click `Cancel`.
    - expect: [Spec WD] The only choices are `HIGH`, `MID` and `LOW`
    - expect: [Observed] No blank choice exists, so the required-severity example of AC9 cannot be executed through the UI. This means the UI cannot show the "not saved" outcome for severity
    - expect: [Requirement clarification needed, RC-02] Whether a placeholder (blank) severity is intended
    - expect: [Spec AC4] The modal closes and nothing is saved (ID set unchanged)

**Postcondition / cleanup:** none (no data created). The blank-severity requirement is covered at API level in CB-013.

#### CB-013. A request with a blank or missing required field is not saved (API level)

**Type:** Specification-based (outcome) with implementation-specific responses. **Traces to:** AC8; AC9 (all four fields, including severity).

**Suggested file:** `tests/create-bug/required-fields-api.spec.ts`

**Preconditions:** Authenticated as the seed user (RC-08: whether authentication is required is undocumented); ID set from `GET /api/bugs` recorded.

**Test data:** a valid body (`title` `QA-<timestamp>-<random>-api`, `severity` `high`, `owner` = seed user, `description` `api`) with one change per variant: `title` blank, `owner` blank, `description` blank, each whitespace-only, `severity` missing, `severity` blank, `severity` `URGENT`.

**Steps:**
  1. Send `POST /api/bugs` once per variant.
    - expect: [Spec AC8, AC9] No bug is saved for any variant (ID set unchanged after each request)
    - expect: [Impl] Each response is `400` with a message naming the missing field (`Title is required.`, `Owner is required.`, `Description is required.`, `Severity is required (high, mid, or low).`)
    - expect: [Requirement clarification needed, RC-08] Status codes and response bodies are not documented, so do not fail on them

**Postcondition / cleanup (always performed, even on failure):** delete any bug a variant unexpectedly created (a `2xx` response is a defect candidate against AC9).

#### CB-014. Cancel closes the modal without saving

**Type:** Specification-based. **Traces to:** AC4.

**Suggested file:** `tests/create-bug/cancel.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-cancel`; severity `LOW`; description `cancel`.

**Steps:**
  1. Fill the fields, then click `Cancel`.
    - expect: [Spec AC4] The modal is closed and the bug is not saved (ID set unchanged; the title is not on the board)

**Postcondition / cleanup (always performed, even on failure):** delete any bug unexpectedly created.

#### CB-015. X closes the modal without saving

**Type:** Specification-based. **Traces to:** AC5; WD.

**Suggested file:** `tests/create-bug/close-x.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-close-x`; description `close`.

**Steps:**
  1. Fill `Title` and `Description`, then click the X (`Close`) button in the upper right corner.
    - expect: [Spec AC5] The modal is closed and the bug is not saved (ID set unchanged)

**Postcondition / cleanup (always performed, even on failure):** delete any bug unexpectedly created.

#### CB-016. Escape closes the modal without saving

**Type:** Specification-based. **Traces to:** AC6; WD.

**Suggested file:** `tests/create-bug/escape.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-escape`; description `escape`.

**Steps:**
  1. Fill `Title` and `Description`, then press `Escape`.
    - expect: [Spec AC6] The modal is closed and the bug is not saved (ID set unchanged)

**Postcondition / cleanup (always performed, even on failure):** delete any bug unexpectedly created.

#### CB-017. Clicking the backdrop keeps the modal and the entered data

**Type:** Specification-based. **Traces to:** AC7; WD.

**Suggested file:** `tests/create-bug/backdrop.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-backdrop`; severity `LOW`; owner `Q`; description `backdrop`.

**Steps:**
  1. Fill all four fields, then click the dimmed area outside the dialog panel (click the overlay element at a position outside the panel; do not use fixed page coordinates).
    - expect: [Spec AC7] The modal remains open
    - expect: [Spec AC7] The data in all four fields is preserved
    - expect: [Observed] No validation message appears
  2. Click `Cancel`.
    - expect: [Spec AC4] The modal is closed and nothing was saved (ID set unchanged)

**Postcondition / cleanup (always performed, even on failure):** delete any bug unexpectedly created.

#### CB-018. Reopening the modal shows a fresh form

**Type:** Observed behavior; the spec is silent (RC-13). **Traces to:** AC2 (default owner); WD.

**Suggested file:** `tests/create-bug/reset-on-reopen.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-reset`; severity `LOW`; owner `someone-else`; description `probe`.

**Steps:**
  1. Enter the data, press `Escape`, then click `New Bug` again without reloading.
    - expect: [Spec AC2] `Owner` shows the signed-in user's name, not `someone-else`
    - expect: [Observed, RC-13] `Title` and `Description` are empty, the dropdown is back to its default value and no validation message is shown
  2. Fill valid data, click `Save`, then click `New Bug` again.
    - expect: [Spec AC3] The first bug is saved
    - expect: [Observed, RC-13] The reopened form is empty again (no values left from the saved bug); `Owner` shows the signed-in user's name

**Postcondition / cleanup (always performed, even on failure):** close the modal; delete the bug created in step 2 (found by its unique title).

#### CB-019. Correct a validation error, then save successfully

**Type:** Specification-based with a clarification. **Traces to:** AC8; AC3.

**Suggested file:** `tests/create-bug/fix-error-then-save.spec.ts`

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-fix`; description `fixed`.

**Steps:**
  1. Click `Save` with `Title` and `Description` empty.
    - expect: [Spec AC8] Nothing is saved (ID set unchanged), the modal remains open and the user is informed which fields are required
  2. Fill `Title` and `Description`, then click `Save` again.
    - expect: [Spec AC3] The modal is closed and the bug is saved with the entered data
    - expect: [Requirement clarification needed, RC-06] Whether the earlier message clears while the user corrects the fields. Record the behavior; do not assert it

**Postcondition / cleanup (always performed, even on failure):** delete the bug(s) with the unique title.

#### CB-020. Whitespace around values is trimmed on save

**Type:** Observed behavior and clarification (RC-03). **Traces to:** AC3 ("saved with the entered data").

**Suggested file:** `tests/create-bug/trim-whitespace.spec.ts`

**Preconditions:** Modal open.

**Test data:** title `  QA-<timestamp>-<random>-trim  `; owner `  Q  `; description `  padded  `.

**Steps:**
  1. Fill the fields with the padded values and click `Save`.
    - expect: [Spec AC3] The modal is closed and the bug is saved with the entered content (the visible text is stored intact)
    - expect: [Requirement clarification needed, RC-03] Whether surrounding whitespace should be kept or removed. Do not assert either
    - expect: [Observed, Impl] The stored title, owner and description have no leading or trailing spaces
  2. Look for the bug by the title without its outer spaces.
    - expect: [Observed] The bug is found by the trimmed title

**Postcondition / cleanup (always performed, even on failure):** delete the bug(s) found by the trimmed title.

#### CB-021. Field length boundaries (exploratory)

**Type:** Exploratory. **Traces to:** none. No spec defines a maximum or minimum length for any field (RC-01).

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Modal open (one fresh modal per data row); ID set recorded.

**Test data:** one row at a time, each with a unique title prefix `QA-<timestamp>-<random>-len`: title padded to 1, 255, 256 and 1,000 characters; description of 1,000 and 5,000 characters; one oversized payload of about 150 KB in the description.

**Steps:**
  1. Fill the fields with one data row, click `Save`, and record the outcome.
    - expect: [Exploratory] If the bug is saved, the stored title and description equal what was entered (no silent truncation or corruption) and the board still renders
    - expect: [Exploratory] If the save is rejected, record the message and whether the entered values were kept
    - expect: [Requirement clarification needed, RC-01] No limit and no error behavior are required. Report the observed limits as findings; never fail the test because a limit exists or does not exist
    - expect: [Observed] A 325-character title and a 5,000-character description were saved without truncation
    - expect: [Impl] No field length limit exists in the code; the JSON body limit is the default of the server framework (about 100 KB, not run)

**Postcondition / cleanup (always performed, even on failure):** delete any bug whose title starts with the run's unique prefix; close the modal.

#### CB-022. Special characters, markup and multi-line text are stored and shown as plain text

**Type:** Specification-based (data saved as entered) with exploratory checks. **Traces to:** AC3 (data saved as entered).

**Suggested file:** `tests/create-bug/special-characters.spec.ts`

**Preconditions:** Modal open (one create per data row).

**Test data:** title suffix and description for each row, with a unique prefix `QA-<timestamp>-<random>-chars`:
- `<b>bold</b> & "q" 'x'` in the title and `When I use < and > in my password, login fails.` in the description
- `<script>alert(1)</script>` in the title and description
- `'; DROP TABLE bugs;--` in the title
- `Ünïcödé 漢字 🐞` in the title
- a description with two lines (`line 1` newline `line 2`)

**Steps:**
  1. For each row, fill the fields, choose `HIGH`, click `Save`, and read the board row and the stored record.
    - expect: [Spec AC3] The stored title and description equal what was entered; the multi-line description keeps its line break
    - expect: [Observed] The board shows the text literally (angle brackets and ampersands visible); no markup element is created in the table
    - expect: [Exploratory] No script runs and no dialog appears; the bug list is intact after the SQL-like title
    - expect: [Requirement clarification needed, RC-03] Compare stored values after any trimming

**Postcondition / cleanup (always performed, even on failure):** delete every bug whose title starts with the run's unique prefix.

#### CB-023. Duplicate titles (exploratory)

**Type:** Observed behavior and clarification (RC-07). **Traces to:** WD (the ID is a unique integer).

**Suggested file:** `tests/create-bug/duplicate-titles.spec.ts`

**Preconditions:** On `/board`; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-dup`; severity `HIGH`; description `dup`; the same values entered twice.

**Steps:**
  1. Create the bug, then create it again with identical values.
    - expect: [Spec WD] Every saved bug has its own unique integer ID
    - expect: [Requirement clarification needed, RC-07] Whether the second save should be accepted. Record the outcome; do not assert it
    - expect: [Observed] Both saves succeeded and the board shows two rows with the same title

**Postcondition / cleanup (always performed, even on failure):** delete every bug with the unique title (by ID).

#### CB-024. Titles made only of invisible characters (exploratory)

**Type:** Exploratory with a clarification (RC-05). **Traces to:** AC8; AC9.

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Modal open; ID set recorded.

**Test data:** title consisting only of a zero-width space (`U+200B`), then only of a non-breaking space (`U+00A0`); other fields valid.

**Steps:**
  1. Enter each title, fill the other fields validly, and click `Save`.
    - expect: [Requirement clarification needed, RC-05] Whether a title that looks empty counts as blank
    - expect: [Exploratory] Record whether each value is saved or rejected. If it is saved, report a title that looks empty on the board as a candidate defect against AC9 for the product owner to review

**Postcondition / cleanup (always performed, even on failure):** delete any bug created by this scenario (compare ID sets); close the modal.

#### CB-025. Line breaks pasted into Title (exploratory)

**Type:** Exploratory with a clarification (RC-12). **Traces to:** WD (the title is a "one-line description").

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Modal open; ID set recorded.

**Test data:** text `QA-<timestamp>-<random>-line1` newline `line2` pasted into `Title`; other fields valid.

**Steps:**
  1. Paste the text into `Title` and click `Save`.
    - expect: [Spec WD] A saved title is a single line (no line break stored)
    - expect: [Requirement clarification needed, RC-12] Whether the line break should be flattened or the save rejected. Record which one happens

**Postcondition / cleanup (always performed, even on failure):** delete any bug created by this scenario.

#### CB-026. Double-clicking Save (exploratory)

**Type:** Exploratory with a clarification (RC-09). **Traces to:** AC3.

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-double`; valid other fields.

**Steps:**
  1. Fill the fields and double-click `Save`.
    - expect: [Requirement clarification needed, RC-09] How many bugs one user action should create. Record the count of bugs with this title
    - expect: [Exploratory] More than one saved bug is reported as a candidate defect for review

**Postcondition / cleanup (always performed, even on failure):** delete every bug with the unique title.

#### CB-027. Submitting with the Enter key (exploratory)

**Type:** Exploratory with a clarification (RC-10). **Traces to:** AC3.

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-enter`; valid other fields.

**Steps:**
  1. Fill all fields, focus `Title`, and press `Enter`.
    - expect: [Requirement clarification needed, RC-10] Whether `Enter` should save. Record whether the form is submitted and the modal closes
    - expect: [Exploratory] If it saves, the result should match a click on `Save` (same stored data, no duplicate)

**Postcondition / cleanup (always performed, even on failure):** delete any bug with the unique title; close the modal.

#### CB-028. Behavior when the save request fails (exploratory)

**Type:** Exploratory with a clarification (RC-11). **Traces to:** AC3; AC8.

**Suggested file:** none (exploratory; run manually).

**Preconditions:** Modal open; ID set recorded.

**Test data:** title `QA-<timestamp>-<random>-fail`; valid other fields; the `POST /api/bugs` request is blocked or made to fail (for example with request interception).

**Steps:**
  1. Fill the fields, click `Save` while the request fails, and observe the dialog.
    - expect: [Spec AC3] No bug is saved (ID set unchanged)
    - expect: [Requirement clarification needed, RC-11] Whether the modal stays open with the values kept and what message is shown. Record the behavior; do not assert it

**Postcondition / cleanup (always performed, even on failure):** remove the request interception; close the modal; delete any bug with the unique title.

### Traceability (design coverage, not execution)

This table shows which scenarios are designed to cover each requirement. It says nothing about whether they have been run; see "Execution coverage" below.

| Requirement | Scenarios |
| --- | --- |
| AC1 open the modal and see its fields and buttons | CB-001, CB-002 |
| AC2 default owner is the current user | CB-002, CB-003, CB-005, CB-018 |
| AC3 save with all required fields | CB-001, CB-005, CB-006, CB-019, CB-020, CB-022 |
| AC4 cancel | CB-002, CB-003, CB-014 |
| AC5 X button | CB-015 |
| AC6 Escape | CB-016 |
| AC7 backdrop | CB-017 |
| AC8 save blocked when required fields are blank | CB-007 to CB-011, CB-013, CB-019 |
| AC9 each required field must not be blank | title CB-007; owner CB-008; description CB-009; severity CB-012 (UI blocked) and CB-013 |
| WD severity colour coding | CB-004 |
| 07 board shows the new bug | CB-001, CB-005, CB-006 |
| 13 new bug is Open; no state field in the modal | CB-001, CB-002 |

### Execution coverage (as of 2026-12-14)

| Item | Status |
| --- | --- |
| Design coverage | 9 of 9 acceptance criteria are mapped to scenarios |
| Scenarios executed against the app | 2 of 28, manually in the Playwright MCP browser, before the plan was rewritten |
| CB-001 | Executed once; 7 of 7 steps passed under the earlier step wording and expectations. Re-run required with the current steps |
| CB-002 | Executed twice; passed under the earlier wording (the checks did not include the second-user and State-field expectations). Re-run required |
| CB-003 to CB-028 | Not executed |
| Automated tests | None exist for this plan except `tests/06-create-bug-save.spec.ts`, which maps to CB-001 and was not run in this review |
| Acceptance criteria verified by execution | None fully verified against the current plan |

Update this table whenever scenarios are executed.

### Requirement clarifications

| ID | Question for the product owner | Scenarios |
| --- | --- | --- |
| RC-01 | Are there maximum lengths for title, owner and description, and what should happen at the limit? | CB-021 |
| RC-02 | Should severity be preselected (observed `MID`) or start blank with a placeholder? This also decides whether the UI can ever show "severity is required". | CB-002, CB-005, CB-012 |
| RC-03 | Should surrounding whitespace be kept or trimmed? | CB-020, CB-022 |
| RC-04 | May `Owner` be any text, or must it be an existing user? | CB-006 |
| RC-05 | What counts as blank: whitespace-only text and invisible characters? | CB-011, CB-024 |
| RC-06 | What exact wording does validation feedback have, and does it clear once the field is corrected? | CB-007 to CB-010, CB-019 |
| RC-07 | Are duplicate titles allowed? | CB-023 |
| RC-08 | What is the API contract (request and response shape, status codes, severity and state casing, authentication)? Only the `/api` prefix is documented. | CB-001, CB-013 |
| RC-09 | How many bugs should a double-click on `Save` create? | CB-026 |
| RC-10 | Should `Enter` in a field save the bug? | CB-027 |
| RC-11 | What should the modal do when the save request fails? | CB-028 |
| RC-12 | Should a line break in `Title` be flattened or rejected? | CB-025 |
| RC-13 | Should the form always reset when reopened, and after a save? | CB-018 |
