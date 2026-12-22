# Setup fields

One document shape for `CreateProject`, `UpdateProjectSetup` and `SaveTemplate`. Unknown fields are refused.

```json
{
  "marketplaces": ["team-tools"],
  "plugins": [{"marketplace": "team-tools", "plugin": "reports"}],
  "env": {"REPORT_REGION": "eu"},
  "defaultMode": "workspace-agent",
  "defaultModel": "<model id>"
}
```

## Any setup

| Field | Value |
|---|---|
| `marketplaces` | List of marketplace aliases. Empty means every marketplace the user may use (on an outpost: none) |
| `plugins` | List of `{marketplace, plugin}`. `null` means every plugin of the ticked marketplaces |
| `toolDefaults` | `{loaded, pinned}`: tool lines loaded at the start, and kept loaded |
| `env` | Name to text. Plain settings only, never secrets. The user's own names can be added; names the template holds cannot be replaced |
| `image` | Sandbox image name, or `null` |
| `workingDir` | Folder agents start in and may write to, or `null` |
| `approvals` | `{on, reviewerPrompt}` |
| `superAgentRead` | Whether the Super Agent may read this project |
| `defaultMode`, `defaultModel` | What a new chat starts with |

## Templates only

| Field | Value |
|---|---|
| `instructions` | Text added to the agent's instructions in every chat (at most 32,000 characters) |
| `starterFiles` | Up to 16 `{path, text}`, 256 KiB together. Written once, never over an existing file |
| `apps` | Mini Apps to copy in: `{marketplace, plugin, app}` |
| `allowedModes`, `allowedModels` | Only these can be used. Leave out for no limit. Modes must be built in or published by an admin |
| `membersMayPickDefaults` | Members may choose their own default inside the allowed lists |
| `needs` | What a group must be granted: `{hosts, sharedKeys}`. Checked by `TemplateNeeds` |
| `outpost` | An organization outpost. Used when a project is created, never moved later |

Template env and a member's own env may each hold 128 names and 64 KiB.

A default must be in its allowed list when that list is set.
