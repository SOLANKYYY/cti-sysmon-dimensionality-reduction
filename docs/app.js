'use strict';
const DATA=window.SYSMON_RESULTS;
const $=id=>document.getElementById(id);
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const color=m=>m==='LDA'?'cyan':m==='Autoencoder'?'violet':'gray';
const label=r=>`${r.method} · ${r.dimension}D`;
let selected=DATA.rows.findIndex(r=>r.method==='LDA');
$('embedding-grid').innerHTML='<i></i>'.repeat(384);
function currentRows(){return DATA.rows.map((r,index)=>({...r,index})).filter(r=>$('family').value==='all'||r.method===$('family').value).sort((a,b)=>$('sort').value==='dimensions'?a.dimension-b.dimension||b.f1-a.f1:b.f1-a.f1);}
function renderBars(){
 const rows=currentRows();
 if(!rows.some(r=>r.index===selected))selected=rows[0]?.index??0;
 $('benchmark-bars').innerHTML=rows.map(r=>`<button class="bar-button ${r.index===selected?'active':''}" data-index="${r.index}" aria-pressed="${r.index===selected}" aria-label="Inspect ${label(r)}, Macro-F1 ${r.f1.toFixed(4)}"><span class="bar-label"><span>${esc(r.method)}<small>${r.dimension}D</small></span><strong>${r.f1.toFixed(4)}</strong></span><span class="track"><i class="${color(r.method)}" style="width:${r.f1*100}%"></i></span></button>`).join('');
 renderFocus();
}
function renderFocus(){
 const r=DATA.rows[selected],baseline=DATA.rows.find(x=>x.method==='Baseline');
 const explanation=r.method==='LDA'?'Supervised linear projection using the heuristic labels.':r.method==='Autoencoder'?'Nonlinear bottleneck trained to reconstruct standardized inputs.':'Original MiniLM embeddings, before dimensionality reduction.';
 const objective=r.method==='LDA'?`LDA ratio sum: ${r.variance.toFixed(4)}. Fitted with all labels, including the evaluation subset.`:r.method==='Autoencoder'?`Full-data reconstruction MSE: ${r.error.toFixed(6)}. 20 epochs, Adam optimizer.`:'Reference representation. The scaler was fitted on the complete dataset.';
 $('focus-card').innerHTML=`<div class="focus-top"><span>SELECTED REPRESENTATION</span><span>↗</span></div><h3>${esc(label(r))}</h3><p>${explanation}</p><div class="focus-score">${r.f1.toFixed(4)}<small>MACRO-F1</small></div><div class="focus-stats"><div><strong>${r.reduction.toFixed(2)}%</strong><small>fewer dimensions</small></div><div><strong>${r.ratio.toFixed(r.ratio%1?2:0)}×</strong><small>dimension compression factor</small></div></div><p>F1 decrease from baseline: ${(baseline.f1-r.f1).toFixed(4)}.</p><div class="focus-foot">${objective}</div>`;
}
$('family').addEventListener('change',renderBars);$('sort').addEventListener('change',renderBars);
$('benchmark-bars').addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(!b)return;selected=Number(b.dataset.index);renderBars();$('benchmark-bars').querySelector(`[data-index="${selected}"]`)?.focus({preventScroll:true});});
$('metrics-table').innerHTML=DATA.rows.map(r=>`<tr><td><span class="dot ${color(r.method)}"></span>${esc(r.method)}</td><td>${r.dimension}</td><td>${r.f1.toFixed(4)}</td><td>${r.reduction.toFixed(2)}%</td><td>${r.variance===null?'—':r.variance.toFixed(4)}</td><td>${r.error===null?'—':r.error.toFixed(6)}</td></tr>`).join('');
const keywords=[['mimikatz','Credential Access'],['psexec','Lateral Movement'],['whoami','Discovery'],['schtasks','Persistence']];
const events={'1':'Execution','3':'Command and Control','7':'Defense Evasion','11':'Persistence','22':'Discovery'};
function classify(eventId,command){
 const text=command.toLowerCase();
 for(const [keyword,tactic] of keywords)if(text.includes(keyword))return {label:tactic,kind:'keyword',match:keyword};
 const key=String(eventId);return events[key]?{label:events[key],kind:'event',match:key}:{label:'benign',kind:'fallback',match:null};
}
function trace(){
 const eventId=$('event-id').value,command=$('command').value,result=classify(eventId,command);
 const context=`EventID:${eventId} | Image:${$('image').value} | Parent:${$('parent').value} | Cmd:${command}`;
 const keywordText=result.kind==='keyword'?`First match: “${result.match}”. This overrides the Event ID.`:'No keyword matched in the configured priority order.';
 const eventText=result.kind==='keyword'?'Skipped because a keyword matched.':result.kind==='event'?`Event ID ${eventId} maps to “${result.label}” in this project.`:`Event ID ${eventId} has no configured mapping; use the fallback label.`;
 $('rule-result').innerHTML=`<div class="panel-head"><h3>Label trace</h3><span>RULE OUTPUT · NO ML INFERENCE</span></div><div class="result-label">${esc(result.label)}</div><p>Assigned by ${result.kind==='keyword'?'keyword match':result.kind==='event'?'Event ID lookup':'fallback rule'}.</p><div class="trace-step"><span>1</span><div><strong>Check command-line keywords</strong><p>${esc(keywordText)}</p></div></div><div class="trace-step"><span>2</span><div><strong>Look up the Event ID</strong><p>${esc(eventText)}</p></div></div><div class="context-example">${esc(context)}</div><p class="fine">This rule label does not establish maliciousness. Even an ordinary process-creation event receives “Execution”; the fallback “benign” is not a verified safety judgment.</p>`;
}
const examples={process:{event:'1',image:'C:\\Windows\\System32\\notepad.exe',parent:'C:\\Windows\\explorer.exe',command:'notepad.exe notes.txt'},keyword:{event:'1',image:'C:\\Windows\\System32\\whoami.exe',parent:'C:\\Windows\\System32\\cmd.exe',command:'whoami /all'},dns:{event:'22',image:'C:\\Example\\browser.exe',parent:'C:\\Windows\\explorer.exe',command:''},fallback:{event:'5',image:'C:\\Windows\\System32\\notepad.exe',parent:'C:\\Windows\\explorer.exe',command:''},priority:{event:'1',image:'C:\\Example\\demo.exe',parent:'C:\\Example\\parent.exe',command:'illustrative text mentioning schtasks and whoami'}};
function loadExample(){const e=examples[$('example').value];$('event-id').value=e.event;$('image').value=e.image;$('parent').value=e.parent;$('command').value=e.command;trace();}
$('rule-form').addEventListener('submit',e=>{e.preventDefault();trace()});$('example').addEventListener('change',loadExample);$('reset').addEventListener('click',()=>{$('example').value='process';loadExample()});
$('rules-table').innerHTML=keywords.map(([key,value],i)=>`<tr><td>${i+1} · keyword</td><td><code>${key}</code></td><td>${value}</td></tr>`).join('')+Object.entries(events).map(([key,value])=>`<tr><td>5 · Event ID</td><td>${key}</td><td>${value}</td></tr>`).join('')+'<tr><td>6 · fallback</td><td>No match</td><td>benign</td></tr>';
const repo='https://github.com/SOLANKYYY/cti-sysmon-dimensionality-reduction/blob/main/';
const artifacts=[['ML FINAL.ipynb','Pipeline, saved metrics, and original projection figure'],['final_dr_metrics_table.csv','Five configurations · source of dashboard scores'],['final_sysmon_data_export.evtx','EVTX source referenced by the notebook · 42.01 MB'],['parsed_raw_data_checkpoint.csv','Raw nested-field checkpoint · 50.98 MB'],['eventlog.csv','Additional repository CSV · 77.21 MB; not referenced by this notebook']];
$('artifacts').innerHTML=artifacts.map(([file,description])=>`<a class="artifact-row" href="${repo+encodeURIComponent(file)}" target="_blank" rel="noopener"><div><strong>${esc(file)}</strong><small>${esc(description)}</small></div><span>↗</span></a>`).join('');
$('zoom').addEventListener('click',()=>$('figure-dialog').showModal());$('close-figure').addEventListener('click',()=>$('figure-dialog').close());
renderBars();loadExample();
