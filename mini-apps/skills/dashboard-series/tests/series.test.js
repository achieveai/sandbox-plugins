'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const file = path.resolve(__dirname, '../assets/demo/series-kit.js');
const Kit = fs.existsSync(file) ? require(file) : {};
const input = extra => ({id:'counts', title:'Daily counts', scope:'All platforms · US', unit:'people', kind:'line', mode:'measures', names:['First','Second'], rows:[{date:'2025-01-01', values:[10,8]},{date:'2025-01-02',values:[20,12]}], ...extra});

test('model copies inputs and uses distinct supplied totals instead of summed daily people', () => {
  const source = input({totals:[25,17]});
  const m = Kit.model(source);
  assert.deepEqual(m.totals,[25,17]);
  for(const key of ['id','title','scope','unit','kind','mode','notice','names','rows','totals']) assert.ok(key in m,key);
  source.rows[0].values[0]=999; source.names[0]='Changed';
  assert.equal(m.rows[0].values[0],10); assert.equal(m.names[0],'First');
  assert.deepEqual(Kit.model(input()).totals,[30,20]);
});
test('gap computes signed second minus first, including totals and missing sources', () => {
  const m = Kit.model(input({mode:'gap', rows:[{date:'2025-01-01',values:[10,8]},{date:'2025-01-02',values:[null,0]}]}));
  assert.deepEqual(m.names,['First','Second','Gap']);
  assert.deepEqual(m.rows.map(r=>r.values),[[10,8,-2],[null,0,null]]);
  assert.deepEqual(m.totals,[null,8,null]);
  assert.match(Kit.describe(m,0),/-2 people/);
  assert.match(Kit.describe(m,0),/-25\.0%/);
  assert.match(Kit.describe(m,0),/Second − First/);
  assert.match(Kit.describe(m,0),/Second (?:is )?lower/);
  assert.match(Kit.describe(m,1),/gap \/ Second: unavailable/i);
  const supplied = Kit.model(input({mode:'gap',totals:[100,125]}));
  assert.deepEqual(supplied.totals,[100,125,25]);
  assert.match(Kit.summary(supplied),/\+25 people/);
  assert.match(Kit.summary(supplied),/\+20\.0%/);
});
test('attribution coverage counts all three disjoint groups with unknown third', () => {
  const m=Kit.model(input({mode:'attribution',names:['Search','Ads','Unknown'],rows:[{date:'2025-01-01',values:[6,2,2]}]}));
  assert.match(Kit.describe(m,0),/80\.0%/);
  assert.match(Kit.describe(m,0),/Unknown: 2 people/);
  assert.match(Kit.describe(m,0),/unknown/i);
  assert.match(Kit.summary(m),/80\.0%/);
  assert.match(Kit.describe(Kit.model(input({mode:'attribution',names:['A','B','Unknown'],rows:[{date:'2025-01-01',values:[0,0,0]}]})),0),/coverage: unavailable/i);
});
test('missing values never become zero and incomplete per-series totals remain unknown',()=>{
  const m=Kit.model(input({rows:[{date:'2025-01-01',values:[0,NaN]},{date:'2025-01-02',values:[-2,Infinity]}]}));
  assert.deepEqual(m.rows.map(r=>r.values),[[0,null],[-2,null]]);
  assert.deepEqual(m.totals,[-2,null]);
  assert.deepEqual(Kit.model(input({rows:[]})).totals,[null,null]);
  assert.match(Kit.describe(m,0),/First: 0 people/);
  assert.match(Kit.describe(m,0),/Second: unavailable/);
});
test('rejects invalid counts, modes, kinds and invalid exact dates',()=>{
  for(const patch of [{names:['A']},{names:['A','B','C','D']},{mode:'gap',names:['A','B','Gap']},{mode:'attribution'},{mode:'other'},{kind:'pie'},{rows:[{date:'2025-02-30',values:[1,2]}]},{rows:[{date:'2025-01-01',values:[1,2,3]}]}]) assert.throws(()=>Kit.model(input(patch)),/./);
});
test('descriptions retain exact date, labels, units and scope and are at most 1KiB UTF-8',()=>{
  const m=Kit.model(input({notice:'Note <unsafe>'}));
  const text=Kit.describe(m,0);
  for(const word of ['2025-01-01','All platforms · US','First: 10 people','Second: 8 people','Note <unsafe>']) assert.ok(text.includes(word),word);
  assert.match(Kit.describe(m,-1),/No observation/);
  const long=Kit.model(input({title:'😀'.repeat(2000),scope:'scope',notice:'界'.repeat(2000)}));
  assert.ok(Buffer.byteLength(Kit.describe(long,0),'utf8')<=1024);
  assert.ok(Kit.describe(long,0).includes('2025-01-01'));
});
test('renders escaped standalone line, area, bar and accessible table with selectable rows',()=>{
  for(const kind of ['line','area','bar','table']){
    const m=Kit.model(input({kind,title:'<script>bad</script>',names:['<img src=x onerror=bad>','B" onclick="bad'],notice:'<svg onload=bad>'}));
    const html=Kit.render(m);
    assert.ok(!html.includes('<script>')); assert.ok(!html.includes('<img')); assert.ok(!html.includes('<svg onload'));
    assert.match(html,/&lt;script&gt;/);
    assert.match(html,/data-series-index="0"/); assert.match(html,/data-series-index="1"/);
    assert.match(html,/aria-label=/);
    if(kind==='table') { assert.match(html,/<table/); assert.match(html,/<button type="button"/); assert.match(html,/scope="col"/); }
    else { assert.match(html,/<svg/); assert.match(html,/tabindex="0"/); assert.match(html,/role="button"/); }
  }
});
test('line and area break paths for missing values and absent calendar dates; negative bars stay finite',()=>{
  const rows=[{date:'2025-01-01',values:[-5,1]},{date:'2025-01-02',values:[null,2]},{date:'2025-01-04',values:[3,3]}];
  const html=Kit.render(Kit.model(input({rows})));
  assert.equal((html.match(/stroke-width="2.5"/g)||[]).length,4);
  const area=Kit.render(Kit.model(input({rows,kind:'area'})));
  assert.equal((area.match(/fill-opacity=".09"/g)||[]).length,1);
  const bar=Kit.render(Kit.model(input({rows,kind:'bar'})));
  assert.equal((bar.match(/class="series-bar"/g)||[]).length,5);
  assert.ok(!/NaN|Infinity/.test(bar));
  assert.match(Kit.render(Kit.model(input({rows:[{date:'2025-01-01',values:[null,null]}]}))),/Missing data is not treated as zero/);
});
// A tiny event target exercises delegated handlers without adding a DOM dependency.
function rootFixture(){
  const listeners={}; const root={addEventListener:(t,fn)=>listeners[t]=fn,removeEventListener:(t,fn)=>{if(listeners[t]===fn)delete listeners[t];},contains:n=>n.inside!==false};
  function fire(type,index,key,extra={}){const target={dataset:{seriesIndex:String(index)},inside:true,closest(){return this;},...extra};let prevented=false;listeners[type]?.({type,target,key,repeat:false,preventDefault(){prevented=true;}});return prevented;}
  return {root,fire,listeners};
}
test('bind shares zero-based click/keyboard selection, uses current model, and cleans up',()=>{
  const f=rootFixture(), selected=[]; let current=Kit.model(input());
  const cleanup=Kit.bind(f.root,()=>current,index=>selected.push(index));
  f.fire('click',0); assert.equal(f.fire('keydown',1,'Enter'),true); assert.equal(f.fire('keydown',0,' '),true);
  f.fire('keydown',1,'Escape'); f.fire('click',-1); f.fire('click','nope'); f.fire('click',0,undefined,{inside:false});
  current=Kit.model(input({rows:[]})); f.fire('click',1);
  assert.deepEqual(selected,[0,1,0]);
  cleanup(); cleanup(); f.fire('click',0); assert.deepEqual(selected,[0,1,0]);
  assert.deepEqual(Object.keys(f.listeners),[]);
});
test('browser script publishes only SeriesKit without application globals',()=>{
  const sandbox={};vm.runInNewContext(fs.readFileSync(file,'utf8'),sandbox);
  assert.deepEqual(Object.keys(sandbox),['SeriesKit']);
  assert.deepEqual(Object.keys(sandbox.SeriesKit).sort(),['bind','describe','model','render','summary']);
  assert.match(sandbox.SeriesKit.render(sandbox.SeriesKit.model(input())),/Daily counts/);
});
test('rejects duplicate and unordered dates rather than plotting ambiguous observations',()=>{
  for(const rows of [
    [{date:'2025-01-01',values:[1,2]},{date:'2025-01-01',values:[3,4]}],
    [{date:'2025-01-02',values:[1,2]},{date:'2025-01-01',values:[3,4]}]
  ]) assert.throws(()=>Kit.model(input({rows})),/date|order/i);
});
test('gap totals are unknown when calendar days are missing unless period totals supplied',()=>{
  const rows=[{date:'2025-01-01',values:[1,2]},{date:'2025-01-03',values:[3,4]}];
  assert.deepEqual(Kit.model(input({mode:'gap',rows})).totals,[null,null,null]);
  assert.deepEqual(Kit.model(input({mode:'gap',rows,totals:[10,15]})).totals,[10,15,5]);
});
test('summary leaves room for appended selection text by staying within 900 UTF-8 bytes',()=>{
  const m=Kit.model(input({mode:'attribution',rows:[{date:'2025-01-01',values:[1,2,3]}],names:['界'.repeat(100),'界'.repeat(100),'界'.repeat(100)],title:'界'.repeat(100),scope:'界'.repeat(100),unit:'界'.repeat(100),notice:'界'.repeat(100)}));
  assert.ok(Buffer.byteLength(Kit.summary(m),'utf8')<=900);
});
test('zero second-source denominator keeps the signed gap but percentage unknown',()=>{
  const m=Kit.model(input({mode:'gap',rows:[{date:'2025-01-01',values:[5,0]}]}));
  assert.deepEqual(m.totals,[5,0,-5]);
  assert.match(Kit.describe(m,0),/Gap: -5 people/);
  assert.match(Kit.describe(m,0),/gap \/ Second: unavailable/);
  assert.match(Kit.summary(m),/gap \/ Second: unavailable/);
});
