# Create Bug Feature — Manual QA Test Plan

## Application Overview

Manual-only functional test plan for creating bugs in BuggyBoard. Start each case signed in on /board with no dialog or search query active. Use a fresh interaction state for each test, but do not assume the database or board is empty. Existing records are not test data and must never be edited or deleted. Create tests use a unique title built from a run ID/timestamp plus a scenario label; after each successful create, locate and delete only that exact test bug through the UI, then confirm that title no longer matches. For non-create tests, search for the unique candidate title and confirm it was not created. The create dialog currently defaults to severity MID and owner to the signed-in user (observed user: buggy); verify the actual signed-in user rather than assuming a fixed account. All scenarios are manual QA; do not create automated test files.

## Test Scenarios

### 1. Create Bug dialog and save flows

**Seed:** `Manual QA only — signed-in BuggyBoard /board page; no automated seed file`

#### 1.1. Open the Create bug dialog and inspect all controls

**File:** `Manual QA only — do not automate`

**Steps:**
  1. From the signed-in board, click New Bug.
    - expect: The Create bug dialog is visible and has the heading “Create bug”.
    - expect: The top-right X button is visible and has the accessible name “Close”.
    - expect: The Title label and empty Title textbox are visible.
    - expect: The Severity label and dropdown are visible; its options are HIGH, MID, and LOW, with MID selected by default.
    - expect: The Owner label and textbox are visible; Owner is prefilled with the current signed-in user's name (currently observed as “buggy”).
    - expect: The Description label and empty multiline textbox are visible.
    - expect: No validation alert is shown on initial open.
    - expect: Cancel and Save buttons are both visible and enabled.
  2. Close the dialog with Cancel, then search the board for a unique candidate title such as QA-<run-ID>-open-dialog.
    - expect: The dialog, heading, X, all four field labels and controls, alert area, Cancel button, and Save button are no longer visible.
    - expect: The board search shows no bug matching the unique candidate title; no data was created.

#### 1.2. Verify default severity, owner, and all severity choices and colors

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug from the board and inspect the dialog before changing anything.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textbox, Cancel button, and Save button are visible.
    - expect: Title and Description are empty; Owner matches the current signed-in user; Severity is MID.
    - expect: The alert is absent. The Severity dropdown offers only HIGH, MID, and LOW; no blank option is offered.
    - expect: MID is displayed in amber/tan: text color #a67c47 with a roughly 22%-opacity tint background.
  2. Choose HIGH, then MID, then LOW in the Severity dropdown, checking each selection before moving to the next.
    - expect: For HIGH, the dropdown displays HIGH in strong terracotta #b84a2e with a roughly 22%-opacity tint background.
    - expect: For MID, the dropdown displays MID in amber/tan #a67c47 with a roughly 22%-opacity tint background.
    - expect: For LOW, the dropdown displays LOW in muted sage #4a6b5e with a roughly 22%-opacity tint background.
    - expect: At every selection, the Create bug heading, Close X, Title, Owner, and Description controls remain visible and unchanged; the alert remains absent; Cancel and Save remain visible and enabled.
  3. Click Cancel and search for QA-<run-ID>-severity-colors.
    - expect: The dialog and every dialog control are gone.
    - expect: The board search returns no match for the unique candidate title; no bug was created.

#### 1.3. Create and clean up a HIGH severity bug with special characters

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug and enter a unique title QA-<run-ID>-create-high-special, select HIGH, enter a valid owner, and enter a description containing literal characters such as “When I use < and > in a password, login fails.”
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are all visible.
    - expect: The Title and Description show the entered text exactly; Severity shows HIGH with the #b84a2e terracotta treatment; Owner shows the chosen value.
    - expect: No validation alert is visible; Cancel and Save are enabled.
  2. Click Save once.
    - expect: The dialog closes, so its heading, X, field labels and controls, alert, Cancel, and Save are no longer visible.
    - expect: The board remains on /board; there is no validation error.
  3. Search for the exact unique title QA-<run-ID>-create-high-special. Confirm the matching row is the bug created in this test, then open only that row and use the UI's Delete action to remove it. Confirm the deletion in the UI if prompted.
    - expect: The search identifies the test bug by its unique title and shows HIGH and the chosen owner; do not rely on a total row count.
    - expect: Only the exact bug created by this test is deleted. Do not select or delete any other row.
    - expect: After deletion, searching the same unique title returns no match.

