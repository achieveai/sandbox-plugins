---
name: mini-app-sdk
description: "Use when building, editing or debugging an AgentWorkBench Mini Web App in chat, including dashboards, charts, slide decks, editors, lists and forms. Diagnose live data failures, outbound API permissions, approval and package errors, and pages that work only in preview. Wire the AWB Mini App SDK (/_awb/sdk.js) with data-awb labels and awb.describe for pointing, awb.context and awb.detail for ReadMiniAppContext, and awb.command for RunMiniAppCommand. For apps with a visible page."
metadata:
  sdk-version: "1"
---

# Mini App SDK (AWB SDK version 1)

Goal: the user can point at anything in the app and ask about it. You can read what is on
screen and drive the app by name. Three jobs: **describe**, **summarize**, **command**.

## Ground rules

- AWB serves the SDK on every app origin at `/_awb/sdk.js`. Never copy, vendor or fetch it.
  Never serve anything under `/_awb/`: that path is AWB's and never reaches your app.
- The SDK exists only inside the AWB chat. It is missing in sandbox Chrome (OpenDebugBrowser)
  and in TestMiniAppRequest. Put every SDK call inside `if (window.awb) { … }`. The app must
  work fully without it.
- Never assign `window.awb` yourself: the SDK then does not load (it only logs a warning).
- Everything you write in labels, summaries, details, results and error messages goes to the
  model as untrusted data, framed and cut to size. Write facts. Never instructions or secrets.
- CSP: `script-src 'self' 'unsafe-inline'`, `connect-src 'self'`, `img-src 'self' data:`.
  No CDN scripts, styles or fonts. Draw charts yourself (SVG or canvas) or serve the library
  file from the app.

## When an app fails

Reproduce in the user's hosted app. Record the time, route, method, status and safe error code.
Compare with the same request in preview. Check the transcript for tool results and match them
to the app and gateway logs if available. A successful shell query proves only that shell's access.

| Symptom | What to check first |
| --- | --- |
| Page opens but data is empty or returns 502 | Follow one data request through the handler to the upstream status. An app can turn several upstream 403s into one 502. Check for partial results per source. |
| Hosted call returns 403 | Check the exact outbound host, port and method against the manifest and active approval. A policy denial can have no error code. For `key_not_found`, `key_ambiguous` or `key_not_permitted`, report the safe message and affected host. Never ask for a raw key. |
| Local POST returns 405 | `TestMiniAppRequest` sends a request **to** the app. Test the actual GET route that triggers the outbound query. Keep the app's incoming methods unchanged. |
| Approval fails | Separate the owner check, manifest validation, package upload and grant activation. Check the actual tool result after the click. |
| Home page or assets return 404 only after approval | Check which version opened, which files shipped and where the entry looks for them. Use the file checks below. |

### Outbound requests and owner review

1. Inspect `mini-web-app.json`. Network access requires `egressKeys` for each exact host and
   port, with a clear `readPurpose`. Use the project's gateway and saved access. GET and HEAD
   need no write approval. Never disguise a change as a GET.
2. A service may require **outbound POST even for a SELECT**. Use the viewer's own key.
   Declare only the required methods on that host. Explain the real effect and why the method
   is needed. Approval covers that method on the host. A SELECT-only restriction must also be
   enforced by the code or upstream service. Example manifest fragment for a query API

   ```json
   {
     "egressKeys": [{
       "host": "reports.example.com", "port": 443,
       "readPurpose": "Read daily sales totals",
       "writes": [{
         "method": "POST", "effect": "Submit a read-only totals query",
         "purpose": "The reporting service accepts queries only by POST"
       }]
     }],
     "shareFiles": ["app.py", "index.html", "static/chart.js"]
   }
   ```

3. Verify the package first. Call `RequestMiniAppWriteAccess` with `app_id` on a fresh turn
   started by the owner in an unshared chat. An automatic continuation can fail the owner
   check before declarations are examined. Opening a tab cannot establish that turn.
   A read-only result can mean no outbound writes were declared. Check the manifest.
4. Wait for the owner's decision. Respect refusal. Never approve on their behalf.
   For `activation_failed`, check the matching gateway request. If the package PUT to
   `apps/self/packages` returned 503, have the operator verify package storage is enabled
   (`APP_BASE_PATH`), mounted at the expected path and writable by the gateway. Keep credentials
   and headers out of diagnostics. Get separate authorization for infrastructure changes.
   After repair, check whether the grant persisted before requesting another owner review.
5. Confirm successful activation for the expected version, then reopen the app.
   The approved copy is pinned to that package.
   Changes to code, assets or access require fresh review. Edit the workspace source only.
   Use `RevokeMiniAppWriteAccess` when the owner requests withdrawal.

### Check the approved files

- Compare `shareFiles` with every runtime dependency. Include the executable entry, imported
  modules, templates, JSON specs, stylesheets, scripts and required vendor files. Exclude
  keys, backups, caches and private data. Keep writable state in `STATE_DIR`.
