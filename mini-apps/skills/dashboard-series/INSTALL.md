# Dashboard series · additive Mini Apps plugin extension

The archive root corresponds to the **contents** of your existing `mini-apps/` plugin, not the repository root. Unzip into an empty staging directory first. From there:

```sh
python3 skills/dashboard-series/scripts/check_copy.py /path/to/mini-apps
```

If the check succeeds, copy `skills/dashboard-series/` into the existing `mini-apps/skills/` directory. Copy `commands/dashboard-builder.md` into `mini-apps/commands/`, creating that subdirectory if needed. **Merge, never replace or mirror folders.** Stop on any collision. Commit the changes separately. To roll back, revert that commit. No manifest, stock skill or runtime files are included.

Reload your plugin catalog or restart the client. Look for `mini-apps:dashboard-series` and `/mini-apps:dashboard-builder` (command namespace depends on host). If a deployment pins versions, use your repository's normal release process. Hosts with a separate mode registry need `reference/builder-mode.md` appended to their existing Builder prompt; a plugin copy alone cannot change that registry. `SeriesKit` and `SeriesBridge` are optional client-side companions to SDK v1. They do not replace the host SDK or automatically upgrade existing dashboards.

Run the packaged tests with `node --test skills/dashboard-series/tests/*.test.js` from the plugin root (Node 20+). For a new demo, run `python3 /path/to/mini-apps/skills/dashboard-series/scripts/new_demo.py series-lab` from your app workspace. The demo uses synthetic data only. No application configuration, private report data or connections are needed. The state reference is implementation guidance, not an installed persistence backend.