#### 1.4. Create a MID bug using the default severity and current-user owner

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug and inspect the defaults. Enter a unique title QA-<run-ID>-create-default-mid and a non-empty description; leave Severity at its default and Owner at its prefilled value.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible.
    - expect: Title and Description contain the entered values; Severity remains MID; Owner remains the current signed-in user's name.
    - expect: No validation alert is visible; Cancel and Save are enabled.
  2. Click Save once.
    - expect: The dialog and all of its visible controls close; no validation error is displayed.
  3. Search for the unique title, verify the row shows MID and the current user's owner, then open and delete only that matching test bug through the UI.
    - expect: The unique test bug is findable without relying on absolute row counts; its severity is MID and owner is the signed-in user.
    - expect: Only this test's exact bug is deleted.
    - expect: A fresh search for the same title returns no match.

#### 1.5. Create a LOW severity bug with minimum meaningful text values

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter a unique title QA-<run-ID>-create-low-min, choose LOW, enter a one-character non-whitespace owner such as Q, and enter a one-character non-whitespace description such as x.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible.
    - expect: Title contains the unique title; Severity displays LOW in #4a6b5e muted-sage styling; Owner is Q; Description is x.
    - expect: No validation alert appears; Cancel and Save are enabled.
  2. Click Save once.
    - expect: The dialog and all its controls close with no validation error.
  3. Search for the unique title, verify LOW and owner Q, and delete only this test bug through the UI.
    - expect: The exact unique test bug is present and shows LOW and owner Q; no absolute row count is asserted.
    - expect: Only this test bug is deleted.
    - expect: Searching the unique title after deletion returns no match.

#### 1.6. Create a bug with long text without UI truncation

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter a unique title beginning QA-<run-ID>-create-long followed by enough characters to make a long one-line title (about 150–200 characters total), choose MID, enter a non-empty owner, and enter a long description (about 5,000 characters, including line breaks).
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save remain visible.
    - expect: The title and description accept the complete entered values without client-side truncation; Severity is MID; Owner displays the entered value.
    - expect: No validation alert appears merely because text is long; Cancel and Save are enabled.
  2. Click Save once.
    - expect: If the UI/API accepts these text lengths, the dialog closes without error. If it rejects a documented server limit, the dialog remains open, shows a clear error, and preserves every entered value; record the actual limit/error as a finding rather than retrying with a different title in this case.
    - expect: No duplicate or unrelated record is changed.
  3. If the save succeeded, search for the exact unique title, verify the test row, and delete only that row through the UI; if save failed, search for the unique title and confirm it was not created.
    - expect: The unique title is absent after cleanup or after the failed save.
    - expect: Never delete any record other than the exact unique title created by this test; do not assert absolute counts.

#### 1.7. Trim surrounding whitespace on valid values when saving

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter the unique title with surrounding spaces (“  QA-<run-ID>-create-trim  ”), a valid severity, an owner with surrounding spaces, and a non-empty description with leading/trailing spaces and line breaks.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are all visible.
    - expect: The textboxes/textarea retain the spaces as entered while the dialog is open; Severity remains the chosen valid option.
    - expect: No validation alert is shown; Cancel and Save are enabled.
  2. Click Save once, then search using the title without its outer spaces.
    - expect: The dialog closes with no validation error; the title is saved in trimmed form rather than becoming an empty value.
    - expect: The unique trimmed title can be found for cleanup; verify the row's chosen severity and trimmed owner.
    - expect: Delete only this exact test bug through the UI, then verify the trimmed unique title no longer matches.

