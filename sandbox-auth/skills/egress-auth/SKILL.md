---
name: egress-auth
description: >-
  Choose the sign-in for an outbound command on native developer Outposts, or use
  the gateway's managed authentication in restricted sandboxes. Use before Git,
  gh, az, npm, NuGet, pip and HTTP requests, including when local login fails or a
  user selects AgentOS. Handles per-operation EgressDescribe, 511 auth_pending,
  proxy denial, credential injection, probes and managed login.
allowed-tools:
  - Read
  - Bash
---

# Authenticating outbound network calls inside the sandbox

## Choose the route before any probe

Use the active tool schemas and session instructions. Only the operator can enable
`OUTPOST_COMMAND_AUTH=true` on an eligible native Gateway. Never set it in a shell
or change a grant, proxy, certificate store, or global Git setting.

1. If offered, call **EgressDescribe** for the intended operation. Pass the clean HTTPS
   URL including its path, without credentials, query, or fragment. Use `git.fetch` or
   `git.push` with the actual repository URL (the push remote may differ), or an
   advertised uppercase HTTP method. Check each destination separately, including
   different organizations on one host. The result describes eligibility only.
2. Only when Bash or PowerShell advertises **egress**, pass the same target and
   action with `auth` for that command. Stop on discovery failure. If the
   tool is missing, ask the user to enable `sandbox:EgressDescribe` in Manage Modes
   under Agent tools. Keep secrets out of messages and logs.
3. **Automatic** uses `auto`. Prefer local for both fetch and push when
   `local.allowed`, even if AgentOS is connected. No account prompt is needed.
   Use the CLI's existing login and skip every managed probe on this route.
   Git and gh may use different accounts. Otherwise use the permitted managed route.
4. **Explicit choice** uses `local` only if `local.allowed`, or `agentos` only if
   `agentos.allowed`. If unavailable, explain the reason and stop. Respect existing
   approvals. A connection for one operation does not grant another.
5. After local sign-in fails, repeat discovery for that operation. Only in Automatic,
   after confirmed authentication failure **before any change**, may you make
   one new attempt with `agentos` if allowed. Never change identity on a policy
   denial, pending approval, ordinary challenge, or a TLS, configuration or
   network error. A 401 or 403 alone is insufficient. Check remote state after a
   lost reply. Never replay an uncertain or partial write.

Example tool inputs for a user who requested AgentOS for an authorized push.
Assume origin's push URL matches the one shown.

```json
{"url":"https://github.com/acme/demo.git","action":"git.push"}
```

After EgressDescribe confirms the managed option, the shell tool receives

```json
{"command":"git push origin main","egress":{"auth":"agentos","url":"https://github.com/acme/demo.git","action":"git.push"}}
```

The option belongs to the tool call. Each command needs its own choice.
Routed PowerShell calls keep the working directory but neither restore nor
save environment changes. Split commands that require different identities.

**Managed Git** requires one plain Git command. Set the working directory
separately. Use an explicit HTTPS URL or a named remote that resolves to the
same single HTTPS URL. Check the push destination separately.

- Use `git.fetch` for fetch, pull, clone or ls-remote. Use `git.push` for push.
- Run status checks separately. No wrappers, chained commands, `-C`, `-c`,
  proxy or certificate overrides. Report conflicting configuration.
- Check each submodule separately. Recursive submodule updates require local
  auth and permission for every destination.

**Without the shell option**, follow the session's existing network rules. On
restricted or cloud sessions, discovery is informational only. Never infer direct
access from a missing managed account. Stop on an explicit denial. On older kits
without discovery, use the documented route. If a requested identity cannot be
selected, explain the limitation.

## Managed route only

Skip these steps on a local sign-in. Authorize every probe separately from
the real command. A cached login does not replace discovery. The warm-then-run
wrapper examples apply only to legacy shells without `egress`.

## Mental model — read this first

1. **You never hold tokens.** Do not run `gh auth login`, do not ask the user for a PAT,
   and do not put `Authorization` headers in your requests. The gateway's auth webhook
   mints/fetches the token and the **proxy injects it into the upstream request
   server-side**. The token is invisible to you and must never appear in your output.
