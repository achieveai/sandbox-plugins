---
name: browser-tabs
description: "Use when you open, reuse, close or choose tabs in the person's own browser in AgentWorkBench, with OpenBrowserTab, RunBrowserTool or CloseBrowser (handles that start with u-). Covers which tab to reuse, when two tabs are worth it, a tab the person gave with @ or named in words such as \"use my mail tab\", which browser a page opens in, and what to do while the person has taken a tab over or their browser is away. For reading, clicking and typing in a page, use browser-actions."
metadata:
  agent-browser-version: "1"
---

# Tabs in the person's own browser

Goal: few tabs, few questions to the person, and nothing of theirs lost.

When a tool's answer says something else than this page, follow the answer. AgentWorkBench (AWB) enforces its
own rules.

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

- **Stay in the tab you have.** `browser_navigate` keeps the handle. `OpenBrowserTab` gives a new one, and
  often takes over that same tab, so the old handle stops working.
- **An open can cost a question.** When the person already has that site open, AWB may first ask them which tab
  to use. That can take up to 3 minutes.
- **`newTab` only when you need both pages at once.** If you can note what you need and move on, one tab is enough.
- **A chat has at most three tabs.** The person can set fewer. With no room left, your oldest tab is taken over.
- **An idle tab closes itself,** after 10 minutes unless the person chose another time. Keep the address of a
  page you will need later, not just its handle.
- **Close each tab when its part of the work is done,** not at the very end. When the person should look at the
  result, leave it open, tell them, and give the address too.

## A tab that belongs to the person

They give you one with `@`, by naming it, or by choosing it when AWB asks. Their work is in it.

- **Stay on what they gave it to you for.** For another site, open a tab of your own.
- **Give it back when you are done.** `CloseBrowser` ends your use and leaves the tab open.
- If they typed something there and you go to another address, their tab stays as it is. The page opens in a
  new tab of yours, and your handle now names that one.
- In `tab`, put only words that the person wrote. Never guess others.

**They can take over any tab you work in, and hand it back later.** While they have it, do not open the same page
elsewhere, and do not ask them to hurry. Go on with other work, or say what you wait for and end your turn. When
you have it back, read the page and see what they did already, so that nothing is done twice.

## Which browser

Leave out `browser`. AWB picks, and the result says which one (`on`) and why.

- Pass `browser` only when they wrote its full name, such as "Chrome on Laptop".
- Name the browser to the person when they have more than one: "I opened it in Chrome on Laptop."
- They can move your page to another browser. The next answer gives the new handle. What you typed there did not
  move along.
- A page on `localhost` works only in the browser on that same computer. Do not try the others.

## When the answer is no

The answer says what happened and what to do. Beyond that:

- **A no stays a no.** They blocked the site, stopped you in a tab, or chose to open nothing: do not look for another
  way in, and do not open it again. Ask how to go on.
- **Their browser is away:** say which one, and ask them to open it. Then stop and wait for their message.
- **A handle has ended:** what you typed in that page is gone. Open and read it again only if you still need it.
- **Never hand browser work to a sub-agent.** Only the chat's main agent can use their browser. Read the page
  yourself, and pass on what the sub-agent needs.

## Before you finish

- [ ] Every tab you opened is closed, or left open on purpose and named to the person.
- [ ] Every tab of theirs is given back.
- [ ] You told them about anything you left half done in a page.
