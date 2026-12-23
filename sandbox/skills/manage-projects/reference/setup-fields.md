# Setup fields

`null` clears a field. Inside `env` and `starterFiles`, `null` keeps the stored value.
A field that is an object with fixed parts (`toolDefaults`, `approvals`, `needs`) is replaced whole: a part you leave out is cleared.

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
| `plugins` | List of `{marketplace, plugin}`. `null` means every plugin of the ticked marketplaces, `[]` means none. With a list, a newly added marketplace brings no plugin until you add it here |
| `toolDefaults` | `{loaded, pinned}`: tool lines loaded at the start, and kept loaded |
| `env` | Name to text. Plain settings only, never secrets. The user's own names can be added; names the template holds cannot be replaced |
| `image` | Sandbox image name, or `null` |
| `workingDir` | Folder agents start in and may write to, or `null` |
| `approvals` | `{on, reviewerPrompt}`. The prompt is at most 8,000 characters |
| `superAgentRead` | Whether the Super Agent may find, read and control this project. `false` hides it, and the project tools then refuse it in every chat outside the project |
| `defaultMode`, `defaultModel` | What a new chat starts with |
| `instructions` | Text for the agent in every chat (at most 32,000 characters). Not for a member's additions at level `addOnly` |
| `outpost` | The machine it runs on. Only when a project is created, never moved later. A template can use only an organization outpost |

## Templates only

| Field | Value |
|---|---|
| `starterFiles` | Up to 16 `{path, text}`, 256 KiB together. Written once, never over an existing file. They come back with a `size` and `text: null`: send only `path` and `text`. A path is short and relative, has no part that starts with a dot, and is not under `mini-web-apps/` |
| `apps` | Up to 16 Mini Apps to copy in: `{marketplace, plugin, app}`. Not with a `workingDir`, and not on an outpost |
| `allowedModes`, `allowedModels` | Only these can be used, 1 to 50 each. Leave out for no limit. Modes must be built in or published by an admin, and not the Mini Web App Builder alone |
| `membersMayPickDefaults` | Members may choose their own default inside the allowed lists |
| `needs` | What a group must be granted: `{hosts, sharedKeys}`, at most 50 each. Checked by `TemplateNeeds` |

Template env and a member's own env may each hold 128 names and 64 KiB.

A default must be in its allowed list when that list is set.
