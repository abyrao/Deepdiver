'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {lookup,verdict,openFindings}=require('../dist/app.js');

test('missing fixes and pending restarts appear as open',()=>{
  const r=openFindings(verdict(lookup('iis-pay-03')[0]).rows);
  assert.deepEqual(r.open.map(x=>[x.id,x.level]),[['CVE-2026-142748','pending'],['CVE-2026-105519','gap']]);
  assert.equal(r.unverified,0);
});
test('verified, unverified and unassessed do not get the same summary',()=>{
  const r=q=>openFindings(verdict(lookup(q)[0]).rows);
  assert.equal(r('iis-pay-04').open.length,0);
  assert.equal(r('iis-pay-04').assessed,2);
  assert.equal(r('iis-archive-02').unverified,2);
  assert.equal(r('sql-pay-01').assessed,0);
  assert.equal(r('maya.chen').assessed,0);
});
