# Shared dashboards: persistence and cache contract

This is a design contract for apps with editing. The read-only example, chart kit and host SDK do not supply a storage service.

| State | Owner | Boundary |
|---|---|---|
| Applied dashboard | Workspace API | Allowlist IDs, names, chart mode/units/measure keys, segment rules, definition versions, dates/comparison and layout. Validate again server-side. No results, drafts, identifiers of underlying users or credentials. |
| Explore draft | Browser | Clone the selected card and base revision. Apply publishes that card only; Cancel discards only this draft. Offer Resume/Discard on reopen. Avoid overwriting a changed original. |
| Pending edit | Tab and browser | Persist before network, keep tab-local recovery separately from shared browser state. Clear only the acknowledged snapshot. Warn if storage fails. |
| Point / comparison | UI | Reading or selecting a point never saves a board. Invalidate stale points when the model changes. |
| Metrics | Bounded session cache | Validate response scope and counts. Include app/catalog, dates and cutoff, filters, full predicate structure, identity semantics, definitions, source version and comparison in keys. Never use label alone. |

**Order:** GET `{revision,state}` before requests depending on board scope. Missing state may be `{revision:0,state:null}`. A failed GET is not empty. Preserve a divergent pre-upgrade local copy. Debounce and serialize configuration POSTs with expected revision. Under a server-side cross-process lock validate current revision, replace atomically, return incremented revision and acknowledged state. A stale writer gets 409 and a visible choice; do not silently retry a replacement. Explicitly confirm destructive choices. Keep pending state on network errors. Distinguish Saved, Saving, Retry and Conflict and expose them in SDK details. Host handles CSRF; send the supplied token on every POST. Respect 64 KiB input and 8 MiB output limits.

**Metrics:** fresh exact hit = zero report requests. Online miss = one coalesced fetch per scope. Refresh bypasses the cache. Ignore late responses from an earlier generation. Keep prior/current failures independent. On failure only show a bounded, exact stale match with timestamp and warning. Missing data is not zero. Verify two tabs including failed-save A → successful B → reload A. A's changes must remain recoverable without silently overwriting B.
