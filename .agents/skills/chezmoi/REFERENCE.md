# Chezmoi Template Reference

## Source state file naming

chezmoi uses special prefixes and suffixes in source state filenames:

| Prefix/Suffix | Meaning                          | Example                  |
| ------------- | -------------------------------- | ------------------------ |
| `dot_`        | Replaced with `.`                | `dot_bashrc` → `.bashrc` |
| `private_`    | File has mode 600                | `private_dot_ssh/config` |
| `executable_` | File has mode 700                | `executable_script.sh`   |
| `symlink_`    | Create a symlink instead of file | `symlink_dotfile`        |
| `.tmpl`       | File is a Go template            | `dot_bashrc.tmpl`        |

Prefixes are combinable: `private_dot_ssh.tmpl`

## Template variables

Access with `.chezmoi.<variable>` in templates. Full list: `chezmoi data`

| Variable                       | Type   | Description                                     |
| ------------------------------ | ------ | ----------------------------------------------- |
| `.chezmoi.os`                  | string | Operating system (`linux`, `darwin`, `windows`) |
| `.chezmoi.osRelease.id`        | string | OS release ID (e.g., `ubuntu`, `arch`)          |
| `.chezmoi.osRelease.versionID` | string | OS version                                      |
| `.chezmoi.arch`                | string | Architecture (`amd64`, `arm64`)                 |
| `.chezmoi.hostname`            | string | Machine hostname                                |
| `.chezmoi.username`            | string | Current username                                |
| `.chezmoi.homeDir`             | string | Home directory path                             |
| `.chezmoi.sourceDir`           | string | Source state directory                          |
| `.chezmoi.kernel.version`      | string | Kernel version                                  |
| `.chezmoi.kernel.name`         | string | Kernel name                                     |

## Template functions

### Conditionals

```
{{ if eq .chezmoi.os "darwin" }}macOS-specific{{ end }}
{{ if eq .chezmoi.os "linux" }}linux-specific{{ end }}
{{ if eq .chezmoi.hostname "work" }}work-specific{{ end }}
```

### Variable definition

```
{{ $rustup := lookPath "rustup" }}
{{ if $rustup }}...{{ end }}
```

### String operations

```
{{ .chezmoi.homeDir }}/path      # Home directory interpolation
{{ replace .chezmoi.hostname "old" "new" }}  # String replace
{{ lower .chezmoi.os }}           # Lowercase
```

### External data sources

**1Password:**

```
{{ onepassword "item-uuid" }}
{{ onepasswordDocument "item-uuid" }}
{{ onepasswordDetails "field-label" "item-uuid" }}
```

**Bitwarden:**

```
{{ bitwarden "item-id" }}
{{ bitwardenFields "field-name" "item-id" }}
```

**KeePassXC:**

```
{{ keepassxc "entry-uuid" }}
```

**Vault:**

```
{{ vault "secret/path" "key" }}
```

**Pass:**

```
{{ pass "path/to/secret" }}
```

**AWS Secrets Manager:**

```
{{ awssecret "secret-id" "json-key" }}
```

**Gopass:**

```
{{ gopass "path/to/secret" }}
```

### Executing commands

```
{{ lookPath "command" }}           # Check if command is in PATH
{{ output "command" "arg1" "arg2" }}  # Run command, capture output
{{ stat "path" }}                   # Check file existence/mode
```

### File inclusion

```
{{ joinPath .chezmoi.sourceDir "partials" "snippet" | include }}
```

### External files

```
{{ fromYaml "file.yaml" }}
{{ fromToml "file.toml" }}
```

## Common patterns

### OS-specific config blocks

```
{{ if eq .chezmoi.os "darwin" }}
export PATH="/opt/homebrew/bin:$PATH"
{{ else if eq .chezmoi.os "linux" }}
export PATH="/usr/local/bin:$PATH"
{{ end }}
```

### Host-specific includes

```
{{- if eq .chezmoi.hostname "work" -}}
{{ include "work-config.sh" }}
{{- end -}}
```

### Conditional feature based on tool presence

```
{{ if lookPath "docker" }}
alias d='docker'
{{ end }}
```

### Template data from external files

Create `chezmoi/data.toml` in the source directory:

```toml
[git]
name = "Your Name"
email = "you@example.com"
```

Use in templates:

```
git config user.name {{ .git.name }}
```
