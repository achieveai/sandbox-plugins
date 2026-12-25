# Sandbox Plugins Marketplace

A private Claude Code plugin marketplace, owned by `achieveai`, hosting plugins for working
inside sandboxed agent sessions.

## Installation

Add this marketplace to Claude Code:

```
/plugin marketplace add achieveai/sandbox-plugins
```

> **Private-repo prerequisite:** the `owner/repo` shorthand clones over **SSH by default**. Either
> load a GitHub SSH key in `ssh-agent`, or run `gh auth setup-git` once to register an HTTPS
> credential helper and set `CLAUDE_CODE_PLUGIN_PREFER_HTTPS=1` to clone over HTTPS instead. For
> more reliable background auto-updates against this private repo, also set
> `CLAUDE_CODE_PLUGIN_KEEP_MARKETPLACE_ON_FAILURE=1`. See the
> [private repositories docs](https://code.claude.com/docs/en/plugin-marketplaces#private-repositories)
> for details.

Then install a plugin from it:

```
/plugin install sandbox@sandbox-plugins-marketplace
/plugin install sandbox-auth@sandbox-plugins-marketplace
```

## Available Plugins

### sandbox (v1.1.0)

Workspace/runtime concerns for a sandboxed agent session: bootstrapping a workspace's memory and
scripts directories, maintaining task handoff state across a session, and script-based repeatable
workflows for the sandboxed agent itself. The `manage-projects` skill covers AgentWorkBench projects
and project templates. `sandbox` is about *operating inside* the sandbox.

### sandbox-auth (v2.1.1)

Egress-authentication concerns: the wire contract for authenticating outbound network calls from
inside a sandbox that sits behind a MITM egress-proxy + gateway auth-webhook. Covers the HTTP 511
`auth_pending` handshake, 403 deny handling, backoff polling, human-in-the-loop device-code relay,
transparent server-side token injection (the agent never holds tokens), warm-then-run, and a
portable Python probe engine, plus thin per-service skills (GitHub, Azure DevOps, Microsoft Graph,
generic connect) that reference the shared egress-auth mechanics with service-specific probe
URLs/scopes.

### azure-devops (v1.0.0)

CLI-native Azure DevOps workflows: work items, PR publish/babysit/tend, review-thread response,
and backlog triage. Every operation runs through a bundled `ado-cli.js`, spawned as a child
process — no MCP server, no PAT interface. Authenticates via `sandbox-auth:azure-devops`.

### mini-apps (v0.4.0)

Build AgentWorkBench Mini Web Apps that work with the chat. The `mini-app-sdk` skill wires the
AWB Mini App SDK (`/_awb/sdk.js`): labels so the user can point at parts of the app, a summary
and details the agent reads (`ReadMiniAppContext`), and commands the agent runs
(`RunMiniAppCommand`). Example app: `mini-apps/skills/mini-app-sdk/reference/deck-app.py`.

### agent-browser (v0.2.0)

Use the person's own browser well from an AgentWorkBench chat. The `browser-tabs` skill covers
reusing, opening and closing tabs, a tab the person gave with `@`, and which browser a page opens
in. The `browser-actions` skill covers reading, clicking and typing with few calls, the card that
asks the person first, a press whose outcome nobody knows, and finding out why a button fails.
The `side-panel` skill covers working beside the person in the tab they look at. `run-a-job` and
`learn-a-job` cover jobs that the person taught: running one, and turning a recording into one.
AgentWorkBench enforces the rules; the skills only hold the advice.

## Extensibility

**Sandbox is the expected runtime context for these plugins, not a naming taxonomy.** This
marketplace is expected to grow with plugins named for what they do — for example `email`,
`collaboration` — that happen to run inside a sandboxed agent session. `azure-devops` is one such
plugin, already present above, not merely hypothetical. Running in a sandbox is an
execution-environment fact, not an identity: a future plugin is never renamed or
prefixed `sandbox-` merely because it is expected to execute in one. The `sandbox` name is reserved
for the workspace/runtime plugin and `sandbox-auth` for the egress-authentication plugin; new,
domain-specific functionality belongs in its own, separately named plugin rather than being folded
into either of these.

## Repository Structure

```
sandbox-plugins/
├── .claude-plugin/
│   └── marketplace.json   # Marketplace catalog
├── sandbox/                # Workspace/runtime plugin
├── sandbox-auth/           # Egress-authentication plugin
├── azure-devops/           # CLI-native Azure DevOps plugin
├── mini-apps/              # AgentWorkBench Mini App SDK skill
├── agent-browser/          # Using the person's own browser from an AgentWorkBench chat
├── scratchpad/             # Research and development notes
└── README.md                # This file
```

## Ownership

This is a private repository under the `achieveai` GitHub organization. See the marketplace
`owner` field in `.claude-plugin/marketplace.json` for the maintainer of record.
