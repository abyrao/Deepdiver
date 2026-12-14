'use strict';

const BusinessContext=(()=>{
  const optionalHeaders=['exposure','rto_hours','rpo_hours','applications','retained_low_gb','retained_high_gb','telemetry_as_of','uptime_pct_30d','ingress_gb_7d','egress_gb_7d','internal_logins_7d','administrators'];
  const profiles={
    'HST-003':{exposure:'external',rto:2,rpo:.25,applications:['IIS','ASP.NET'],retained:[7,11],storageBasis:'Seven-day local volume history: IIS logs and temporary files, not the payroll database.',trafficBasis:'Seven days of host flow telemetry, including both directions.',exposureBasis:'Public payroll gateway; external traffic arrives through the load balancer.',targetBasis:'Payroll gateway continuity targets.',observed:'2026-12-13T13:00Z',uptime:99.96,ingress:48,egress:310,logins:185,admins:8},
    'HST-004':{exposure:'external',rto:2,rpo:.25,applications:['IIS','ASP.NET'],retained:[6,10],storageBasis:'Seven-day local volume history: IIS logs and temporary files.',exposureBasis:'Public payroll gateway; behind the load balancer.',targetBasis:'Payroll gateway continuity targets.',observed:'2026-12-13T13:00Z',uptime:99.99,ingress:44,egress:288,logins:172,admins:8},
    'HST-018':{applications:['IIS']},
    'HST-031':{exposure:'internal',rto:1,rpo:.25,applications:['MS SQL Server'],retained:[720,810],storageBasis:'Seven-day allocated volume history: MS SQL data and transaction logs.',exposureBasis:'Reachable only from approved application and admin networks in this demo.',targetBasis:'Payroll data service continuity targets.',observed:'2026-12-13T13:00Z',uptime:99.98,ingress:210,egress:96,logins:18,admins:4}
  };
  const num=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
  const isNumber=v=>typeof v==='number'&&Number.isFinite(v);
  const db=/^(mysql(?:\s+server)?|mariadb|postgres(?:ql)?|(?:ms |microsoft )?sql server|ms sql|mssql|oracle(?: database)?|mongodb|sqlite)(?:[ -]+\d[\w. -]*)?$/i;
  const labelExposure=v=>({external:'External-facing',internal:'Internal-facing'})[v]||'Unknown';
  const sourceLabel=r=>r.local?'Sanitized CSV':'Simulated telemetry';
  const hours=v=>isNumber(v)?num.format(v)+' h':'Unknown';
  const gb=v=>isNumber(v)?num.format(v)+' GB':'Unknown';
  const count=v=>isNumber(v)?num.format(v):'Unknown';
  const profile=r=>r.context||profiles[r.id]||{};
  function overview(r){
    const p=profile(r), engines=(p.applications??[]).filter(s=>db.test(s));
    const exposure=labelExposure(p.exposure);
    let rest, transit;
    if(p.retained&&p.retained[1]===0&&engines.length){
      rest=['Conflicting evidence','The export reports 0 GB, but '+engines.join(', ')+' was listed. Verify its storage and configuration.'];
    }else if(p.retained){
      const [lo,hi]=p.retained;
      rest=[(lo===hi?gb(lo):num.format(lo)+'–'+num.format(hi)+' GB')+' estimated',p.storageBasis||'Estimated retained volume supplied in the export.'];
    }else if(engines.length){
      rest=['Likely resident · volume unknown',engines.join(', ')+' is listed locally. Validate where its data and logs are stored.'];
    }else{
      rest=['Unknown',p.applications?.length?'The application list doesn’t establish what is stored locally.':'No storage estimate or application evidence.'];
    }
    if(isNumber(p.ingress)&&isNumber(p.egress)&&p.observed){
      transit=[gb(p.ingress+p.egress)+' estimated / 7 days',p.trafficBasis||'Historical ingress plus egress ending '+p.observed.slice(0,10)+'; not a measure of sensitive data.'];
    }else if(isNumber(p.ingress)||isNumber(p.egress)){
      transit=['Partial evidence','Both directions are needed to estimate the total. See operational metrics.'];
    }else if(p.applications?.length&&p.exposure){
      transit=['Likely in transit · volume unknown','Application and network exposure are reported; traffic totals are unavailable.'];
    }else{
      transit=['Unknown','No usable flow history.'];
    }
    return {
      exposure:[exposure,p.exposureBasis||(exposure==='Unknown'?'No verified reachability evidence.':'Reported in the export.')],
      rto:hours(p.rto),rpo:hours(p.rpo),targetBasis:p.targetBasis||(isNumber(p.rto)||isNumber(p.rpo)?'Targets supplied in the export.':'Continuity targets not provided.'),
      rest,transit
    };
  }
  function metrics(r,now=Date.now()){
    const p=profile(r), at=p.observed||null;
    return {at,stale:!!(r.local&&at&&now-Date.parse(at)>72*3600000),source:sourceLabel(r),values:[
      ['Uptime · 30 days',isNumber(p.uptime)?num.format(p.uptime)+'%':'Unknown'],
      ['Ingress · 7 days',gb(p.ingress)],
      ['Egress · 7 days',gb(p.egress)],
      ['Internal user logins · 7 days',count(p.logins)],
      ['Administrators',count(p.admins)]
    ]};
  }
  function parse(row,parseDate,fail,now){
    const val=(key)=>row[key]||'';
    const read=(key,max=1e12,whole=false)=>{
      const raw=val(key);if(!raw)return undefined;
      const pattern=whole?/^\d+$/:/^\d+(?:\.\d{1,3})?$/;
      if(!pattern.test(raw)||!Number.isFinite(+raw)||+raw>max)fail(key+' must be a nonnegative '+(whole?'whole number':'number')+' (max '+max+').');
      return +raw;
    };
    const exposure=val('exposure').toLowerCase();
    if(exposure&&!['internal','external','unknown'].includes(exposure))fail('exposure must be internal, external or unknown.');
    const names=val('applications');
    if(names&&(names.length>180||!/^[a-z0-9 ._+\/();-]+$/i.test(names)))fail('applications must be short application names separated by semicolons.');
    const applications=names?names.split(';').map(s=>s.trim()).filter(Boolean):[];
    if(applications.length>10)fail('use at most ten application names.');
    const low=read('retained_low_gb'), high=read('retained_high_gb');
    if((low===undefined)!==(high===undefined)||(low!==undefined&&high<low))fail('provide both retained volume bounds in GB, with low no higher than high.');
    const uptime=read('uptime_pct_30d',100),ingress=read('ingress_gb_7d'),egress=read('egress_gb_7d'),logins=read('internal_logins_7d',1e12,true),admins=read('administrators',1e9,true);
    const stamp=val('telemetry_as_of'), observed=stamp?parseDate(stamp):null;
    if(stamp&&(!observed||Date.parse(observed)>now+300000))fail('use a valid timestamp with a time zone for telemetry_as_of, not in the future.');
    if([uptime,ingress,egress,logins,admins].some(isNumber)&&!observed)fail('include telemetry_as_of when supplying operational metrics.');
    return {exposure:exposure==='unknown'?null:exposure,applications,rto:read('rto_hours'),rpo:read('rpo_hours'),retained:low===undefined?null:[low,high],observed,uptime,ingress,egress,logins,admins};
  }
  return {optionalHeaders,overview,metrics,parse};
})();
if(typeof module!=='undefined')module.exports=BusinessContext;
