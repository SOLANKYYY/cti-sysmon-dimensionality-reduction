# Sysmon CTI — preview, upload, and deploy

This is an **update package for your existing CTI repository**, not a replacement for its raw datasets or notebook. It adds the website and documentation and replaces `README.md`. Your existing large logs, original notebook, requirements, and Git history remain in the cloned repository.

## 1. Preview immediately

Extract `Sysmon CTI-project.zip`, open the `Sysmon CTI` folder, and double-click **`OPEN-cti-sysmon-dimensionality-reduction.html`**. It includes the data, styling, and original figure in one file.

Or run PowerShell from the extracted folder:

```powershell
cd "C:\Users\omnso\Downloads\Sysmon CTI-project\Sysmon CTI"
python -m http.server 8001
```

Open `http://localhost:8001/docs/`. Keep that terminal open while browsing; Ctrl+C stops it. Port 8001 avoids clashing with an AgriLens server on port 8000.

## 2. Update the existing GitHub repository

Open a new PowerShell window. These commands assume the original repository has not yet been renamed and that the `tracelens-upload` destination does not already exist. Run each block in order; stop if a command fails.

```powershell
cd "C:\Users\omnso\Downloads"
git clone https://github.com/SOLANKYYY/cti-sysmon-dimensionality-reduction.git tracelens-upload
cd "C:\Users\omnso\Downloads\tracelens-upload"
```

Copy the package additions into the clone:

```powershell
$sourceFolder = "C:\Users\omnso\Downloads\Sysmon CTI-project\Sysmon CTI"

Get-ChildItem -LiteralPath $sourceFolder -Force |
    Where-Object { $_.Name -notin @(".git", "__pycache__", ".venv") } |
    Copy-Item -Destination . -Recurse -Force
```

Review and upload:

```powershell
git status
git add README.md REPORT.md DATASET.md SETUP.md REPOSITORY-DETAILS.md VALIDATION.md OPEN-cti-sysmon-dimensionality-reduction.html docs scripts
git commit -m "Add Sysmon CTI interactive research showcase and documentation"
git push origin main
```

Do not initialize a new unrelated Git repository in the extracted ZIP folder or force-push over the existing history. The package does not include raw logs, so copying it into the clone preserves those files.

## 3. Deploy with Vercel

Go to https://vercel.com/new, connect GitHub if needed, and import `CTI-Event-Classification-over-Sysmon-Logs`.

| Setting | Value |
| --- | --- |
| Project Name | `cti-sysmon-dimensionality-reduction` (or an available variation) |
| Framework Preset | Other |
| Root Directory | `docs` |
| Build Command | Enable override and leave empty |
| Output Directory | `.` |
| Install Command | Leave empty |
| Environment Variables | None |

Click Deploy and use the exact live URL Vercel returns. With `docs` as the root, Python dependencies and the raw log files are not part of the website deployment. You do not need to install PyTorch or run the notebook on Vercel.

After deployment, add the live URL to the GitHub About panel's Website field. Update the README's first website link to the live URL. Commits pushed to the connected production branch trigger new deployments.

Reference: [Vercel static build settings](https://vercel.com/docs/builds/configure-a-build).

## 4. Optional repository rename

The branding in the interface is already Sysmon CTI. Suggested GitHub repository name: **`cti-sysmon-dimensionality-reduction`**.

To rename the remote repository, open GitHub → repository Settings → General → Repository name → Rename. Then update the existing clone:

```powershell
cd "C:\Users\omnso\Downloads\tracelens-upload"
git remote set-url origin https://github.com/SOLANKYYY/cti-sysmon-dimensionality-reduction.git
```

Update embedded repository links while preserving UTF-8 characters:

```powershell
$utf8 = New-Object System.Text.UTF8Encoding($false)

Get-ChildItem README.md,REPORT.md,DATASET.md,SETUP.md,REPOSITORY-DETAILS.md,docs\index.html,docs\app.js |
    ForEach-Object {
        $text = [System.IO.File]::ReadAllText($_.FullName)
        $text = $text.Replace(
            "SOLANKYYY/cti-sysmon-dimensionality-reduction",
            "SOLANKYYY/cti-sysmon-dimensionality-reduction"
        )
        [System.IO.File]::WriteAllText($_.FullName, $text, $utf8)
    }

python scripts/build_showcase.py
git add README.md REPORT.md DATASET.md SETUP.md REPOSITORY-DETAILS.md docs scripts OPEN-cti-sysmon-dimensionality-reduction.html
git commit -m "Update Sysmon CTI repository links"
git push origin main
```

If you rename before cloning, use the renamed repository URL in step 2. Check Vercel's Git connection after a rename; reconnect the renamed repository if necessary.

Reference: [GitHub repository renaming](https://docs.github.com/en/repositories/creating-and-managing-repositories/renaming-a-repository).

## 5. Update the data later

From the repository root:

```powershell
python scripts/build_showcase.py
```

The generator reads the root `final_dr_metrics_table.csv` if available, otherwise `docs/benchmark.csv`. It refreshes the static bundle and single-file preview. It does not retrain a model. If results change, update the prose and copy any new original projection image into `docs/assets/reduction-comparison.png` before regenerating.

## Troubleshooting

- **Not a Git repository:** change into `tracelens-upload`, the clone, not the extracted ZIP folder.
- **Repository not found:** check whether you renamed it, and use the matching URL.
- **Vercel root is 404:** confirm Root Directory is `docs` and Output Directory is `.`.
- **Benchmark is empty:** check `data.js` and `app.js` are beside `index.html`.
- **Plot is missing:** check `docs/assets/reduction-comparison.png` was committed.
- **Python package errors during Vercel deployment:** confirm the root is `docs`, not the repository root.
- **Need new ML predictions:** this page contains a rule demonstration and historical metrics; it does not contain a trained inference service.
