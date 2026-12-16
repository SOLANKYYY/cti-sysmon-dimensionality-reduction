# Sysmon CTI — Sysmon Representation Research

## Purpose and evidence

This study explores how dimensionality reduction affects a downstream classifier's agreement with heuristic labels assigned to Sysmon events. Its sources are `ML FINAL.ipynb`, its saved outputs, and `final_dr_metrics_table.csv` at repository commit `2316b3c938105b4ad41cd897596a761b6bea7ff6`.

The full raw log files were not downloaded or independently recounted for this showcase. The count of 25,811 events and embedding shape `(25811, 384)` come from saved notebook output. The original two-panel figure is embedded in that notebook and was extracted without modifying its data. No new model training was performed.

## Data preparation

The notebook references a local `final_sysmon_data_export.evtx`. It parses XML with python-evtx and xmltodict, then extracts EventID, CommandLine, Image, and ParentImage. Parse exceptions are skipped without a reported error count. Missing command/image values become empty strings.

A configured set of case-insensitive command-line substring rules assigns labels before Event ID mapping is attempted. A miss falls back to `benign`. These project rules are weak labels; they are not independently annotated malicious/benign ground truth.

The notebook combines the same fields into a context string, encodes it using `all-MiniLM-L6-v2`, and fits StandardScaler to the entire matrix.

## Models and comparison protocol

The compared representations are the full 384D embeddings, supervised LDA at 2D, and autoencoders at 2D, 10D, and 50D. The saved run reports four maximum LDA components, consistent with five labels shown in the figure legend. LDA attempts above that limit are skipped.

Each autoencoder uses a 384 → 100 → k encoder and k → 100 → 384 decoder, with hidden ReLU activations, Adam at 0.001, MSE loss, 20 epochs, batch size 32, and CPU execution. It trains and measures reconstruction error on the full dataset.

The downstream evaluator is LogisticRegression with max_iter=1000, balanced class weights derived from training labels, and random_state=42. The 80/20 random split uses the same random state for the full and reduced matrices; it is not stratified. No grouped, host-isolated, or chronological split is shown.

## Saved results

| Representation | Dimensions | Macro-F1 | LDA ratio sum | AE MSE |
| --- | ---: | ---: | ---: | ---: |
| Original embedding | 384 | 0.9984803740507054 | N/A | N/A |
| Autoencoder | 50 | 0.9897069022977272 | N/A | 0.027954185381531715 |
| LDA | 2 | 0.955801768366304 | 0.9221093 | N/A |
| Autoencoder | 10 | 0.7691360006679628 | N/A | 0.047512710094451904 |
| Autoencoder | 2 | 0.5135801654441756 | N/A | 0.14984558522701263 |

The source CSV’s baseline 1.0 and 0.0 auxiliary values are placeholders. LDA's ratio sum is not generic retained raw-input variance, and it is not directly comparable to autoencoder reconstruction MSE.

Reducing 384 to 2 dimensions yields a 192× dimension compression factor and 99.48% fewer features. This is arithmetic about dimensionality, not a measured memory, speed, storage, or detection-latency improvement.

## What the figures support

Under the saved protocol, LDA 2D has higher downstream Macro-F1 than AE 2D. Increasing AE latent size from 2 to 10 to 50 coincides with higher saved F1 and lower full-data reconstruction error. These are observations from one experiment.

The LDA figure uses supervised labels to arrange the space, while the AE minimizes reconstruction loss. Visual separation is not independent validation of threat classes. Exact class counts and exported point coordinates are not supplied in the inspected outputs.

## Evaluation audit

### Full-data fitting

StandardScaler fits all embeddings before the split. The supervised LDA calls `fit_transform(X_scaled, y_encoded)` using every label, including labels in the eventual test subset. Autoencoders also train on all rows. Therefore the downstream test portion is not independent of representation fitting. LDA has direct test-label exposure, while scaler/AE fitting exposes the input distribution.

### Label circularity

Event IDs and keyword matches determine labels; Event IDs and command text are also embedded as input. The classification task can measure recovery of the labeling policy rather than real threat detection. Event ID 3 is a network connection, for example; assigning Command and Control to every such event is a project heuristic, not a factual malware determination.

### Generalization and measurement gaps

There is one saved run with no confidence intervals or repeated-seed results. The notebook does not set PyTorch seeds, group by host/process/time, or report independent annotation quality. No measured resource benchmark supports faster detection claims. The label `benign` is a fallback, not verified benign ground truth.

## Reproducibility issues in the original notebook

- The EVTX path is machine-specific and must be updated.
- The EVTX existence check executes even when a checkpoint is available.
- A CSV reload turns nested dictionary fields into strings; flattening expects dictionaries and can fail on the checkpoint branch. A robust loader should deserialize only validated data safely (never use `eval`), or store flattened columns from the start.
- EventID extraction assumes a nested `#text` structure, which should be validated across source schemas.
- Bare parsing exceptions hide failed records.
- The full environment requirements include unrelated packages, Windows-only entries, and CPU build tags; the imported seaborn is not listed.
- The explicit `multi_class` argument emits a deprecation warning in saved output and needs version-aware cleanup for future environments.

These findings are documented rather than silently changing the experiment. The original notebook and results remain authoritative historical artifacts.

## Recommended next experiment

1. Preserve the original data and published results under an explicit run identifier.
2. Validate parsing and flattening, and report parse failures and class counts.
3. Define independent annotations or explicitly evaluate rule-label reproduction.
4. Select train/test groups or time windows before any learned preprocessing.
5. Fit scaling, LDA, and AE only on training data; transform the held-out set afterward.
6. Train the downstream classifier on the training representations and evaluate once on the held-out set.
7. Report per-class scores, confusion matrices, repeated seeds, and measured timing/memory if efficiency is claimed.

## Showcase implementation

The new website uses vanilla HTML, CSS, and JavaScript. Its benchmark data is generated from the original CSV, its figure comes from saved notebook output, and its rule lab reproduces the notebook's ordered substring and Event ID lookup logic. Lab examples are newly authored, clearly illustrative, and not claimed to be extracted log records. Nothing typed is executed or uploaded. The page does not claim to host a trained model.

Sources: [original repository](https://github.com/SOLANKYYY/cti-sysmon-dimensionality-reduction), [Microsoft Sysmon event documentation](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon), [scikit-learn guidance on data leakage](https://scikit-learn.org/stable/common_pitfalls.html).