2. **Auth is transparent — except one case.** Almost every authenticated request "just
   works": you call `https://api.github.com/...` and a real response comes back. The one
   exception is **`auth_pending` — HTTP `511 Network Authentication Required`**, which
   happens while an out-of-band login (OAuth device-code, or a human approval) is still in
   progress. `511` is the captive-portal code: "authenticate to gain network access." It
   is deliberately **not** a `2xx`, so it can never be mistaken for a successful response.
3. **`auth_pending` is a handshake, not an answer.** When you see it, **poll** the same
   safe probe until Allow or Deny. Never poll by replaying a write. If the
   pending `message` asks a human to do something (e.g. "visit a URL, enter a code"),
   **relay it to the human and wait**.
4. **The proxy env is already set for you.** `HTTP_PROXY`/`HTTPS_PROXY` carry a
   per-sandbox token as basic-auth userinfo; `REQUESTS_CA_BUNDLE` / `SSL_CERT_FILE` /
   `CURL_CA_BUNDLE` point at the CA. Do not override or echo these — the helper scripts
   read them automatically.

## Use Python, not curl/git, to probe auth

Use the Python helpers for managed probes. On Windows, follow the session's
command-scoped CA instructions. A successful probe does not establish TLS trust
for other clients. If a client cannot verify the proxy certificate, stop and report it.

## The decision table — classify EVERY response

Check, in this order: the **header**, then the **status + body shape**.

| Signal | Meaning | What you do |
|---|---|---|
| Header `x-sandbox-proxy-status: auth_pending` **OR** body `{"status":"auth_pending",...}` **OR** status `511` | **AUTH PENDING** — out-of-band login in progress. Body has `request_id`, `retry_after_seconds`, `message`. | Poll only a safe probe. Never replay a write. If `message` requires a user action, **relay it to the human** and keep polling. |
| Status `403` with body `{"error":"denied","reason":"..."}` | **DENIED by policy.** No token will be issued for this. | **Stop.** Report the `reason`. Do not retry. Do not try to bypass the proxy. |
| Status `2xx` (no auth_pending marker) | **ALLOWED.** Token was injected (or none needed). Real upstream response. | Proceed — use the body. |
| Status `4xx`/`5xx` that is **not** the `403 denied` shape and **not** auth_pending (e.g. a 401/404 from GitHub) | **Genuine upstream error.** | Handle as a normal API error. Do NOT treat as a proxy/auth problem. |
| Connection refused / TLS error / no response | Likely **proxy env missing** or CA not trusted. | Check `HTTPS_PROXY` and the CA bundle vars are set; use the Python helper (not curl.exe/IWR on Windows). |

> **The marker, not the status code, is authoritative.** Pending is identified by the
> `x-sandbox-proxy-status: auth_pending` header / `status: "auth_pending"` body; the helper
> also treats a bare `511` as pending. This keeps one client correct across gateways that
> emit `511` (this contract), a legacy `403 "login in progress"`, or an older `202` — and a
> real upstream `2xx`/`202 Accepted` is never mistaken for pending because it carries no
> marker. Deny is **only** the `403 {"error":"denied"}` shape.

## The helper — your primary tool

`${CLAUDE_PLUGIN_ROOT}/scripts/sandbox-auth-fetch.py` performs a request through the injected
proxy + CA, classifies the response, and polls through `auth_pending` with capped exponential
backoff until Allow, Deny, or timeout.

