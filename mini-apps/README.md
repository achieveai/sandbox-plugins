# mini-apps

Skills for building AgentWorkBench (AWB) Mini Web Apps that work with the chat.

## Skills

- **mini-app-sdk**: wires the AWB Mini App SDK (`/_awb/sdk.js`, SDK version 1) into an app.
  The user can point at any part of the app and ask about it. The agent reads what the app
  shows (`ReadMiniAppContext`) and drives it through declared commands (`RunMiniAppCommand`).
  For hosted errors, see [When an app fails](skills/mini-app-sdk/SKILL.md#when-an-app-fails)
  for outbound access, owner review, package storage and asset checks.
  Example: `skills/mini-app-sdk/reference/deck-app.py`.
- **dashboard**: builds a dashboard or infographic Mini App from one `dashboard.json` spec.
  The vendored AWB Dash runtime (`assets/app/static/awb-dash.js` 0.2.0, ECharts 6.1.0, no build
  step) draws 20+ panel types, links filters and cross-filtering, has dark mode, and wires the SDK.
  `scripts/check_dashboard.py` validates the spec against the data. Examples for LLM usage,
  service SLOs and product funnels: `skills/dashboard/reference/examples/`.
- **dashboard-series**: optional extension to `dashboard` for two or three same-unit measures,
  organic/paid attribution with unknown coverage, signed source gaps (B − A), and retention or
  journey marks from one filtered aggregate model. Includes a runnable synthetic demo
  (`scripts/new_demo.py`) and Node tests (`tests/*.test.js`). Pairs with the `/dashboard-builder`
  command (`commands/dashboard-builder.md`).

## Sample app

`mini-web-apps/first-steps/` is a small checklist for someone new to a team. It shows how a plugin ships a ready
Mini App: with this plugin enabled, AWB lists it under **Apps › Templates from plugins**, and a project template can
copy it into every project it makes. Change `steps.json` to make it yours: each step needs its own `id`, as text. The ticks
are saved in `first-steps-done.json`, for the whole project.

## Versioning

The skill names the SDK version it was written for (`metadata.sdk-version` in `SKILL.md`).
When AWB ships a new SDK version, update the skill and bump this plugin's version.

The SDK itself lives in AWB: `src/Server/Web/AgentWorkBench.Web/SampleApi/MiniWebApps/awb-sdk.js`.
