# AGENTS.md

## Project Overview

This is an AI-driven project using [opencode](https://opencode.ai). The codebase is developed collaboratively between humans and AI agents.

## Coding Conventions

- Run the formatter before committing: `dprint fmt`
- Run linting/type-checking before committing if applicable
- Never commit secrets, credentials, or `.env` files
- Write clear, conventional commit messages
- Keep changes small and focused — one logical change per commit

## Architecture

- This project uses `dprint` for code formatting (configured in `dprint.json`)
- Opencode plugins in `.opencode/plugins/` provide safety guards:
  - **git-guard**: Blocks destructive git operations (push, merge, rebase)
  - **sensitive-file-protection**: Prevents reading `.env`, `.pem`, `.key`, and credential files
- Agent skills are in `.agents/skills/` — these provide specialized workflows on demand
- The `skills-lock.json` pins skill versions for reproducibility

## Git Workflow

- Use `git add` and `git commit` locally — these are allowed
- `git push`, `git merge`, and `git rebase` are blocked by the git-guard plugin
- Push to remote only through your regular terminal, not through opencode
- Always pull before starting new work to avoid conflicts

## Skills

Available skills can be invoked with `/skill <name>`:

- `design-an-interface` — Generate multiple interface designs for a module
- `grill-me` — Stress-test a plan or design through relentless questioning
- `improve-codebase-architecture` — Find architectural improvements
- `tdd` — Test-driven development with red-green-refactor
- `write-a-prd` — Create a product requirements document
- `prd-to-plan` — Break a PRD into a phased implementation plan
- `prd-to-issues` — Break a PRD into grabbable GitHub issues
- `triage-issue` — Triage a bug and create a GitHub issue with a fix plan
- `request-refactor-plan` — Plan a refactor with tiny commits
- `migrate-to-shoehorn` — Migrate `as` type assertions to @total-typescript/shoehorn
- `write-a-skill` — Create new agent skills

## Important Rules

- Do not modify `.opencode/` configuration files unless explicitly asked
- Do not remove or bypass the safety plugins
- When creating new files, follow existing naming patterns in the project
- Run `dprint fmt` after making changes to ensure consistent formatting
