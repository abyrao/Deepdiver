# Security and privacy

[← Back to README](../README.md)

A tool that handles host inventory during an incident has to be safe to use on its own terms. These are the controls built into DeepDiver.

## Data handling

| Data | Where it goes |
| --- | --- |
| Imported CSV | Read with the browser's File API into the tab's memory. Never uploaded, never written to storage, discarded on reload or **Back to demo** |
| Search text | Not stored |
| Activity log | Demo lookups only (time, outcome, demo record ID), kept in `sessionStorage` for this tab and capped at 50 entries. Imported hosts are never logged. Stored entries are validated before they're shown |
| Handoff note | Placed on the clipboard only when you choose **Copy handoff** |
| Research brief | Placed on the clipboard only when you choose it. Contains no hostnames, identities or raw rows |

## Controls in the page

* **Content Security Policy.** `default-src 'none'`, scripts and styles from the page's own origin only, and `connect-src 'none'`, so the page can't make network requests. `form-action 'none'` and `base-uri 'none'` close off form posts and base-tag tricks.
* **No third-party runtime code.** No frameworks, CDNs, fonts or analytics.
* **Output encoding.** Every value rendered into the page passes through an HTML-escaping function, including values from an imported CSV.
* **Strict input validation.** Size, row and column limits, allow-listed patterns for hosts, versions, builds and KBs, and calendar-checked timestamps. Bad input is rejected outright, never partly loaded. See [CSV format](csv-format.md).
* **External links** open with `rel="noopener noreferrer"`.
* **Clipboard fallback.** If the browser blocks clipboard access (common when the file is opened directly from disk), the text is shown in a read-only box for you to copy yourself.

## Safety in what it says

* Read-only. It recommends checks, never actions.
* Every card and handoff states that patch evidence is not incident clearance.
* Next steps are written to prevent harm. They confirm ownership, failover or a backup approver before any containment.
* The research brief tells the assistant not to determine compromise or start changes.

## Demo data

All hosts, people, teams, metrics and events are fictional. Domains use the reserved `.test` top-level domain.

## Reporting a problem

If you find a security issue in this prototype, please open a GitHub issue without exploit details, or contact the author through [abyrao.com](https://abyrao.com).
