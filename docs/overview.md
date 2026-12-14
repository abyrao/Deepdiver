# Overview

[← Back to README](../README.md)

## The problem

On December 8 and 10, 2026, Microsoft shipped fixes for two actively exploited issues affecting internet-facing IIS servers. One was NemesIIS in ASP.NET on .NET Framework. The other was an IIS access restriction bypass fixed in an out-of-band Windows update. Microsoft reported active exploitation of both on December 11.

For an incident responder, the hard questions in that window are rarely "is there a patch?" They are:

* **Is this host actually patched, or does it only look patched?** A KB in the inventory means nothing if the server hasn't rebooted since, if the export is four days old, or if the Windows build disagrees with the KB list.
* **What happens if I isolate it?** A payroll gateway in an active submission window, a database with replicas that may not be healthy, and a service account with no current owner all carry real business cost.
* **Who do I call first?** Ownership records go stale. The escalation path for an archive server may be "route through incident command."

Those answers live in separate systems: the CMDB, patch inventory, endpoint telemetry, HR and directory records, and the vendor advisory. Pulling them together by hand is slow and invites mistakes, and the most common mistake is treating a missing piece of evidence as good news.

## The objective

DeepDiver puts the answers on one card for a host or identity and keeps the evidence honest:

1. Show patch status **only as far as the evidence supports it**, and name what's missing.
2. Show **business impact and ownership before any containment action**.
3. Offer **one safe next step** and a **handoff note** that can go straight into the incident channel.
4. Do all of this **without a backend, credentials or model calls**, so a team can try it today against sanitized data.

## Who it's for

| Role | What they get |
| --- | --- |
| Incident responder / SOC analyst | A defensible patch verdict per host, and a next step that doesn't overreach |
| Incident commander | Impact, exposure and escalation on one screen, plus a paste-ready handoff |
| Service or platform owner | A clear statement of what evidence is missing for their hosts |
| Vulnerability management | A pattern for checking install-plus-reboot evidence against a pinned advisory catalog |
| Security leadership | A worked example of a small, owned tool that closes a gap commercial dashboards leave open |

## Design principles

* **Unknown is not zero.** Missing telemetry shows as *Unknown*. A real zero stays zero. Partial traffic data is never totaled.
* **Evidence has a shelf life.** Snapshots older than 72 hours, or taken before the advisory was released, are marked stale.
* **Order matters.** An update counts as complete only when a boot is recorded *strictly after* the install.
* **Don't infer what you can't see.** A database name suggests data may be stored locally. It isn't treated as proof of sensitive data or a known volume. A different KB isn't assumed to supersede the expected one.
* **Patch evidence is not incident clearance.** Every card says so, and the handoff note ends with "No incident clearance or action authorized."
* **Read-only by design.** The tool advises. People decide and act.

## What was built

* A static web app (`dist/`) with a lookup, a four-tab asset card (Business impact, Patch evidence, Operational metrics, Peer & research), an activity log and a CSV import.
* A patch evidence engine (`patch-check.js`) with a strict CSV parser and a pinned catalog of the two advisories.
* A business context model (`business-context.js`) for exposure, continuity targets, data at rest and in transit, and operating metrics.
* Seven demo records: four hosts, two employees and one service account. Each one exercises a different situation (patch gap, verified peer, stale archive, internal database, name collision, stale owner).
* 20 regression tests that lock in the evidence rules.

Next: [Scope](scope.md) · [How it works](how-it-works.md)
