---
name: manage-projects
description: >-
  Use when the user wants to create, set up, change, copy or share an
  AgentWorkBench project (also called a workspace), or a project template
  (workspace template) for a team or user group: "make me a workspace for
  marketing", "add or remove a marketplace, plugin or env var here", "make a
  template from this project", "roll this setup out to the sales team", "onboard
  my team", "why can't I change this setting?". Also use to ship a ready Mini App
  inside a plugin: "ship an app in our plugin". Says which tool to call and in
  what order: ListProjects, GetProjectSetup, CreateProject, UpdateProjectSetup,
  ListProjectTemplates, GetTemplate, SaveTemplate, DeleteTemplate,
  AssignTemplate, TemplateNeeds. Not for scaffolding a code project, editing .env
  files, or building the app itself (use mini-app-sdk).
argument-hint: <what to set up or change>
user-invocable: true
---

# Manage projects and project templates

A **project** is what some people call a workspace: one folder, its chats and its settings.
A **setup** is those settings as one document: marketplaces, plugins, environment variables, default
mode and model, and more.
A **template** is a setup an admin gives to user groups. Their members get a project from it when they
sign in, or start one themselves.

These are AgentWorkBench tools, not files. Never edit project settings by writing files.

## Pick the tool

| The user wants to | Call, in this order |
|---|---|
| See their projects | `ListProjects` |
| See how a project is set up | `GetProjectSetup` (no id = this chat's project; the Super Agent's chat has none, so send an id there) |
| Know why a setting cannot be changed | `GetProjectSetup`, then read `level` and `fixedFields` (see What a member may change) |
| Start a new project | `ListProjectTemplates`, then `CreateProject` with a `template` if one fits. To add something to it, see rule 3 |
| Add or remove a marketplace, plugin, variable or default | `GetProjectSetup`, then `UpdateProjectSetup` |
| See which templates exist | `ListProjectTemplates` |
| Make a template from a project (admin) | `GetProjectSetup`, then `SaveTemplate` with `fromProjectId` |
| Make or change a template (admin) | `GetTemplate` when it exists, then `SaveTemplate` |
| Give a template to a group (admin) | `ListProjectTemplates`, `TemplateNeeds`, then `AssignTemplate` |
| Stop offering a template to one group (admin) | `TemplateNeeds` for the `groupId`, then `AssignTemplate` with `level` null and `createAtSignIn` false |
| Remove a template for good (admin) | `ListProjectTemplates`, then `DeleteTemplate` |

If a tool in this table is not in your tool list, load it with your tool search first. If it still is not
there, say so and point to the screen: **Project settings** for a project, **Tenant settings > Templates**
for a template.

## The chat becomes private

Once one of these tools answers with project data, this chat is private for good: it and its forks can never be shared.
A denied card does not undo that. A chat that is shared already is refused (`shared_chat`): ask them to do it in a chat that is not.

- If the user said they want to share this chat, tell them first and offer to do the project work in a new one.
- If sharing later fails with `project_tools_not_shareable`, this is why. They can start a new chat and share that.

## What a member may change

`GetProjectSetup` returns `level`. Tell the user what it means before you try a change.

| Level | What the member can do |
|---|---|
| `locked` | Nothing. The template decides, and its updates arrive by themselves |
| `addOnly` | Add their own items. What the template set stays fixed |
| `starter` | Change everything. The template was only the starting point |
| none | An ordinary project: its owner changes everything |

`fixedFields` lists the fields a member can add nothing to. `effective` is what the project runs with. On an
`addOnly` project, `own` is what the member added: a list item or variable in `effective` but not in `own` comes from
the template. For single settings, go by `fixedFields`.

## Rules for every change

1. **Read first.** Change nothing you have not read in this turn. Send back the revision you read
   (`expectedSetupRevision` or `expectedRevision`).
2. **Send only the fields you change.** A field you leave out keeps its value. `null` clears a field.
   Inside `env` and `starterFiles`, `null` keeps a value instead (rules 4 and 5). For `marketplaces` and `plugins`,
   `null` means all of them (rule 3). `approvals`, `toolDefaults` and `needs` are replaced whole: send every part you want to keep.
3. **A list replaces the whole list.** What you start from depends on the project:
   - **An ordinary or `starter` project:** start from `effective`. Send the old items plus the new one.
   - **An `addOnly` project:** start from `own`. Send the member's own items plus the new one, and never the
     template's items: sending them is refused. The same holds for names in `env`. A list missing from `own` only
     means the member has added nothing yet.
   - **In `effective`, or in a template's `setup`, an empty or missing `marketplaces` list means every marketplace**
     (on an outpost: none), and a missing `plugins` list means every plugin. Do not "add" one to it: a list of one takes all the others away.
     Tell the user they have it already, or ask if they want only that one.
   - **When `plugins` is a list, a new marketplace brings none of its plugins.** Ask which ones, and add them to
     `plugins` in the same call.
   - **To remove an item, send the list without it.** For no plugins at all send `"plugins": []`. Outside an outpost
     nothing says "no marketplaces": `[]` and `null` both mean every one. If the user removes the last one, tell them
     this and ask before you call.
   - **A new project from a template:** at `starter`, call `GetTemplate` first. Send only the list you change: the
     template's items plus the new one, with `null` for each variable to keep. At `addOnly`, send only the new items.
     At `locked`, send no `setup`.
