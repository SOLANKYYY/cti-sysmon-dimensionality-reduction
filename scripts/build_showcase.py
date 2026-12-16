"""Build the static data bundle and standalone preview; no model training."""
import base64
import csv
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def main():
    source = ROOT / 'final_dr_metrics_table.csv'
    if not source.exists():
        source = ROOT / 'docs/benchmark.csv'
    with source.open(newline='',encoding='utf-8-sig') as file:
        raw = list(csv.DictReader(file))
    rows=[]
    for r in raw:
        dim=int(r['Dimension']); f1=float(r['Macro_F1_Score'])
        if not (1 <= dim <= 384 and 0 <= f1 <= 1):
            raise ValueError('Invalid dimension or F1 value')
        method='Baseline' if r['Method']=='Original Embedding' else 'LDA' if r['Method']=='LDA (Linear)' else 'Autoencoder'
        rows.append(dict(method=method,dimension=dim,f1=f1,
            reduction=100*(1-dim/384), ratio=384/dim,
            variance=float(r['Variance_Explained (LDA)']) if method=='LDA' else None,
            error=float(r['Reconstruction_Error (AE)']) if method=='Autoencoder' else None))
    if len(rows)!=5: raise ValueError('Expected the five published configurations')
    data={'rows':rows,'sourceCommit':'2316b3c938105b4ad41cd897596a761b6bea7ff6','eventsReported':25811,
          'observedLabels':['benign','Execution','Persistence','Discovery','Command and Control']}
    docs=ROOT/'docs'
    (docs/'benchmark.csv').write_bytes(source.read_bytes())
    (docs/'data.js').write_text('window.SYSMON_RESULTS = '+json.dumps(data)+';\n',encoding='utf-8')
    html=(docs/'index.html').read_text(encoding='utf-8')
    html=html.replace('<link rel="stylesheet" href="styles.css">','<style>'+(docs/'styles.css').read_text(encoding='utf-8')+'</style>')
    html=html.replace('<script defer src="data.js"></script>','').replace('<script defer src="app.js"></script>','')
    png=base64.b64encode((docs/'assets/reduction-comparison.png').read_bytes()).decode()
    html=html.replace('src="assets/reduction-comparison.png"','src="data:image/png;base64,'+png+'"')
    html=html.replace('href="benchmark.csv"','href="data:text/csv;base64,'+base64.b64encode(source.read_bytes()).decode()+'"')
    html=html.replace('</body>','<script>'+(docs/'data.js').read_text(encoding='utf-8').replace('<','\\u003c')+'</script><script>'+(docs/'app.js').read_text(encoding='utf-8')+'</script></body>')
    (ROOT/'OPEN-cti-sysmon-dimensionality-reduction.html').write_text(html,encoding='utf-8')
    print('Built five benchmark configurations and standalone preview.')
if __name__=='__main__': main()
