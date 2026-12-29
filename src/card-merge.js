// Preserve copies on the same screen. Only align complete three-column rows.
const cardMerge=(()=>{
  function join(a,b){
    if(!a.length||!b.length)return;
    // Re-selecting the same image must not resurrect a manually corrected row.
    if(a.length===b.length&&a.every((v,i)=>v.code&&v.code===b[i].code&&v.detected===b[i].detected))
      return a.map((v,i)=>b[i].touched&&!v.touched?b[i]:v);
    if(a.some(t=>!t.id)||b.some(t=>!t.id))return;
    if(a.length===b.length&&a.every((v,i)=>v.id===b[i].id))return a;
    const candidates=[];
    for(let start=3-3*Math.floor(b.length/3);start<=a.length-3;start+=3){
      const lo=Math.max(0,start),hi=Math.min(a.length,start+b.length);
      if(hi-lo<3)continue;
      const shared=a.slice(lo,hi);
      if(!shared.every((v,i)=>v.id===b[lo-start+i].id)||new Set(shared.map(t=>t.id)).size<2)continue;
      candidates.push(start)
    }
    if(candidates.length!==1)return;
    const k=candidates[0];
    const combined=[];
    for(let i=Math.min(k,0);i<Math.max(a.length,k+b.length);i++){
      const left=a[i],right=b[i-k];
      combined.push(left&&right&&right.touched&&!left.touched?right:left||right)
    }
    return combined
  }
  function distinct(pages,separate=false){
    const board=new Map(),parts=[];
    let seen=0,overlap=0;
    for(const page of pages){
      const side=[];
      for(const h of page.hits){
        seen++;
        if(h.side){side.push(h);continue}
        const key=h.place+'-'+(h.detected||h.code||h.id);
        if(!board.has(key)||h.touched)board.set(key,h)
      }
      if(side.length)parts.push({list:side,regular:side.every((h,i)=>h.slot===i)})
    }
    if(!separate){
      // Handle out-of-order file selections and bridge two earlier fragments.
      for(let changed=true;changed;){
        changed=false;
        outer:for(let i=0;i<parts.length;i++)for(let j=i+1;j<parts.length;j++){
          const a=parts[i],b=parts[j];
          if(!a.regular||!b.regular)continue;
          const list=join(a.list,b.list);
          if(!list)continue;
          overlap+=a.list.length+b.list.length-list.length;
          parts[i]={list,regular:true};parts.splice(j,1);changed=true;break outer
        }
      }
    }
    // Disjoint or ambiguous screens use the largest observed count per card.
    // A user can instead request independent lists when there is no overlap.
    const side=[],counts=new Map();
    for(const {list} of parts){
      const here=new Map();
      for(const h of list){
        const n=(here.get(h.id)||0)+1;here.set(h.id,n);
        if(separate||!h.id||n>(counts.get(h.id)||0))side.push(h)
      }
      for(const [id,n] of here)counts.set(id,Math.max(n,counts.get(id)||0))
    }
    const entries=[...board.values(),...side];
    return {entries,seen,overlap,removed:seen-entries.length,uncertain:!separate&&parts.length>1}
  }
  function preview(entries,deck,mode){
    const byId=new Map(),out=mode==='replace'?[]:deck.map(row=>row.slice());
    if(mode!=='append')deck.forEach(([id,lv],i)=>{
      if(!byId.has(id))byId.set(id,[]);
      byId.get(id).push({i,lv})
    });
    for(const rows of byId.values())rows.sort((a,b)=>a.lv-b.lv||b.i-a.i);
    let selected=0,pending=0,reused=0;
    const rows=entries.map(h=>{
      const prev=h.skip?null:byId.get(h.id)?.pop();
      const lv=h.level||prev?.lv||1;
      if(!h.skip){
        selected++;
        if(!h.id)pending++;
        else if(mode==='merge'&&prev){out[prev.i]=[h.id,lv];reused++}
        else out.push([h.id,lv])
      }
      return {h,lv}
    });
    return {rows,deck:out,pending,selected,reused}
  }
  return {distinct,preview}
})();
if(typeof module!=='undefined')module.exports=cardMerge;
