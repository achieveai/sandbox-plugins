/* AWB Dash 0.2 extension for one complete, pre-aggregated snapshot per filtered panel. */
'use strict';
AwbDash.registerType('behavior-marks', {
  req:['kind'],opt:{kind:'string'},w:6,h:5,
  render(p){
    p.releaseBehavior?.();p.releaseBehavior=null;
    const rows=p.rows(),range=p.range(),kind=p.spec.kind;
    p.body.style.overflow='auto';p.table={columns:['Mark','Details'],rows:[]};
    if(rows.length!==1){
      p.summaryText=rows.length?'Choose one snapshot; overlapping groups cannot be added.':'No matching snapshot in this scope.';
      p.body.textContent=p.summaryText;return;
    }
    const row=rows[0],report=JSON.parse(row.snapshot);
    if(!report||!Number.isSafeInteger(report.entrants)||report.entrants<0)throw Error('Expected an aggregate snapshot.');
    const returns=kind==='cohorts'||kind==='retention';
    const spec={kind,id:p.id,title:p.spec.title,report,entry:row.entry,returnLabel:row.returnLabel,
      scope:row.scope,segment:row.segment+' · '+p.dash.scopeText(),preview:false};
    const names=[];
    if(returns){
      report.curve.forEach(v=>names.push([0,v.day]));
      if(kind==='cohorts')report.rows.forEach((r,i)=>r.cells.forEach(v=>names.push([i+1,v.day])));
    }else report.paths.forEach((path,i)=>names.push([i+1,0]));
    const table=names.map(([i,j])=>[returns?`row ${i} D${j}`:`path ${i}`,BehaviorMarks.describe(spec,i,j)]);
    p.table.rows=table;
    p.summaryText=`${report.entrants} entrants · ${row.scope} · ${row.segment} · ${kind} · ${table.length} marks`;
    const wrapper=document.createElement('div');wrapper.setAttribute('style','background:white;border-radius:8px;padding:8px');
    wrapper.innerHTML=BehaviorMarks.render(spec);
    const info=document.createElement('p');info.setAttribute('role','status');
    info.textContent='Select a mark to inspect its counts.';
    if(Number.isFinite(range.from))info.textContent+=' Dates filter snapshots, not the events inside them.';
    p.body.innerHTML='';p.body.append(info,wrapper);
    p.releaseBehavior=BehaviorMarks.bind(wrapper,id=>id===spec.id?spec:null,(s,i,j)=>{
      const text=BehaviorMarks.describe(s,i,j);
      info.textContent=text;info.dataset.awb=text;
      const fact=text.split(' · '+s.title+' · ').pop();
      p.summaryText=`Selected: ${fact} · ${s.scope} · ${s.segment}`;
      p.table.rows=[['Selected',text],...table];
    });
  }
});
