# Walkthrough

[← Back to README](../README.md)

A five-minute tour of the demo. Open `dist/index.html` in a modern browser to follow along. All records are fictional.

## 1. A host with a patch gap

The page opens on **iis-pay-03**, an internet-facing payroll gateway in the tabletop scenario.

![Asset card for iis-pay-03](images/01-asset-summary.png)

* The summary shows **Patch gap** overall. NemesIIS is **Restart pending** because the .NET update installed after the last boot. The IIS update is **Missing · reported**.
* **Business impact** shows the host is external-facing with a 2-hour RTO and a 15-minute RPO. It holds 7–11 GB locally (logs and temp files, not the payroll database) and moved about 358 GB in seven days.
* **Next step** says to confirm failover capacity with Payroll Platform before changing pool membership, and to investigate the suspicious activity separately from patching.

## 2. Why the tool reached that verdict

Open the **Patch evidence** tab.

![Patch evidence for iis-pay-03](images/02-patch-evidence.png)

Each advisory has a one-line reason, the install time, and a link to Microsoft's guidance. Below that: the host's change history, how fresh each inventory source is, and the threat context. The tab ends with the reminder that these checks cover two advisories, not a full scan.

Compare with **iis-pay-04** in the *Try a demo record* menu. Both updates are installed with a later reboot, so it shows **Patch evidence complete**, along with the note that this is not a clean-host attestation.

## 3. Business impact for a database

Search **sql-pay-01**.

![Business impact for sql-pay-01](images/03-business-impact-sql.png)

This internal SQL Server holds an estimated 720–810 GB of data and transaction logs, with a 1-hour RTO. The next step is to verify replica health and restore readiness before isolating it. This demo record has no IIS patch evidence, so its evidence tab lists how fresh each inventory source is instead.

## 4. Identities, not just hosts

* Search **maya**. Two people match, so DeepDiver asks you to choose instead of guessing.
* **Maya Chen** holds payroll release authority. The next step is to confirm a backup approver before restricting access.
* **svc-pay-batch** is a service account with a stale owner record and no escalation contact.

## 5. Stale evidence

Pick **iis-archive-02**. Its only inventory is from December 5, before the advisory was released, and it has no owner. The card says **Verification needed** and won't infer anything from the old export.

## 6. Bring your own export

At the bottom of the page, choose **Try sample export**.

![Three imported sample hosts](images/04-sample-export.png)

Three hosts load into the tab's memory, sorted so the most urgent comes first:

| Host | Result | Why |
| --- | --- | --- |
| sample-iis-01 | Patch gap | IIS update reported missing; .NET update installed after the last boot |
| sample-iis-02 | Patch evidence complete | Both expected KBs, build at the baseline, reboot after both installs |
| sample-iis-03 | Verification needed | The snapshot is 96 hours old |

Choose **Download template** to get the same file as a starting point for your own export. Then see the [CSV import format](csv-format.md). **Back to demo** discards the import.

## 7. Share what you found

* **Copy handoff** puts a plain-text summary on the clipboard for the incident channel.
* **Peer & research → Copy research brief** gives you a de-identified prompt for an approved AI assistant.
* **Activity** (top right) lists this tab's demo lookups. Imported hosts and search text aren't logged.

Next: [CSV import format](csv-format.md) · [Security and privacy](security-and-privacy.md)