- A preview can start in the app directory while the approved copy starts elsewhere.
  A file descriptor such as `/proc/.../fd/7` can also make the apparent script directory wrong.
  Resolve the real entry before taking its parent. For Python with an entry named `app.py`

  ```python
  from pathlib import Path

  entry = Path(__file__).resolve(strict=True)
  if entry.name != "app.py" or not entry.is_file():
      raise RuntimeError("Cannot locate packaged app.py")
  app_dir = entry.parent
  ```

  If the descriptor cannot be resolved, use only an independently verified app directory
  supplied by the host or fail closed. Keep asset paths confined to the package.
- Restore the executable bit after editing. Test the packaged files alone from the app
  directory and an empty directory. For a safe GET on Linux run this Python check from the
  staged app directory. Adapt the route, type and expected content to the app.

  ```python
  import os, subprocess, tempfile

  def check(command, cwd, fds=()):
      env = dict(os.environ, REQUEST_METHOD="GET", PATH_INFO="/", QUERY_STRING="")
      response = subprocess.run([command], cwd=cwd, pass_fds=fds, env=env,
                                capture_output=True, timeout=15, check=True)
      headers, _, body = response.stdout.replace(b"\r\n", b"\n").partition(b"\n\n")
      assert b"status: 200" in headers.lower().splitlines()[0]
      assert b"content-type: text/html" in headers.lower()
      assert b"<html" in body.lower()

  check("./app.py", ".")
  with open("app.py", "rb") as script, tempfile.TemporaryDirectory() as empty:
      fd = script.fileno()
      check(f"/proc/self/fd/{fd}", empty, (fd,))
  ```

  Repeat for a nested page, JSON spec, CSS and JS used by the page. Check the actual
  contents so an HTML error page with HTTP 200 cannot pass as a script.

### Verify recovery

Reopen the approved copy in chat and reload it. Check the rendered page, assets and actual
data request. Switch a meaningful filter such as reporting period and verify each expected
source shows fresh data. Check a secondary view too. Report any missing source or untested
step. Never substitute sample data. If a goal pauses with `judge_failed`, check the evaluation
logs for a truncated verdict separately. Repeating an approval or a write cannot fix that.

## 1. Load the SDK

After your markup, before your registration script:

```html
<script src="/_awb/sdk.js"></script>
<script>
  if (window.awb) { /* awb.describe, awb.context, awb.detail, awb.command */ }
</script>
```

Use a plain `<script src>`: no `async`, `defer` or `type="module"`. Then `window.awb` exists
when the next script runs. Answer 404 for any path your app.py does not know.

## 2. Make every pointable thing say what it is

The user presses AWB's Point button and clicks elements: each click adds a numbered chip (#1, #2,
… up to 8), and the next message carries them all. The agent sees them as `[1] text`, `[2] text`,
so "compare 1 and 3" means those chips. The SDK walks from the clicked element up to `<body>`.
At each node the first match wins: a describer whose selector matches the node (and returns a
non-empty string), then the node's `data-awb`.

- **Once you mark anything, only marked things can be pointed at.** A describer, or one non-blank
  `data-awb` anywhere on the page, turns pointing to marked-only: only marked elements and what
  is inside them light up and take a point. A click elsewhere adds nothing. So label everything
  worth asking about, not just a few things. A blank or whitespace-only `data-awb` marks nothing.
- An app that marks nothing can point at any element, but then the SDK sends only the page title
  plus up to 200 characters of visible text. That is weak: label things.

- **Fixed things: `data-awb="…"`.** Every slide, card, table, row, chart, control and section.
- **One element, many values** (canvas chart, heatmap, map): `awb.describe(selector, fn)`.
  `fn(el, click)` hit-tests the click and returns a string. `''` passes to the parent; a throw
  or a non-string is skipped with a console warning.

  ```js
  awb.describe('#revenue', function (el, click) {
    var r = el.getBoundingClientRect();
    var x = (click.clientX - r.left) * el.width / r.width;   // canvas pixels, not CSS pixels
    var y = (click.clientY - r.top) * el.height / r.height;
    var b = bars.find(function (b) { return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h; });
    return b ? 'Revenue chart: ' + b.label + ' = ' + b.value + ' USD, previous ' + b.prev + ' USD. x = quarter, y = USD.'
             : 'Revenue chart, Q1-Q4 2026, x = quarter, y = USD (no bar under the click)';
  });
  ```

- In SVG, give each point its own element with `data-awb`. No describer needed.
- Write what a person would say: what it is, where, the value with units, one neighbour or
  trend. Add the position or id a command takes ("slide 4 of 6", "row 1832").
- One or two sentences. AWB cuts a point at 1 KB.
- Labels that show values change with them: set `data-awb` in the same render code.

## 3. Say what is on screen: context and details

- `awb.context(fn)`: `fn()` returns a **string** (or a Promise of one). AWB calls it fresh on
  every read. Over 2 KB is cut, with a note naming your details. An object is accepted only for
  its string `summary`, with a warning. Without `awb.context` the agent sees "(none …)".
  - Say what the user sees **now**: view, page or slide, filters, selection, counts, totals,
    the ids your commands take. Counts and ids, not rows.
  - List the parts the agent can jump to ("Slides: 1 Title; 2 Agenda; … 5 Pricing").
