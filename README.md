# DeepDiver

[![tests](https://github.com/abyrao/Deepdiver/actions/workflows/test.yml/badge.svg)](https://github.com/abyrao/Deepdiver/actions/workflows/test.yml)

**▶ Try the working prototype: [deepdiver.ai.studio](https://deepdiver.ai.studio/)**

**Created by Aby Rao.** DeepDiver is a read-only incident-response workspace. You type in a host or identity and get one card that answers four questions: what it is, what it supports, whether the patch evidence holds up, and who to call before you touch it.

It was built for the first days after Microsoft's December 2026 IIS and ASP.NET advisories. During that window, responders had to decide which internet-facing IIS servers to pull, patch or leave alone, often before they could trust their inventory.

**For demo purposes only. All hosts, people and metrics are fictional and do not represent any organization.**

![DeepDiver asset card for iis-pay-03: a patch gap, a pending restart, and the business context behind it](docs/images/01-asset-summary.png)

## Why it exists

In an active-exploitation event, a patch dashboard usually says "compliant" or "non-compliant." It rarely says *how it knows*, and it never says what breaks if you isolate the box. Responders end up stitching together the CMDB, the patch tool, boot telemetry, the on-call roster and the vendor advisory by hand, under time pressure.

DeepDiver puts those answers on one card and won't claim more than the evidence supports. A KB listed without a later reboot is shown as **Restart pending**, not patched. A snapshot older than 72 hours is shown as **Stale**, not current. An unfamiliar KB is shown as **Check supersedence**, not missing.

## Objective

Give an incident responder, in under a minute and without a backend or credentials:

1. **Patch evidence they can defend**: install and reboot evidence checked against a pinned catalog of the two advisories, with every gap and conflict named.
2. **Business impact before action**: exposure, RTO/RPO, data at rest and in transit, dependencies, and the accountable team.
3. **A safe next step**: one sentence on what to confirm before changing anything, plus a handoff note to paste into the incident channel.

## What was achieved

| Area | Outcome |
| --- | --- |
| Evidence engine | 11 distinct patch states across 5 levels (gap, pending, verified, not applicable, needs review). Unknown never rounds up to safe. |
| Advisory coverage | NemesIIS (CVE-2026-142748, .NET Framework 4.8 and 4.8.1) and the Dec 10 out-of-band IIS update (CVE-2026-105519) on Windows Server 2022. Each check links to the Microsoft source. |
| Business context | Exposure, RTO/RPO, data at rest, data in transit, uptime, logins and admin counts. When a value is missing it shows as *Unknown*, never zero. |
| Bring your own data | Import a sanitized CSV of up to 200 hosts. It's parsed in the browser tab and never sent anywhere. |
| Identities | Lookups for people and service accounts show work role, backup approver and stale owner records, so you can check the impact before restricting access. |
| AI-ready, not AI-dependent | A copyable research brief for an approved assistant. It contains no hostnames, no identities and no raw rows, and no model runs in the app. |
| Footprint | About 700 lines of plain HTML, CSS and JavaScript. No dependencies, no build step, no network calls. A Content Security Policy blocks all outbound connections. |
| Quality | 20 Node regression tests on the parser, evidence rules, business context and lookup. |

## Benefits and value

* **Fewer wrong calls under pressure.** The tool tells "patched" apart from "patch listed but not rebooted," "export is old" and "the record conflicts." That stops a team from closing an exposure that is still open.
* **Impact before containment.** Seeing the RTO, the dependencies and the on-call owner first means a payroll gateway doesn't get pulled from the pool during a submission window.
* **Safe to try on real exports.** It's read-only and runs fully in the browser with no backend, which lowers the bar for a security team to test it against sanitized data without a procurement cycle.
* **A pattern you can reuse.** The evidence-first approach (catalog, freshness window, strict install-then-reboot ordering, explicit unknowns) carries over to the next zero-day with a new catalog entry.

More detail: [Benefits and value](docs/benefits-and-value.md).

## Try it in two minutes

1. Open the live prototype at [deepdiver.ai.studio](https://deepdiver.ai.studio/). To run it locally instead, download or clone this repo and open `dist/index.html` in a modern browser. You can also serve `dist/` with any static file server.
2. The card opens on **iis-pay-03**: one restart pending, one update missing, and suspicious activity under triage.
3. Open the **Patch evidence** tab to see why each status was given, with links to Microsoft's guidance.
4. Search **sql-pay-01** for an internal database with estimated retained storage.
5. At the bottom, choose **Try sample export** to compare three imported IIS hosts, or **Download template** to start your own CSV.

Run the tests (Node 18 or later, no install):

```bash
node --test tests/*.test.js
```

## Documentation

| Page | What it covers |
| --- | --- |
| [Overview](docs/overview.md) | The problem, the objective, who it's for, and the design principles |
| [Scope](docs/scope.md) | What DeepDiver does and deliberately does not do |
| [Benefits and value](docs/benefits-and-value.md) | Value by role: responder, service owner, CISO |
| [How it works](docs/how-it-works.md) | Architecture, the evidence rules, and how a status is decided |
| [Walkthrough](docs/walkthrough.md) | A guided tour of the demo with screenshots |
| [CSV import format](docs/csv-format.md) | Required and optional columns, and validation rules |
| [Security and privacy](docs/security-and-privacy.md) | How data is handled, and the controls built into the page |
| [Testing](docs/testing.md) | What the 20 regression tests prove |

## Project layout

```
dist/
  index.html            Static interface and Content Security Policy
  styles.css            Layout and status colors
  app.js                Demo records, lookup, rendering, import, handoff and research brief
  patch-check.js        CSV parser, pinned advisory catalog, patch evidence rules
  business-context.js   Exposure, RTO/RPO, data at rest and in transit, operational metrics
tests/                  Node regression tests (node:test, no dependencies)
docs/                   Project documentation and screenshots
```

## Important limits

DeepDiver is a prototype. It checks two advisories, not your whole estate. It is not a vulnerability scanner or a general patch catalog. **A patch record is not evidence of eradication.** Peer coverage describes the hosts you loaded, not an industry rate. Before anyone acts on what DeepDiver shows, verify with the system owner and the vendor's current guidance.

---

Built by [Aby Rao](https://abyrao.com) · [LinkedIn](https://www.linkedin.com/in/abyrao/)
