# agent-browser

Skills for using the person's own browser well from an AgentWorkBench (AWB) chat.

AWB ships the tools (`OpenBrowserTab`, `RunBrowserTool`, `CloseBrowser`, and for taught jobs `ReadPlaybook`,
`SavePlaybook` and `RunPlaybook`) and enforces the rules: when the
person is asked, which sites are blocked, how many tabs a chat may have, which fields are never filled.
These skills hold the advice on using the tools well, so it can improve without a new AWB.

A skill never loosens a rule. Without this plugin the tools work the same, and AWB's own short texts
still hold every safety sentence.

## Skills

- **browser-tabs**: reuse a tab, open a second one, close it. Use a tab the person gave with `@` or named
  in words. Which browser a page opens in, a page the person moved, and what to do when it fails.
- **browser-actions**: read, act and check with few calls. Forms, waiting, the card that asks the person,
  a no, and a press whose outcome nobody knows. Find out why a button or a save fails. Files to and from a site.
- **side-panel**: work beside the person in the tab they look at. Show it on the page, read elsewhere, add to their
  text and leave theirs alone, answer on a mark's card.
- **run-a-job**: run a job that the person taught. Start it by the id that comes with its `@` name, do only the
  step it hands over, and never press a second time what nobody confirmed.
- **learn-a-job**: turn what the person showed into a job. Ask when not to do it, keep its proofs, say what the saved
  version changed.

## Where they load

A chat loads a skill through the `Skill` tool of its sandbox. In AWB these modes have it: Workspace Agent,
Mini Web App Builder, Workflow Author, and a mode of your own with the `Skill` sandbox tool ticked. General
Assistant does not have it today.

## Changing a skill

- A skill stays only when a trial shows a use: the same task with and without it, and with it the agent takes fewer steps
  or avoids a mistake that you can name. Two skills were cut by that rule before the first release, one on testing pages and
  one on files. AWB's own answers already told the agent nearly all of it. What helped moved to **browser-actions**.
- Write only what the built AWB does. Check it in AWB's code: `src/BrowserExtension` and
  `src/Server/Services/AgentWorkBench.Agents.Runtime/BrowserOutposts`.
- Leave safety sentences in AWB. A chat without this plugin needs them too.
- `metadata.agent-browser-version` names the version of AWB's browser protocol that the skill was written
  for. When that changes, check the skill and bump this plugin's version.
