/* Portable aggregate-only behavior marks. No dependencies or SDK ownership. */
'use strict';
const BehaviorMarks = (() => {
  const names={paid:'Payment',checkout:'Checkout',tests:'Test',answers:'Practice',active:'Other activity',inactive:'Inactive'};
  const colors={paid:'#03847c',checkout:'#bb690e',tests:'#2676ae',answers:'#6450d2',active:'#a44792',inactive:'#8491a7'};
  const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=value=>Number.isFinite(value)?value.toLocaleString('en-US'):'—';
  const pct=value=>Number.isFinite(value)?(value*100).toFixed(1)+'%':'—';
  const returning=s=>['retention','cohorts'].includes(s.kind);
  function check(s) {
    if(!s || !['retention','cohorts','journey','paths'].includes(s.kind) || typeof s.id!=='string' || !/^[a-zA-Z0-9-]+$/.test(s.id))throw Error('Use a supported behavior kind and an alphanumeric/hyphen ID.');
    return s;
  }
  function rate(v){return v.rate==null?(v.pending?'Not yet observable; follow-up pending':'No eligible learners'):`${pct(v.rate)}; ${num(v.returned)} of ${num(v.eligible)} eligible learners returned`;}
  function bounded(value,max){let result='',bytes=0;for(const char of String(value??'')){const code=char.codePointAt(0),size=code<=127?1:code<=2047?2:code<=65535?3:4;if(bytes+size>max)break;result+=char;bytes+=size;}return result;}
  function prefix(s){return [s.preview?'Unapplied preview':'Applied view',`Segment: ${bounded(s.segment||'All learners',300)}`,bounded(s.scope,120),`Entry: ${bounded(s.entry||'selected action',60)} (first qualifying day in range)`,bounded(s.title,60)].filter(Boolean).join(' · ');}
  function describe(spec,i,j){
    const s=check(spec),r=s.report;let text;
    if(!r)text='Data unavailable; no values are shown.';
    else if(returning(s)){
      const row=i===0?null:r.rows?.[i-1],v=(i===0?r.curve:row?.cells)?.find(v=>v.day===j);
      if(!Number.isInteger(i)||i<0||!Number.isInteger(j)||!v)throw Error('Select a valid cohort row and return day.');
      text=`${i===0?'Pooled':row.date} · row ${i}, D${j} · Return: ${bounded(s.returnLabel||'selected action',60)} on exact day ${j}; ${rate(v)}; ${num(row?.size??r.entrants)} entrants. Only learners observed through this offset are eligible.`;
    }else{
      const p=r.paths?.[i-1];if(!Number.isInteger(i)||i<1||j!==0||!p)throw Error('Select a valid path index.');
      text=`Path ${i}: Day 1 ${names[p.first]||p.first} → Day 2 ${names[p.second]||p.second}; ${num(p.count)} of ${num(r.eligible)} eligible learners (${pct(r.eligible?p.count/r.eligible:null)}). Two complete follow-up days required. One highest-priority state per day, not within-day event order.`;
    }
    // Reserve room for numeric/index semantics. Truncate context first, by UTF-8 bytes.
    const detail=bounded(text,600);
    const bytes=typeof TextEncoder!=='undefined'?new TextEncoder().encode(detail).length:600;
    return `${bounded(prefix(s),980-bytes)} · ${detail}`;
  }
  function attrs(s,i,j,extra=''){const text=esc(describe(s,i,j));return `data-act="behavior:${s.id}:${i}:${j}" data-awb="${text}" aria-label="${text}" ${extra}`;}
  function button(s,i,j,text,cls=''){return `<button type="button" class="${cls}" ${attrs(s,i,j)}>${text}</button>`;}
  function plot(s,r){
    const rows=r.curve||[],n=rows.length;if(!n)return '<p data-awb="No return offsets available">No return offsets available.</p>';
    const w=Math.max(s.wide?860:440,60+n*44),step=(w-54)/n,x=i=>40+(i+.5)*step,y=v=>155-130*v;
    // Draw only adjacent observed offsets; never bridge an unavailable day.
    let lines='';for(let i=1;i<n;i++)if(rows[i-1].rate!=null&&rows[i].rate!=null)lines+=`<line x1="${x(i-1)}" y1="${y(rows[i-1].rate)}" x2="${x(i)}" y2="${y(rows[i].rate)}" stroke="#5c49cc" stroke-width="2.6"/>`;
    const grid=[0,25,50,75,100].map(v=>`<line x1="40" x2="${w-14}" y1="${y(v/100)}" y2="${y(v/100)}" stroke="#e7e9f2"/><text x="35" y="${y(v/100)+4}" text-anchor="end">${v}%</text>`).join('');
    const marks=rows.map((v,i)=>{const pos=v.rate==null?90:y(v.rate);return `<g role="button" tabindex="0" class="hit" ${attrs(s,0,v.day)}><title>${esc(describe(s,0,v.day))}</title><rect x="${x(i)-step/2}" y="0" width="${step}" height="181" fill="transparent"/>${v.rate==null?'':`<circle r="4" cx="${x(i)}" cy="${pos}" fill="#604bdc" stroke="white"/>`}<text x="${x(i)}" y="${pos-10}" text-anchor="middle">${pct(v.rate)}</text><text x="${x(i)}" y="176" text-anchor="middle">D${v.day}</text></g>`;}).join('');
    return `<div class="scrollViz"><svg role="group" aria-label="Pooled exact-day retention, percent of eligible learners" width="${w}" height="186" viewBox="0 0 ${w} 186">${grid}${lines}${marks}</svg></div>`;
  }
  function matrix(s,r){
    const row=(date,size,cells,i)=>`<tr data-awb="${esc(date)}; ${num(size)} entrants; row ${i}"><th scope="row">${esc(date)}</th><td>${num(size)}</td>${cells.map(v=>`<td>${button(s,i,v.day,v.rate==null?(v.pending?'·':'—'):pct(v.rate),'cell '+(v.rate==null?'missing':`s${Math.min(4,Math.floor(v.rate*5))}`))}</td>`).join('')}</tr>`;
    return `<div class="matrix" tabindex="0" role="region" aria-label="Daily cohorts, scroll for all dates and return offsets"><table><caption data-awb="Exact-day return matrix; percentages use eligible learners at each offset">Exact-day return · percent of eligible learners</caption><thead><tr><th scope="col" data-awb="First qualifying entry date">Entry date</th><th scope="col" data-awb="Learners entering this cohort">Size</th>${(r.curve||[]).map(v=>`<th scope="col" data-awb="Exact return day ${v.day}">D${v.day}</th>`).join('')}</tr></thead><tbody>${row('Pooled',r.entrants,r.curve||[],0)}${(r.rows||[]).map((v,i)=>row(v.date,v.size,v.cells,i+1)).join('')}</tbody></table></div><p class="note">Darker = higher retention · · not yet observable · — no eligible learners. Select any cell, including missing values, for its denominator.</p>`;
  }
  function pathList(s,r){const max=Math.max(1,...r.paths.map(p=>p.count));return `<div class="pathList">${r.paths.map((p,i)=>button(s,i+1,0,`<span>${esc(names[p.first]||p.first)} → ${esc(names[p.second]||p.second)}</span><b>${num(p.count)} · ${pct(r.eligible?p.count/r.eligible:null)}</b><i style="width:${100*p.count/max}%"></i>`,'route')).join('')}</div>`;}
  function flow(s,r){
    if(!r.stages?.length)return pathList(s,r);
    const k=178/r.eligible,gap=25;
    const nodes=r.stages.map(stage=>{let top=28;return Object.fromEntries(stage.map(v=>{const height=v.count*k,y=top;top+=height+gap;return [v.state,{y,height,next:y,count:v.count}];}));});
    const links=r.paths.map((p,i)=>{const a=nodes[0]?.[p.first],b=nodes[1]?.[p.second];if(!a||!b)return '';const h=k*p.count,u=a.next,v=b.next;a.next+=h;b.next+=h;return `<path role="button" tabindex="0" class="ribbon" d="M144 ${u}C295 ${u} 265 ${v} 416 ${v}v${h}C265 ${v+h} 295 ${u+h} 144 ${u+h}Z" fill="${colors[p.first]||'#8491a7'}" ${attrs(s,i+1,0)}><title>${esc(describe(s,i+1,0))}</title></path>`;}).join('');
    const stages=nodes.map((col,i)=>Object.entries(col).map(([key,v])=>`<g data-awb="Day ${i+1}: ${esc(names[key]||key)}; ${num(v.count)} of ${num(r.eligible)} eligible learners"><rect x="${i?416:136}" y="${v.y}" width="8" height="${v.height}" fill="${colors[key]||'#8491a7'}"/><text x="${i?431:129}" text-anchor="${i?'start':'end'}" y="${v.y+v.height/2+4}">${esc(names[key]||key)} · ${num(v.count)}</text></g>`).join('')).join('');
    const h=221+gap*Math.max(0,...r.stages.map(stage=>stage.length-1));
    return `<div class="scrollViz"><svg role="group" width="560" height="${h}" viewBox="0 0 560 ${h}" aria-label="Day 1 to day 2 movement"><text x="136" y="14" text-anchor="end">Day 1</text><text x="418" y="14">Day 2</text>${links}${stages}</svg></div><details><summary data-awb="Inspect all ${r.paths.length} ranked paths">Inspect all ${r.paths.length} paths</summary>${pathList(s,r)}</details>`;
  }
  function render(spec){
    const s=check(spec),r=s.report;
    let body;if(!r)body='<p role="status" data-awb="Data unavailable; no values are shown">Data unavailable. No values are shown.</p>';
    else if(returning(s))body=s.kind==='cohorts'?matrix(s,r):plot(s,r);
    else if(!r.eligible||!r.paths?.length)body='<p data-awb="No entrants with two complete follow-up days; no paths available">No entrants have two complete follow-up days. No paths available.</p>';
    else body=s.kind==='journey'?flow(s,r):`<p class="pathLegend">Day 1 → Day 2 · Share of eligible learners</p>${pathList(s,r)}`;
    return `<section class="behavior-marks" id="behavior-${s.id}" data-awb="${esc(prefix(s))}"><p class="note">${esc(prefix(s))}${returning(s)?` · Exact-day return: ${esc(s.returnLabel||'selected action')}. Denominators include only learners observed through each offset.`:' · Two complete follow-up days. One state per day: payment, checkout, test, practice, other activity, inactive; not within-day event order.'}</p>${body}</section>`;
  }
  function bind(root,getSpec,onSelect){
    function select(event){const mark=event.target.closest?.('[data-act^="behavior:"]');if(!mark||!root.contains(mark))return;if(event.type==='keydown'){if(event.key!=='Enter'&&event.key!==' ')return;if(mark.tagName==='BUTTON')return;event.preventDefault();}const match=/^behavior:([a-zA-Z0-9-]+):(\d+):(\d+)$/.exec(mark.dataset.act);if(!match)return;const s=getSpec(match[1]);if(!s)return;const i=Number(match[2]),j=Number(match[3]);describe(s,i,j);onSelect(s,i,j);}
    root.addEventListener('click',select);root.addEventListener('keydown',select);return ()=>{root.removeEventListener('click',select);root.removeEventListener('keydown',select);};
  }
  return {render,describe,bind};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=BehaviorMarks;
