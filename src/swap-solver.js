// Kept self-contained so a worker can run this function without the UI.
// c describes the selected units and the original bag. b holds bag indices.
function optimizeSwap(E,c,b,options={}){
 const depth=options.depth??0,limit=Math.max(0,Math.trunc(options.maxTries??128));
 const cfg=E.mk(c),copies=b.slots.filter(i=>i>=0),n=copies.length,unitCount=b.roles.length;
 const budget=Math.min(36-c.open.length,Math.max(0,Math.trunc(cfg.k)));
 const minimum=Math.max(0,4*unitCount+n-c.open.length);
 let tries=0,best=null,exact=false;
 const done=()=>({plan:best?E.manual(c,best):null,exact,tries});
 if(!n||b.slots.length!==36||new Set(copies).size!==n||copies.some(i=>!c.bag[i])||
    !c.open.length||minimum>budget||unitCount!==c.units.length||unitCount!==b.ids.length||
    unitCount<1||unitCount>Math.min(3,c.maxRoles??(cfg.kind===4?1:3))||
    c.required?.some(id=>!copies.some(i=>c.bag[i].id===id))){
  exact=true;return done()
 }
 const goal=cfg.goal==='link'?'links':cfg.goal;
 const all=Array.from({length:36},(_,i)=>i),initial=new Set(c.open);
 function consider(r,roles,mask,slots,projected=false){
  tries++;
  if(!r.valid||r.filled!==n)return;
  let value=r[goal];
  if(goal==='mix'){
   // Same component caps and thresholds as a manually scored plan. Never
   // move the reference as candidates arrive, even in a partial scan.
   const ref=r.metrics.map((v,i)=>Math.max(v,c.reference?.[i]||0));
   const parts=E.rating(r.metrics,ref);
   if(c.floors&&parts.some((v,i)=>v<Math.round(c.floors[i]*10000)))return;
   value=parts.reduce((s,v)=>s+v,0);
  }
  if(best){
   if(value<best.value||value===best.value&&r.stars<best.stars)return;
   if(value===best.value&&r.stars===best.stars){
    if(best.route.length===minimum)return;
    let need=0;
    for(const p of roles)for(const q of E.blocks[p])if(!initial.has(q))need++;
    for(let q=0;q<36;q++)if(slots[q]>=0&&!initial.has(q))need++;
    if(need>=best.route.length)return
   }
  }
  const raw={ids:b.ids.slice(),roles:roles.slice(),value,stars:r.stars,
    slots:projected?slots.map(i=>i<0?-1:copies[i]):slots.slice(),
    open:all.filter(q=>Math.floor(mask/2**q)%2)};
  raw.route=mask===cfg.origin?[]:E.route(cfg,raw);
  if(raw.route.length+c.open.length!==raw.open.length)return;
  if(raw.route.some(q=>raw.slots[q]<0&&!roles.some(p=>E.blocks[p].includes(q)))){
   raw.route=E.explain(c,raw,true).recommended;
   raw.open=[...c.open,...raw.route].sort((a,b)=>a-b)
  }
  if(raw.route.length>budget)return;
  if(best&&value===best.value&&r.stars===best.stars&&raw.route.length>=best.route.length)return;
  best=raw
 }
 const open=new Set(b.open),mask=[...open].reduce((v,q)=>v+2**q,0);
 const validAnchor=p=>Number.isInteger(p)&&p>=0&&p<30&&p%6<5&&E.blocks[p].every(q=>open.has(q));
 const covered=new Set(b.roles.flatMap(p=>E.blocks[p]));
 const feasible=b.roles.every(validAnchor)&&covered.size===4*unitCount&&c.open.every(q=>open.has(q))&&
   all.every(q=>b.slots[q]<0||open.has(q)&&!covered.has(q));
 // Seed the full search with the player's layout. A constraint violation
 // on this layout is not proof that the new set of cards cannot be used.
 const check=(ctx,roles,a)=>consider(E.score(ctx,a),roles,mask,a);
 if(depth<0&&!limit)return done();
 if(feasible)check(E.context(cfg,b.roles),b.roles,b.slots);
 // Also seed larger searches with the same quick improvements used by the
 // hint scanner. This lets a simple local repair survive a partial search.
 function finish(){
  if(depth<0||exact)return done();
  const result=E.solve({...c,depth,fixedDeck:true,bag:copies.map(i=>c.bag[i]),
    collect:(r,roles,m,a)=>consider(r,roles,m,a,true)},options.progress);
  exact=result.exact;
  return done()
 }
 if(depth===2||!feasible||tries>=limit)return finish();
 // Try opening a neighbouring cell for an active card. At full budget the
 // previous card cell has to be returnable. consider() checks reachability
 // before accepting a move, including when that cell used to be a bridge.
 function edges(){
  if(!budget||tries>=limit)return;
  const start=best||b,ctx=E.context(cfg,start.roles),a=start.slots.slice();
  const shape=start.open.reduce((v,q)=>v+2**q,0),extra=start.open.length-c.open.length;
  const from=start.open.filter(q=>a[q]>=0&&(extra<budget||!initial.has(q)));
  from.sort((p,q)=>+(a[q]===options.incoming)-+(a[p]===options.incoming));
  const to=E.frontier(shape).sort((p,q)=>cfg.sp[q]-cfg.sp[p]||ctx.props[q].n-ctx.props[p].n);
  for(const p of from)for(const q of to){
   if(tries>=limit)return;
   a[q]=a[p];a[p]=-1;
   consider(E.score(ctx,a),start.roles,shape+2**q-(extra>=budget?2**p:0),a);
   a[p]=a[q];a[q]=-1
  }
 }
 // Hint scans never start a full-board solver. For small shapes enumerate
 // every ordered footprint and assignment if they fit the evaluation cap.
 const anchors=all.filter(validAnchor),free=open.size-4*unitCount;
 let ways=1;
 for(let j=0;j<n&&ways<=limit;j++)ways*=free-j;
 if(ways>0&&ways<=limit-tries){
  const layouts=[],used=new Set(),roles=[];
  function place(){
   if(roles.length===unitCount){layouts.push(roles.slice());return}
   for(const p of anchors){
    if(E.blocks[p].some(q=>used.has(q)))continue;
    roles.push(p);for(const q of E.blocks[p])used.add(q);
    place();
    for(const q of E.blocks[p])used.delete(q);roles.pop();
    if(layouts.length*ways>limit-tries)break
   }
  }
  place();
  if(layouts.length*ways<=limit-tries){
   for(const layout of layouts){
    const ctx=E.context(cfg,layout),cells=[...open].filter(q=>ctx.occ[q]<0),a=Array(36).fill(-1);
    function assign(j){
     if(j===n){check(ctx,layout,a);return}
     for(const q of cells)if(a[q]<0){a[q]=copies[j];assign(j+1);a[q]=-1}
    }
    assign(0)
   }
   exact=budget===0&&open.size===c.open.length;
   if(!exact)edges();
   return finish()
  }
 }
 // Larger shapes use a bounded local search. A hint is always backed by
 // a concrete legal layout; absence of a hint is not an optimality proof.
 const swap=(a,i,j)=>{const t=a[i];a[i]=a[j];a[j]=t};
 while(tries<limit){
  const start=best||b,roles=start.roles.slice(),a=start.slots.slice(),ctx=E.context(cfg,roles);
  const cells=[...open].filter(q=>ctx.occ[q]<0);
  const incoming=cells.findIndex(q=>a[q]===options.incoming);
  if(incoming>0)swap(cells,0,incoming);
  for(let i=0;i<cells.length&&tries<limit;i++)for(let j=i+1;j<cells.length&&tries<limit;j++){
   const p=cells[i],q=cells[j];
   if(a[p]===a[q])continue;
   swap(a,p,q);check(ctx,roles,a);swap(a,p,q)
  }
  for(let i=0;i<unitCount&&tries<limit;i++){
   for(let j=i+1;j<unitCount&&tries<limit;j++){
    swap(roles,i,j);check(E.context(cfg,roles),roles,a);swap(roles,i,j)
   }
   const p=roles[i];
   for(const q of anchors){
    if(tries>=limit)break;
    if(p===q||E.blocks[q].some(h=>ctx.occ[h]>=0&&ctx.occ[h]!==i))continue;
    const next=a.slice(),out=E.blocks[p].filter(h=>!E.blocks[q].includes(h));
    const into=E.blocks[q].filter(h=>ctx.occ[h]!==i);
    for(let j=0;j<out.length;j++)swap(next,out[j],into[j]);
    roles[i]=q;check(E.context(cfg,roles),roles,next);roles[i]=p
   }
  }
  if(!best||best===start)break
 }
 edges();
 return finish()
}
if(typeof module!=='undefined')module.exports={optimizeSwap};
