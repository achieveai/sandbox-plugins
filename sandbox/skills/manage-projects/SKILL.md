---
name: manage-projects
description: >-
  Use when the user wants to create, set up, change, copy or share an
  AgentWorkBench project (also called a workspace), or a project template
  (workspace template) for a team or user group: "set up a project for me", "add
  this marketplace, plugin or environment variable to my workspace", "make a
  template from this project", "give Sales a ready project", "why can't I change
  this setting?". Says which tool to call and in what order: ListProjects,
  GetProjectSetup, CreateProject, UpdateProjectSetup, ListProjectTemplates,
  GetTemplate, SaveTemplate, DeleteTemplate, AssignTemplate, TemplateNeeds.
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
| See how a project is set up | `GetProjectSetup` (no id = this chat's project) |
| Start a new project | `ListProjectTemplates`, then `CreateProject` with a `template` if one fits |
| Add a marketplace, plugin, variable or default | `GetProjectSetup`, then `UpdateProjectSetup` |
| See which templates exist | `ListProjectTemplates` |
| Make a template from a project (admin) | `GetProjectSetup`, then `SaveTemplate` with `fromProjectId` |
| Make or change a template (admin) | `GetTemplate` when it exists, then `SaveTemplate` |
| Give a template to a group (admin) | `TemplateNeeds`, then `AssignTemplate` |
| Remove a template (admin) | `ListProjectTemplates`, then `DeleteTemplate` |

If a tool in this table is not in your tool list, load it with your tool search first. If it still is not
there, say so and point to the screen: **Project settings** for a project, **Tenant settings > Templates**
for a template.

## Rules for every change

1. **Read first.** Change nothing you have not read in this turn. Send back the revision you read
   (`expectedSetupRevision` or `expectedRevision`).
2. **Send only the fields you change.** A field you leave out keeps its value. `null` clears it.
3. **A list replaces the whole list.** To add one marketplace, send the old ones plus the new one.
4. **Environment values come back as `null`.** That means "hidden", not "empty". Send `null` to keep a value.
   A name you leave out of the map is removed.
5. **Starter files also come back with `text: null`.** Send `null` to keep a file as it is.
6. **The user is asked.** Every write shows them the change and waits. Say what you will change and why
   before you call. If they deny it, stop: do not send it again in another form.
7. **Never put a password, token or key in a setup.** Everyone who gets the template can read it. Use the
   user's connections or the organization's shared keys instead.

Every field, with limits: [reference/setup-fields.md](reference/setup-fields.md).

## What a member may change

`GetProjectSetup` returns `level` and `canEdit`. Tell the user what it means before you try a change.

| Level | What the member can do |
|---|---|
| `locked` | Nothing. The template decides, and its updates arrive by themselves |
| `addOnly` | Add their own items. What the template set stays fixed |
| `starter` | Change everything. The template was only the starting point |
| none | An ordinary project: its owner changes everything |

`fixedFields` lists what the template holds. `own` is what the member added.

## Give a group a ready project (admin)

1. Agree on the setup. Copying a project that already works is the safest start.
2. `SaveTemplate`. Use a short name and a description that says who it is for.
3. `TemplateNeeds` with the template and the group. It lists what the group may not use yet.
4. Tell the user what is missing. Ask which of it to grant.
5. `AssignTemplate` with a level, `createAtSignIn`, and in `grants` exactly the items they agreed to.
   Leave `grants` out to grant nothing.

Choose the level by the reader: `locked` for people who should not touch settings, `addOnly` for most
teams, `starter` for advanced users.

Saving a template that is in use **changes its projects at once**, except Starter ones a member has edited.
Say how many projects that is before you save.

Deleting a template keeps the projects. They stop following it and their owners can edit them.

## When a call is refused

Do not repeat a refused call unchanged.

| Code | What to do |
|---|---|
| `setup_revision_conflict`, `template_revision_conflict` | Someone else changed it. Read again, apply the change to the new version, tell the user |
| `template_locked`, `fixed_by_template`, `managed_by_template` | The template holds this. Say so, and that a tenant admin can change it |
| `template_not_found` | It is gone, or not offered to this user. Call `ListProjectTemplates` |
| `template_already_used` | The user has a live project from it. Offer that one |
| `invalid_setup` | The message names the field. Fix that field |
| `not_tenant_admin` | Only tenant admins manage templates. Offer to change the user's own project instead |
| `not_permitted` | Their group does not allow it. Name what is missing |
| `owner_turn_only` | The owner must ask in their own message |
| `shared_chat` | This chat is shared. Ask them to do it in a chat that is not |

## Done

End with the project or template name, what changed, and who gets it. A running chat picks up most
changes on its next message.

A plugin can also ship ready Mini Apps: [reference/plugin-apps.md](reference/plugin-apps.md).
