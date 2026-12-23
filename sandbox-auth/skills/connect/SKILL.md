---
name: connect
description: >-
  Check sign-in options for a third-party API or registry without a dedicated
  skill. Use before network calls and managed login probes. For GitHub, Azure
  DevOps and Microsoft Graph use the corresponding sandbox-auth skill.
argument-hint: <probe URL, e.g. "https://api.github.com/user">
allowed-tools: Bash Read
user-invocable: true
shell: bash
---

# Connect — generic sandbox auth setup

Follow **sandbox-auth:egress-auth → Choose the route before any probe**.
On supported Outposts check EgressDescribe for the actual operation first.
If local is selected, use the CLI's existing sign-in and skip the rest of
this skill. Continue below only for an allowed managed route.

## Managed sign-in

This skill is a **thin wrapper**. It only picks the probe URL and reports the result. All
handshake mechanics — the wire contract, polling through `auth_pending`, the human-in-the-loop
login relay, token injection, and exit-code handling — live in the **`sandbox-auth:egress-auth`**
skill. **Do not reimplement them here.**

## Process

1. **Get the probe URL** from `$ARGUMENTS`. It must be an HTTPS endpoint on the target service
   that returns **2xx when authenticated**. If missing or not HTTPS, ask the user for one.
   Good probes:
   - GitHub: `https://api.github.com/user`
   - Slack: `https://slack.com/api/auth.test`
   - Salesforce: `https://login.salesforce.com/services/oauth2/userinfo`
   - OpenAI: `https://api.openai.com/v1/models`
   - Any service: a lightweight authenticated `GET`.

2. **Tell the user** you're setting up auth for the target host and that a browser/device-code
   login may be required, which you'll relay and wait for.

3. **Use `sandbox-auth:egress-auth`** — follow its **"set up auth for a probe URL"** procedure
   with `PROBE_URL = $ARGUMENTS`. That skill runs the probe engine
   (`${CLAUDE_PLUGIN_ROOT}/scripts/sandbox-auth-fetch.py`), polls internally, and relays any
   `[HITL_REQUIRED]` login prompt. **Do not write your own retry loop.**

4. **Report** the SUCCESS / FAILED / TIMEOUT verdict exactly as the `egress-auth` exit-code table
   defines. On SUCCESS, the user may make API calls to the host; the token is cached for the session.

## Rules (the rest are owned by `sandbox-auth:egress-auth`)

- **Never call the target API before SUCCESS.** **Never bypass the proxy** or disable CA verification.
- On **FAILED (denied)**, the service is not permitted by the egress policy — ask the user to add it
  to the scenario's `egressPolicy.services` rather than retrying.
- One auth per host per session — do not re-run before every request.
