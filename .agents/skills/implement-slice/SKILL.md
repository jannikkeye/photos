---
name: implement-slice
description: Execute the current PRD phase by reading the plan, identifying the next unfinished slice, and implementing it end-to-end using TDD. Use when user says "continue", "next slice", "implement phase", or asks to work on the PRD plan.
---

# Implement PRD Slice

Execute the next unfinished phase from the implementation plan using vertical tracer-bullet TDD.

## Workflow

### 1. Read the plan

- Fetch the PRD and implementation plan from GitHub Issues (look for open issues with the PRD and phase labels)
- Use `gh issue list` and `gh issue view` to find and read the plan
- Identify the next phase with unresolved acceptance criteria
- If all phases are done, stop and report completion

### 2. Assess current state

- Check existing routes, components, API functions, and DB schema
- Identify what already exists vs. what each acceptance criterion requires
- If a phase is already complete (all criteria met), mark it and move to the next

### 3. Implement with TDD

For each acceptance criterion in the phase:

- **RED**: Write one test that verifies the criterion's behavior
- **GREEN**: Write minimal code to make the test pass
- **REFACTOR**: Clean up while keeping tests green

Use vertical tracer bullets — one test → one implementation → repeat. Do NOT write all tests first then all code.

### 4. Run validation

After implementing all criteria for the phase:

- [ ] `pnpm test` — all tests pass
- [ ] `pnpm exec tsc --noEmit` — type check passes
- [ ] `pnpm fmt` — formatter runs clean

### 5. Commit and push

- Commit with a message referencing the phase (e.g. `feat: phase 2 — image upload + processing`)
- Push to remote
- Close the corresponding GitHub issue for this phase

### 6. Update plan

Update the corresponding GitHub issue to check off acceptance criteria that are now satisfied.

## Conventions

- German UI text (labels, buttons, messages)
- Brutalist aesthetic with CSS Custom Properties
- Server functions via `createServerFn` from `@tanstack/react-start`
- DB queries via Drizzle ORM (`src/lib/db/`)
- Image processing via `src/lib/image-processing.ts`
- Server API logic in `src/lib/api/`
- Routes in `src/routes/` following TanStack Router file conventions
- Run `pnpm fmt` before committing (uses dprint)

## Checklist per slice

```
[ ] Plan read and next phase identified
[ ] Current state assessed (existing code reviewed)
[ ] Each criterion: RED → GREEN → REFACTOR cycle
[ ] All phase tests pass
[ ] Type check passes
[ ] Formatter runs clean
[ ] Committed, pushed, and GitHub issue closed
[ ] Plan checklist updated
```
