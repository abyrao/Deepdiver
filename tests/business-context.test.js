'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const pc=require('../dist/patch-check.js');
const app=require('../dist/app.js');
const {business}=app;
const at=Date.parse('2026-12-13T16:00:00Z');
const hosts=pc.load(pc.sample(at,true),at);
function sampleRow(changes){
  const [keys,row]=pc.sample(at,true).trim().split('\r\n').map(s=>s.split(','));
  for(const [key,value] of Object.entries(changes)){
    const i=keys.indexOf(key);
    if(i<0)throw Error(key);
    row[i]=value;
  }
  return keys.join(',')+'\r\n'+row.join(',')+'\r\n';
}
test('external gateway and internal SQL separate data residency from exposure',()=>{
  const p=business.overview(app.lookup('iis-pay-03')[0]);
  assert.equal(p.exposure[0],'External-facing');
  assert.equal(p.rto,'2 h');
  assert.equal(p.rpo,'0.25 h');
  assert.equal(p.rest[0],'7–11 GB estimated');
  assert.equal(p.transit[0],'358 GB estimated / 7 days');
  const r=app.lookup('sql-pay-01')[0];
  const sql=business.overview(r);
  assert.equal(sql.exposure[0],'Internal-facing');
  assert.equal(sql.rest[0],'720–810 GB estimated');
  assert.match(sql.rest[1],/MS SQL/);
  assert.equal(app.verdict(r).rows.length,0);
});
test('optional columns drive impact while legacy files still work',()=>{
  assert.equal(business.overview(hosts[0]).rpo,'0.25 h');
  assert.deepEqual(business.metrics(hosts[0],at).values.map(x=>x[1]),['99.96%','48 GB','310 GB','185','8']);
  const legacy=pc.load(pc.sample(at),at)[0];
  const v=business.overview(legacy);
  assert.equal(v.rto,'Unknown');
  assert.equal(v.rest[0],'Unknown');
  assert.equal(v.exposure[0],'Unknown');
  assert.ok(business.metrics(legacy,at).values.every(x=>x[1]==='Unknown'));
});
test('MySQL inventory implies likely presence, not data size',()=>{
  const b=business.overview(hosts[1]);
  assert.equal(b.rest[0],'Likely resident · volume unknown');
  assert.match(b.rest[1],/MySQL/);
  assert.equal(b.transit[0],'62 GB estimated / 7 days');
  assert.equal(business.overview(hosts[2]).rest[0],'Unknown');
});
test('real zeroes remain zero and incomplete flows do not turn into totals',()=>{
  const zero=pc.load(sampleRow({rpo_hours:'0',internal_logins_7d:'0',administrators:'0',ingress_gb_7d:'0',egress_gb_7d:''}),at)[0];
  const b=business.overview(zero);
  assert.equal(b.rpo,'0 h');
  assert.equal(b.transit[0],'Partial evidence');
  const metrics=business.metrics(zero,at);
  assert.deepEqual(metrics.values.slice(1).map(x=>x[1]),['0 GB','Unknown','0','0']);
  assert.equal(business.metrics(zero,at+72*3600*1000).stale,true);
});
test('conflicting zero-sized database is not presented as verified absence',()=>{
  const zero=pc.load(sampleRow({applications:'MySQL',retained_low_gb:'0',retained_high_gb:'0'}),at)[0];
  assert.equal(business.overview(zero).rest[0],'Conflicting evidence');
});
test('invalid ranges, future telemetry, and undocumented metrics are rejected',()=>{
  const rejects=(x,re)=>assert.throws(()=>pc.load(sampleRow(x),at),re);
  rejects({retained_high_gb:''},/volume bounds/);
  rejects({retained_high_gb:'4'},/volume bounds/);
  rejects({uptime_pct_30d:'101'},/uptime_pct_30d/);
  rejects({rto_hours:'-2'},/rto_hours/);
  rejects({internal_logins_7d:'2.5'},/whole number/);
  rejects({telemetry_as_of:''},/include telemetry_as_of/);
  rejects({telemetry_as_of:'2026-12-15T14:00:00Z'},/not in the future/);
  rejects({exposure:'dmz'},/exposure/);
});
