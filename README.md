<div align="center">

# TraceLens
### Less dimension. More perspective.

**An interactive research showcase for Sysmon event embeddings and dimensionality reduction.**

[Website files](docs/index.html) · [Published metrics](docs/benchmark.csv) · [Research report](REPORT.md) · [Dataset card](DATASET.md) · [Setup & deployment](SETUP.md)

![Python](https://img.shields.io/badge/Python-Research-78dfcf?style=flat-square)
![Embeddings](https://img.shields.io/badge/Embeddings-MiniLM-78dfcf?style=flat-square)
![Reduction](https://img.shields.io/badge/Reduction-LDA%20%2B%20Autoencoder-ad9de8?style=flat-square)
![Interface](https://img.shields.io/badge/Interface-HTML%20CSS%20JavaScript-91a2b4?style=flat-square)

</div>

## The research question

How much classification structure survives when **384-dimensional Sysmon event embeddings** are compressed into **2, 10, or 50 dimensions**?

TraceLens presents the experiment from **CTI-Event-Classification-over-Sysmon-Logs** as an interactive website. The original notebook parses a local Windows Sysmon export, assigns heuristic tactic labels, creates MiniLM embeddings, compares LDA and autoencoders, and evaluates a downstream logistic-regression classifier.

**Evaluation scope:** the published scores are exploratory. The scaler and reduction models were fitted on the full dataset, and labels were generated from rules on the same fields used in the input. The scores are not independent evidence of real-world threat-detection performance.

## Explore the work

- **Interactive benchmark:** select a representation and inspect its Macro-F1, dimension reduction, compression factor, and reconstruction or discriminant metric.
- **Method filters and sorting:** compare all methods, isolate LDA or autoencoders, or order by dimension count.
- **Original projection figure:** inspect the notebook’s saved LDA and autoencoder scatter plots in an expandable view.
- **Labeling-rule lab:** edit an illustrative event and see which keyword, Event ID, or fallback rule assigns the label.
- **Dataset and methodology:** trace the source artifacts and understand the experiment’s limitations.
- **Metric download:** export the original five-row benchmark CSV.

The website is a static research interface. It does not ingest live logs, run the trained models, or execute typed command lines. The rule lab runs deterministic notebook rules in the browser.

## Published results

Source: [`final_dr_metrics_table.csv`](https://github.com/SOLANKYYY/tracelens-sysmon-lab/blob/main/final_dr_metrics_table.csv), mirrored as [`docs/benchmark.csv`](docs/benchmark.csv).

| Representation | Dimensions | Macro-F1 | Fewer dimensions | LDA ratio sum | AE reconstruction MSE |
| --- | ---: | ---: | ---: | ---: | ---: |
| Original embedding | 384 | 0.9985 | 0.00% | — | — |
| Autoencoder | 50 | 0.9897 | 86.98% | — | 0.027954 |
| LDA | 2 | 0.9558 | 99.48% | 0.922109 | — |
| Autoencoder | 10 | 0.7691 | 97.40% | — | 0.047513 |
| Autoencoder | 2 | 0.5136 | 99.48% | — | 0.149846 |

**Macro-F1 is not accuracy.** It averages per-class F1 scores. Dimension reduction is calculated as `100 × (1 − reduced_dimensions / 384)` and does not measure runtime or total memory savings.

The original CSV uses `1.0` and `0.0` baseline placeholders in the LDA and AE metric columns. The interface displays these as not applicable. LDA’s explained discriminant variance ratio and AE reconstruction error measure different objectives.

**Observed trade-off:** LDA at 2D has a higher saved F1 than the 2D autoencoder. The 50D autoencoder is closest to the original embedding’s score among the reduced configurations. These observations must be interpreted within the full-data fitting and heuristic-label limitations.

## Original 2D projection

![Original notebook figure comparing LDA and autoencoder projections](docs/assets/reduction-comparison.png)

This image was extracted from the saved output of `ML FINAL.ipynb`. It is not a synthetic visualization. Point coordinates are not available as a separate export, so the website does not invent an interactive scatter dataset.

## Dataset and labels

| Property | Evidence |
| --- | --- |
| Events | **25,811**, reported by the saved notebook output |
| Main input | `final_sysmon_data_export.evtx` |
| Raw checkpoint | `parsed_raw_data_checkpoint.csv` |
| Context fields | `EventID`, `Image`, `ParentImage`, `CommandLine` |
| Embedding model | `all-MiniLM-L6-v2` |
| Original embedding shape | `(25811, 384)`, recorded in notebook output |
| Labels visible in saved plot | benign, Execution, Persistence, Discovery, Command and Control |
| Label source | Project-defined keyword and Event ID heuristics |
| Independent annotations | Not supplied in the inspected artifacts |

Additional repository artifacts include `eventlog.csv`, `short_sysmon_5min_log.evtx`, and `sysmon.evtx`; the inspected notebook does not use those as its primary input. File names do not establish collection duration. See [DATASET.md](DATASET.md).

## Label generation

Rules are evaluated in this order:

| Priority | Match | Assigned label |
| --- | --- | --- |
| 1 | Command contains `mimikatz` | Credential Access |
| 2 | Command contains `psexec` | Lateral Movement |
| 3 | Command contains `whoami` | Discovery |
| 4 | Command contains `schtasks` | Persistence |
| 5 | Event ID `1` | Execution |
| 5 | Event ID `3` | Command and Control |
| 5 | Event ID `7` | Defense Evasion |
| 5 | Event ID `11` | Persistence |
| 5 | Event ID `22` | Discovery |
| 6 | No match | benign |

The first matching keyword wins. These are **heuristic labels**, not official one-to-one Sysmon-to-ATT&CK mappings. An event type or keyword alone does not prove malicious activity; the fallback `benign` does not establish safety.

## Pipeline and training

1. Parse EVTX records into nested XML dictionaries and flatten relevant fields.
2. Create heuristic labels and concatenate event context into text.
3. Generate MiniLM embeddings and standardize the full matrix.
4. Fit supervised LDA at 2D. The saved run allows at most four LDA components; 10D and 50D are skipped.
5. Train autoencoders at 2D, 10D, and 50D on the full standardized matrix.
6. Fit balanced logistic regression using an 80/20 random split (`random_state=42`) and report Macro-F1.

**Autoencoder architecture:** `384 → 100 → k → 100 → 384`, ReLU in hidden layers, Adam (`lr=0.001`), mean squared error, 20 epochs, batch size 32. The saved notebook uses CPU execution.

## Run the website

Open **`docs/index.html`** directly in a browser, or run from the repository root:

```bash
python -m http.server 8000
```

Open `http://localhost:8000/docs/`. The downloadable package also includes **`OPEN-TraceLens.html`**, a self-contained preview. Optional Google Fonts fall back to system fonts when offline.

No Python packages, API keys, database, or model downloads are needed for the website.

## Rebuild the showcase data

```bash
python scripts/build_showcase.py
```

The script uses the repository’s `final_dr_metrics_table.csv` when present, otherwise the packaged `docs/benchmark.csv`. It regenerates `docs/data.js`, the CSV mirror, and `OPEN-TraceLens.html`. Update report text if the results change. New notebook figures must be copied to `docs/assets/reduction-comparison.png` explicitly.

## Revisit the notebook

The original notebook is preserved in the repository. Before rerunning it:

- Replace its machine-specific `D:\ML MAIN\...` EVTX path with your local file path.
- Repair checkpoint deserialization: `read_csv` loads nested dictionaries as strings, while the flattening function expects dictionaries.
- Split data before fitting the scaler, LDA, and autoencoder for a new independent evaluation.
- Verify dependency compatibility. The original `requirements.txt` is a broad environment snapshot, includes Windows-specific packages and CPU-specific torch pins, and omits the imported `seaborn` package.
- Set seeds and capture versions; preserve the historical metrics separately from any corrected run.

See [REPORT.md](REPORT.md) for the audit. The new interface does not claim these experimental repairs have been implemented or rerun.

## Publish and personalize

Use **Vercel → Import repository → Framework: Other → Root Directory: docs → Build Command: empty → Output Directory: .** Full PowerShell upload and deployment instructions are in [SETUP.md](SETUP.md).

Suggested repository name: **`tracelens-sysmon-lab`**. Branding is updated in this package; the remote repository has not been renamed. [REPOSITORY-DETAILS.md](REPOSITORY-DETAILS.md) contains the description, topics, and About settings.

## Repository additions

| Path | Purpose |
| --- | --- |
| `docs/` | Deployable static website, source metrics, and original plot |
| `scripts/build_showcase.py` | Data and standalone-preview generator |
| `OPEN-TraceLens.html` | One-file browser preview |
| `REPORT.md` | Research report and evidence limitations |
| `DATASET.md` | Dataset provenance, schema, and labeling details |
| `SETUP.md` | Preview, GitHub upload, Vercel, and rename instructions |
| `REPOSITORY-DETAILS.md` | GitHub name, description, and topics |

The original notebook, datasets, and environment file remain in the repository. This downloadable package supplies additions plus a replacement README; it does not include the large raw log files.

---

Built by **[Om Solanki](https://github.com/SOLANKYYY)** · Representation learning, event-log analysis, and transparent evaluation.

References: [Microsoft Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) · [scikit-learn data leakage guidance](https://scikit-learn.org/stable/common_pitfalls.html). Dataset provenance and reuse licensing were not documented in the inspected repository.