#### 1.8. Block save when Title is blank

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter candidate title QA-<run-ID>-missing-title, choose a severity, enter a non-empty owner and description, then clear the Title textbox completely.
    - expect: The Create bug heading, Close X, Title textbox (empty), Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible.
    - expect: The other entered field values are preserved; the alert is absent until Save is attempted.
  2. Click Save.
    - expect: The dialog remains open with heading, Close X, all four field labels and controls, Cancel, and Save visible and enabled.
    - expect: The Title textbox remains empty; Severity, Owner, and Description retain their entered values.
    - expect: A visible validation alert says “Title is required.” and does not report other fields as missing.
    - expect: No bug is created.
  3. Search for the candidate title QA-<run-ID>-missing-title.
    - expect: No bug matches the candidate title. Do not use absolute row counts and do not delete any existing record.

#### 1.9. Block save when Owner is blank

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter a unique candidate title, select a severity, enter a non-empty description, and clear the prefilled Owner textbox completely.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox (empty), Description textarea, Cancel, and Save are visible.
    - expect: The entered Title, Severity, and Description are preserved; no alert is shown before Save.
  2. Click Save.
    - expect: The dialog stays open; heading, Close X, all four field labels and controls, Cancel, and Save remain visible and enabled.
    - expect: Owner remains empty and other entered values remain unchanged.
    - expect: The alert says “Owner is required.”; no other field is reported missing.
    - expect: No bug is created.
  3. Search for the unique candidate title.
    - expect: No matching bug is found; no existing data is changed.

#### 1.10. Block save when Description is blank

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter a unique candidate title, select HIGH, enter a non-empty owner, and leave Description empty.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, empty Description textarea, Cancel, and Save are visible.
    - expect: Title, HIGH, and Owner retain their values; there is no alert before Save.
  2. Click Save.
    - expect: The dialog remains open with all labels, fields, Close X, Cancel, and Save visible and enabled.
    - expect: The Description remains empty; the other values remain unchanged.
    - expect: The alert says “Description is required.” and no other field is reported missing.
    - expect: No bug is created.
  3. Search for the unique candidate title.
    - expect: No matching bug is found; do not assert a total board row count.

#### 1.11. Check the required Severity field and the absence of a blank choice

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug and inspect the Severity dropdown using the mouse and keyboard only.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible.
    - expect: The only available choices are HIGH, MID, and LOW; MID is selected by default and the field cannot be cleared through the visible dropdown controls.
    - expect: The other fields have their normal initial values and the alert is absent.
  2. If the visible control offers a blank choice in the tested browser, choose it, fill valid unique Title, Owner, and Description values, then Save. If it offers no blank choice (as currently observed), do not inject invalid state or use developer tools; close with Cancel.
    - expect: When a blank choice is genuinely available, the dialog remains open with all controls visible and the alert says “Severity is required.”; entered values are preserved and no bug is created.
    - expect: When the UI offers only HIGH/MID/LOW, record that a blank severity cannot be produced through supported UI actions; the field remains selected and no save is performed.
    - expect: Cancel closes the dialog and all its controls; searching the unique candidate title returns no match.

#### 1.12. Show all errors when multiple required text fields are blank

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter a unique candidate title and description, then clear Title, Owner, and Description so all three are empty. Leave the default MID severity selected.
    - expect: The Create bug heading, Close X, empty Title textbox, MID Severity dropdown, empty Owner textbox, empty Description textarea, Cancel, and Save are visible.
    - expect: No alert is shown until Save is attempted.
  2. Click Save.
    - expect: The dialog remains open with its heading, Close X, all field labels and controls, Cancel, and Save visible and enabled.
    - expect: Title, Owner, and Description remain empty; Severity remains MID.
    - expect: The alert lists “Title is required.”, “Owner is required.”, and “Description is required.”; it does not report Severity as missing.
    - expect: No bug is created.
  3. Search for the unique candidate title entered before clearing Title.
    - expect: No bug matches the candidate title. No existing records are modified or removed.

