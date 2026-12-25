---
name: side-panel
description: "Use when the person writes to you from AgentWorkBench's side panel, beside a page of their own browser: they say \"this page\", \"here\" or \"this field\", ask how or where to do something on it, want help with a text they began, or ask about numbered marks on the page. Covers whose tab it is, adding to their text, showing where to press instead of pressing, when to answer on a mark's card, and what to do after they closed the panel. For choosing tabs use browser-tabs; for clicking and forms use browser-actions."
metadata:
  agent-browser-version: "1"
---

# Beside the person's page

Goal: help on the page they look at, without taking it over.

When a tool's answer says something else than this page, follow the answer. AgentWorkBench (AWB) enforces its
own rules.

## Their page

- **"Here" is the tab whose handle came with the message.** Do not ask which page they mean.
- **Do not lead their tab away.** Look things up in a tab of your own, and write what you found in the chat.
  They do not see that tab.
- **They work there while you do.** Read the page again before you act on something you read some messages ago.

## Their text

- **Choose the place before you type.** Without a click, your text goes in front of theirs. To go on after it, click
  right behind their last word (on a picture, with `browser_mouse_click_xy`), then type. A click on the box as a whole,
  or inside a word, does not count. Your text goes on in the same line: begin it with a line break for a line of its
  own. The answer says where it went.
- **When a field does not take your text, write it in the chat, ready to copy.** Say which field it is for. They
  choose whose words stay. Do not try to remove theirs with keys.

## Show, or do

- **"How do I", "where is": show it.** "Do it", "change it": do it. A yes to "Shall I show you?" is not a yes to press.
- **Several presses are several rings.** Ring the first thing with `browser_highlight`, wait with
  `browser_wait_for` for words that their press brings or takes away, read, ring the next one.
  Do not write the whole way as a list: the page may look different after each press. For a job that they taught you,
  `RunPlaybook` with `show_me` does all this.

## Marks on the page

- **One card, one matter.** Answer each question where it was asked, and put a question of yours on the card that it
  belongs to. What concerns the whole page goes in the chat.

## After they closed the panel

- Say what is done and what is missing, and end your turn. Work that never needed their page can go on.

## Before you finish

- [ ] Their own words are still on the page as they wrote them.
- [ ] You said what you changed there, and what is left for them to press.
- [ ] Every mark has its answer.
