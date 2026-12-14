import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const scripts=Array.from(html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g),m=>m[1]);
const core={};
vm.runInNewContext(scripts[0],core);
function near(a,b,tolerance=1e-9) {
  assert.ok(Math.abs(a-b)<=tolerance, a+' differs from '+b);
}
test('single-file app parses and requires no external scripts',()=>{
  assert.equal(scripts.length,2);
  new vm.Script(scripts.join('\n'));
  assert.doesNotMatch(html,/<script[^>]*src=|<link[^>]*stylesheet/i);
});

const {readData,spectrum,demo,envelope}=core;
test('demo from timestamped CSV recovers both tones',()=>{
  const {samples,fs}=readData(demo(),2,1,0.001,0,true);
  near(fs,1024);
  const r=spectrum(samples,fs,true,true);
  near(r.mean,1.6);near(r.peaks[0][0],50);near(r.peaks[0][1],0.8);
  near(r.peaks[1][0],120);near(r.peaks[1][1],0.25);
});
test('DC and Nyquist are not doubled',()=>{
  const r=spectrum([3,1,3,1,3,1,3,1],8,false,false);
  near(r.bins[0][1],2);near(r.bins[4][1],1);
  assert.equal(spectrum(Array(128).fill(0.3),128,true,true).peaks.length,0);
});
test('zero padding agrees with direct DFT',()=>{
  const x=Array.from({length:29},(_,i)=>Math.cos(i*0.77)-0.2*i);
  const r=spectrum(x,32,false,false);
  assert.equal(r.size,32);
  for (const [f,a] of r.bins) {
    const dot=fn=>x.reduce((v,y,i)=>v+y*fn(2*Math.PI*f*i/32),0);
    near(a,Math.hypot(dot(Math.sin),dot(Math.cos))/29*(f===0||f===16?1:2));
  }
});
test('missing fields, duplicate timestamps and jitter fail explicitly',()=>{
  for (const row of ['1,','0,1','1.5,1']) assert.throws(()=>readData(['0,1',row,...Array.from({length:6},(_,i)=>(i+2)+',2')].join('\n'),2,1,1,8,false));
  assert.throws(()=>readData('1\n'.repeat(8),1,0,1,0,false));
});
test('quoted numbers and manual sampling',()=>{
  const r=readData('0;"1.2e-3"\n'.repeat(8),2,0,1,800,false);
  near(r.samples[0],0.0012);near(r.fs,800);
});
test('plot reduction retains an isolated spike',()=>{
  assert.ok(envelope(Array.from({length:5000},(_,i)=>[i,i===299?10:0])).some(p=>p[1]===10));
});