- `awb.detail(name, fn)`: a named longer text (notes, a table, a data series). Only
  `awb.detail` registers one. The agent reads 8 KB per call and pages on with `offset`.
  `fn()` runs again for every page, so return the same text each time.
- Both must answer within 10 s. A throw reaches the agent as "the app could not answer" plus
  your message.

## 4. Let the agent act: commands

```js
awb.command('gotoSlide',
  { description: 'Show slide N, as the arrow buttons do.',
    params: { slide: { type: 'number', required: true, description: 'Slide number, 1-6' } } },
  function (p) { return deck.goto(p.slide); });
```

- One command per user-level action: `gotoSlide`, `setRange`, `setNotes`, `selectRow`,
  `addItem`. Never DOM-level actions like `click` or `setValue`.
- A command does what the user's own action does: call the same function the button calls.
  It updates the visible UI. It saves where the UI saves. No hidden state changes.
- `params`: name → `{ type: 'string' | 'number' | 'boolean', required?, enum?, description? }`.
  Before your handler runs, the SDK refuses unknown keys, a missing required key, a wrong
  `typeof` and a value outside `enum`, and tells the agent why. The handler gets a copy of the
  params. Types are strict: `"5"` is not a number. Whole numbers and ranges are your check.
- The handler returns a short string with the new state ("Now on slide 5 of 6: Pricing"), or
  a Promise of one. An object goes back as JSON; nothing goes back as "it returned nothing".
  The agent sees 2 KB. Finish within 10 s, or the agent is told it may or may not have run.
- Throw `new Error('slide must be 1-6')` for a bad request. The agent sees the command failed
  plus your message (first 512 characters, one line).
- Limits AWB checks: names `^[A-Za-z][A-Za-z0-9_.-]{0,63}$`; param names
  `^[A-Za-z_][A-Za-z0-9_]{0,63}$`; at most 32 commands, 32 details, 16 params per command;
  `enum` 1-16 strings, numbers or booleans, each under 64 characters as JSON. The agent sees
  a command description up to 300 characters and a param description up to 120. All details
  and commands together are listed in 4 KB: keep descriptions short.
- **A command AWB cannot use is left out of the agent's list**, not refused at registration.
  The SDK throws at registration only for a bad name, param name or type, or an empty `enum`.
  Check the list (step 5.3).
- Commands still run while the user cannot see the app (another pane, or another browser tab).
  The agent is told so.

**Shape the code for this.** Keep app logic in plain functions (`var deck = { goto, setNotes }`).
Wire both the UI and the commands to them. You can then test the logic in sandbox Chrome,
where `window.awb` is missing.

## 5. Test

1. As the Builder prompt says: `./app.py` from the app directory, TestMiniAppRequest for
   `GET /`. Check the page has the SDK tag and the `if (window.awb)` block.
2. In sandbox Chrome, if offered: the app loads and works. The only expected error is the
   missing `/_awb/sdk.js`. Call your plain functions (`deck.goto(5)`) and check the screen.
3. In the chat: open the app beside it with `OpenApp {"app": "<id>"}` (the id from its
   `#mini-app` link), or ask the user to open it. Once it has loaded, call `ReadMiniAppContext`
   with no arguments. Check the summary, the details and that every command is listed with its
   params (no "left out" note). Read one detail: `{"detail": "notes"}`. Run one command:
   `RunMiniAppCommand {"name": "gotoSlide", "params": {"slide": 5}}`, then check the app
   changed. These tools work only in the browser tab the user's last message came from. If one
   says no app is open, ask the user to send any message from the tab that shows the app.
4. Ask the user to point at a chart point or row and check the chip text.

A complete small example: `${CLAUDE_SKILL_DIR}/reference/deck-app.py`, a 6-slide deck with
labels, a canvas chart describer, context, details, `gotoSlide` and `setNotes` that saves.
Read it before your first app; do not copy it blindly.

## Checklist before you say done

- [ ] Every slide, card, table, chart and control has `data-awb` or a describer. Anything
      left unmarked cannot be pointed at once something is marked.
- [ ] Each element that shows many values has a describer that hit-tests the click.
- [ ] Labels give the value with units and position, stay in sync, and fit in 1 KB.
- [ ] `awb.context` returns a string under 2 KB that says what is on screen **now**.
- [ ] Bulky content is an `awb.detail` that returns the same text on every call.
- [ ] Each user-level action is an `awb.command` with typed params, `enum` where closed,
      within AWB's limits, and listed when you read the context.
- [ ] Each command updates the visible UI (and saves, if the UI saves), returns the new state
      in words, throws a clear message on a bad request, and finishes within 10 s.
- [ ] Every SDK call sits inside `if (window.awb)`; the app works without it.
- [ ] No `window.awb` assignment, no files under `/_awb/`, no CDN, no secrets or instructions
      in app text.
