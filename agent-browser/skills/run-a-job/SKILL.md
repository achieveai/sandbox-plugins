---
name: run-a-job
description: "Use when the person wants a job done that they showed you before in their browser in AgentWorkBench: they name it with @, or say \"do the job I showed you\", \"run it for these three\", \"do it alone this time\", \"show my colleague how it goes\", with RunPlaybook and ReadPlaybook. Covers finding the job, which of the three ways fits, several in a row, what to do when a step is handed to you, what a stop means, never pressing a step twice, and what to say at the end. For changing it, use learn-a-job."
metadata:
  agent-browser-version: "1"
---

# Do a job the person showed

Goal: every step done once, and an honest word about what came of it.

When a tool's answer says something else than this page, follow the answer. AgentWorkBench (AWB) enforces its
own rules.

## Find it and start

- **You cannot look a job up.** Without its id, ask them to name it with `@` in the message box: the id then comes with
  the message. A job that is missing there is not approved yet, or belongs to another project.
- **Do not click a job together from memory** because you have no id. They approved that job, not your copy of it.
- **They want to learn it, or press everything themselves:** `show_me`. Do not ring one thing after another yourself.
  It does not count as done together, so it does not open the way to `do_it`.
- **Several of them are several runs,** one after another. Go on to the next one only after `done`.

## When a step comes to you

- **They were asked already** when a thing was not found or there were several, and chose that you look. Do not ask again,
  and do not press what only looks alike. The page is in the answer, so you need no snapshot first.
- **Something is in the way,** such as a notice over the page: close it, and call again without `step`.
- **You did the step yourself:** say "done" only when the page shows it. The run looks too where it knows what to look for,
  and asks them when it is not there. Where it does not know, your word is all they get.
- **A pause after two minutes is no news for them.** Call again at once, in the same turn.
- **A condition that the page does not answer:** ask them. Do not take the way that is likely.
- **It is about somebody else:** the page shows another name or number than they said. End the run with "stop" and tell them.

## When it stops

- **They said no:** they do not want this press. Ask what to change. Do not do the rest by hand.
- **They said a step is wrong:** the job is wrong, not this run. Ask what it should be, and offer to change the job.
- **Nobody knows whether a press went through:** press nothing yourself, and open no address behind it. When the run says
  `waiting`, tell them what is missing, and call `RunPlaybook` again once it is there: it looks where it can, and asks
  them. After `stopped`, say so, and start no new run before they
  tell you what happened. A list that does not show it yet proves nothing.

## What to say at the end

- **Say whom or what it was for.** The list of steps names only the blanks: "member", not "member 88".
- **Say what was checked, and what was not.** Only a step with "the page showed" was seen to work. Of the others say
  "pressed", not "done", and which page to look at.
- **`done` can also mean that it ended early,** because a condition did not hold. Then say what was not done, and why.

## Before you finish

- [ ] No run is left open: it ended, or they know what it waits for.
- [ ] They know of every step that nobody saw working.