4. **Environment values come back as `null`.** That means "hidden", not "empty". Send `null` to keep a value.
   A name you leave out of the map is removed.
5. **Starter files also come back with `text: null`.** Send `null` to keep a file as it is.
6. **The user is asked.** Every write shows them the change and waits. Say what you will change and why
   before you call. If they deny it or do not answer (`denied`), nothing was saved. Stop, and do
   not send it again in any form unless they ask.
7. **A shortened answer is marked.** Over 32 KiB, the longest texts are cut and marked. Never send a cut text back:
   it is refused. Leave that field out, or write it new.
8. **Never put a password, token or key in a setup.** Everyone who gets the template can read it. Use the
   user's connections or the organization's shared keys instead.
9. **Never guess an id.** No tool here lists marketplaces, plugins, modes or models. Take the exact id from a setup
   or template that already uses it. If none does, ask the user for the exact id. The name on the screen is not always
   the id: if they only know the name, ask them to set it in **Project settings**. (The Super Agent's chat can also
   use `ListModes` and `GetAgentSettings`.)

Every field, with limits: [reference/setup-fields.md](reference/setup-fields.md).

## Give a group a ready project (admin)

1. Agree on the setup. Copying a project that already works is an easy start, but **it copies the values of the
   project's variables too**, and everyone in the group can then read them. Before you save, show the user the
   variable names from `GetProjectSetup` and ask which hold a secret.
2. `SaveTemplate` with `fromProjectId`, a short name and a description that says who it is for. In its `setup`, send
   `env` with only the safe names, each `null` to keep its value. A name you leave out is not copied. Send
   `"env": null` to copy none.
3. `TemplateNeeds` with the template alone lists the groups and their ids. Call it again with the group. It lists what the group may not use yet.
4. Tell the user what is missing. Ask which of it to grant.
5. `AssignTemplate` with a level, `createAtSignIn`, and in `grants` exactly the items they agreed to.
   Leave `grants` out to grant nothing.
   - It replaces the group's whole offer. When the group has the template already, read its row under `groups` in
     `ListProjectTemplates` and send its `createAtSignIn` and `projectName` again, unless the user wants them changed.
   - `projectName` names the project made at sign-in. Left out, it is the template's name.

Choose the level by the reader: `locked` for people who should not touch settings, `addOnly` for most
teams, `starter` for advanced users.

**Before you change a template that is in use,** say how many projects follow it (`ListProjectTemplates` tells you):
saving changes them at once. Projects made at level `starter` are never changed.

`fromProjectId` does not copy files, chats, personal keys or the project's `AGENTS.md`.
The answer lists what was left out. Tell the user.

Deleting a template keeps the projects. They stop following it and their owners can edit them.

## When a call is refused

Do not repeat a refused call unchanged.

| Code | What to do |
|---|---|
| `setup_revision_conflict`, `template_revision_conflict` | Someone else changed it. Read again, apply the change to the new version, tell the user |
| `changed_since_asked` | The project or template changed while the user was reading the card. Nothing was saved. Read again, then ask again |
| `template_locked` | The template decides everything here. Say so, and that a tenant admin can change it |
| `fixed_by_template` | First check that you sent only the member's own items (rule 3). If you did, the template holds this: say so, and that a tenant admin can change it |
| `template_not_found` | It is gone, or not offered to this user. Call `ListProjectTemplates`: only a row with a `level` can start a project. An admin also sees the others; assign one to a group they are in first |
| `template_already_used` | The user has a live project from it. Offer that one. If the message does not name it, it is hidden: say so |
| `unsupported_marketplaces`, `unsupported_plugins` | The name is wrong, or this user may not use it. Ask for the exact name. Do not try others |
| `marketplace_catalog_loading` | Not a no. Wait a little, then send the same call once more |
| `gateway_catalog_unavailable`, `provider_unavailable` | Something it needs cannot be used now. Try once more later, then tell the user |
| `invalid_env` | Read the message. If it says the change was saved, do not send it again: tell the user which variable a running chat could not take |
| `change_too_large` | Send it in smaller parts, for example a few starter files at a time |
| `answer_too_large` | Too long to read here. Ask the user to open it in the settings |
| `reading_off` | The owner hid that project. Every chat outside it is refused, and `ListProjects` leaves it out there too. Work from a chat in that project, or ask the user to show it again in Project settings |
| `outcome_unknown` | It may have been saved. Read it again before you retry |
| `project_tools_unavailable` | Not available on this server. Point to the screen |
| `not_tenant_admin` | Only tenant admins manage templates. Offer to change the user's own project instead |
| `not_permitted` | If you sent a model, check its id first. Otherwise their group does not allow it: name what is missing |
| `owner_turn_only` | The owner must ask in their own message |
| Any other code | Read the message. It says what is wrong. Fix that, or tell the user |

## Done

End with the project or template name, what changed, and who gets it. A running chat picks up most
changes on its next message. The image, the working folder,
the tool defaults, the default mode and the default model reach new chats only.

A plugin can also ship ready Mini Apps: [reference/plugin-apps.md](reference/plugin-apps.md).
