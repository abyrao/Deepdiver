# How it works

[← Back to README](../README.md)

## Architecture

DeepDiver is three plain JavaScript modules loaded by one HTML page. Nothing is fetched at runtime, and the same modules run under Node for testing.

```mermaid
flowchart LR
  subgraph Browser tab
    UI[index.html + app.js<br/>lookup, card, tabs, import]
    PC[patch-check.js<br/>CSV parser, advisory catalog, evidence rules]
    BC[business-context.js<br/>exposure, RTO/RPO, data, metrics]
    UI --> PC
    UI --> BC
    PC --> BC
  end
  Demo[(Built-in demo records)] --> UI
  CSV[/Sanitized CSV<br/>read in memory/] --> PC
  UI --> Handoff[Copy handoff text]
  UI --> Brief[Copy research brief<br/>no hostnames or identities]
```

| Module | Responsibility |
| --- | --- |
| `dist/patch-check.js` | Strict CSV parsing, row validation, the pinned advisory catalog, per-advisory evidence assessment and the overall host status |
| `dist/business-context.js` | Optional context columns: exposure, continuity targets, data at rest and in transit, operating metrics with staleness |
| `dist/app.js` | Demo records, lookup and disambiguation, card rendering, tabs, import, handoff, research brief, session activity log |
| `dist/index.html` | Page structure and a Content Security Policy that blocks all outbound connections |

## The advisory catalog

| CVE | Component | Expected KB (Windows Server 2022) | Released |
| --- | --- | --- | --- |
| CVE-2026-142748 (NemesIIS) | ASP.NET on .NET Framework | KB5137287 (.NET 4.8) · KB5137284 (.NET 4.8.1) | Dec 8, 2026 |
| CVE-2026-105519 | Windows IIS, out-of-band update | KB5143584, with build baseline 20348.6019 | Dec 10, 2026 |

Each entry carries its Microsoft source URL, and the card links straight to it.

## How a status is decided

For every host and advisory, the checks run in order, and the **first one that applies sets the status**. The ordering is the point: weaker evidence can never be upgraded by a later check.

| # | Check | Status | Level |
| --- | --- | --- | --- |
| 1 | Not Windows Server 2022, or a .NET version outside the catalog | Not covered | needs review |
| 2 | Snapshot older than 72 hours, or taken before the advisory's release | Stale evidence | needs review |
| 3 | Export says `NOT_APPLICABLE` | Not applicable · reported | not applicable |
| 4 | KB cell is blank | Not evidenced | needs review |
| 5 | Export says `MISSING`, but the Windows build is at or above the baseline | Conflicting evidence | needs review |
| 6 | Export says `MISSING` | Missing · reported | **gap** |
| 7 | A KB other than the expected one is listed | Check supersedence | needs review |
| 8 | Rebooted after install, but the build is still below the baseline | Conflicting evidence | needs review |
| 9 | Install time missing or earlier than the advisory's release | Install date unverified | needs review |
| 10 | No boot recorded, or boot at the exact install time | Restart unverified | needs review |
| 11 | Last boot earlier than the install | Restart pending | **pending** |
| 12 | Expected KB, valid install time, boot strictly after install | Install + restart shown | verified |

### The host's overall status

```mermaid
flowchart TD
  A[Per-advisory statuses] --> B{Any gap?}
  B -- yes --> G[Patch gap]
  B -- no --> C{Any restart pending?}
  C -- yes --> P[Restart pending]
  C -- no --> D{All verified or not applicable,<br/>and at least one verified?}
  D -- yes --> V[Patch evidence complete]
  D -- no --> U[Verification needed]
```

"Patch evidence complete" is the strongest claim the tool makes, and it's still only a claim about patch evidence. Every card also says *Patch evidence ≠ incident clearance*.

## Business context rules

| Field | Rule |
| --- | --- |
| Network exposure | `internal`, `external` or Unknown. Never inferred from hostnames |
| RTO / RPO | Shown in hours as supplied. Unknown if absent |
| Data at rest | Shown as an estimate range if bounds are supplied. If only a database engine is listed: *Likely resident · volume unknown*. If the export says 0 GB but lists a database: *Conflicting evidence* |
| Data in transit | Ingress plus egress over 7 days, only when **both** are present. One direction alone is labeled *Partial evidence* |
| Operating metrics | Need a `telemetry_as_of` timestamp. Flagged stale after 72 hours |

## Privacy-preserving outputs

* **Handoff note.** Host label, stack, timestamps, exposure, targets, per-advisory status and the next step, ending with "No incident clearance or action authorized."
* **Research brief.** Platform, status summary and the questions to put to Microsoft and CISA guidance. It contains no hostnames, identities or raw export rows, and asks the assistant not to determine compromise or start changes.

Next: [Walkthrough](walkthrough.md) · [CSV import format](csv-format.md)
