---
name: dashboard-series
description: Use when an AgentWorkBench Mini Web App needs two or three measures on one chart, organic and paid acquisition breakdowns, signed source gaps, selectable date series, retention or journey marks, or recoverable dashboard editing.
---

# Dashboard series and semantic selections

Build the visible chart, table, click target and chat detail from **one filtered aggregate model**. Files below are relative to this skill. For a full build or edit, follow [Builder mode](reference/builder-mode.md). This is an optional extension to `mini-apps:dashboard` and `mini-apps:mini-app-sdk`, not a replacement for either.

| Need | Use |
|---|---|
| Ordinary line, funnel, built-in time picker, cross-filter or KPI | Use the regular `mini-apps:dashboard` template and validator. |
| Two or three comparable counts per day | `SeriesKit.model` with `mode: 'measures'`. Same unit, independent counts. Never sum across measures. |
| Acquisition of a cohort | `mode: 'attribution'`: two known, disjoint sources plus unknown. Show matching coverage. Unlinked does not mean organic. |
| Compare two providers | `mode: 'gap'`: two inputs `[A,B]`; third is **B − A**, percentage `(B − A)/B`. Missing is null, not zero. |
| Exact-day cohort cells, retention curve, paths or transitions | `assets/behavior/` contains `BehaviorMarks` and a separate AWB Dash custom panel adapter. Read [component contracts](reference/series.md). |
| Applied dashboards and unfinished edits | Read [saving and caching](reference/state.md). The chart adapter does not store or publish configuration. |

## Runnable example

Set `S` to this skill's directory. From the workspace root run `python3 "$S/scripts/new_demo.py" series-lab`. This creates a **new** app or refuses an existing path. Its `demo.js` is the complete example. Open it in the host. Choose Source gap → May 4. The ledger is 69 orders; the provider and gap are unavailable. Try May 2: 57 and 55 give −2, not +2. Change to Table. Selection must clear, then a row must select the same day and values. Synthetic data only.

## For an existing app

Copy only `series-kit.js`, `series-kit.css` and, if needed, `series-bridge.js` from `assets/demo/`. Serve them at relative paths. See [component contracts](reference/series.md) for load order, model, date selection and commands. An app with its own context should compose details into that context, not register a second owner. Never copy a demo over an existing app.

**Common mistakes:** missing days silently compressed into a total; averaging rates; merging incomparable units or populations; turning unmatched people into unpaid traffic; publishing a draft on selection; registering duplicate SDK commands. Use explicit dates, denominators, states and a single owner. Test the displayed numbers, not just the response code.
