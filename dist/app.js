'use strict';
const snapshot = '2026-12-13T14:00:00Z';
const sources = {
  ms: {label:'Microsoft Security Research',date:'Dec 11, 2026',url:'https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/'},
  iis: {label:'Microsoft Security Response Center',date:'Dec 10, 2026',url:'https://www.microsoft.com/en-us/msrc/blog/2026/12/customer-guidance-for-the-out-of-band-iis-security-update-cve-2026-105519'},
  kev: {label:'CISA Known Exploited Vulnerabilities Catalog',date:'Prioritization reference',url:'https://www.cisa.gov/known-exploited-vulnerabilities-catalog'},
  wazuh:{label:'Wazuh vulnerability detection',date:'Open-source building block',url:'https://documentation.wazuh.com/current/user-manual/capabilities/vulnerability-detection/how-it-works.html'}
};
const fixes=[
 {id:'CVE-2026-142748',name:'NemesIIS',component:'ASP.NET on .NET Framework',release:'Dec 8 .NET Framework update',signal:'Active exploitation reported by Microsoft',ref:'ms'},
 {id:'CVE-2026-105519',name:'IIS access restriction bypass',component:'Windows IIS',release:'Dec 10 out-of-band Windows update',signal:'Active exploitation reported by Microsoft',ref:'iis'}
];
const records = [
 {id:'HST-003',type:'host',label:'iis-pay-03',key:'iis-pay-03.example.test',desc:'IIS tabletop · public payroll node',criticality:'High impact',service:'Payroll submission gateway',team:'Payroll Platform',contact:'Payroll Platform on-call',boundary:'Internet-facing · Production',deps:['Employer submission window','Payroll ingest queue','Gateway load balancer'],next:'Confirm failover capacity with Payroll Platform before changing pool membership. A patch record alone does not establish containment or eradication.',feeds:[['Service inventory','2026-12-13T12:40Z'],['Patch inventory','2026-12-13T13:05Z'],['Endpoint boot telemetry','2026-12-13T13:10Z']],intel:{platform:'Windows Server 2022 · IIS · classic ASP.NET (fictional)',exposure:'Internet-facing, in active pool',observation:'Suspicious activity reported in the tabletop; compromise not established.',boot:'2026-12-12T13:02Z',fresh:'2026-12-13T13:10Z',patches:[{key:'CVE-2026-142748',state:'installed',time:'2026-12-12T18:10Z'},{key:'CVE-2026-105519',state:'missing'}],history:[['Dec 13 · endpoint case','Suspicious process activity raised for triage. Scope and compromise not yet confirmed.'],['Dec 12 · change record','Dec 8 .NET update recorded as installed after last observed boot.'],['Dec 10 · vulnerability scan','Out-of-band Windows update missing in the simulated inventory.'],['Nov 18 · exposure review','Internet-facing service reviewed; pool membership unchanged.']] }},
 {id:'HST-004',type:'host',label:'iis-pay-04',key:'iis-pay-04.example.test',desc:'IIS peer · verified reboot example',criticality:'High impact',service:'Payroll submission gateway',team:'Payroll Platform',contact:'Payroll Platform on-call',boundary:'Internet-facing · Production',deps:['Gateway load balancer','Payroll ingest queue'],next:'This peer has positive update and boot evidence for the two issues shown. Confirm service health and the absence of incident evidence independently.',feeds:[['Service inventory','2026-12-13T10:40Z'],['Patch inventory','2026-12-13T13:01Z'],['Endpoint boot telemetry','2026-12-13T13:11Z']],intel:{platform:'Windows Server 2022 · IIS · classic ASP.NET (fictional)',exposure:'Internet-facing, in active pool',observation:'No case linked in this demo. This is not a clean-host attestation.',boot:'2026-12-12T03:15Z',fresh:'2026-12-13T13:11Z',patches:[{key:'CVE-2026-142748',state:'installed',time:'2026-12-11T11:10Z'},{key:'CVE-2026-105519',state:'installed',time:'2026-12-12T02:05Z'}],history:[['Dec 12 · endpoint telemetry','Reboot after both update installs.'],['Dec 12 · patch inventory','Out-of-band Windows update recorded.'],['Dec 11 · patch inventory','ASP.NET / .NET Framework update recorded.']] }},
 {id:'HST-018',type:'host',label:'iis-archive-02',key:'iis-archive-02.example.test',desc:'IIS archive · stale evidence example',criticality:'Unverified',service:'Archive delivery (unverified)',team:null,contact:'Route via incident command',boundary:'Reachability unverified',deps:[],next:'Verify current owner, externally reachable interfaces, inventory and boot evidence. Do not infer remediation status from the old export.',feeds:[['Service inventory',null],['Patch inventory','2026-12-05T15:25Z'],['Endpoint boot telemetry',null]],intel:{platform:'IIS reported; Windows and .NET versions unknown',exposure:'Unknown; verify reachability',observation:'No usable current incident or telemetry record.',boot:null,fresh:'2026-12-05T15:25Z',patches:[],history:[['Dec 5 · inventory export','IIS recorded before the advisory release. No trustworthy update or reboot evidence.']] }},
 {id:'HST-031',type:'host',label:'sql-pay-01',key:'sql-pay-01.example.test',desc:'MS SQL Server · internal database',criticality:'High impact',service:'Payroll data service',team:'Database Reliability',contact:'Database Reliability on-call',boundary:'Production',deps:['Payroll submission gateway','Payroll calculation and audit workflows'],next:'Confirm replica health and restore readiness with Database Reliability before isolating the host.',feeds:[['Service inventory','2026-12-13T12:10Z'],['Storage inventory','2026-12-13T13:00Z'],['Network and access snapshot','2026-12-13T13:00Z']]},
 {id:'USR-1042',type:'identity',label:'Maya Chen',key:'maya.chen@ad.example.test',aliases:['maya.chen'],desc:'Employee · payroll release authority',criticality:'High impact',service:'Payroll Release Lead',team:'Payroll Operations',contact:'Payroll duty manager',boundary:'Employee · Release approval role',deps:['Payroll release approvals','Backup approver roster'],next:'Confirm whether a backup approver is available before restricting the identity. Use independently verified evidence, not job title, to determine containment.',feeds:[['Corporate directory','2026-12-13T13:20Z'],['HR role roster','2026-12-12T15:00Z'],['Workflow ownership map','2026-12-11T16:00Z']]},
 {id:'USR-1087',type:'identity',label:'Maya Patel',key:'maya.patel@ad.example.test',aliases:['maya.patel'],desc:'Employee · support duty manager',criticality:'Standard impact',service:'Support Duty Manager',team:'Customer Support',contact:'Support shift lead',boundary:'Employee · Support operations',deps:['Customer support escalation'],next:'Verify the shift handoff with the support lead before taking any action.',feeds:[['Corporate directory','2026-12-13T13:20Z'],['HR role roster','2026-12-12T15:00Z']]},
 {id:'NHI-207',type:'identity',label:'svc-pay-batch',key:'svc-pay-batch@ad.example.test',desc:'Service account · stale owner record',criticality:'High impact',service:'Payroll batch processing',team:'Batch Services (last reported)',contact:null,boundary:'Non-human identity · Production',deps:['Nightly payroll runs','Batch scheduler'],next:'The owner record is stale. Verify the current rotation owner and dependent scheduled jobs before changing its access.',feeds:[['Identity inventory','2026-12-13T10:50Z'],['Workflow ownership map','2026-12-02T11:00Z'],['Escalation roster',null]]}
];
const business=typeof BusinessContext==='undefined'?require('./business-context.js'):BusinessContext;
const engine=typeof PatchCheck==='undefined'?(typeof module!=='undefined'?require('./patch-check.js'):null):PatchCheck;
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const lower=s=>String(s).trim().toLowerCase();
const utc=ts=>ts?new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(new Date(ts))+' UTC':'Unknown';
const old=72*3600000;
const freshness=t=>!t?'Unknown':Date.parse(snapshot)-Date.parse(t)>old?'Stale':'Current in demo';
function lookup(query,pool=records){
  const q=lower(query);
  if(!q)return [];
  const keys=r=>[r.id,r.label,r.key,...(r.aliases||[])].filter(Boolean).map(lower);
  const exact=pool.filter(r=>keys(r).includes(q));
  return exact.length?exact:pool.filter(r=>keys(r).some(v=>v.includes(q)));
}
function demoPatch(host,fix){
  const h=host.intel;
  const p=h.patches.find(x=>x.key===fix.id);
  const {short,date}=engine.catalog.find(x=>x.id===fix.id);
  const row={...fix,short,date,installed:{installed:p?.time||null}};
  if(freshness(h.fresh)!=='Current in demo'||!p)return {...row,level:'unknown',label:'Stale evidence',note:'No current patch evidence is available.'};
  if(p.state==='missing')return {...row,level:'gap',label:'Missing · reported',note:'The simulated inventory reports the update missing.'};
  if(!p.time||!h.boot)return {...row,level:'unknown',label:'Restart unverified',note:'Install or boot evidence is missing.'};
  if(Date.parse(h.boot)<Date.parse(p.time))return {...row,level:'pending',label:'Restart pending',note:'The last recorded boot predates installation.'};
  return {...row,level:'good',label:'Install + restart shown',note:'The simulated inventory shows a later boot.'};
}
function verdict(r,now=Date.now()){
  const rows=r.local?engine.catalog.map(f=>({...f,...engine.assess(r,f,now)})):r.intel?fixes.map(f=>demoPatch(r,f)):[];
  return {rows,overall:rows.length?engine.status(rows):null};
}
function openFindings(rows){
  return {open:rows.filter(x=>x.level==='gap'||x.level==='pending'),unverified:rows.filter(x=>x.level==='unknown').length,assessed:rows.length};
}
function shortNext(r,v){
  if(!r.local){
    const n={
      'HST-003':'Confirm failover capacity with Payroll Platform. Investigate the suspicious activity separately from patching.',
      'HST-004':'The two updates are recorded. Validate service health and incident evidence separately.',
      'HST-018':'Refresh ownership, patch inventory and boot evidence.',
      'HST-031':'Verify replica health and restore readiness before isolating this host.',
      'USR-1042':'Confirm a backup payroll approver before restricting access.',
      'USR-1087':'Verify shift coverage with the support lead.',
      'NHI-207':'Verify the current owner and scheduled jobs before changing access.'
    };
    return n[r.id];
  }
  if(v.overall.level==='gap')return 'Have the owner verify the reported gap and plan the update.';
  if(v.overall.level==='pending')return 'Have the owner verify restart timing and service health.';
  if(v.overall.level==='good')return 'Validate service health and assess incident evidence separately.';
  return 'Refresh or reconcile the evidence before calling this host patched.';
}
function safeHistory(v){return Array.isArray(v)?v.filter(e=>e&&typeof e.at==='string'&&Number.isFinite(Date.parse(e.at))&&['Match','Multiple matches','No match'].includes(e.outcome)&&(e.id===null||records.some(r=>r.id===e.id))).slice(0,50):[];}
if(typeof module!=='undefined')module.exports={records,lookup,verdict,shortNext,safeHistory,business,openFindings};

