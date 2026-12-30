const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
let now=0, records=[],held=false;
class Clock extends Date{static now(){return now;}}
const sheet={getLastRow:()=>records.length+1,appendRow:r=>{assert(held);records.push(r)},getRange:(r,c,n,w)=>({createTextFinder:id=>({matchEntireCell:()=>({matchCase:()=>({findNext:()=>{const i=records.findIndex(x=>x[0]===id);return i<0?null:{getRow:()=>i+2}}})})}),getValues:()=>[records[r-2].slice(c-1,c-1+w)]})};
const ctx=vm.createContext({Date:Clock,PropertiesService:{getScriptProperties:()=>({getProperty:()=> 'mock'})},LockService:{getScriptLock:()=>({waitLock:()=>{assert(!held);held=true},releaseLock:()=>{held=false}})},SpreadsheetApp:{openById:()=>({getName:()=> 'ON AIR by the sea — Song Requests',getSheetByName:()=>sheet}),flush:()=>{}},console});
vm.runInContext(fs.readFileSync(__dirname+'/setup-google-form.gs','utf8'),ctx);
const set=t=>now=Date.parse('2026-12-31T'+t+'+08:00');
const check=(t,expected)=>{set(t);assert.equal(ctx.getStatus().id||ctx.getStatus().state,expected);};
[['09:59:59','early'],['10:00:00','first'],['19:04:59','first'],['19:05:00','late'],['22:14:59','late'],['22:15:00','last'],['23:04:59','last'],['23:05:00','closed'],['23:59:59','closed']].forEach(([t,s])=>check(t,s));
let i=0; const p=(x={})=>({id:'test-request-id-'+String(++i).padStart(4,'0'),version:'2026-12-30-v1',song:'',message:'',consent:true,...x});
set('09:59:59');assert.throws(()=>ctx.submitRequest(p({song:'test'})),/10:00/);
set('10:00:00');assert.throws(()=>ctx.submitRequest(p()),/song title/);assert.throws(()=>ctx.submitRequest(p({song:'test',consent:false})),/confirm/);assert.throws(()=>ctx.submitRequest(p({song:'x'.repeat(161)})),/length/);
const one=p({song:'Test song',from:'=1+1'});assert.match(ctx.submitRequest(one).session,/7:45/);assert.equal(records[0][6],"'=1+1");assert.equal(records[0][8],'Agreed');assert.equal(records[0][9],'2026-12-30-v1');assert.equal(records[0].length,10);assert.equal(records[0][1].getTime(),now);
set('19:05:00');assert.match(ctx.submitRequest(p({message:'Test message'})).session,/10:55/);
set('22:15:00');assert.match(ctx.submitRequest(p({song:'Test song',message:'Test message'})).session,/11:45/);
set('23:05:00');assert.throws(()=>ctx.submitRequest(p({song:'test'})),/closed/);assert.match(ctx.submitRequest(one).session,/7:45/);assert.equal(records.length,3);assert(!held);
console.log('PASS: 9 time boundaries; early/final rejection, OR validation, consent, length, 3 mock row writes, formula escaping, receipt retry, lock.');
