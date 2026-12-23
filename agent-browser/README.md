# agent-browser

Skills for using the person's own browser well from an AgentWorkBench (AWB) chat.

AWB ships the tools (`OpenBrowserTab`, `RunBrowserTool`, `CloseBrowser`) and enforces the rules: when the
person is asked, which sites are blocked, how many tabs a chat may have, which fields are never filled.
These skills hold the advice on using the tools well, so it can improve without a new AWB.

A skill never loosens a rule. Without this plugin the tools work the same, and AWB's own short texts
still hold every safety sentence.

## Skills

- **browser-tabs**: reuse a tab, open a second one, close it. Use a tab the person gave with `@` or named
  in words. Which browser a page opens in, a page the person moved, and what to do when it fails.
- **browser-actions**: read, act and check with few calls. Forms, waiting, the card that asks the person,
  a no, and a press whose outcome nobody knows.
- **browser-testing**: find out why a page fails: scripts, the requests a page sends, an app on localhost.
  When the person is asked first, and what a yes does not allow.
- **browser-files**: bring a download into the project and check it, or attach a project file to a site.
  Where a file went when it did not arrive, and the question before one leaves.

## Where they load

A chat loads a skill through the `Skill` tool of its sandbox. In AWB these modes have it: Workspace Agent,
Mini Web App Builder, Workflow Author, and a mode of your own with the `Skill` sandbox tool ticked. General
Assistant does not have it today.

## Changing a skill

- Write only what the built AWB does. Check it in AWB's code: `src/BrowserExtension` and
  `src/Server/Services/AgentWorkBench.Agents.Runtime/BrowserOutposts`.
- Leave safety sentences in AWB. A chat without this plugin needs them too.
- `metadata.agent-browser-version` names the version of AWB's browser protocol that the skill was written
  for. When that changes, check the skill and bump this plugin's version.
