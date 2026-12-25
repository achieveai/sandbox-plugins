---
name: learn-a-job
description: "Use when the person showed a job in their browser in AgentWorkBench and wants it made ready or changed: a playbook, a recording, \"the job I showed you\", a step they asked about, \"skip this when\", \"only if\", \"make it shorter\", \"give it a name\", with ReadPlaybook and SavePlaybook. Covers which changes make a step count as new, blanks and their questions, conditions, proofs, using the requests of each step to leave steps out, what to ask the person, and names. For doing a job, use run-a-job."
metadata:
  agent-browser-version: "1"
---

# From a recording to a job they can approve

Goal: a job the person can check in two minutes, with as few new steps as possible.

When a tool's answer says something else than this page, follow the answer. AgentWorkBench (AWB) enforces its
own rules.

## What is free, and what costs the person work

- **Free:** the job's `name` and `explanation`, a blank's `ask`, and a step's `do`, `note`, `proof` and `within`.
- **Makes a step new:** any change of its `kind`, `who`, `tab`, `role`, `name`, `near`, `page`, `value` or `enter`, and
  another step before it. Changing or removing a `when` that is there does it too, for the step it leads to. A new
  step is dashed, and asks at every run at least until they press "That is right" on it.
- **So never rename a blank.** Its name stands in those parts, and every step that uses it would be new. Write a
  better `ask` instead.
- **Add beside, not between.** A step put between two others makes the second one new too.
- **What changed on the site, let them show.** What they show counts as seen, what you write is new. When a run stops at
  that step, they press "Show me the new way" in the side panel. It is not there while a newer version waits for their
  approval, so do not save one first.
- **Save once, with everything in it.** They have to approve each version, and do it once with you before it runs alone.

## Make it fit the next time

- **Read their notes first.** `explanation` and each `note` are what they said while they showed it. "Only if" and
  "except" in there are conditions that no step has yet.
- **`ask` is a question they can answer without the page:** "Which member number?", not "Which one?".
- **A blank that no step uses is still asked for.** Take it out.
- **"Only if", else leave it:** put `when` on the way that is there. Where it does not hold, the job ends. No step
  becomes new. A second way is for when something else has to be done, and it makes the step it leads to new.
- **Write `when` as something that page shows,** in at most 40 letters: "the card says Expired". You read it there,
  after the step before, and choose.
- **Give each step that changes something a `proof`:** words that come only after it, without this time's names or
  numbers. Without one, a step that asks makes them say at every run whether it happened, and a step that does not ask
  goes on unchecked when the job runs alone. If you do not know the words, ask.

## Make it shorter

- **`requests` says what a step does.** With only `GET` it looked something up. With `POST`, `PUT`, `PATCH` or `DELETE`
  it changed something. A step with `unseen` may have sent more than `requests` says: keep it.
- **Clicks at the start that only lead to a page: give the last one a `proof`.** Once they did this version with you, AWB
  can open that page directly. It does so only when none of the clicks asks, is new or has `unseen`, and when the page's
  address has no gap and holds every blank used before it. So do not promise it.
- **Elsewhere the clicks stay, or you write a `go` step.** It is new, and so is the step after it.
- **A `*` in a `page`, or nothing after a `=`, is a piece that AWB left out,** because it may be a key. Keep the clicks
  that lead to such a page. The job cannot open it directly. Never guess the piece.

## Ask little, and say it plainly

- **Ask before you save.** When no note says when not to do it, ask that first.
- **At most three questions, in one message,** and only what the recording cannot show: when to do it differently,
  what to do when something is missing, and, for a step without a `proof`, how they see that it worked.
- **Never promise that a step will not ask.** Only they can turn that off, at the step.
- **Name it by what it gets done:** "Renew a membership". In `do`, use their words, at most 80 letters.

## Before you say it is ready

- [ ] You told them what is different, one line each, and which steps are new and why.
- [ ] You told them to look at it under "Jobs you showed" in the side panel.
