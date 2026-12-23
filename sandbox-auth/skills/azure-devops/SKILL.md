---
name: azure-devops
description: >-
  Choose authentication for Azure DevOps at dev.azure.com or *.visualstudio.com.
  Check the exact organization and action before Git, PRs, work items, builds
  and REST calls. Run the proxy handshake only for managed access.
argument-hint: <organization name, e.g. "myorg">
allowed-tools: Bash Read
user-invocable: true
shell: bash
---

# Azure DevOps — sandbox auth setup

Follow **sandbox-auth:egress-auth → Choose the route before any probe**.
On supported Outposts check EgressDescribe for the actual operation first.
If local is selected, use the CLI's existing sign-in and skip the rest of
this skill. Continue below only for an allowed managed route.

For routed Git use **one plain Git command** as described in
**sandbox-auth:egress-auth**. If a login probe is needed, check its own
`GET` permission. Keep `?api-version=7.0` and other query parameters in the
request only. Omit them from `EgressDescribe` and `egress.url`.

## Managed sign-in

This skill is a **thin wrapper**: it only picks the right ADO probe URL and reports the result.
The handshake itself — wire contract, polling through `auth_pending`, the login relay, token
injection, and exit-code handling — is owned by the **`sandbox-auth:egress-auth`** skill.
**Do not reimplement it here.**

## Choose the probe URL (this is the ADO-specific value of this skill)

Pick in this priority order, then hand the URL to `egress-auth`:

a. **A specific target the user named** — choose a permitted read for that
   resource. For example, to list PRs in `sample-project/_git/sample-repo` use
   `https://contoso.visualstudio.com/sample-project/_apis/git/repositories/sample-repo/pullrequests?api-version=7.0&searchCriteria.status=active`

b. **Otherwise, if an org name is given** — probe the **project-list** endpoint (project-level,
   accessible to any org member):
   `https://dev.azure.com/<ORG>/_apis/projects?api-version=7.0`
   (legacy hosts: `https://<ORG>.visualstudio.com/_apis/projects?api-version=7.0`)

c. **If no org** — probe the VSSPS profile (works for any signed-in user, no org permission):
   `https://app.vssps.visualstudio.com/_apis/profile/profiles/me?api-version=7.0`

> **Avoid `/_apis?api-version=7.0` (org API-discovery).** Some orgs restrict it to admins
> (e.g. `contoso.visualstudio.com` returns `AccessCheckException` to non-admins). A
> successful login followed by a 403 there makes the agent wrongly report "auth failed" when
> auth actually worked. The `/_apis/projects` endpoint avoids this trap.

## Process

1. **Parse the org** from `$ARGUMENTS` (optional). Select the probe URL per the priority above.
2. **Tell the user** you're setting up ADO auth and a browser Azure AD login may be required,
   which you'll relay and wait for.
3. **Use `sandbox-auth:egress-auth`** — follow its **"set up auth for a probe URL"** procedure
   with `PROBE_URL = <selected URL>` and `BUDGET = 300`. It runs the engine
   (`${CLAUDE_PLUGIN_ROOT}/scripts/sandbox-auth-fetch.py`), polls internally, and relays any
   `[HITL_REQUIRED]` prompt. **Do not write your own retry loop.**
4. **Report** SUCCESS / FAILED / TIMEOUT per the `egress-auth` exit-code table. A successful
   probe covers only that request. Check the actual organization and action separately.

## Scope

Azure DevOps default scope: `499b84ac-1321-427f-aa17-267ca6975798/.default` (set by the egress
policy, not by this skill). The user needs an ADO account with access to the target organization.
Follow the session’s proxy rules for each command.
