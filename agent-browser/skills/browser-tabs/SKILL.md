---
name: browser-tabs
description: "Use when you open, reuse, close or choose tabs in the person's own browser in AgentWorkBench, with OpenBrowserTab, RunBrowserTool or CloseBrowser (handles that start with u-). Covers which tab to reuse, when two tabs are worth it, a tab the person gave with @ or named in words such as \"use my mail tab\", which browser a page opens in and why, a page the person moved to another browser, and what to do after browser_offline, tab_closed, browser_not_found, person_has_tab, no_browser_chosen, tab_in_use or address_refused. For reading, clicking and typing in a page, use browser-actions."
metadata:
  agent-browser-version: "1"
---

# Tabs in the person's own browser

Goal: few tabs, few questions to the person, and nothing of theirs lost.

AgentWorkBench (AWB) enforces its own rules whatever this page says. When a tool's answer says
something else, follow the answer.

## Choose in one look

| You want | Do |
| --- | --- |
| Your first page | `OpenBrowserTab {"url": "https://shop.example/orders"}` |
| Another page, and you are done with this one | `browser_navigate` with the handle you have |
| The page before this one | `browser_navigate_back` with that handle |
| Two pages at once, such as a list and a form to fill from it | `OpenBrowserTab {"url": "https://shop.example/returns", "newTab": true}` |
| A tab the person wrote about: "use my mail tab" | `OpenBrowserTab {"tab": "mail"}` |
| You are done with a tab | `CloseBrowser {"browserHandle": "u-..."}` |

Going to another page in the tab you have:

```json
{"browserHandle": "u-...", "toolkit": "playwright", "toolName": "browser_navigate",
 "toolArguments": {"url": "https://shop.example/orders/1042"}}
```

## Reuse before you open

- **Stay in the tab you have.** `browser_navigate` keeps the handle. `OpenBrowserTab` gives a new
  one, and the old handle then often stops working, because the open took over that same tab.
- **An open can cost a question.** When it would add a tab on a site the person already has open,
  AWB may first ask them which tab to use. That can take up to 3 minutes.
- **A click that opens a new tab keeps your handle.** It now names the new tab. Nothing else to do.
- **`newTab` only when you need both pages at once.** If you can note what you need from the first
  page and move on, one tab is enough.
- **A chat has at most three tabs.** The person can set fewer. With no room left, `newTab` too takes
  over your oldest tab. Read `result`: it names the handle that no longer works.
- **An idle tab closes itself,** after 10 minutes unless the person chose another time. So keep the
  address of a page you will need later, not just its handle.

## Close what you opened

- Close each tab when its part of the work is done, not at the very end.
- `"closed": true` means it is gone.
- `"closed": false` means it stays open for the person: they are looking at it, or have used it.
  That is fine. The handle has ended all the same. Do not try to close it again.
- When the person should look at the result, leave the tab open and tell them. Give the address too: an
  idle tab closes itself.

## A tab that belongs to the person

They give you one with `@`, by naming it, or by choosing it when AWB asks. It is their tab, with
their work in it.

1. **Read it first** with `browser_snapshot`. A press before the first read is refused.
2. **Stay on what they gave it to you for.** For another site, open a tab of your own.
3. **Give it back when you are done.** `CloseBrowser` ends your use and leaves the tab open.

- If they typed something there and you go to another address, their tab stays as it is. The page
  opens in a new tab of yours. The result says so, and your handle now names the new tab.
- If a click there opens a new tab, that one is not yours. The result gives its address. Open that
  address if you need it.

### When they take a tab over

With a right-click the person can take over any tab you work in, and later hand it back.

- `person_has_tab`: they are working there now. Your tab and handle stay. Do not try again in a loop, do
  not open the same page elsewhere, and do not ask them to hurry. Go on with other work, or say what
  you wait for and end your turn.
- After they hand it back, the first press answers `page_changed`. Read the page first, then see what
  they already did, so you do not do it twice.
- `outcome_unknown` when they took it over in the middle of a step: something was typed or run. Do not
  repeat it. Read the page when you have it back.

### Naming a tab in words

- Put in `tab` only words that the person wrote, such as `mail` for "use my mail tab".
- Leave out `url` to use the tab as it is. With `url`, the tab goes to that address.
- `tab_not_named`: they did not write those words. Do not guess others. Ask them to name the tab, or
  to pick it with `@` in their next message.
- `tab_not_found`: no open tab fits, or they took it back. Tell them.

## Which browser

Leave out `browser`. AWB picks, and the result says which one (`on`) and the reason (`why`). In short:

1. the browser the person picked with `@`, or whose full name they wrote
2. the one this chat used last
3. the only one online
4. the one they are typing in
5. else AWB asks them, and without an answer it takes the one they use

- Pass `browser` only when they wrote its full name, such as "Chrome on Laptop". Any other name is
  ignored.
- Name the browser to the person when they have more than one: "I opened it in Chrome on Laptop."
- They can move your page to another browser with **Change**. Your next call then answers
  `browser_not_found` with the new handle. Use that one, and read the page first. What you typed
  there did not move along.
- For a page on `localhost`, only the browser on that same computer shows the right page. Do not try
  the others. In a chat that runs on an outpost, AWB may ask the person once which browser is there.

## When it does not work

| Answer | What to do |
| --- | --- |
| `browser_offline`, "still connecting" | Nothing was done. Try once more after a few seconds. |
| `browser_offline`, not connected | Say which browser, and ask them to open it. Then stop and wait for their message. |
| `tab_closed`, `browser_not_found` | The handle has ended. If the message names a new handle, use that. Else open the page again if you still need it, and read it: what you typed is gone. |
| `tab_closed`, "The person stopped the agent" or "took this tab" | That was their choice. Do not open it again. Ask how to go on. |
| `person_has_tab` | They took the tab over. Wait for their message, or go on with other work. |
| `no_answer` | They did not say in time which browser is on the outpost's computer, so nothing opened. Tell them, and go on with other work. |
| `no_browser_chosen` | They chose to open nothing. Do not open it again. Ask what they want instead. |
| `tab_in_use` | They are looking at every tab you have, or something else holds the tab. Read the message, tell them, and go on with other work. |
| `address_refused`, "does not allow agents on this site" | They blocked the site. That is a no. Do not look for another way in. |
| `address_refused`, "AgentWorkBench itself" | Agents may not use an AgentWorkBench page. Tell the person what to look at or press there. |
| `extension_outdated` | Ask them to update the AgentWorkBench extension in that browser. |
| `root_agent_required` | Only the chat's main agent can use their browser. Never hand browser work to a sub-agent: read the page yourself and pass on what it needs. |
| `owner_turn_required` | This turn was not started by the person. Say what you need, and wait for their message. |

## Before you finish

- [ ] Every tab you opened is closed, or left open on purpose and named to the person.
- [ ] Every tab of theirs is given back.
- [ ] You told them about anything you left half done in a page.
