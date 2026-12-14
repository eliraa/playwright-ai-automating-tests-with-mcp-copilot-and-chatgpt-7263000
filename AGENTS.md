# Course Git Workflow: Section/Clip Branches

Permanent instructions for the "Playwright with AI Agents" course. Apply these rules throughout the course.

## Branch naming

- When the user gives a section number and a clip number, create and switch to a matching Git branch.
- Naming convention: `SS_CC`, where `SS` is the two-digit section number and `CC` is the two-digit clip number.
  - "Section 1, Clip 1" → `01_01`
  - "Section 2, Clip 3" → `02_03`

## Procedure

1. **Check state first.** Run `git status` and `git branch --show-current` before switching. Make sure previous lesson changes are safely preserved.
2. **Uncommitted changes:** ask the user before committing them. Never commit on their behalf without asking.
3. **Branch exists:** switch to it (`git switch SS_CC`). Do not create a duplicate.
4. **Branch does not exist:** create it from the current lesson branch (`git switch -c SS_CC`) so previous progress is retained.
5. **Confirm** the active branch (`git branch --show-current`) and wait for the user's next instructions.

## Safety rules

- Never overwrite or discard existing changes (no `reset --hard`, `checkout --`, `clean -f`, forced switches, or stash drops without explicit approval).
- Do not automatically merge branches into `main`.
- Do not automatically push branches to GitHub unless the user explicitly requests it.
