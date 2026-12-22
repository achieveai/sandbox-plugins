# Ship a ready Mini App in a plugin

Put the app in the plugin, in the same layout it has in a project:

```text
<plugin root>/
  mini-web-apps/
    <app id>/
      mini-web-app.json
      ...the app's files
```

- The manifest and the app id follow the same rules as in a project. The `mini-apps` plugin explains them.
- At most 64 files and 2 MiB. Regular files only, no links.
- Put no key or token in the app. Declare the hosts it needs in the manifest's `egressKeys`.

A user adds it from the project's **Apps** list, under "Templates from plugins". The project must have the plugin
enabled, and the chat's sandbox must have started. The app is copied into the project's `mini-web-apps/`
folder: from then on it is theirs to change, and plugin updates do not touch it. An app with the same id is
never overwritten. Apps need the project's whole folder on a hosted machine: a project with a working folder, or on an
outpost, cannot take one.

A template can add it for everyone: name it in `apps`, with its marketplace and plugin also in the setup.

A working example: `mini-web-apps/first-steps/` in the `mini-apps` plugin.
