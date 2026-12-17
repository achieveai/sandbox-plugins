/* Optional AWB SDK v1 adapter for one active series view. No host globals required. */
'use strict';
const SeriesBridge=(()=>{
  function controller(kit,current,show){
    let selected=null,registered=false;
    function selection(){
      const m=current();
      return selected?.model===m ? kit.describe(m,selected.index) : 'No date selected.';
    }
    function choose(date){
      const model=current(),index=model.rows.findIndex(row=>row.date===date);
      if(index<0)throw Error('Choose an ISO date visible in the current chart.');
      const text=kit.describe(model,index);
      show(index,text);selected={model,index};return text;
    }
    function clear(){show(null,'No date selected.');selected=null;return selection()}
    function summary(){return kit.summary(current())+' · '+selection()}
    function register(host){
      if(!host||registered)return false;
      host.context(summary);
      host.detail('seriesRows',()=>{const {id,title,scope,unit,mode,names,rows,totals,notice}=current();
        return JSON.stringify({id,title,scope,unit,mode,names,rows,totals,notice})});
      host.detail('seriesSelection',selection);
      host.command('selectSeriesDate',{description:'Inspect a visible day.',params:{date:{type:'string',required:true,description:'YYYY-MM-DD'}}},p=>choose(p.date));
      host.command('clearSeriesDate',{description:'Clear the visible selection.',params:{}},clear);
      registered=true;return true;
    }
    function bind(root){return kit.bind(root,current,i=>choose(current().rows[i].date))}
    return {bind,register,choose,clear,selection,summary};
  }
  return {controller};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=SeriesBridge;
