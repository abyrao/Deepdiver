# CSV import format

[← Back to README](../README.md)

Use one row per IIS host, up to 200 hosts or 256 KB. Choose **Download template** in the app to get a ready-made example.

## Before you import

* **Replace hostnames with aliases.** Host values must be short (letters, digits, dots, hyphens; up to 63 characters) and unique.
* Supply install and boot timestamps in **ISO 8601 with a time zone**, for example `2026-12-13T13:05:00Z`.
* **Leave absent information blank.** Use `MISSING` only when the inventory verifies the update is absent. Use `NOT_APPLICABLE` only when an upstream system has decided it doesn't apply.

## Required columns

| Column | Meaning | Example |
| --- | --- | --- |
| host | Host alias | `sample-iis-01` |
| windows_release | Four-digit Windows Server release | `2022` |
| dotnet_framework | .NET Framework version, or blank | `4.8` |
| observed_at | When the inventory snapshot was taken | `2026-12-13T13:05:00Z` |
| last_boot_at | Last recorded boot, no later than `observed_at` | `2026-12-13T02:00:00Z` |
| windows_build | OS build, or blank | `20348.6019` |
| net_kb | .NET update KB, `MISSING`, `NOT_APPLICABLE` or blank | `KB5137287` |
| net_installed_at | Install time for `net_kb` | `2026-12-12T18:10:00Z` |
| iis_kb | IIS update KB, `MISSING`, `NOT_APPLICABLE` or blank | `KB5143584` |
| iis_installed_at | Install time for `iis_kb` | `2026-12-12T02:05:00Z` |

The original ten-column export still imports. Columns can be in any order.

## Optional business-context columns

When context is missing, it shows as *Unknown*, not zero.

| Column | Meaning |
| --- | --- |
| exposure | `internal`, `external` or `unknown`, based on reachability evidence |
| rto_hours, rpo_hours | Authorized restore and tolerable data-loss targets, in hours. Fractions are accepted |
| applications | Application names separated by semicolons. A listed database suggests possible local persistence, not a confirmed data volume |
| retained_low_gb, retained_high_gb | Estimated bounds from an inventory or storage history. Not disk capacity, and not a count of sensitive records |
| telemetry_as_of | ISO timestamp marking the end of the metric windows or access snapshot. Required if any metric is supplied |
| uptime_pct_30d | Availability from monitoring over the previous 30 days, as a percent |
| ingress_gb_7d, egress_gb_7d | Traffic totals over the previous seven days, in GB. Both are needed to estimate total data in transit |
| internal_logins_7d | Successful internal human sign-ins over the previous seven days |
| administrators | Distinct enabled accounts with host-admin access at the snapshot, including access through groups |

The app doesn't infer encryption, data sensitivity or verified reachability from a database name or from byte counts. An operational snapshot older than 72 hours is labeled stale.

## Validation: the import fails closed

The whole file is rejected, with the record number, if any of these is true:

* Headers are missing, unknown or duplicated
* There are 0 rows or more than 200
* A row has the wrong number of cells, or the quoting is malformed
* A host alias is invalid or duplicated
* A timestamp has no time zone, is an impossible calendar date, or is in the future
* A boot or install happened after the observation time
* An install time is given without a KB number
* Numbers are negative, out of range, or have more than three decimal places
* Retained-volume bounds are incomplete, or the low bound is higher than the high bound
* Metrics are supplied without `telemetry_as_of`

The parser accepts a UTF-8 byte-order mark, Windows (CRLF) line endings and quoted cells.

## Where the data goes

Nowhere. The file is read into this tab's memory, isn't sent to a server, and isn't added to the activity log. Reloading the page or choosing **Back to demo** discards it. See [Security and privacy](security-and-privacy.md).