NOTE — the helper paths in this document are already absolute and correct for this install; Claude
Code resolves them when it loads the skill. **Run them exactly as shown.** Do not rewrite one as a
relative path (`scripts/…` or `../egress-auth/scripts/…`) — your working directory is the workspace,
not the plugin, so it will not resolve. Do not expect a plugin-path variable to be set in your
shell either; none is. (This plugin's README explains how the path is resolved.)

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/sandbox-auth-fetch.py" \
  --url "https://api.github.com/" \
  --method GET \
  --timeout 300 \
  --max-attempts 20
```

(Use `python` if `python3` is not on PATH. Add `--once` to classify a single response
without polling.)

### Output contract — rely on this

- **stdout:** exactly **one JSON object** describing the final outcome (`status`,
  `http_status`, `attempts`, and `reason`/`message`/`request_id`/`verification_url`/`body`
  as applicable). Parse this.
- **stderr:** human-readable progress, plus — whenever a human must act — a line you MUST
  relay verbatim: `[HITL_REQUIRED] <message>`.
- **Exit codes:**

  | Code | Meaning | Your action |
  |---|---|---|
  | `0`  | **Allowed**, upstream `2xx`. Auth resolved and cached. | Proceed; warm succeeded. |
  | `10` | **Denied** by policy. | Stop; report `reason`. Do not retry or bypass. |
  | `11` | **Auth-pending timeout** (deadline / max attempts / refused unsafe retry). | Relay the last `[HITL_REQUIRED]` message + `verification_url` to the human, wait for login, then repeat only a safe probe. Verify remote state before any further write. |
  | `12` | **Proxy env missing/misconfigured.** | Report the environment problem; do not retry blindly or go direct. |
  | `20` | **Allowed but upstream non-2xx** (e.g. GitHub returned 401/404/5xx). | Handle as an upstream error; injected creds may be wrong or the endpoint failed. |
  | `30` | **Transport/other error.** | Treat as a normal network failure. |
  | `2`  | **Usage error** (bad args). | Fix the invocation. |

## The polling algorithm (what the helper does)

1. Send the request once; classify it.
2. If **auth_pending**: take the wait from body `retry_after_seconds` (else the
   `Retry-After` header, else the configured backoff). Sleep that long.
3. **Retry the SAME idempotent request.** Only `GET`/`HEAD`/`OPTIONS` are retried
   automatically. For unsafe methods (`POST`/`PUT`/`PATCH`/`DELETE`) the helper refuses to
   auto-retry and exits `11`. Before a planned write, use a separately permitted
   GET if a probe is needed. If the write was already attempted, verify remote
   state and stop on any uncertainty.
4. Backoff grows `×2`, capped at `--max-backoff`; the gateway's `retry_after_seconds`
   always takes precedence.
5. Stop on **Allowed** (`0`/`20`), **Denied** (`10`), `--max-attempts`, or the overall
   `--timeout` (`11`).

## Reusable procedure: "set up auth for a probe URL"

**Other skills in this plugin use this procedure** — `connect`, `azure-devops`, and
`microsoft-graph` are thin wrappers that only choose the right probe URL/scopes and then
delegate the handshake here. When you are sent here with a `PROBE_URL` (and optional
`BUDGET` seconds, default `300`), do exactly this:

When the shell offers `egress`, first check **EgressDescribe** for this separate
`GET`. Use its clean HTTPS URL and method for discovery and for the probe's own
`egress` with `auth=agentos`. Proceed only if `agentos.allowed`. Keep queries
such as `?service=git-upload-pack` or `?api-version=7.0` only in the actual
request. A Git probe uses `GET` on the path ending in `/info/refs`. For example,
the helper's own routing input can be

```json
{"egress":{"auth":"agentos","url":"https://github.com/acme/demo.git/info/refs","action":"GET"}}
```

The real Git call still needs the original repository URL and Git action.

1. Run the engine against the probe URL (it polls through `auth_pending` internally — do
   **not** wrap it in your own retry loop):

   ```bash
   python3 "${CLAUDE_PLUGIN_ROOT}/scripts/sandbox-auth-fetch.py" \
     --url "$PROBE_URL" --method GET --timeout "${BUDGET:-300}" --max-body-bytes 0
   ```

2. While it runs, **relay every `[HITL_REQUIRED]` line verbatim** to the human (see the HITL
   section) so they can complete any browser/device-code login.

3. Map the exit code to a verdict and report it to the user:

   | Exit | Verdict | Tell the user |
   |---|---|---|
   | `0`  | **SUCCESS** | This probe succeeded. Check each real operation separately. Mention elapsed time if notable. |
   | `10` | **FAILED (denied)** | Policy denied this host; report `reason`. Do not retry/bypass. |
   | `11` | **TIMEOUT** | Login did not complete in time; relay the pending `message`/`verification_url` and ask to retry. |
   | `12` | **FAILED (proxy env)** | Egress proxy env is missing/misconfigured — an environment problem. |
   | `20` | **FAILED (upstream)** | Token injected but the service returned non-2xx; likely scopes/permissions or a bad probe URL. |
   | `30`/`2` | **FAILED** | Transport or usage error; fix and retry. |

4. After a required probe succeeds, use the real operation's own permitted route.
   A cached token grants no extra permissions.


## HITL relay of device-code / login prompts

When the helper prints `[HITL_REQUIRED] ...` (typically a device-code flow), surface it to
the human **verbatim and prominently**, then pause:

- Quote the `message`, the `verification_url`, and any code exactly. Do not summarize away
  URLs, codes, request IDs, or org-approval instructions.
  > Example relay: "GitHub authentication is pending. Please visit
  > https://github.com/login/device and enter `CODE-1234`, then tell me to continue."
- Never invent codes or URLs. If the `message` has no actionable URL, report that the
  gateway is waiting on an out-of-band approval, give the `request_id`, and ask the human
  to approve on their side.
- After confirmation, repeat only the safe probe. Never rerun a wrapper that may have written data.

## Legacy warm-then-run only (git / gh / npm / pip)

These wrappers are only for managed shells **without** the `egress` option.
Use only permitted probes and commands. For a repository-only probe, include
`--no-api` to avoid an extra request to `api.github.com`.

`${CLAUDE_PLUGIN_ROOT}/scripts/warm-github-auth.py` drives the probes for you:

```bash
# Warm the REST API surface (default probe = https://api.github.com/):
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/warm-github-auth.py" --api
gh api /user

# Warm the git smart-HTTP endpoint for a specific repo, then clone:
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/warm-github-auth.py" --no-api --git-url https://github.com/OWNER/REPO.git
git clone https://github.com/OWNER/REPO.git

# Warm AND run the real command in one call (everything after `--`):
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/warm-github-auth.py" \
  --no-api --git-url https://github.com/OWNER/REPO.git \
  -- git clone https://github.com/OWNER/REPO.git

# Warm an arbitrary host before installing from it:
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/warm-github-auth.py" --no-api --probe-url https://<registry>/
```

Rules for warming:
- The probe must be **idempotent and cheap** (a `GET` to a root/metadata endpoint).
- If warming exits **`10` (denied)**, do **not** run the real command — it will also be
  denied. Report the reason.
- If the probe times out, relay the login prompt and repeat only the safe probe after confirmation.
- Reuse valid cached sign-ins. Check each operation separately.

## Failure & edge cases

- **Timeout exhausted (exit 11):** treat as "needs a human". Relay the message +
  `request_id` + `verification_url`, pause, and retry only the safe probe after confirmation. Never silently
  give up or fabricate success.
- **Looping pending with no change:** after the human says they finished login, warm once
  more. If it still times out, report that the gateway never resolved the pending auth and
  surface the `request_id` for an operator. Do not spin forever.
- **Deny (exit 10):** final. Report `reason`. Never bypass the proxy, disable CA
  verification, hit raw IPs, or use a different egress path.
- **Proxy env missing (exit 12):** report that `HTTP_PROXY`/`HTTPS_PROXY` and the CA bundle
  vars are not set — an environment/config problem, not something you fix by retrying.
- **Windows TLS rejection:** follow the Gateway's managed trust instructions.
  Never disable verification or install a system root.
- **Never echo secrets:** you never receive an `Authorization` token, and you must never
  print, log, or store one. The helpers strip caller-supplied `Authorization` /
  `Proxy-Authorization` headers as defense-in-depth.

## Reference

For the full architecture (proxy → gateway → auth-webhook flow, the exact 511/403 wire
contracts, and the injected env vars), read `${CLAUDE_PLUGIN_ROOT}/references/architecture.md`.
