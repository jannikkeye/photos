# project-starter

A base setup for AI-driven projects built with [opencode](https://opencode.ai).

## What's included

### Configuration

- **`opencode.json`** — OpenCode project config (formatter, permissions, commands, agents)
- **`tui.json`** — TUI-specific settings (keybinds, themes, diff display)
- **`dprint.json`** — Code formatter config for TypeScript, JSON, Markdown, TOML, Dockerfile, CSS, YAML, and HTML
- **`.editorconfig`** — Baseline editor consistency across languages and IDEs
- **`.gitignore`** — Polyglot-aware ignores (Node, Python, Go, Rust, etc.)

### Safety plugins

Located in `.opencode/plugins/`:

- **git-guard** — Blocks destructive git operations (`push`, `merge`, `rebase`) while allowing `add` and `commit`
- **sensitive-file-protection** — Prevents reading `.env`, `.pem`, `.key`, and credential files

### Agent skills

Located in `.agents/skills/` with versions pinned in `skills-lock.json`:

| Skill                           | Purpose                                                     |
| ------------------------------- | ----------------------------------------------------------- |
| `design-an-interface`           | Generate multiple interface designs for a module            |
| `grill-me`                      | Stress-test a plan or design through relentless questioning |
| `improve-codebase-architecture` | Find architectural improvements                             |
| `tdd`                           | Test-driven development with red-green-refactor             |
| `write-a-prd`                   | Create a product requirements document                      |
| `prd-to-plan`                   | Break a PRD into a phased implementation plan               |
| `prd-to-issues`                 | Break a PRD into grabbable GitHub issues                    |
| `triage-issue`                  | Triage a bug and create a GitHub issue with a fix plan      |
| `request-refactor-plan`         | Plan a refactor with tiny commits                           |
| `migrate-to-shoehorn`           | Migrate `as` type assertions to @total-typescript/shoehorn  |
| `write-a-skill`                 | Create new agent skills                                     |

## Getting started

### Prerequisites

- [opencode](https://opencode.ai) installed
- [dprint](https://dprint.dev) installed (`curl -fsSL https://dprint.dev/install.sh | sh`)
- An LLM provider API key (Anthropic, OpenAI, etc.)

### Use this template

1. Clone or copy this repo
2. Run `opencode` in the project directory
3. Start building

### Formatting

Run the formatter before committing:

```sh
dprint fmt
```

### Git workflow

- `git add` and `git commit` are allowed
- `git push`, `git merge`, and `git rebase` are blocked by the git-guard plugin
- Push to remote from your regular terminal

## Customization

### Add a provider

Edit `opencode.json` and add your API key:

```json
{
  "provider": {
    "anthropic": {
      "options": {
        "apiKey": "{env:ANTHROPIC_API_KEY}"
      }
    }
  }
}
```

### Add custom commands

Define commands in `opencode.json` under the `command` key:

```json
{
  "command": {
    "lint": {
      "template": "Run the linter and fix any issues found.",
      "description": "Run linter"
    }
  }
}
```

### Add/remove skills

Skills are managed via `skills-lock.json`. Add new skills from the [mattpocock/skills](https://github.com/mattpocock/skills) registry or create your own in `.agents/skills/`.

### Modify safety plugins

Edit the files in `.opencode/plugins/` to adjust which git commands or file types are blocked.
