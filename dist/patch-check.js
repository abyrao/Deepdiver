'use strict';
const PatchCheck = (() => {
  const business=typeof BusinessContext==='undefined'?require('./business-context.js'):BusinessContext;
  const catalog = [
    {id:'CVE-2026-142748',name:'NemesIIS',short:'.NET Framework',date:'Dec 8, 2026',releasedAt:'2026-12-08T00:00:00Z',field:'net',kb:{'4.8':'KB5137287','4.8.1':'KB5137284'},source:{'4.8':'https://support.microsoft.com/en-us/servicing/dotnetframework/microsoft-server/2022/2026/12/december-8-2026-5137287','4.8.1':'https://support.microsoft.com/en-au/servicing/dotnetframework/microsoft-server/2022/2026/12/december-8-2026-5137284'}},
    {id:'CVE-2026-105519',name:'IIS security update',short:'Windows IIS',date:'Dec 10, 2026',releasedAt:'2026-12-10T00:00:00Z',field:'iis',kb:'KB5143584',source:'https://support.microsoft.com/en-us/servicing/os/windows-server/2026/12/kb5143584-windows-server-2022-security-update'}
  ];
  const headers=['host','windows_release','dotnet_framework','observed_at','last_boot_at','windows_build','net_kb','net_installed_at','iis_kb','iis_installed_at'];
  const limit=256*1024;
  const old=72*3600000;
  const baselineBuild='20348.6019';
  function parseCSV(s){
    if(typeof s!=='string'||s.length>limit)throw Error('Use a CSV smaller than 256 KB.');
    const text=s.replace(/^\uFEFF/,'');
    let rows=[], row=[], value='', quote=false, closed=false;
    const field=()=>{row.push(value.trim());value='';closed=false;};
    const line=()=>{field();if(row.some(Boolean))rows.push(row);row=[];};
    for(let i=0;i<text.length;i++){
      const c=text[i];
      if(quote){
        if(c==='"'){if(text[i+1]==='"'){value+='"';i++;}else{quote=false;closed=true;}}
        else value+=c;
      }else if(c===',')field();
      else if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;line();}
      else if(c==='"'&&!value&&!closed)quote=true;
      else if(closed){if(!/[ \t]/.test(c))throw Error('Check the CSV quoting.');}
      else if(c==='"')throw Error('Check the CSV quoting.');
      else value+=c;
    }
    if(quote)throw Error('Check the CSV quoting.');
    line();
    return rows;
  }
  function parseDate(v){
    const m=/^(\d{4})-(\d{2})-(\d{2})T([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d)(?:\.\d{1,3})?)?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(v);
    if(!m)return null;
    const [,y,mo,d]=m;
    const check=new Date(Date.UTC(+y,+mo-1,+d));
    return check.getUTCFullYear()===+y&&check.getUTCMonth()+1===+mo&&check.getUTCDate()===+d&&Number.isFinite(Date.parse(v))?v:null;
  }
  function load(s, now=Date.now()){
    const [rawHeaders=[],...rows]=parseCSV(s);
    const columns=rawHeaders.map(x=>x.toLowerCase());
    if(new Set(columns).size!==columns.length||!headers.every(h=>columns.includes(h))||!columns.every(h=>headers.includes(h)||business.optionalHeaders.includes(h)))throw Error('The columns don’t match the template.');
    if(!rows.length||rows.length>200)throw Error('Include 1 to 200 hosts.');
    const seen=new Set();
    return rows.map((row,i)=>{
      const fail=(m)=>{throw Error('Record '+(i+1)+': '+m);};
      if(row.length!==columns.length)fail('check the number of columns.');
      const r=Object.fromEntries(columns.map((k,j)=>[k,row[j]])), label=r.host.toLowerCase();
      if(!/^[a-z0-9][a-z0-9.-]{0,62}$/.test(label))fail('use a short host alias with letters, digits, dots or hyphens.');
      if(seen.has(label))fail('host aliases must be unique.');
      seen.add(label);
      if(!/^[0-9]{4}$/.test(r.windows_release))fail('use a four-digit Windows Server release.');
      if(r.dotnet_framework&&!/^\d{1,2}\.\d{1,2}(?:\.\d{1,2})?$/.test(r.dotnet_framework))fail('use a .NET Framework version or leave it blank.');
      if(r.windows_build&&!/^\d{4,6}\.\d{1,6}$/.test(r.windows_build))fail('use a build such as 20348.6019.');
      const observed=parseDate(r.observed_at), boot=parseDate(r.last_boot_at);
      if(!observed||Date.parse(observed)>now+300000)fail('use an ISO timestamp with a time zone for observed_at, not in the future.');
      if(r.last_boot_at&&(!boot||Date.parse(boot)>Date.parse(observed)))fail('last boot must be a valid timestamp no later than the observation.');
      const updates=Object.fromEntries(['net','iis'].map(k=>{
        const kb=r[k+'_kb'].toUpperCase(), stamp=r[k+'_installed_at'], installed=parseDate(stamp);
        if(kb&&!/^(KB[0-9]{6,8}|MISSING|NOT_APPLICABLE)$/.test(kb))fail(k+'_kb must be a KB number, MISSING, NOT_APPLICABLE or blank.');
        if(stamp&&(!kb.startsWith('KB')||!installed||Date.parse(installed)>Date.parse(observed)))fail(k+' installation must be a valid timestamp no later than the observation, with a KB number.');
        return [k,{kb,installed}];
      }));
      return {id:'local-'+i,label,version:r.windows_release,framework:r.dotnet_framework,build:r.windows_build,observed,boot,updates,context:business.parse(r,parseDate,fail,now),type:'host',local:true};
    });
  }
  function assess(r,fix,now=Date.now()){
    const installed=r.updates[fix.field]||{};
    const supported=r.version==='2022'&&(fix.field==='iis'||Object.hasOwn(fix.kb,r.framework));
    const kb=supported?(fix.field==='net'?fix.kb[r.framework]:fix.kb):null;
    const url=kb?(fix.field==='net'?fix.source[r.framework]:fix.source):null;
    const state=(level,label,note)=>({level,label,note,kb,url,installed});
    if(!supported)return state('unknown','Not covered','No catalog match for this Windows or .NET version.');
    if(now-Date.parse(r.observed)>old||Date.parse(r.observed)<Date.parse(fix.releasedAt))return state('unknown','Stale evidence','Get a newer inventory snapshot.');
    if(installed.kb==='NOT_APPLICABLE')return state('na','Not applicable · reported','Applicability is reported by the export, not verified here.');
    if(!installed.kb)return state('unknown','Not evidenced','The export does not show whether this update is installed.');
    if(installed.kb==='MISSING'){
      if(fix.field==='iis'&&r.build&&/^20348\./.test(r.build)&&+r.build.split('.')[1]>=6019)return state('unknown','Conflicting evidence','The Windows build is at or above the baseline. Check the vendor record and refresh inventory.');
      return state('gap','Missing · reported','The export reports the required update missing.');
    }
    if(installed.kb!==kb)return state('unknown','Check supersedence','Compare the reported KB with Microsoft’s applicable supersedence records.');
    if(fix.field==='iis'&&r.build&&(!/^20348\./.test(r.build)||+r.build.split('.')[1]<6019)){
      if(r.boot&&installed.installed&&Date.parse(r.boot)>Date.parse(installed.installed))return state('unknown','Conflicting evidence','After reboot, the reported Windows build does not match the installed KB.');
    }
    if(!installed.installed||Date.parse(installed.installed)<Date.parse(fix.releasedAt))return state('unknown','Install date unverified','The KB is listed, but its install time is missing or conflicts with its release date.');
    if(!r.boot||Date.parse(r.boot)===Date.parse(installed.installed))return state('unknown','Restart unverified','No boot strictly after installation is evidenced.');
    if(Date.parse(r.boot)<Date.parse(installed.installed))return state('pending','Restart pending','The last recorded boot predates installation.');
    return state('good','Install + restart shown','The expected KB is listed, with a later boot.');
  }
  function status(rows){
    if(rows.some(x=>x.level==='gap'))return {level:'gap',title:'Patch gap'};
    if(rows.some(x=>x.level==='pending'))return {level:'pending',title:'Restart pending'};
    if(rows.every(x=>x.level==='good'||x.level==='na')&&rows.some(x=>x.level==='good'))return {level:'good',title:'Patch evidence complete'};
    return {level:'unknown',title:'Verification needed'};
  }
  function sample(now=Date.now(),includeContext=false){
    const h=n=>new Date(now-n*3600000).toISOString().replace(/\.\d+Z$/,'Z');
    const demo=[
      ['sample-iis-01','2022','4.8',h(1),h(12),'20348.6004','KB5137287',h(4),'MISSING',''],
      ['sample-iis-02','2022','4.8',h(1),h(3),baselineBuild,'KB5137287',h(9),'KB5143584',h(5)],
      ['sample-iis-03','2022','4.8',h(96),'','20348.6004','','','','']
    ];
    const optional=[
      ['external','2','0.25','IIS; ASP.NET','7','11',h(1),'99.96','48','310','185','8'],
      ['internal','4','1','IIS; MySQL','','',h(1),'99.98','28','34','23','4'],
      ['unknown','','','IIS','','','','','','','','']
    ];
    return [includeContext?[...headers,...business.optionalHeaders]:headers,...demo.map((row,i)=>includeContext?[...row,...optional[i]]:row)].map(row=>row.join(',')).join('\r\n')+'\r\n';
  }
  return {catalog,headers,limit,parseCSV,load,assess,status,sample};
})();
if(typeof module!=='undefined')module.exports=PatchCheck;
