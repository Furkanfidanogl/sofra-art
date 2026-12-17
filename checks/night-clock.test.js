import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {phase,nightDay,visit,eventAt,solstice,start,pick} from '../public/night-clock.js';
test('Turkish dotless i is present in each ordinary Latin face and not routed to ext',()=>{
  const css=readFileSync('public/fonts/night-fonts.css','utf8');
  const faces=css.match(/@font-face[^}]+/g);
  assert.equal(faces.length,10);
  for(const face of faces)assert.equal(face.includes('U+0131'),!face.includes('latin-ext'));
});
test('local themes and candle boundaries',()=>{
  assert.deepEqual([0,3,4,5,6,17,18,20,21,23].map(phase),['midnight','midnight','dawn','dawn','day','day','dusk','dusk','candle','candle']);
  assert.equal(nightDay(new Date(2026,11,18,17,59)),nightDay(new Date(2026,11,17,18)));
  let log=visit({},1);
  for(let day=1;day<=7;day++)log=visit(log,day);
  assert.deepEqual(log.stamps,[7]);log=visit(log,9);assert.equal(log.count,8);
  assert.equal(visit(log,11).count,1);
});
test('12 Istanbul doors and ten minute countdown',()=>{
  assert.equal(eventAt(start-1).doors,0);
  for(let i=0;i<12;i++)assert.equal(eventAt(start+3600000*i).doors,i+1);
  assert.equal(eventAt(solstice-600001).countdown,0);
  assert.equal(eventAt(solstice-600000).countdown,600);
  assert.equal(eventAt(solstice).lights,true);
  assert.equal(eventAt(start+43200000).active,false);
});
test('ten windows lead to ten different pages',()=>{
  const items=Array.from({length:16},(_,i)=>i),seen=[];
  while(seen.length<10)seen.push(pick(items,seen));
  assert.equal(new Set(seen).size,10);
});
