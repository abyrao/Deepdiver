# Testing

[← Back to README](../README.md)

DeepDiver's value depends on its evidence rules being right, so they're locked in with regression tests. The tests use Node's built-in test runner and need no install.

```bash
node --test tests/*.test.js
```

Requires Node 18 or later. All 20 tests pass, and GitHub Actions runs them on every push.

## What the tests prove

### Patch evidence (`tests/patch-check.test.js`)

| Test | Rule it protects |
| --- | --- |
| sample export exercises missing, pending, complete and stale | The sample covers every main status |
| accepts UTF-8 BOM, CRLF, quoted cells and header reordering | Real-world exports parse cleanly |
| invalid headers and duplicate-host records fail closed | Bad files are rejected, not partly loaded |
| rejects wrong time order, invalid calendar date, absent offset | Timestamps must be real, zoned and in order |
| different KB is not inferred to supersede, blank is not missing | Unknown evidence never becomes a verdict |
| correctly maps 4.8.1 to its own KB | .NET 4.8 and 4.8.1 each get the right KB |
| unsupported versions are not labeled missing | Out-of-scope means *Not covered*, not *gap* |
| restart must strictly follow install; absent evidence stays unknown | A reboot at the install time doesn't count |
| Windows evidence conflicts require review | KB list and build number must agree |
| old export cannot be presented as up to date | The 72-hour and pre-release staleness rules hold |

### Business context (`tests/business-context.test.js`)

| Test | Rule it protects |
| --- | --- |
| external gateway and internal SQL separate data residency from exposure | Exposure and stored data are judged separately |
| optional columns drive impact while legacy files still work | Backward compatibility with the 10-column format |
| MySQL inventory implies likely presence, not data size | No volume is invented from an application name |
| real zeroes remain zero and incomplete flows do not turn into totals | Zero is not unknown, and one direction is not a total |
| conflicting zero-sized database is not presented as verified absence | 0 GB alongside a listed database is flagged |
| invalid ranges, future telemetry, and undocumented metrics are rejected | Context inputs are validated as strictly as patch inputs |

### Lookup and summary (`tests/finding-summary.test.js`, plus two lookup tests in `tests/patch-check.test.js`)

| Test | Rule it protects |
| --- | --- |
| demo evidence and identity disambiguation | Ambiguous names prompt a choice |
| imported names can be found without mixing demo inventory | Imported and demo data stay separate |
| missing fixes and pending restarts appear as open | Open findings are counted correctly |
| verified, unverified and unassessed do not get the same summary | The summary line never blurs evidence levels |

## Manual checks

* Open `dist/index.html` and step through the [walkthrough](walkthrough.md).
* Check the browser console shows no errors and no blocked network requests.
* Use the keyboard only: `/` focuses search, arrow keys move between tabs, and the skip link goes to the workspace.
