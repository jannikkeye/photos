---
name: chezmoi
description: Manage dotfiles and config files with chezmoi, including editing, adding, templating, secrets, and applying changes. Use when working with dotfiles, chezmoi, config management, or when user mentions managing personal config files.
---

# Chezmoi

## Quick start

```bash
chezmoi edit ~/.bashrc        # Edit a dotfile in the source state
chezmoi diff                  # Preview pending changes
chezmoi apply                 # Apply changes to destination
chezmoi add ~/.newconfig      # Add a new file to chezmoi
```

## Workflows

### Editing dotfiles

1. Always use `chezmoi edit <file>` — this opens the **source state** file, not the live file
2. After editing, run `chezmoi diff` to review what will change
3. Apply with `chezmoi apply` if diff looks correct
4. If editing outside chezmoi, re-add with `chezmoi add --force <file>`

### Adding new files

1. Place the config file in its destination location first
2. Run `chezmoi add <path>` to bring it under chezmoi management
3. Verify with `chezmoi managed | grep <filename>`
4. Commit the change to the source repo: `chezmoi cd && git add -A && git commit`

### Reviewing and applying changes

1. `chezmoi diff` — see all pending changes before applying
2. `chezmoi apply --verbose` — apply all changes with output
3. `chezmoi apply --force` — apply even if destination has local modifications
4. For a single file: `chezmoi apply <target>`

### Managing secrets

- Use chezmoi's built-in secret managers: `chezmoi add --template <file>`
- Access secrets in templates: `{{ onepassword "item" }}`, `{{ bitwarden "item" }}`, `{{ keepassxc "entry" }}`
- Never hardcode secrets in source state files — always use template functions
- Mark secret files as templates so they don't leak in the source repo

### Templating

- See [REFERENCE.md](REFERENCE.md) for full template syntax and functions
- Common pattern: `{{ if eq .chezmoi.os "linux" }}...{{ end }}`
- Inspect available data: `chezmoi data`
- Test templates: `chezmoi execute-template < file.tmpl`
- Add as template: `chezmoi add --autotemplate <file>`

### Syncing across machines

1. `chezmoi git pull -- --rebase` — pull remote changes and reapply
2. `chezmoi apply` — apply any new changes
3. After local changes: `chezmoi cd && git push`

## Key commands

| Command             | Purpose                             |
| ------------------- | ----------------------------------- |
| `chezmoi init`      | Initialize chezmoi on a new machine |
| `chezmoi doctor`    | Check setup for issues              |
| `chezmoi managed`   | List managed files                  |
| `chezmoi unmanaged` | List unmanaged files                |
| `chezmoi purge`     | Remove chezmoi state                |
