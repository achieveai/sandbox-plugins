const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const file=require.resolve('../assets/demo/series-bridge.js');
test('reusable SDK exists and keeps the host bridge optional',()=>{
 assert.ok(fs.existsSync(file),'missing standalone series command adapter');
 const kit=require('../assets/demo/series-kit.js'),bridge=require('../assets/demo/series-bridge.js');
 const m=kit.model({id:'demo',kind:'line',title:'Settled',scope:'UTC',unit:'orders',mode:'gap',names:['Ledger','Supplier'],rows:[{date:'2026-01-01',values:[3,2]},{date:'2026-01-02',values:[0,null]}]});
 let selected=-1;const controller=bridge.controller(kit,()=>m,i=>selected=i);
 assert.equal(controller.register(undefined),false);assert.throws(()=>controller.choose('2026-02-01'));assert.equal(selected,-1);
 const commands={},details={};let summary;const host={context:f=>summary=f,detail:(k,f)=>details[k]=f,command:(k,s,f)=>commands[k]=f};
 assert.equal(controller.register(host),true);assert.equal(controller.register(host),false);
 assert.match(commands.selectSeriesDate({date:'2026-01-01'}),/-1/);assert.equal(selected,0);assert.match(summary(),/2026-01-01/);assert.match(details.seriesSelection(),/-1/);assert.equal(JSON.parse(details.seriesRows()).rows[1].values[2],null);
 controller.clear();assert.equal(selected,null);assert.doesNotMatch(details.seriesSelection(),/-1/);
});
test('point mode covers all totals and every table row as well as the chart',()=>{
 const kit=require('../assets/demo/series-kit.js');
 const m=kit.model({id:'two',mode:'gap',kind:'table',scope:'UTC',title:'Daily',unit:'orders',names:['A','B'],rows:[{date:'2026-05-01',values:[1,2]}]});
 const table=kit.render(m);assert.ok(/<tr data-awb="[^"]*2026-05-01/.test(table));assert.equal((table.match(/class="series-total series-color-\d" data-awb/g)||[]).length,3);
});