#### 1.13. Reject whitespace-only required text values

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Type a unique candidate title, then replace Title with spaces only. Replace the prefilled Owner with spaces only, enter spaces/newlines only in Description, and leave MID selected.
    - expect: The Create bug heading, Close X, Title textbox, MID Severity dropdown, Owner textbox, Description textarea, Cancel, and Save remain visible.
    - expect: The three text controls contain only whitespace; no alert is shown before submission.
  2. Click Save.
    - expect: The dialog remains open with every field, Close X, Cancel, and Save visible and enabled.
    - expect: Whitespace-only Title, Owner, and Description remain in their controls; MID remains selected.
    - expect: The alert lists “Title is required.”, “Owner is required.”, and “Description is required.” because whitespace is treated as blank.
    - expect: No bug is created.
  3. Search for the unique candidate title that was replaced with whitespace.
    - expect: No matching bug is found. Do not delete existing records.

#### 1.14. Cancel closes the dialog without creating a bug

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter unique title QA-<run-ID>-cancel, choose a severity, and enter an owner and description.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible with the entered values.
    - expect: No validation alert is present; both action buttons are enabled.
  2. Click Cancel.
    - expect: The dialog and every dialog element (heading, X, labels, fields, alert, Cancel, Save) are gone; the board remains open.
  3. Search for QA-<run-ID>-cancel.
    - expect: No bug matches the unique title; the candidate was not saved.

#### 1.15. Close X dismisses the dialog without creating a bug

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter unique title QA-<run-ID>-close-x, choose a severity, and enter an owner and description.
    - expect: The Create bug heading, accessible Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible with entered values.
    - expect: No validation alert is present.
  2. Click the X button in the upper-right corner (accessible name Close).
    - expect: The dialog, heading, X, all field labels and controls, alert, Cancel, and Save are no longer visible; the board remains open.
  3. Search for QA-<run-ID>-close-x.
    - expect: No bug matches the unique title; no record was created.

#### 1.16. Escape dismisses the dialog without creating a bug

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter unique title QA-<run-ID>-escape, choose a severity, and enter an owner and description.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible with the entered values.
    - expect: No validation alert is present.
  2. Press Escape while the dialog is open.
    - expect: The dialog and all dialog elements (heading, X, field labels and controls, alert, Cancel, Save) disappear; the board remains open.
  3. Search for QA-<run-ID>-escape.
    - expect: No bug matches the unique title; no bug was saved.

#### 1.17. Clicking the backdrop keeps the dialog and entered data

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug. Enter unique title QA-<run-ID>-backdrop and non-empty Description; keep the other fields valid.
    - expect: The Create bug heading, Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save are visible with entered values.
    - expect: No alert is visible.
  2. Click the dimmed backdrop outside the white dialog panel, not a control inside the dialog.
    - expect: The Create bug dialog stays open with its heading, Close X, all four fields, Cancel, and Save visible.
    - expect: Title, Severity, Owner, and Description preserve their exact entered values; no validation alert appears.
    - expect: No bug is created by the backdrop click.
  3. Click Cancel and search for QA-<run-ID>-backdrop.
    - expect: After Cancel, the dialog and all its controls are gone.
    - expect: The unique candidate title has no search match.

#### 1.18. Reopening after dismissal resets the form to its defaults

**File:** `Manual QA only — do not automate`

**Steps:**
  1. Open New Bug, enter unique candidate title QA-<run-ID>-reset, change Severity to LOW, change Owner, enter Description, then close with Cancel.
    - expect: Before closing, all dialog elements are visible with those entered values and no alert.
    - expect: After Cancel, the dialog and all its controls disappear.
  2. Open New Bug again without reloading the board.
    - expect: A fresh Create bug dialog appears with Close X, Title textbox, Severity dropdown, Owner textbox, Description textarea, Cancel, and Save all visible.
    - expect: Title and Description are empty; Severity is reset to MID; Owner is reset to the current signed-in user.
    - expect: No stale validation alert or prior form values are present.
  3. Cancel and search for QA-<run-ID>-reset.
    - expect: The dialog and all controls are gone.
    - expect: No bug matches the candidate title; neither dismissal created a record.
