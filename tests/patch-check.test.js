'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const pc=require('../dist/patch-check.js');
const app=require('../dist/app.js');
const at=Date.parse('2026-12-13T16:00:00Z');
const parse=(text)=>pc.load(text,at);
const examples=parse(pc.sample(at));
const assess=(r,i=0)=>pc.assess(r,pc.catalog[i],at);
test('demo evidence and identity disambiguation',()=>{
  assert.equal(app.verdict(app.lookup('iis-pay-03')[0]).overall.title,'Patch gap');
  assert.equal(app.verdict(app.lookup('iis-pay-04')[0]).overall.title,'Patch evidence complete');
  assert.equal(app.verdict(app.lookup('iis-archive-02')[0]).overall.title,'Verification needed');
  assert.equal(app.lookup('Maya').length,2);
  assert.equal(app.lookup('maya.chen')[0].team,'Payroll Operations');
});
test('sample export exercises missing, pending, complete and stale',()=>{
  assert.deepEqual(examples.map(r=>app.verdict(r,at).rows.map(x=>x.level)),[['pending','gap'],['good','good'],['unknown','unknown']]);
});
test('accepts UTF-8 BOM, CRLF, quoted cells and header reordering',()=>{
  const s=pc.sample(at).replace('sample-iis-01','"sample-iis-01"');
  assert.equal(parse('\uFEFF'+s)[0].label,'sample-iis-01');
  const reversed=s.trim().split('\r\n').map(line=>line.split(',').reverse().join(',')).join('\r\n');
  assert.equal(parse(reversed)[0].label,'sample-iis-01');
  assert.deepEqual(pc.parseCSV('"one,\ntwo","a""b"'),[['one,\ntwo','a"b']]);
  assert.throws(()=>parse(s.replace('"sample-iis-01"','"sample-iis-01"x')),/quoting/);
});
test('invalid headers and duplicate-host records fail closed',()=>{
  const s=pc.sample(at);
  assert.throws(()=>parse(s.replace('host,','name,')),/columns/);
  assert.throws(()=>parse(s.replace('sample-iis-03','SAMPLE-IIS-02')),/unique/);
  assert.throws(()=>parse(' '.repeat(pc.limit+1)),/256 KB/);
  assert.throws(()=>parse(s.replace('sample-iis-01','<script>')),/alias/);
  assert.throws(()=>parse(s.split('\r\n')[0]),/1 to 200/);
});
test('rejects wrong time order, invalid calendar date, absent offset',()=>{
  const s=pc.sample(at);
  assert.throws(()=>parse(s.replace('2026-12-13T04:00:00Z','2026-12-13T16:00:00Z')),/last boot/);
  assert.throws(()=>parse(s.replace('2026-12-13T15:00:00Z','2026-11-31T15:00:00Z')),/ISO timestamp/);
  assert.throws(()=>parse(s.replace('2026-12-13T15:00:00Z','2026-12-13T15:00:00')),/time zone/);
});
test('different KB is not inferred to supersede, blank is not missing',()=>{
  const changed=parse(pc.sample(at).replace('KB5137287','KB5999999').replace('MISSING',''));
  assert.equal(assess(changed[0]).label,'Check supersedence');
  assert.equal(assess(changed[0],1).label,'Not evidenced');
});
test('correctly maps 4.8.1 to its own KB',()=>{
  const changed=parse(pc.sample(at).replace('2022,4.8,','2022,4.8.1,').replace('KB5137287','KB5137284'));
  assert.equal(assess(changed[0]).kb,'KB5137284');
  assert.equal(assess(changed[0]).label,'Restart pending');
});
test('unsupported versions are not labeled missing',()=>{
  const changed=parse(pc.sample(at).replace('2022,4.8,','2025,4.8,'));
  assert.ok(pc.catalog.every((_,i)=>assess(changed[0],i).label==='Not covered'));
});
test('restart must strictly follow install; absent evidence stays unknown',()=>{
  const r=examples[1];
  assert.equal(assess({...r,boot:null}).label,'Restart unverified');
  assert.equal(assess({...r,boot:r.updates.net.installed}).label,'Restart unverified');
  const missingTime={...r,updates:{...r.updates,net:{kb:'KB5137287',installed:null}}};
  assert.equal(assess(missingTime).label,'Install date unverified');
});
test('Windows evidence conflicts require review',()=>{
  assert.equal(assess({...examples[1],build:'20348.6004'},1).label,'Conflicting evidence');
  assert.equal(assess({...examples[0],build:'20348.6019'},1).label,'Conflicting evidence');
});
test('old export cannot be presented as up to date',()=>{
  assert.equal(pc.assess(examples[1],pc.catalog[0],at+73*3600000).label,'Stale evidence');
});
test('imported names can be found without mixing demo inventory',()=>{
  assert.equal(app.lookup('sample-iis-02',examples)[0].label,'sample-iis-02');
  assert.equal(app.lookup('Maya',examples).length,0);
});
