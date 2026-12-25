---
name: browser-actions
description: "Use when you read, click, type, fill a form, choose from a list, press a key, wait or take a picture in a page of the person's own browser in AgentWorkBench, with RunBrowserTool on a handle that starts with u-. Covers how to finish with few calls, when a press makes AWB ask the person first and what their no means, what to do when a press may have happened or may not, fields and dialogs that refuse, how to find out why a button or a save fails, and files to and from a site. For opening, reusing and closing tabs, use browser-tabs."
metadata:
  agent-browser-version: "1"
---

# Acting in the person's own browser

Goal: do the job in few calls, press each button once, and always know how it ended.

When a tool's answer says something else than this page, follow the answer. AgentWorkBench (AWB) enforces its
own rules.

## Read, act, check

A form, from start to end, in five calls:

1. `OpenBrowserTab {"url": "https://shop.example/returns/new"}`
2. `browser_snapshot`: the page as text, with a ref such as `e14` for each element, and the choices of each list
3. `browser_fill_form`: all fields in one call
4. `browser_click` on the button
5. `browser_snapshot`: did it work?

Calls 2 to 5 go through `RunBrowserTool`. Call 3 looks like this:

```json
{"browserHandle": "u-...", "toolkit": "playwright", "toolName": "browser_fill_form",
 "toolArguments": {"fields": [
   {"target": "e14", "name": "Order number", "type": "textbox", "value": "1042"},
   {"target": "e17", "name": "Reason", "type": "combobox", "value": "Damaged"},
   {"target": "e21", "name": "Needs a label", "type": "checkbox", "value": "true"}]}}
```

You need not list the actions first. These are the others and their `toolArguments`:

| Action | Arguments |
| --- | --- |
| `browser_navigate` | `{"url": "https://..."}` |
| `browser_snapshot`, `browser_navigate_back` | none |
| `browser_click`, `browser_hover` | `{"target": "e25"}`. A click also takes `"doubleClick": true`, `"button": "right"` and `"modifiers": ["Shift"]` |
| `browser_type` | `{"target": "e8", "text": "blue lamp", "submit": true}` (`submit` presses Enter) |
| `browser_select_option` | `{"target": "e17", "values": ["Damaged"]}` |
| `browser_press_key` | `{"key": "Escape"}` |
| `browser_wait_for` | `{"text": "Saved"}`, `{"textGone": "Loading"}` or `{"time": 5}` |
| `browser_take_screenshot` | `{"type": "jpeg"}` |
| `browser_drag` | `{"startTarget": "e12", "endTarget": "e30"}` (only where AWB has testing switched on) |
| `browser_mouse_click_xy`, `browser_mouse_move_xy` | `{"x": 410, "y": 220}`, for what has no ref (below) |

## Fewer calls

- **Go straight to an address you know.** Links in a snapshot have a `/url:` line; put the site in front
  of a short one such as `/orders/1042`. Many sites put a search in the address too. Use it to reach pages, never
  to send, buy or delete.
- **Read the text, not a picture.** A snapshot covers the whole page and gives the refs. A picture shows only
  the visible part. Take one only for how something looks, such as a chart.
- **No scrolling.** An action brings its element into view by itself.
- **Send together what belongs together.** Calls in one answer run in the order you wrote them: go to a page and read it.
  Send a press alone when the next step depends on what it does. In one tab only one press per answer goes through.
- **Use a snapshot until the page changes.** Filling fields does not need a new one, unless the answer says that
  the page changed something.
- **A page over 40,000 characters is cut.** Reading again gives the same part. Go to a narrower page: a search,
  a filter, the next page of the list, or the item itself.
- **To wait for a result, wait for its words:** `browser_wait_for {"text": "Report ready"}`, up to 15 seconds in one
  call. Opening, going to a page and clicking already wait for the page to load.

## Forms

- One `browser_fill_form` takes up to 50 fields. It sends nothing.
- Dates go in as `2026-12-31`, times as `16:30`, both with type `textbox`.
- **A list shows its choices in the snapshot, under it.** Set it with type `combobox` and one of those texts, word
  for word. Never guess one. Only when the answer says that it is no list that can be set: click it, read, and click
  the option.
