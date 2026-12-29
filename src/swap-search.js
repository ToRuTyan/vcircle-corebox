// This function runs in a worker. Every badge must have a playable witness
// for the exact copy and the exact replacement advertised by the UI.
function findSwapHints(E,c,b,indices,history,emit){
 const solve=typeof optimizeSwap==='function'?optimizeSwap:require('./swap-solver').optimizeSwap;
 const better=(a,z)=>a.value>z.value||a.value===z.value&&
    (a.stars>z.stars||a.stars===z.stars&&a.route.length<z.route.length);
 const used=b.slots.flatMap((v,q)=>v>=0?[q]:[]);
 if(!used.length||c.goal==='space')return;
 const key=i=>{const d=c.bag[i];return [d.id,c.deck?.[i]?.[1],d.star,d.atk,d.hp].join('/')};
 const active=used.map(q=>b.slots[q]),groups=new Map();
 for(const i of indices){
  if(!c.bag[i]||active.includes(i))continue;
  const k=key(i);if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(i)
 }
 // Include known solutions even when the previous and current unlock
 // routes differ. Never present a multi-card or roster change as a swap.
 const past=(history||[]).filter(p=>p&&p.ids.join()===b.ids.join()&&
   p.slots.filter(i=>i>=0).length===used.length&&p.route.length<=c.k);
 const size=c.open.length+c.k;
 const small=c.k<=2&&size<=12&&size-4*b.roles.length<=4;
 for(const [kind,group] of groups){
  const i=group[0];let best=null;
  function keep(q,plan){
   if(plan?.valid&&!plan.gap&&better(plan,b)&&(!best||better(plan,best.plan)))best={q,plan}
  }
  for(const old of past){
   const added=old.slots.filter(x=>x>=0&&!active.includes(x));
   if(added.length!==1||!c.bag[added[0]]||key(added[0])!==kind)continue;
   const q=used.find(q=>!old.slots.includes(b.slots[q]));
   if(q==null||key(b.slots[q])===kind)continue;
   const slots=old.slots.map(x=>x===added[0]?i:x);
   keep(q,E.manual(c,{ids:b.ids,roles:old.roles,open:old.open,route:old.route,slots}))
  }
  const checked=new Set();
  for(const q of used){
   const outgoing=key(b.slots[q]);
   if(outgoing===kind||small&&checked.has(outgoing))continue;
   checked.add(outgoing);
   const slots=b.slots.slice();slots[q]=i;
   const seed={...b,slots,manual:true};
   const r=solve(E,c,seed,{incoming:i,depth:small?0:-1,maxTries:160});
   keep(q,r.plan)
  }
  if(best)for(const copy of group){
   const {q,plan}=best;
   const mapped=copy===i?plan:E.manual(c,{...plan,slots:plan.slots.map(x=>x===i?copy:x)});
   emit({i:copy,q,plan:mapped})
  }
 }
}
function swapThread(){
 self.onmessage=({data:{c,b,indices,history,depth,incoming}})=>{
  try{
   const engine=coreBox();
   if(indices){
    findSwapHints(engine,c,b,indices,history,offer=>postMessage({offer}));
    postMessage({done:true})
   }else{
    const start=Date.now(),timed=depth===1&&c.seconds>0,base=c.seed||20261227;
    let tries=0,round=0,seed=b,result;
    do{
     result=optimizeSwap(engine,{...c,seed:base+round*193},seed,{
      depth,incoming,progress:p=>postMessage({tries:tries+p.tries})
     });
     tries+=result.tries;round++;
     if(result.plan)seed=result.plan
    }while(timed&&!result.exact&&Date.now()-start<c.seconds*1000);
    postMessage({result:{...result,tries}})
   }
  }catch{postMessage({error:true})}
 }
}
function newSwapWorker(){
 const source=[coreBox,optimizeSwap,findSwapHints].map(fn=>fn.toString()).join('\n')+'\n('+swapThread.toString()+')()';
 const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
 try{return new Worker(url)}finally{URL.revokeObjectURL(url)}
}
let swapHints=new Map(),hintWorker=null,swapWorker=null;
function stopSwapTasks(){
 hintWorker?.terminate();hintWorker=null;
 swapWorker?.terminate();swapWorker=null;
 swapHints.clear()
}
function swapConfig(b){return {...config(S.count,b),reference:result.reference}}
function beginSwapHints(){
 const b=plan();
 if(!b||spaceMode()||editing||!view.used.length||Object.keys(jobs).length)return;
 if(!b.manual&&index===0&&result.exact)return;
 const indices=S.deck.flatMap((_,i)=>b.slots.includes(i)?[]:[i]);
 if(!indices.length)return;
 const history=[...result.best,...moveStack.filter(Boolean)];
 const w=hintWorker=newSwapWorker();
 function finish(failed){
  if(hintWorker!==w)return;
  w.terminate();hintWorker=null;paintSwapHints(failed)
 }
 w.onmessage=({data})=>{
  if(hintWorker!==w||plan()!==b)return;
  if(data.offer){
   swapHints.set(data.offer.i,data.offer);paintSwapHints(false,data.offer.i);
   if(!swapWorker&&swapPick?.i===data.offer.i)markSwapTargets()
  }
  else finish(data.error)
 };
 w.onerror=()=>finish(true);
 w.postMessage({c:swapConfig(b),b,indices,history});paintSwapHints()
}
if(typeof module!=='undefined')module.exports={findSwapHints};
