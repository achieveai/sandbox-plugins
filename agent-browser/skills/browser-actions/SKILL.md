---
name: browser-actions
description: "Use when you read, click, type, fill a form, choose from a list, press a key, wait or take a picture in a page of the person's own browser in AgentWorkBench, with RunBrowserTool on a handle that starts with u-. Covers how to finish with few calls, when a press makes AWB ask the person first and what their no means, and what to do after outcome_unknown, read_first, page_changed, needs_approval, not_now, no_answer, person_said_no, secret_field, person_text, element_not_clickable, page_loading or browser_busy. For opening, reusing and closing tabs, use browser-tabs."
metadata:
  agent-browser-version: "1"
---

# Acting in the person's own browser

Goal: do the job in few calls, press each button once, and always know how it ended.

AgentWorkBench (AWB) enforces its own rules whatever this page says. When a tool's answer says
something else, follow the answer.

## Read, act, check

A form, from start to end, in five calls:

1. `OpenBrowserTab {"url": "https://shop.example/returns/new"}`
2. `browser_snapshot`: the page as text, with a ref such as `e14` for each element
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
| `browser_click`, `browser_hover` | `{"target": "e25"}` |
| `browser_type` | `{"target": "e8", "text": "blue lamp", "submit": true}` (`submit` presses Enter) |
| `browser_select_option` | `{"target": "e17", "values": ["Damaged"]}` |
| `browser_press_key` | `{"key": "Escape"}` |
| `browser_wait_for` | `{"text": "Saved"}`, `{"textGone": "Loading"}` or `{"time": 5}` |
| `browser_take_screenshot` | `{"type": "jpeg"}` |
| `browser_drag` | `{"startTarget": "e12", "endTarget": "e30"}` (only where AWB has testing switched on) |

## Fewer calls

- **Go straight to an address you know.** Links in a snapshot have a `/url:` line; put the site in front
  of a short one such as `/orders/1042`. Many sites put a search in the address too. That skips menus and
  lists. Use it to reach pages, never to send, buy or delete.
- **Read the text, not a picture.** A snapshot covers the whole page and gives the refs. A picture
  shows only the visible part and gives none. Take one only for how something looks, such as a chart.
- **No scrolling.** An action brings its element into view by itself.
- **Search with one call:** `browser_type` with `"submit": true`.
- **Use a snapshot until the page changes.** Only the refs of your last snapshot count. Filling
  fields does not need a new one, unless the answer says that the page changed something.
- **Send one call in a tab, and wait for its answer.** A read sent together with a click may show the
  page from before the click.
- **A page over 40,000 characters is cut.** Reading again gives the same part. Go to a narrower page:
  a search, a filter, the next page of the list, or the item itself.

## Forms

- One `browser_fill_form` takes up to 50 fields. It sends nothing.
- Dates go in as `2026-12-31`, times as `16:30`, both with type `textbox`.
- `combobox` works for a real list. If the answer says that it cannot be set, click it, read, and click
  the option.
- Leave out passwords, card numbers and codes. One such field stops the whole call (`secret_field`).
  Fill in the rest, and ask the person to type that one in the tab. Then read the page.
- A tick box such as "Subscribe" needs the person's yes. Leave it out too, and use `browser_click`.
- "Only the first 3 fields were filled": the rest is still empty. Fix the named field, and send only
  the rest.
- Check the values before a button that sends. The person sees them on the card.

## Waiting

- Opening, going to a page and clicking already wait for the page to load.
- To wait for a result, wait for its words: `browser_wait_for {"text": "Report ready"}`. One call waits
  up to 15 seconds. Do not take snapshots in a loop.
- `page_loading` or `"loading": true`: the site is slow. Nothing is wrong yet. Wait, then read.

## When AWB asks the person

Some presses need the person's yes. AWB shows them a card, and your call waits up to 3 minutes.

- **What brings up a card:** a button, link or tick box that may send, buy, book, post, confirm or delete
  something. Often also a form's own button, Enter in a message box, and a bare "OK" or "Next" beside
  text you typed.
- **What usually does not:** links to pages, menus, searching, filtering, filling fields.
- **AWB knows these words in seven languages:** English, German, French, Spanish, Portuguese, Italian and Dutch.
  In another language, or on a button that is only a picture, no card may come. When such a press could send,
  buy, book or delete, ask the person in the chat first.
- **A drag counts as a press.** A drop can move, send or delete something. Drag once, then read.
- **Help them decide.** Before the call, say in one sentence what you will press and why. Fill in
  everything first: the card shows the fields.
- **One yes is one press.** A site's own "Are you sure?" brings up a second card.
- **A no is an answer.** After `not_now`, stop. Say what is not done, and ask what to change.
- **Silence is not a yes.** After `no_answer`, nothing was done. Say that it waits for them, and go on
  with other work.
- **Never look for a way around a card,** such as Enter instead of the button, or the address behind it.
- `person_said_no`: they did not say yes twice. AWB asks again only after they write to you.
- `needs_approval`: this chat cannot show a card. Ask them to press it in the tab.

## `outcome_unknown`: look first, never repeat

The press may have happened. Pressing again could order twice.

1. Read the page. Look for proof: a confirmation, a new row, an order number.
2. No proof? Look where it would show, such as the list of orders or sent mail.
3. Still not sure, and it could send, buy or delete? Tell the person what you saw, and ask.
4. Press again only when you know that it did not happen.

A page that looks unchanged proves nothing. After a read or a picture, just try again. After typing, read
the page before you type again.

## Other answers

| Answer | What to do |
| --- | --- |
| `read_first` | Nobody knows yet how the last press ended, or the person just gave you this tab. Take a snapshot first. |
| `page_changed` | The page changed before the press, so nothing was sent. Read it. If it is still right, press again. |
| `person_text` | The person typed there, and you cannot replace it. Ask them to clear it, or leave it. After `browser_navigate_back`: the tab stayed where it is, so nothing of theirs was lost. |
| `element_not_clickable`, "no element e12 now" | The page was redrawn. Take a snapshot, and use the new ref. |
| `element_not_clickable`, "Something covers" | A banner or dialog is in the way. Read, close it, then click. |
| `element_not_clickable`, "disabled" | A field above it is often missing or wrong. |
| "a page of its own" | You cannot act in a page inside the page. Ask the person to do that step. |
| "The page asks for a file" | Attach one, or close the window: see browser-files. |
| "A question was cancelled" | The site asked something, and it was not done. Ask the person to do this step. |
| `browser_busy`, "One press per message" | The second press was not made. Look at the first answer, then decide. |
| `browser_busy`, other words | Nothing was done. Try again in a moment. |
| `screenshot_too_large` | It would be too large again. Use `browser_snapshot`. |

## Before you say "done"

- [ ] You read the page after the last press, and saw the proof.
- [ ] You name that proof: "Order 1042 is refunded, the page says so."
- [ ] You say what is not done, and who has to do it.
