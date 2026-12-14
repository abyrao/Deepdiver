# Benefits and value

[← Back to README](../README.md)

## The short version

DeepDiver cuts the time between "we have an actively exploited IIS issue" and "we know which hosts are really exposed, what they support, and who decides." It also makes the most expensive mistake, calling a host patched when it isn't, harder to make.

## Value by role

### Incident responder

* One lookup instead of five consoles: patch inventory, boot telemetry, CMDB, on-call roster and the advisory.
* Each status explains itself in plain language. *The last recorded boot predates installation* is easier to act on than a red icon.
* The **Copy handoff** button turns the card into a channel-ready summary that ends with "No incident clearance or action authorized." That stops a status update from being read as a sign-off.

### Incident commander

* Exposure, RTO/RPO and dependencies sit on the same card as the patch verdict, so containment trade-offs are visible before anyone pulls a server.
* The next step is written to prevent harm. For example: *Confirm failover capacity with Payroll Platform. Investigate the suspicious activity separately from patching.*
* Identity lookups show whether a backup approver exists before a release authority's access is restricted.

### Service and platform owners

* A specific list of what evidence is missing for their hosts (no reboot after install, stale export, conflicting build number) instead of a generic "non-compliant."
* Peer coverage shows how their imported hosts compare on the same stack, without pretending to be an industry benchmark.

### Vulnerability management

* A reusable pattern: pinned catalog, freshness window, strict install-then-reboot ordering, explicit handling of `MISSING`, `NOT_APPLICABLE` and blanks, and a supersedence check for unfamiliar KBs.
* A sanitized CSV format that maps cleanly to common inventory exports.

### CISO and security leadership

* Shows what a small, owned tool can do in the gap between a vendor advisory and a commercial dashboard update.
* Low risk to evaluate: no backend, no credentials, no third-party code at runtime, no data leaves the browser tab.
* Encodes judgment the team already has (unknown is not safe, patched is not clean) so it holds up at 2 a.m.

## Benefits at a glance

| Benefit | How DeepDiver delivers it |
| --- | --- |
| Faster triage | One card per host or identity, with impact, evidence, metrics and next step in tabs |
| Fewer false "patched" calls | Requires a later reboot, a fresh snapshot, the expected KB and a consistent build |
| Safer containment | Business impact and dependencies are shown before any action is suggested |
| Clear accountability | The accountable team and escalation route are on the card, and stale owners are flagged |
| Clean communication | Paste-ready handoff note and a de-identified research brief |
| Low adoption cost | Open one HTML file. No install, no server, no login |
| Privacy by default | CSP blocks network calls, imports stay in memory, and the activity log skips imported data |
| Trustworthy behavior | 20 regression tests lock in the evidence rules |

## What it does not replace

DeepDiver doesn't replace your vulnerability scanner, EDR, CMDB or incident process. It sits on top of their exports to help a responder reason about one host at a time, and it stays honest about where that evidence stops.

Next: [How it works](how-it-works.md) · [Walkthrough](walkthrough.md)
