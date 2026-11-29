# BuggyBoard End-to-End Test Plan

## Application Overview

Comprehensive browser test plan for BuggyBoard, a bug-tracking board with username/password login, an open/closed bug list, title search, sortable ID/severity/title/owner columns, and create/edit/delete workflows. Start every scenario in a fresh isolated browser/app state and use tests-vibed/seed.spec.ts to authenticate with the first account in users.json unless a scenario explicitly logs out or begins at /login. Do not rely on fixed seeded bug IDs or row counts. Tests that create data should use unique titles and clean up created records when the test framework does not provide isolated reset fixtures. Validate observable UI behavior, not implementation details.

## Test Scenarios

### 1. Authentication and session handling

**Seed:** `tests-vibed/seed.spec.ts`

#### 1.1. A valid first users.json account can log in

**File:** `tests-vibed/authentication/valid-login.spec.ts`

**Steps:**
  1. Starting state: use a fresh browser context and open /login; do not assume any existing session.
    - expect: The BuggyBoard login form displays Username and Password fields and a Login button.
  2. Read the first user from users.json, enter its username and password, and click Login.
    - expect: The app navigates to /board.
    - expect: The board header and Logout button are visible.

#### 1.2. Invalid credentials are rejected with an actionable message

**File:** `tests-vibed/authentication/invalid-login.spec.ts`

**Steps:**
  1. Starting state: run the seed to authenticate, then click Logout to return to /login.
    - expect: The login form is shown and the authenticated board is no longer visible.
  2. Enter a username and password that do not match an account, then click Login.
    - expect: The app remains on /login.
    - expect: An alert displays “Invalid username or password.”
    - expect: No authenticated board or Logout button is shown.

#### 1.3. Blank login fields are validated

**File:** `tests-vibed/authentication/empty-login.spec.ts`

**Steps:**
  1. Starting state: run the seed, then click Logout to open /login.
    - expect: The login form is available.
  2. Leave both Username and Password empty and click Login.
    - expect: The app remains on /login.
    - expect: An alert displays “Please enter your username and password.”

#### 1.4. Logout ends the session and protects the board route

**File:** `tests-vibed/authentication/logout.spec.ts`

**Steps:**
  1. Starting state: run the seed and confirm the authenticated board is open.
    - expect: The /board page shows the Logout button.
  2. Click Logout, then directly navigate to /board.
    - expect: Logout returns the browser to /login.
    - expect: The unauthenticated direct visit to /board redirects to or remains at /login.
    - expect: Board controls and bug rows are not accessible until a valid login.

### 2. Bug board browsing and discovery

**Seed:** `tests-vibed/seed.spec.ts`

#### 2.1. The board shows bug fields and defaults to open bugs

**File:** `tests-vibed/board/list-and-default-state.spec.ts`

**Steps:**
  1. Starting state: run the seed and open the board with a fresh test data state.
    - expect: The board shows a Bugs table with ID, Severity, Title, and Owner columns.
    - expect: Open and Closed state filters are available.
    - expect: Open is the initially selected state filter.
    - expect: The New Bug, search, and Logout controls are visible.
  2. Inspect the initial rows without relying on fixed IDs or a fixed row count.
    - expect: Each listed bug exposes ID, severity, title, and owner values.
    - expect: The default severity sort indicator/order is visible and consistent with the displayed rows.

#### 2.2. Search filters bugs by title and Clear search restores the list

**File:** `tests-vibed/board/search-and-clear.spec.ts`

**Steps:**
  1. Starting state: run the seed. Create a uniquely titled bug with a valid description and severity, and save it.
    - expect: The creation dialog closes and the new bug appears in the open-bugs list.
  2. Enter a distinctive substring from the new bug title into Search bugs by title.
    - expect: The result list includes the matching bug and excludes rows whose titles do not match the query.
  3. Click Clear search.
    - expect: The search field is cleared, the Clear search control disappears, and the unfiltered open-bugs list returns, including the created bug.

#### 2.3. A search with no matching title shows an empty-results message

**File:** `tests-vibed/board/search-no-results.spec.ts`