if(typeof document!=='undefined'){
const $=s=>document.querySelector(s);
const result=$('#result'), input=$('#query'), csv=$('#csv'), historyKey='impact-desk-demo-log-v1';
let select=records[0], imported=null, log=[], toastTimer, fileSequence=0, pendingDownload;
try{log=safeHistory(JSON.parse(sessionStorage.getItem(historyKey)||'[]'));}catch{}
const writeLog=()=>{try{sessionStorage.setItem(historyKey,JSON.stringify(log));}catch{}};
const pool=()=>imported?.hosts||records;
const byId=id=>pool().find(r=>r.id===id);
function addLog(outcome,id=null){if(imported)return;log=[{at:new Date().toISOString(),outcome,id},...log].slice(0,50);writeLog();if(!$('#log-view').hidden)renderLog();}
function notify(msg){const x=$('#toast');x.textContent=msg;x.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>x.hidden=true,3100);}
const announce=msg=>$('#spoken').textContent=msg;
const badge=(name,level='unknown')=>'<span class="badge '+level+'">'+esc(name)+'</span>';
const link=(label,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a>';
const src=k=>link(sources[k].label,sources[k].url);
const kv=(pairs)=>'<dl class="kv">'+pairs.map(([k,v,help])=>'<div><dt>'+esc(k)+'</dt><dd>'+esc(v??'Unknown')+(help?'<small class="minor kv-note">'+esc(help)+'</small>':'')+'</dd></div>').join('')+'</dl>';
const button=(label,id,extra='')=>'<button class="choice" type="button" data-record="'+esc(id)+'"'+(select?.id===id?' aria-current="true"':'')+'>'+esc(label)+extra+'</button>';
function impact(r){
  const identity=r.type!=='host';
  const ownership=r.local?'<p class="impact-note">Owner, service and dependencies aren’t included in this export.</p>':kv([[identity?'Work role':'Service',r.service],['Accountable team',r.team],['Escalation',r.contact],['Dependencies',r.deps.length?r.deps.join(', '):null],['Impact level',r.criticality]]);
  if(identity)return ownership;
  const b=business.overview(r);
  return kv([
    ['Network exposure',...b.exposure],
    ['RTO · restore target',b.rto],
    ['RPO · data loss target',b.rpo,b.targetBasis],
    ['Data at rest',...b.rest],
    ['Data in transit',...b.transit]
  ])+'<div class="evidence ownership"><h3>Ownership & dependencies</h3>'+ownership+'</div>';
}
function operations(r){
  const m=business.metrics(r);
  const caption=m.at?m.source+' · '+(m.stale?'Stale snapshot · ':'')+'through '+utc(m.at):'No operational telemetry in this snapshot.';
  return '<p class="impact-note">'+esc(caption)+'</p>'+kv(m.values)+
    '<p class="impact-note metrics-note">Successful internal sign-ins, not unique users. Administrators are counted at the snapshot.</p>';
}
function evidence(r,report){
  if(!r.intel&&!r.local)return '<div class="evidence">'+kv(r.feeds.map(([n,t])=>[n,freshness(t)+' · '+utc(t)]))+'</div>';
  const h=r.intel;
  const info=r.local?[[ 'Observed stack','Windows Server '+r.version+(r.framework?' · .NET Framework '+r.framework:'') ],[ 'Windows build',r.build ],['Evidence captured',utc(r.observed)],['Last observed boot',utc(r.boot)]]:[['Observed stack',h.platform],['Evidence captured',utc(h.fresh)],['Last observed boot',utc(h.boot)]];
  const changes=h?.history.length?'<div class="evidence"><h3>History</h3><ul>'+h.history.map(([s,t])=>'<li><strong>'+esc(s)+'</strong> · '+esc(t)+'</li>').join('')+'</ul></div>':'';
  return kv(info)+report.rows.map(row=>{
    const details=r.local&&row.installed.kb?'<p>Reported: '+esc(row.installed.kb.replace('_',' '))+(row.installed.installed?' · '+esc(utc(row.installed.installed)):'')+'</p>':row.installed.installed?'<p>Installed: '+esc(utc(row.installed.installed))+'</p>':'';
    return '<div class="evidence"><h3>'+esc(row.id)+' · '+esc(row.short)+'</h3><p>'+esc(row.note)+'</p>'+details+
       '<p>'+ (row.url?link(row.kb+' · Microsoft',row.url):row.ref?esc(row.release)+' · '+src(row.ref):labelGuide(row))+'</p></div>';
  }).join('')+changes+(r.local?'':'<div class="evidence"><h3>Inventory sources</h3>'+kv(r.feeds.map(([n,t])=>[n,freshness(t)+' · '+utc(t)]))+'</div>')+
  '<div class="evidence"><h3>Threat context</h3><p>Microsoft reported active exploitation of both issues on Dec 11, 2026. '+src('ms')+'.</p><p>These checks cover two advisories, not a full vulnerability scan.</p></div>';
}
const labelGuide=row=>link('Microsoft Security Update Guide','https://msrc.microsoft.com/update-guide/vulnerability/'+row.id);
function compare(r){
  const population=r.local?pool().filter(x=>x.version===r.version&&x.framework===r.framework):records.filter(x=>['HST-003','HST-004'].includes(x.id));
  const count=population.map(x=>verdict(x).rows).filter(rows=>rows.every(y=>y.level==='good')).length;
  const status=r.local?count+' of '+population.length+' imported hosts on this stack show both installs and a later restart.':count+' of '+population.length+' comparable demo payroll hosts show both installs and a later restart.';
  return '<p>'+esc(status)+'</p><p>Not an industry rate. For external prioritization, see '+src('kev')+'.</p>';
}
const glyphs={
  asset:'<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M7.5 7.5h.1m-.1 9h.1m3-9H17m-6.4 9H17"/>',
  function:'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 13h18m-11 0v2h4v-2"/>',
  finding:'<path d="M12 3 2.5 20h19L12 3zM12 9v4.5m0 3h.01"/>',
  evidence:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6zM14 3v6h6M8 13h8m-8 4h6"/>',
  metrics:'<path d="M3 19h18M6 15v-4m6 4V5m6 10V8"/>',
  research:'<circle cx="10" cy="10" r="5.5"/><path d="m14.5 14.5 5 5M8 10h4m-2-2v4"/>',
  next:'<circle cx="12" cy="12" r="8.5"/><path d="m9 12 2 2 4-4"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>'
};
const icon=(key)=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[key]+'</svg>';
function summaryFindings(rows){
  const {open,unverified,assessed}=openFindings(rows);
  if(!assessed)return '<span class="summary-muted">Not assessed for this asset</span>';
  const findings=open.length?'<ul class="open-findings">'+open.map(p=>'<li><span><strong>'+esc(p.name)+'</strong> <span class="cve">('+esc(p.id)+')</span></span>'+badge(p.label,p.level)+'</li>').join('')+'</ul>':'';
  const note=unverified?unverified+(unverified===1?' advisory needs verification':' advisories need verification'):open.length?'':'None found in the checked advisories';
  return findings+(note?'<p class="summary-muted">'+esc(note)+'</p>':'');
}
function summaryRow(label,graphic,body,extra=''){
  return '<div class="summary-row '+extra+'"><div class="summary-term">'+icon(graphic)+'<span>'+esc(label)+':</span></div><div class="summary-value">'+body+'</div></div>';
}
function patchRows(rows){
  return rows.length?'<ul class="patch-list" aria-label="Patch checks">'+rows.map(p=>'<li><div><span class="patch-name">'+esc(p.name)+'</span><small>'+esc(p.id)+(p.kb?' · '+esc(p.kb):'')+'</small></div>'+badge(p.label,p.level)+'</li>').join('')+'</ul>':'';
}
function tabbed(list){
  const tabs=list.map(([id,label,graphic],i)=>'<button class="record-tab" id="tab-'+id+'" type="button" role="tab" aria-controls="panel-'+id+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?'0':'-1')+'">'+icon(graphic)+'<span>'+esc(label)+'</span></button>').join('');
  const panels=list.map(([id,label,graphic,body],i)=>'<section class="tab-content" id="panel-'+id+'" role="tabpanel" aria-labelledby="tab-'+id+'" tabindex="0"'+(i===0?'':' hidden')+'>'+body+'</section>').join('');
  return '<div class="record-tabs" role="tablist" aria-label="Asset details">'+tabs+'</div>'+panels;
}
function activateTab(tab,focus=false){
  const group=tab.closest('[role="tablist"]');
  if(!group)return;
  for(const item of group.querySelectorAll('[role="tab"]')){
    const active=item===tab;
    item.setAttribute('aria-selected',String(active));item.tabIndex=active?0:-1;
    document.getElementById(item.getAttribute('aria-controls')).hidden=!active;
  }
  if(focus)tab.focus();
}
function renderCard(){
  if(!select)return;
  const r=select,v=verdict(r),next=shortNext(r,v);
  const name='<h2 id="record-title" tabindex="-1">'+esc(r.label)+'</h2>';
  const overall=v.overall?badge(v.overall.title,v.overall.level):badge(r.criticality);
  const tabs=[
    ['impact','Business impact','function',impact(r)],
    ['evidence',r.intel||r.local?'Patch evidence':'Record evidence','evidence',patchRows(v.rows)+evidence(r,v)]
  ];
  if(r.type==='host')tabs.push(['metrics','Operational metrics','metrics',operations(r)]);
  if(v.rows.length)tabs.push(['research','Peer & research','research','<div class="research-content"><h3>Peer coverage</h3>'+compare(r)+'<button type="button" class="outline" data-action="research">'+icon('copy')+'Copy research brief</button><p class="minor">For an approved AI assistant. No model runs here.</p></div>']);
  result.innerHTML='<article class="panel record-card" aria-labelledby="record-title"><div class="asset-summary">'+
    summaryRow('Asset Name','asset','<div class="summary-name">'+name+overall+'</div>')+
    summaryRow('Asset Function','function','<span>'+esc(r.local?'Not in export':r.service)+'</span>')+
    summaryRow('Current Open Vulnerabilities','finding',summaryFindings(v.rows),'summary-vulns')+
    '</div><div class="next">'+icon('next')+'<p><strong>Next step</strong>'+esc(next)+'</p></div>'+
    tabbed(tabs)+
    '<div class="card-foot"><button class="ghost" type="button" data-action="handoff">'+icon('copy')+'Copy handoff</button></div><textarea id="fallback" class="brief-fallback" aria-label="Text to copy" readonly hidden></textarea></article>';
}
function updateDataset(){
  $('#mode').textContent=imported?(imported.sample?'Sample export':'Local export'):'Demo data';
  $('#example-picker').hidden=!!imported;
  $('#examples').innerHTML='<option value="">Try a demo record</option>'+records.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.label)+'</option>').join('');
  const node=$('#dataset');node.hidden=!imported;
  if(!imported){node.replaceChildren();return;}
  const all=imported.hosts;
  const stat=all.reduce((a,r)=>{const k=verdict(r).overall.level;a[k]=(a[k]||0)+1;return a;},{});
  const totals=[['gap','gap'],['pending','restart pending'],['unknown','need review'],['good','verified in export']].filter(([k])=>stat[k]).map(([k,n])=>stat[k]+' '+n);
  node.innerHTML='<div class="dataset-head"><p>'+all.length+(all.length===1?' host':' hosts')+' · '+esc(totals.join(' · '))+'</p><button class="ghost" type="button" id="reset-local">Back to demo</button></div>'+
  '<div class="host-list" aria-label="Imported hosts">'+all.map(r=>button(r.label,r.id,'<small class="minor">'+esc(verdict(r).overall.title)+'</small>')).join('')+'</div>';
}
function pick(r,focus=false){
  if(!r)return;
  select=r; input.value=r.label; renderCard();updateDataset();
  announce(r.label+(verdict(r).overall?' · '+verdict(r).overall.title:''));
  if(focus)$('#record-title')?.focus({preventScroll:true});
}
function search(){
  const matches=lookup(input.value,pool());
  if(matches.length===1){addLog('Match',matches[0].id);pick(matches[0],true);return;}
  if(input.value.trim())addLog(matches.length?'Multiple matches':'No match');
  select=null;updateDataset();
  result.innerHTML='<section class="panel empty"><h2 tabindex="-1" id="record-title">'+(matches.length?'Choose a record':input.value.trim()?'No match':'Enter a name or alias')+'</h2>'+
    (matches.length?'<div class="choices">'+matches.map(r=>button(r.label,r.id,'<small class="minor">'+esc(r.local?'Windows Server '+r.version:r.team||r.id)+'</small>')).join('')+'</div>':'<p>'+(imported?'Search by imported host alias.':'Try a host alias or a work identity.')+'</p>')+'</section>';
  $('#record-title')?.focus();
}
function renderLog(){
  $('#clear-log').disabled=!log.length;
  $('#log-content').innerHTML=log.length?'<ol class="result-list">'+log.map(e=>'<li><strong>'+esc(e.outcome)+(e.id?' · '+esc(records.find(r=>r.id===e.id).label):'')+'</strong><time datetime="'+esc(e.at)+'">'+esc(new Date(e.at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}))+'</time></li>').join('')+'</ol>':'<p class="minor">No demo lookups yet.</p>';
}
function showImportError(msg){$('#import-error').textContent=msg;$('#import-error').hidden=!msg;}
function applyCsv(text,sample){
  const hosts=engine.load(text);
  imported={hosts,sample};
  showImportError('');
  const ordered=[...hosts].sort((a,b)=>['gap','pending','unknown','good'].indexOf(verdict(a).overall.level)-['gap','pending','unknown','good'].indexOf(verdict(b).overall.level));
  pick(ordered[0],true);$('#record-title').scrollIntoView({block:'nearest'});notify(hosts.length+(hosts.length===1?' host loaded':' hosts loaded'));
}
function handoff(r){
  const v=verdict(r), b=r.type==='host'?business.overview(r):null;
  return [r.local?'Local export (unverified upstream)':'Demo evidence only',r.label,...(r.local?['Windows Server '+r.version+'; .NET '+(r.framework||'unknown'),'Observed: '+utc(r.observed),'Last boot: '+utc(r.boot)]:['Service or role: '+r.service,'Accountable team: '+(r.team||'Unknown'),'Escalation: '+(r.contact||'Unknown'),'Dependencies: '+(r.deps.join(', ')||'Unknown')]),...(b?['Exposure: '+b.exposure[0],'RTO: '+b.rto+'; RPO: '+b.rpo,'At rest: '+b.rest[0]+'; in transit: '+b.transit[0]]:[]),...v.rows.map(p=>p.id+' · '+p.label+(p.kb?' · baseline '+p.kb:'')+(p.installed.kb?' · reported '+p.installed.kb:'')+(p.installed.installed?' · installed '+utc(p.installed.installed):'')),'Next: '+shortNext(r,v),'No incident clearance or action authorized.'].join('\n');
}
function research(r){
  const v=verdict(r);
  const platform=r.local?'Windows Server '+r.version+' with .NET Framework '+(r.framework||'unknown'):'IIS; validate Windows and .NET version before applying any KB';
  return ['Defensive patch verification brief. This contains no hostnames, identities, or raw export rows.','Platform: '+platform+'.','Local status summary (not independently verified): '+v.rows.map(p=>p.id+' = '+p.label).join('; ')+'.',
    'Using current Microsoft and CISA guidance, verify product applicability, specific update supersedence, and restart requirements. Distinguish what the local status supports from missing evidence. List decision options for the owner. Do not determine compromise or initiate changes.',
    'Starting points: '+sources.ms.url+' '+sources.kev.url,...v.rows.filter(p=>p.url).map(p=>p.url)].join('\n');
}
async function copy(t){
  try{await navigator.clipboard.writeText(t);notify('Copied to clipboard');}
  catch{const box=$('#fallback');box.hidden=false;box.value=t;box.focus();box.select();notify('Select and copy the text');}
}
$('#nav-log').addEventListener('click',()=>{const open=$('#log-view').hidden;$('#log-view').hidden=!open;$('#nav-log').setAttribute('aria-expanded',String(open));if(open)renderLog();});
$('#clear-log').addEventListener('click',()=>{log=[];writeLog();renderLog();notify('Activity cleared');});
$('#search-form').addEventListener('submit',e=>{e.preventDefault();search();});
$('#examples').addEventListener('change',e=>{
  if(imported)return;
  const r=byId(e.target.value);
  if(r){addLog('Match',r.id);pick(r,true);}
});
csv.addEventListener('change',async()=>{
  const file=csv.files[0];if(!file)return;
  const sequence=++fileSequence;csv.value='';showImportError('');
  if(!file.name.toLowerCase().endsWith('.csv')||file.size>engine.limit){showImportError('Choose a CSV smaller than 256 KB.');return;}
  try{const content=await file.text();if(sequence===fileSequence)applyCsv(content,false);}
  catch(e){if(sequence===fileSequence)showImportError(e.message||'Couldn’t read this file.');}
});
$('#sample-csv').addEventListener('click',()=>{fileSequence++;try{applyCsv(engine.sample(Date.now(),true),true);}catch(e){showImportError(e.message);}});
$('#download-csv').addEventListener('click',()=>{
  if(pendingDownload) URL.revokeObjectURL(pendingDownload);
  const url=URL.createObjectURL(new Blob([engine.sample(Date.now(),true)],{type:'text/csv;charset=utf-8'}));pendingDownload=url;
  const a=document.createElement('a');a.href=url;a.download='deepdiver-patch-template.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>{URL.revokeObjectURL(url);if(pendingDownload===url)pendingDownload=null;},1500);
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.matches('[role="tab"]')){activateTab(b);return;}
 if(b.id==='reset-local'){fileSequence++;imported=null;showImportError('');pick(records[0],true);return;}
  if(b.dataset.record){const r=byId(b.dataset.record);if(r){addLog('Match',r.id);pick(r,true);}return;}
  if(b.dataset.action==='handoff'&&select)copy(handoff(select));
  if(b.dataset.action==='research'&&select)copy(research(select));
});
document.addEventListener('keydown',e=>{
  if(e.target.matches('[role="tab"]')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    const group=Array.from(e.target.closest('[role="tablist"]').querySelectorAll('[role="tab"]'));
    const i=group.indexOf(e.target);
    const next=e.key==='Home'?0:e.key==='End'?group.length-1:(i+(e.key==='ArrowRight'?1:group.length-1))%group.length;
    e.preventDefault();activateTab(group[next],true);return;
  }
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)){e.preventDefault();input.focus();}
});
updateDataset();renderCard();
}
