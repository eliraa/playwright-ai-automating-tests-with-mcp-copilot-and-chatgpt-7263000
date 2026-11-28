# Known Bugs

## BUG-001: Search for "login" does not match "Issue with log-in"

**Feature:** 11 – Search board (`specs/features/11-search-board.md`)
**Failing test:** `tests-vibed/11-search-normalization.spec.ts` – "search normalizes case, whitespace, and punctuation @11-search-board AC3"
**Status:** Open (app bug; test is correct and left unchanged)

### Steps to reproduce

1. Log in and open the board.
2. Make sure bugs titled "Login fails" and "Issue with log-in" exist.
3. Type `login` in the "Search bugs by title" field.

### Expected

Both "Login fails" and "Issue with log-in" are shown. The spec says so in the Examples section (line 26) and in the AC3 scenario ("Search matching is case insensitive and normalizes whitespace and punctuation").

### Actual

Only "Login fails" is shown. "Issue with log-in" is filtered out.

### Root cause

`normalizeForSearch` in `frontend/src/BoardPage.tsx:42-46` replaces every punctuation character with a space:

```ts
const noPunctuation = lower.replace(/\p{P}/gu, " ");
```

"Issue with log-in" becomes "issue with log in", which does not contain the query "login". The doc comment on line 40 states the intended behavior ("login" matches "Issue with log-in"), but the code does not implement it.

### Notes

- Replacing punctuation with an empty string would make "log-in" match "login", but "log in" would then no longer match "log-in". The spec does not say whether that second case must work, so the fix should be decided against the spec.
- The test fails deterministically, including with `--workers=1`. It is not a flaky or shared-state failure.
