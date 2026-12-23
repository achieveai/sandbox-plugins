# Ship a ready Mini App in a plugin

Put the app in the plugin, in the same layout it has in a project:

```text
<plugin root>/
  mini-web-apps/
    <app id>/
      mini-web-app.json
      ...the app's files
```

- `mini-web-app.json` needs `id`, `name`, `entry` and `runtime`. A manifest with a mistake makes the app missing, with no error.
  - `id` is the folder's name: letters, digits, `-` and `_`, at most 64.
  - `name` is at most 80 characters.
  - `entry` is an executable file in the app's own folder. A script needs a shebang line.
  - `runtime` is `python3` or `direct`.
- The `mini-app-sdk` skill (plugin `mini-apps`) covers the app itself, `egressKeys` and `shareFiles`.
- Save what the app must remember in a file, under `STATE_DIR` when it is set. Each opening has a new web address, so browser
  storage starts empty.
- At most 64 files and 2 MiB. Regular files only, no links.
- Put no key or token in the app. Declare the hosts it needs in the manifest's `egressKeys`.

A user adds it from the project's **Apps** list, under "Templates from plugins". The project must have the plugin
enabled, and the chat's sandbox must have started. The app is copied into the project's `mini-web-apps/`
folder: from then on it is theirs to change, and plugin updates do not touch it. An app with the same id is
never overwritten. Apps need the project's whole folder on a hosted machine: a project with a working folder, or on an
outpost, cannot take one.

A template can add it for everyone: name it in `apps`, with its marketplace and plugin also in the setup.

A working example to copy: `mini-web-apps/first-steps/` in the `mini-apps` plugin.
