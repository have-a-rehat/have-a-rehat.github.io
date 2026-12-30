const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const code=fs.readFileSync(__dirname+'/Request.html','utf8').match(/<script>\s*([\s\S]*?)<\/script>/)[1];
class EventClock extends Date{static now(){return Date.parse('2026-12-31T19:05:00+08:00')}};const storage=new Map, seen=[], receipts=new Map;let drop=true;
const status={ready:true,state:'open',label:'10:55 PM · Late-night Dedications',cutoff:Date.parse('2026-12-31T22:15:00+08:00')};
function rpc(ok=()=>{},fail=()=>{}){return{withSuccessHandler:f=>rpc(f,fail),withFailureHandler:f=>rpc(ok,f),getStatus:()=>ok(status),submitRequest:p=>{seen.push(p);if(!receipts.has(p.id))receipts.set(p.id,{ok:true,id:p.id,received:'2026-12-31T11:05:00Z',session:status.label,content:Object.fromEntries(['song','artist','message','from','to'].map(k=>[k,p[k]]))});if(drop){drop=false;return;}ok(receipts.get(p.id));}}}
function boot(){
 const els=new Map, listeners={};
 function el(id){if(!els.has(id))els.set(id,{value:'',checked:false,hidden:false,disabled:false,textContent:'',events:{},addEventListener(t,f){this.events[t]=f},querySelector(){return this.span??=( {textContent:''})},focus(){}});return els.get(id)}
 const win={top:{postMessage(){}},addEventListener(t,f){listeners[t]=f}};
 const ctx={window:win,document:{getElementById:el},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},crypto:crypto.webcrypto,google:{script:{run:rpc()}},setTimeout:()=>1,clearTimeout(){},setInterval(){},Date:EventClock,Uint8Array,console};
 vm.runInNewContext(code,ctx);return {el,click:id=>el(id).events.click(),fill:(id,v)=>{el(id).value=v;el(id).events.input()},check:()=>{el('consent').checked=true;el('consent').events.change()},listeners};
}
let p=boot();p.fill('song','QA song');p.fill('message','QA message');p.fill('from','QA name');p.check();let prevented=false;p.listeners.beforeunload({preventDefault(){prevented=true},returnValue:''});assert(prevented);
p=boot();assert.equal(p.el('song').value,'QA song');assert.equal(p.el('message').value,'QA message');assert(p.el('consent').checked);p.click('submit');assert.equal(seen.length,1);assert.equal(receipts.size,1);
p=boot();assert.match(p.el('submit').textContent,/Retry safely/);assert(p.el('song').disabled);p.click('submit');assert.equal(seen.length,2);assert.equal(seen[0].id,seen[1].id);assert.equal(receipts.size,1);assert.equal(p.el('receipt-id').textContent,seen[0].id);assert(p.el('recap-artist').hidden);assert.equal(p.el('recap-message').span.textContent,'QA message');p=boot();assert.equal(p.el('receipt-id').textContent,seen[0].id);assert.equal(seen.length,2);
console.log('PASS: actual client JS in simulated DOM: draft + consent recovery, beforeunload, dropped callback, safe replay after reload, same ID, one receipt, blank-field hiding, persistent recap.');
