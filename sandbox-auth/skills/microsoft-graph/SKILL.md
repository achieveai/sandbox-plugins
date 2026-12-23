---
name: microsoft-graph
description: >-
  Choose a sign-in and the matching verified API recipe for Microsoft Graph
  operations, including mail, calendars, Teams meetings, chats, transcripts,
  recordings, attendance, OneDrive, SharePoint, profiles and search. Check the
  operation before any managed login. Read the matching domain reference.
argument-hint: "[optional: space-separated Graph scopes, e.g. 'User.Read Mail.Read']"
allowed-tools: Bash Read
user-invocable: true
shell: bash
---

# Microsoft Graph (M365) — auth setup + operation recipes

Follow **sandbox-auth:egress-auth → Choose the route before any probe**.
On supported Outposts check EgressDescribe for the actual operation first.
For local access skip Step 1, read the matching recipe, and use a client
with its own authorized sign-in. Step 1 and proxy transport advice apply only
to managed access.

## Step 1 — authenticate (managed only)

The handshake (wire contract, `auth_pending` polling, login/ManualToken relay, token injection,
exit codes) is owned by **`sandbox-auth:egress-auth`** — do not reimplement it.

1. Tell the user you're setting up Graph auth (a browser Azure AD login / ManualToken paste may be
   relayed).
2. Use **`sandbox-auth:egress-auth`** → its **"set up auth for a probe URL"** procedure with
   `PROBE_URL = https://graph.microsoft.com/v1.0/me` and `BUDGET = 300`. Relay any `[HITL_REQUIRED]`
   line verbatim; **do not write your own retry loop**.
3. Report SUCCESS / FAILED / TIMEOUT per the egress-auth exit-code table.
   A successful `GET /me` does not authorize other actions. When the shell offers
   `egress`, check the probe and each real operation separately.

## Step 2 — pick the recipe (read the matching reference)

| You want to… | Read | Key endpoint |
|---|---|---|
| Read/search mail, folders, **focused inbox**, **shared mailboxes**, send | `reference/mail.md` | `/me/messages`, `/me/mailFolders`, `/users/{upn}/messages` |
| Calendar, **shared calendars**, free/busy, find times | `reference/calendar.md` | `/me/calendarView`, `/me/events`, `/users/{upn}/calendar` |
| Teams, channels, **channel messages**, 1:1/group **chats**, **meeting chat** | `reference/teams-chat.md` | `/me/joinedTeams`, `/teams/{id}/channels/{id}/messages`, `/me/chats`, `/chats/{threadId}/messages` |
| **Meeting transcripts, recordings, attendance** | `reference/meetings.md` | `/me/onlineMeetings?$filter=JoinWebUrl eq …` → `/transcripts`, `/recordings`, `/attendanceReports` |
| OneDrive files, **SharePoint** sites/libraries, file download | `reference/files-sharepoint.md` | `/me/drive/...`, `/sites/...`, driveItem `content` |
| Unified **search** (KQL), people, directory, presence | `reference/search-directory.md` | `POST /search/query`, `/me/people`, `/users`, `/me/presence` |

## Read these gotchas before any M365 task (they cause silent failure)

1. **Meetings: you CANNOT list `/me/onlineMeetings`.** A bare `GET /me/onlineMeetings` returns
   `400 InvalidArgument "One of the required parameters … is null or empty"`. The meeting id is only
   reachable by **filtering on the join URL**: get the calendar event with `$select=…,onlineMeeting`,
   take `onlineMeeting.joinUrl`, then
   `GET /me/onlineMeetings?$filter=JoinWebUrl eq '<joinUrl>'`. See `reference/meetings.md`.
2. **Transcripts & recordings come from `graph.microsoft.com`** via the meeting **artifact** APIs
   (`/onlineMeetings/{id}/transcripts|recordings/{id}/content`) — these are allowlisted and need NO
   SharePoint access. **Do NOT** fetch a recording via a OneDrive driveItem
   `@microsoft.graph.downloadUrl`: that points at `*-my.sharepoint.com`, which egress **blocks**.
3. **Raw SharePoint/OneDrive file BYTES are egress-blocked.** Only `graph.microsoft.com` is on the
   m365 allowlist. Graph endpoints that *stream* content (`/transcripts/.../content`,
   `/recordings/.../content`, `/me/drive/items/{id}/content`) work; a `*.sharepoint.com` download URL
   does not (unless an operator adds `*.sharepoint.com` to the egress policy).
4. **`/communications/callRecords` is app-only** — a delegated token gets `403 Forbidden`. Use the
   per-meeting artifact APIs instead.
5. For managed calls, **don't put `Authorization` headers in your requests** — the proxy injects the token. Don't echo
   tokens.

## Transport: curl vs the Python helper

The recipes show **`curl`**, which works in the Docker/Linux sandbox (the proxy CA is trusted there).
On a **Windows-local** backend, native `curl.exe` rejects the proxy MITM CA — route the same GET
through the egress-auth helper and read the `.body`:

```bash
python3 "${CLAUDE_PLUGIN_ROOT}/scripts/sandbox-auth-fetch.py" --url "<graph-url>" --method GET --once
```

For OData query params in `curl`, percent-encode `$` as `%24` (e.g. `%24filter`, `%24select`,
`%24top`, `%24expand`) so the shell doesn't expand it, or pass them via `curl -G --data-urlencode`.

## Common Graph scopes (delegated)

| Scope | Access | Admin consent |
|-------|--------|---------------|
| `User.Read` | Signed-in user's profile | no |
| `Mail.Read` / `Mail.ReadWrite` / `Mail.Send` | Read / modify / send mail | no |
| `Mail.Read.Shared` | Mail in mailboxes shared with the user | no |
| `MailboxSettings.Read` | Focused-inbox & other mailbox settings | no |
| `Calendars.Read` / `Calendars.Read.Shared` | Own / shared calendars | no |
| `Files.Read.All` | OneDrive + SharePoint files the user can access | no |
| `Sites.Read.All` | SharePoint sites/libraries | yes |
| `Team.ReadBasic.All`, `Channel.ReadBasic.All` | Teams & channels list | no |
| `ChannelMessage.Read.All` | Channel messages | **yes** |
| `Chat.Read` | 1:1 / group / meeting chat messages | no |
| `OnlineMeetings.Read` | Resolve onlineMeeting by joinWebUrl | no |
| `OnlineMeetingTranscript.Read.All` | Meeting transcripts (organizer's meetings) | **yes** |
| `OnlineMeetingRecording.Read.All` | Meeting recordings | **yes** |
| `OnlineMeetingArtifact.Read.All` | Attendance reports & artifacts | **yes** |
| `People.Read`, `User.ReadBasic.All` | People / directory | no |

> Actual scopes are set by the **egress policy**, not by this skill. If a call returns
> `403 Forbidden`, the policy's token is missing that scope (or the scope needs admin consent) — report
> it; don't retry. Delegated meeting transcript/recording/attendance reads also only cover meetings the
> **signed-in user organized**.

Everything about the handshake, the 511/403 decision table, and Windows TLS notes lives in
`sandbox-auth:egress-auth`.
