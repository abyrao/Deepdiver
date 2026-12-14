# Scope

[← Back to README](../README.md)

DeepDiver is deliberately narrow. A tight scope is what lets it be strict about evidence.

## In scope

| Capability | Detail |
| --- | --- |
| Host and identity lookup | Search by ID, name, fully qualified name or alias. Ambiguous queries (for example `maya`) show a choice list instead of guessing. |
| Patch evidence for two advisories | CVE-2026-142748 (NemesIIS, .NET Framework 4.8 and 4.8.1) and CVE-2026-105519 (IIS out-of-band update) on Windows Server 2022 |
| Install and reboot verification | Checks KB presence, install time, release date, last boot and Windows build, and flags conflicts between them |
| Freshness | Evidence older than 72 hours, or captured before the advisory was released, is marked stale |
| Business impact | Network exposure, RTO, RPO, estimated data at rest, data in transit over seven days, dependencies, accountable team, escalation |
| Operational metrics | 30-day uptime, 7-day ingress and egress, internal sign-ins, administrator count, each with its snapshot time |
| CSV import | Up to 200 hosts or 256 KB, a 10-column core format plus 12 optional context columns |
| Peer coverage | How many hosts in the loaded set on the same stack show both installs and a later restart |
| Handoff note | A plain-text summary for the incident channel |
| Research brief | A de-identified prompt to paste into an approved AI assistant |

## Out of scope, by design

| Not included | Why |
| --- | --- |
| Scanning, agents or live queries | DeepDiver reads evidence you supply. It doesn't touch hosts. |
| Any change action (isolate, patch, disable) | Read-only. Decisions stay with owners and incident command. |
| A general patch catalog | Only the two pinned advisories. An unfamiliar KB is flagged for a supersedence check, not guessed at. |
| Other Windows or .NET versions | Shown as **Not covered**, never as missing |
| Compromise assessment | A patched host can still be compromised. Patch evidence is not eradication evidence. |
| Data sensitivity or encryption inference | Byte counts and application names don't establish either |
| Industry benchmarks | Peer coverage applies only to the hosts loaded |
| Live AI | The research brief is text to copy. No model runs in the page. |
| Persistence or a backend | Imports stay in the tab's memory and are discarded on reload |

## Assumptions

* The CSV export comes from a trusted inventory, and you have replaced real hostnames with aliases.
* Timestamps are ISO 8601 with a time zone.
* `MISSING` in an export means the inventory verified the update is absent. `NOT_APPLICABLE` means an upstream system decided it doesn't apply. A blank cell means *not evidenced*.

## Extending it

To cover a new advisory, add an entry to the `catalog` array in `dist/patch-check.js` with its CVE, release time, field, KB mapping and Microsoft source URL. Then add regression tests for the new mapping and any build-number baseline. The evidence rules themselves don't change.

Next: [Benefits and value](benefits-and-value.md) · [How it works](how-it-works.md)