- **Leave out passwords, card numbers and codes:** the person types those in the tab. One such field stops the whole call.
  With testing switched on, test values may go in on `localhost`, or on a site they allowed for testing.
- A tick box such as "Subscribe" needs the person's yes. Leave it out too, and use `browser_click`.
- What the person typed is theirs, and typing never replaces it. In a box of several lines, take a picture, click
  right behind their last word with `browser_mouse_click_xy`, then type: yours goes on after it. A click on the box as a
  whole does not do it. In a one-line field, ask them to clear it, or leave it.

## What has no ref: a drawing, a map, a canvas

- Take a picture, click the middle of the thing with `browser_mouse_click_xy`, and take a new picture: the snapshot does
  not show what changed inside a drawing. A point counts in the picture's size, and only the visible part has points.
- **AWB cannot read a drawing, so no card may come.** When a click in it could send, buy or delete, ask the person in
  the chat first.

## When AWB asks the person

Some presses need the person's yes. AWB shows them a card, and your call waits up to 3 minutes.

- **What brings up a card:** a button, link or tick box that may send, buy, book, post, confirm or delete
  something. Often also a form's own button, Enter in a message box, and a bare "OK" or "Next" beside
  text you typed. Menus, searching, filtering and links to pages usually do not.
- **Help them decide.** Before the call, say in one sentence what you will press and why. Fill in
  everything first, and check the values: the card shows the fields.
- **The card is the question.** Do not ask "Shall I send it now?" in the chat before it: the person would have to
  say yes twice for one press.
- **One yes is one press.** A site's own "Are you sure?" brings up a second card.
- **A no is an answer.** Stop. Say what is not done, and ask what to change. AWB stops asking after two.
- **Silence is not a yes.** Say that it waits for them, and go on with other work.
- **Never look for a way around a card,** such as Enter instead of the button, or the address behind it.
- **AWB knows these words in seven languages:** English, German, French, Spanish, Portuguese, Italian and Dutch.
  In another language, or on a button that is only a picture, no card may come. When such a press could send,
  buy, book or delete, ask the person in the chat first. So also before a drag that could do that.

## A press that may have happened: look first, never repeat

Pressing again could order twice.

1. Read the page. Look for proof: a confirmation, a new row, an order number.
2. No proof? A page that looks unchanged proves nothing. Look where it would show, such as the list of orders or sent mail.
3. Still not sure, and it could send, buy or delete? Tell the person what you saw, and ask.
4. Press again only when you know that it did not happen.

After typing, read the page before you type again. A read or a picture that failed you can simply repeat.

**When a press does not go through,** the answer says why. When a button is disabled, a field above it is often missing or
wrong. In a page inside the page you cannot act: ask the person to do that step.

## Find out why something fails

These steps need testing switched on in AWB. Without it, `devtools` is refused: press once, read the page and the answer,
and say that you cannot see the requests.

1. **Before the first press, call `list_network_requests`** (toolkit `devtools`). Only what happens after that is recorded.
   On another site than `localhost` it can bring up a card, so say before it, in one sentence, what you look for: "I want
   to see why Save fails."
2. Press once with `browser_click`. The answer names the requests that failed, and errors in the page's own code.
3. Read the failed one with `get_network_request`. Name the proof: the status, the error text, or the file and line.
4. **Look for a second cause.** The first one can hide the next. When nothing was sent, reload the page and press once
   more. When something was sent, do not press again: it may save twice. Say that you did not try it again.

A yes to testing is no yes to send, buy or delete. After it those presses may no longer ask, so do them only when the
person asked for that very thing.

## Files

- **From a site:** click the download once. The answer says where the file went. Open it before you speak about it.
- **To a site:** `browser_file_upload {"paths": ["reports/march.pdf"], "reason": "..."}`, with names from the project's folder.
  When a button asks for the file, click it first. A plain file field needs no click.
  The person is asked first (with testing switched on, not on `localhost`), so say before it, in one sentence, which file
  goes where. Then read the page: it must show the file. Sending the form is a step of its own.

## Before you say "done"

- [ ] You read the page after the last press, and saw the proof.
- [ ] You name that proof: "Order 1042 is refunded, the page says so."
- [ ] You say what is not done, and who has to do it.
