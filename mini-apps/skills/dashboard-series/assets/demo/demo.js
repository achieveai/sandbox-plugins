'use strict';
const examples={
  attribution:{title:'First orders by acquisition',unit:'orders',names:['Organic','Paid ads','Unattributed'],values:[[27,12,9],[24,13,14],[19,15,17],[22,24,10],[26,23,15],[29,19,14],[31,24,12]]},
  gap:{title:'Orders · provider vs ledger',unit:'orders',names:['Ledger','Provider'],values:[[61,64],[57,55],[54,58],[69,null],[52,60],[64,64],[64,71]],notice:'May 4: provider data missing. The gap and its full-period total are unavailable.'},
  measures:{title:'Daily order milestones',unit:'orders',names:['Created','Paid','Delivered'],values:[[60,41,28],[55,50,39],[58,35,32],[63,40,36],[75,55,38],[71,56,43],[83,62,42]],notice:'Measures overlap. Each series stands alone.'}
};
const find=id=>document.getElementById(id), root=find('chart');let active;
const controls=SeriesBridge.controller(SeriesKit,()=>active,(i,text)=>{
  find('selection').textContent=text;find('selection').dataset.awb=text;
  find('clear').disabled=i===null;
});
function display(mode,kind){
  if(!Object.hasOwn(examples,mode)||!['area','line','bar','table'].includes(kind))throw Error('Select a report and chart type.');
  const {title,unit,names,values,notice=''}=examples[mode];
  const rows=values.map((values,i)=>({date:`2026-05-0${i+1}`,values}));
  active=SeriesKit.model({id:'sample',title,unit,mode,kind,names,rows,scope:'Example · 1–7 May 2026 UTC',notice});
  find('mode').value=mode;find('kind').value=kind;
  find('heading').textContent=title;find('heading').dataset.awb=SeriesKit.summary(active);
  find('mode').dataset.awb='Report: '+find('mode').selectedOptions[0].text;
  find('kind').dataset.awb='Display: '+kind;
  root.innerHTML=SeriesKit.render(active);controls.clear();return controls.summary();
}
function change(){return display(find('mode').value,find('kind').value)}
find('mode').onchange=find('kind').onchange=change;find('clear').onclick=controls.clear;
change();controls.bind(root);
if(window.awb){
  controls.register(window.awb);
  window.awb.command('showSeries',{description:'Change the visible example.',params:{mode:{type:'string',required:true,enum:Object.keys(examples)},kind:{type:'string',required:true,enum:['area','line','bar','table']}}},p=>display(p.mode,p.kind));
}