**Steps:**
  1. Starting state: run the seed and open the board.
    - expect: The board and title search are visible.
  2. Enter a unique title fragment that does not occur in any bug title.
    - expect: No bug rows are shown.
    - expect: The table displays “No bugs matched.”
    - expect: A Clear search control is available to recover the full list.

#### 2.4. Open and Closed filters reflect bug state changes

**File:** `tests-vibed/board/state-filters.spec.ts`

**Steps:**
  1. Starting state: run the seed. Create a uniquely titled bug and save it with a valid description; leave its state Open.
    - expect: The new bug appears in the Open list.
  2. Open the created bug, change State to Closed, save, and select the Closed filter.
    - expect: The created bug appears in the Closed list.
    - expect: The Closed filter is selected.
  3. Select the Open filter and then return to Closed.
    - expect: The closed bug is absent from the Open results and visible again in Closed results.
    - expect: Switching filters does not change the bug's saved state.

#### 2.5. Sortable column headers toggle sort direction

**File:** `tests-vibed/board/sorting.spec.ts`

**Steps:**
  1. Starting state: run the seed and open the board with at least two visible bugs.
    - expect: The table headers ID, Severity, Title, and Owner are interactive sort controls.
  2. Click Title once and inspect the indicator and row order; click Title again.
    - expect: The active sort indicator appears on Title and the rows are ordered by title.
    - expect: A second click reverses the sort direction and updates the indicator/order.
  3. Click ID, Severity, and Owner in turn.
    - expect: Each selected header becomes the active sort column and its rows are ordered by that field.
    - expect: Only one active sort direction indicator is displayed at a time.

### 3. Bug lifecycle and validation

**Seed:** `tests-vibed/seed.spec.ts`

#### 3.1. A bug can be created with title, severity, owner, and description

**File:** `tests-vibed/bugs/create-valid.spec.ts`

**Steps:**
  1. Starting state: run the seed and open the board.
    - expect: New Bug is available.
  2. Click New Bug, enter a unique Title and a non-empty Description, select a Severity option (HIGH, MID, or LOW), retain or enter an Owner, then click Save.
    - expect: The Create bug dialog closes after a successful save.
    - expect: The new bug appears in the open list with its chosen severity, title, and owner.
    - expect: Opening the new row shows the saved description and values.

#### 3.2. Creating a bug requires both title and description

**File:** `tests-vibed/bugs/create-required-fields.spec.ts`

**Steps:**
  1. Starting state: run the seed and open the Create bug dialog using New Bug.
    - expect: The dialog includes Title, Severity, Owner, Description, Cancel, and Save controls.
  2. Leave Title and Description blank and click Save.
    - expect: The dialog remains open and displays “Title is required.” and “Description is required.”
    - expect: No new bug is added to the list.
  3. Enter a title but leave Description blank and click Save again.
    - expect: The missing-description validation remains visible and the invalid record is not saved.
  4. Cancel the dialog.
    - expect: The dialog closes without creating a bug or changing the board list.

#### 3.3. An existing bug can be edited and changes persist

**File:** `tests-vibed/bugs/edit-bug.spec.ts`

**Steps:**
  1. Starting state: run the seed. Create a uniquely titled bug with a valid description, then open its row.
    - expect: The Edit bug dialog identifies the selected bug and exposes ID, Title, Severity, State, Owner, and Description fields.
    - expect: Save is disabled before any changes are made.
  2. Change the title, severity, owner, and description to distinct valid values, then click Save.
    - expect: The edit dialog closes.
    - expect: The board row reflects the changed title, severity, and owner.
    - expect: Reopening the bug shows all edited values, including the description.

#### 3.4. A bug can be deleted from its edit dialog

**File:** `tests-vibed/bugs/delete-bug.spec.ts`

**Steps:**
  1. Starting state: run the seed. Create a uniquely titled bug with a valid description and save it.
    - expect: The new bug appears in the board list.
  2. Open only the bug created by this scenario and click Delete.
    - expect: The edit dialog closes and the selected bug is removed from the list without affecting other rows.
    - expect: Searching for the deleted unique title displays “No bugs matched.”
