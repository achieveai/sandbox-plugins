---
name: github
description: >-
  Choose GitHub authentication before HTTPS clone, fetch, push, gh, GitHub API
  calls or GitHub package downloads. Check local or AgentOS eligibility first.
  Keep managed Git separate from any authorized login probe.
argument-hint: "[optional: a repo URL to warm, e.g. https://github.com/OWNER/REPO.git]"
allowed-tools: Bash Read
user-invocable: true
shell: bash
---

# GitHub authentication

Follow **sandbox-auth:egress-auth → Choose the route before any probe**.
On supported Outposts check EgressDescribe for the actual operation first.
If local is selected, use the CLI's existing sign-in and skip the rest of
this skill. Continue below only for an allowed managed route.

## When the shell offers egress

For managed Git, send **one plain Git command** with its own `egress`.
Use the exact HTTPS URL or a matching named remote. Check push URLs separately.
For example, after discovering `git.fetch` for the repository, use

```json
{"command":"git clone https://github.com/acme/demo.git","egress":{"auth":"agentos","url":"https://github.com/acme/demo.git","action":"git.fetch"}}
```

Do not wrap Git in Python, chain commands or add proxy or TLS flags.
Follow **sandbox-auth:egress-auth** for supported verbs and submodules.
Never replay a push after an uncertain result.

## Separate managed probe, if needed

A probe is a **different operation**. When the shell offers egress, check
`EgressDescribe` for the probe's own `GET` and clean URL first. Only if
`agentos.allowed`, use the same GET target with `auth=agentos` on the helper
call. For Git, describe the path ending in `/info/refs`. Keep the service
query only in the real probe. Use the **probe-only** procedure in
**sandbox-auth:egress-auth** and relay any `[HITL_REQUIRED]` prompt verbatim.

## Which surface to warm

GitHub has two independently-authenticated surfaces — pick by what the user will do next:

- **REST/API work** (`gh api`, HTTP clients) → probe `https://api.github.com/user`
  (or `https://api.github.com/` for an unauthenticated-but-reachable check).
- **Git fetch or clone** → probe the repository's `/info/refs?service=git-upload-pack`.
- **Git push** → probe the actual push repository's `/info/refs?service=git-receive-pack`
  with the probe-only procedure. The wrapper's `--git-url` probes fetch access only.

## Legacy warm-then-run only

Use this wrapper only on managed shells **without** the `egress` option.
Follow the session's login instructions. If both the probe and command
are permitted, the wrapper can warm the cache and clone. Use `--no-api` for a repository-only
probe so the wrapper does not also contact `api.github.com`.

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/warm-github-auth.py" \
  --no-api --git-url "$ARGUMENTS" -- git clone "$ARGUMENTS"
```

Report the probe result using the **sandbox-auth:egress-auth** exit codes.
A successful login does not grant access to other operations.
