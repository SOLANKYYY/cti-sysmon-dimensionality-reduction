# Sysmon CTI dataset card

## Source and scope

The experiment uses a local Windows Sysmon EVTX export. No upstream public dataset URL, collection protocol, confirmed collection duration, or independent annotation protocol is documented in the inspected notebook and README.

The saved notebook reports 25,811 parsed events and a 25,811 × 384 embedding matrix. Those are historical output statements; the full raw files were not independently downloaded and recounted when building this showcase.

## Repository artifacts

Sizes below are GitHub tree metadata in decimal megabytes, rounded to two places.

| Artifact | Size | Role |
| --- | ---: | --- |
| `final_sysmon_data_export.evtx` | 42.01 MB | Main notebook input |
| `parsed_raw_data_checkpoint.csv` | 50.98 MB | Serialized nested-field checkpoint |
| `eventlog.csv` | 77.21 MB | Additional CSV; not used by the inspected notebook |
| `short_sysmon_5min_log.evtx` | 42.01 MB | Additional EVTX; duration not established by filename |
| `sysmon.evtx` | 1.12 MB | Additional EVTX |
| `final_dr_metrics_table.csv` | 394 bytes | Five saved benchmark configurations |

The raw files remain in the original repository. This package contains aggregate metrics, an original figure, and illustrative rule-lab inputs, not a copy of the raw event dataset.

## Extracted schema

| Field | Meaning in the pipeline |
| --- | --- |
| `EventID` | Sysmon event type |
| `Image` | Process executable path |
| `ParentImage` | Parent executable path |
| `CommandLine` | Command-line text |
| `tactic_label` | Heuristic target derived from EventID and keyword rules |
| `context_text` | Concatenation of the four input fields |

The notebook fills missing command/image strings with empty text. Rule labels and feature context use overlapping fields, creating a circular evaluation target.

## Labels

The saved figure shows benign, Execution, Persistence, Discovery, and Command and Control. Exact frequencies were not exported in the inspected outputs. The configured rule set also contains Credential Access, Lateral Movement, and Defense Evasion; a configured label is not evidence it occurred in this dataset.

These labels borrow tactic terminology but are assigned by simplified project rules. Sysmon event types do not establish malicious behavior by themselves. See [Microsoft's Sysmon documentation](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon).

## Provenance and reuse

The inspected repository does not provide a license or data-governance statement. Raw event logs can contain machine paths and identifiers. The showcase does not copy raw event strings into the website; its form examples use illustrative values and stay in-browser.

The published aggregate metrics are historical results from the provided notebook. New independent evaluation requires a corrected fitting/split protocol and a documented label source.
