function coreBox(){
'use strict';
const ALL=Array.from({length:36},(_,i)=>i),X=i=>i%6,Y=i=>Math.floor(i/6);
const around=ALL.map(p=>ALL.filter(q=>q!==p&&Math.max(Math.abs(X(p)-X(q)),Math.abs(Y(p)-Y(q)))===1));
const adj=around.map((a,p)=>a.filter(q=>X(p)===X(q)||Y(p)===Y(q)));
const rows=ALL.map(p=>ALL.filter(q=>Y(p)===Y(q))),cols=ALL.map(p=>ALL.filter(q=>X(p)===X(q)));
const anchors=ALL.filter(i=>X(i)<5&&Y(i)<5),blocks=ALL.map(i=>[i,i+1,i+6,i+7]);
const corner=i=>[0,4,24,28].includes(i),bit=ALL.map(i=>2**i),mask=a=>a.reduce((s,i)=>s+bit[i],0);
const roleMask=blocks.map(a=>mask(a)),has=(m,i)=>i<32?!!(m&bit[i]):!!((m/4294967296)&(1<<(i-32)));
const intersects=(a,b)=>!!((a&b)|((a/4294967296)&(b/4294967296)));
function mk(c){
  const s=new Uint8Array(36); for(const p of c.special||[])s[p]=1;
  const empty=!c.bag?.length;
  const goal=empty?'space':(c.goal||'stars');
  const kind=c.kind??({1001:2,1007:2,10001:2,11001:2,12004:1,13001:2,14002:2,13002:3,14003:3,13003:4,13004:5,14005:5,13005:6,13010:2,13006:4,13007:4,13008:4,13009:4,14001:1,14004:4,14006:6})[c.board]??0;
  return {starter:3,extra:30,team:0,bag:[],k:0,...c,sp:s,kind,goal,
    near:c.diag?around:adj,space:goal==='space',origin:mask(c.open)};

}
function context(c,roles){
  const occ=new Int8Array(36).fill(-1),r=roles.length;
  let onSp=0,logic=0;
  for(let j=0;j<r;j++){
    const b=blocks[roles[j]];for(let q of b)occ[q]=j;
    if(b.some(q=>c.sp[q]))onSp++;
    logic+=c.units[j].l;
  }
  const props=ALL.map(i=>{
    let w=0,l=0,p=0,n=0,cor=false,bits=0;
    for(const q of c.near[i]){
      const id=occ[q];if(id<0||(bits&(1<<id)))continue;
      bits|=1<<id;n++;const u=c.units[id];w=Math.max(w,u.w);l=Math.max(l,u.l);p=Math.max(p,u.p);if(corner(roles[id]))cor=true;
    }
    const spec=c.sp[i]&&(!c.requireAdj||n>0);
    const geo=(n?100:0)+(spec?c.extra:0)+(c.kind===2&&n>=2?(r===3?150:r===2&&c.board===13001?75:0):0)+(c.kind===3&&r===2&&spec?50:0)+(c.kind===5&&r===3&&cor?60:0);
    return {w,l,p,n,cor,bits,geo};
  });return {c,roles,occ,props,onSp,logic};
}
// Evaluate every source once, then cap each recipient after all shared bonuses.
function score(ctx,slots,full=false){
  const {c,props,logic,roles}=ctx,r=roles.length,team=c.team;
  const vals=new Int32Array(36),tags=new Uint8Array(36),used=[];
  let links=0,nearCount=0,trait=0,spCount=0,dual=0,raw=0,base=0,board=0;
  const traces=full?Array.from({length:36},()=>[]):null;
  function add(q,v,src,rule){
    if(!v)return;
    vals[q]+=v;if(full)traces[q].push([src,rule,v]);
  }
  for(let q=0;q<36;q++)if(slots[q]>=0){
    const d=c.bag[slots[q]],t=d.tag;used.push(q);tags[q]=t;
    const a=props[q];
    links+=a.n;if(a.n)nearCount++;if(a.n>=2)dual++;
    if(c.sp[q]){spCount++;if(d.feature)trait++;}
    let b=0;
    switch(c.kind){
      case 1:case 4:b=Math.floor(a.w/200);break;
      case 2:b=((t===2||t===3)?Math.min(5,Math.floor(logic/240)):0)+(r>=3&&a.n>=2?10:0);break;
      case 3:b=((t===1||t===4)?Math.min(5,Math.floor(team/300)):0)+(r===2&&c.sp[q]?4:0);break;
      case 5:b=((t===3||t===4)?Math.min(5,Math.floor(team/300)):0)+(r>=3&&a.cor?5:0);break;
      case 6:b=a.n?0:Math.min(5,Math.floor(team/300)*2);break;
    }
    base+=d.star;board+=b;add(q,d.star,-1,0);add(q,b,-2,0);
  }
  for(const i of used){
    const d=c.bag[slots[i]],t=d.tag,{w,l,p,n}=props[i],A=c.near[i],B=around[i],R=rows[i],C=cols[i];
    const num=(a,tag=0)=>{let k=0;for(const j of a)if(tags[j]&&(!tag||tags[j]===tag))k++;return k};
    const self=(v,k=1)=>add(i,v,i,k);
    const to=(a,v,tag=0,k=1,except=false)=>{if(v)for(const j of a)if(tags[j]&&(!tag||tags[j]===tag)&&(!except||j!==i))add(j,v,i,k)};
    const selfAnd=(a,v,tag=0,k=1)=>{self(v,k);to(a,v,tag,k)};
    const F=Math.floor;
    switch(d.id){
      case 91101:case 91202:case 91303:case 91401:if(n)self(2);break;
      case 91102:case 91203:case 91301:case 91402:selfAnd(A,1,t);break;
      case 91103:case 91201:case 91302:case 91403:if(num(R,t)>1)self(3);break;
      case 91304:self(2*(n+num(R,3)-1));self(Math.min(30,F(logic/450)),2);break;
      case 92101:case 92103:if(num(A,1))selfAnd(A,1,1);if(l>=(d.id===92101?100:300))self(d.id===92101?2:4,2);break;
      case 92102:if(num(R,1)>1)self(4);if(l>=200)self(2,2);break;
      case 92104:if(n)self(3);if(l>=300)self(3,2);break;
      case 92201:if(num(C)===1)self(4);if(p>=200)self(2,2);break;
      case 92202:if(n)self(3);if(p>=120)self(2,2);break;
      case 92203:if(n)self(2);if(!num(A))self(4,2);break;
      case 92204:if(n)self(3);if(p>=300)self(3,2);break;
      case 92301:if(num(C,3)>1)self(4);if(w>=100)self(2,2);break;
      case 92302:if(n)self(2);if(n>=2)self(3,2);break;
      case 92303:if(n)self(3);if(w>=300)self(3,2);break;
      case 92304:self(2*num(A,3));break;
      case 92401:if(num(A,4))self(4);if(w>=300)self(2,2);break;
      case 92402:if(num(R,4)>1)self(5);break;
      case 92403:if(num(A,4))selfAnd(A,1,4);if(w>=100)self(2,2);break;
      case 92404:if(!num(A,1))self(3);if(w>=300)self(3,2);break;
      case 93101:selfAnd(A,2,1);if(l>=400)selfAnd(A,3,1,2);break;
      case 93102:to(R,2);if(w>=480)to(R,3,1,2);break;
      case 93103:to(C,3,1);to(C,Math.min(30,F(logic/650)),1,2);break;
      case 93104:if(!num(A,1))self(4);self(F(w/350),2);break;
      case 93105:if(n)self(4);self(F(l/300),2);break;
      case 93201:if(num(R)===2)to(R,3);if(l>=200)to(R,2,2,2);break;
      case 93202:if(n)to(R,2);to(R,2*Math.min(30,F(team/800)),2,2);break;
      case 93203:if(num(B,2))selfAnd(B,2);self(2+Math.min(30,F(team/700)),2);break;
      case 93204:if(num(A)===1)selfAnd(A,3);self(Math.min(30,F(logic/650)),2);break;
      case 93205:self(n>=2?8:n?3:0);self(F(p/400),2);break;
      case 93206:self(3+(num(A,2)?3:0));self(F(p/250),2);break;
      case 93301:if(num(C)===num(C,3))to(C,4,3);self(Math.min(30,F(logic/600)),2);break;
      case 93302:if(n)selfAnd(B,2);if(w>=480)selfAnd(A,1,0,2);break;
      case 93303:to(R,3,3);if(num(R,3)>1)to(used,1,3,2);break;
      case 93304:if(num(B,3))selfAnd(B,3);if(n)self(2,2);break;
      case 93305:self(3);to(R,2,3,1,true);self(2*F(l/400),2);break;
      case 93401:self(2+num(A)*2);selfAnd(A,F(l/350),4,2);break;
      case 93402:to(C,2);to(R,Math.min(30,F(team/800)),4,2);break;
      case 93403:selfAnd(B,2);selfAnd(B,F(p/500),4,2);break;
      case 93404:if(num(C)===2)to(C,3);self(Math.min(30,F(team/400)),2);break;
      case 93405:if(n)to(used,1,4);if(team>=600)to(used,1,0,2);if(team>=1500)to(used,1,0,3);break;
      case 94101:if(n)self(9);to(R,F(w/300),0,2);break;
      case 94102:selfAnd(B,5,1);selfAnd(B,F(l/300),1,2);break;
      case 94201:selfAnd(B,4);selfAnd(B,F(p/150),0,2);break;
      case 94202:if(!num(A))self(12);if(num(A)===1)self(10,2);self(2*F(l/150),3);to(B,F(l/150),0,3);break;
      case 94301:if(num(B,4)){selfAnd(B,5,3);to(B,5,4)}self(F(w/200)*2,2);to(B,F(w/200),3,2);to(B,F(w/200),4,2);break;
      case 94302:if(num(R,3)>=3)to(R,6);to(R,F(l/200)*2,0,2);break;
      case 94401:if(n)to(R,5);to(R,F(l/300),0,2);break;
      case 94402:to(C,5);to(C,2*F(p/150),0,2);break;
    }
  }
  let stars=r*c.starter;
  for(const i of used){raw+=vals[i];vals[i]=Math.min(vals[i],c.bag[slots[i]].cap);stars+=vals[i]}
  const roleSp=c.kind===3?ctx.onSp:0;
  const power=stars*links;
  const rank=c.goal==='link'?links*1e8+stars*1e4+trait*200+nearCount*4+roleSp:
    (c.goal==='power'?power*2e10:0)+stars*1e7+links*1e4+trait*200+nearCount*4+roleSp;
  const energy=c.goal==='power'?power/Math.max(3,r*5)+stars*.04+trait*.09:c.goal==='link'?links*20+stars*.12+trait*.2:stars+links*.25+trait*.14+nearCount*.05+roleSp*.05;
  const value={rank,energy,stars,power,links,trait,nearCount,dual,spCount,raw,base,board,roleSp,filled:used.length,...(full?{vals:Array.from(vals),traces,used}:null)};
  return c.workshop?evaluated(ctx,slots,used,value,full):value;
}
function geometry(ctx,free){
  const {c,props}=ctx;
  const limit=c.limit||36;
  const picked=free.slice().sort((a,b)=>props[b].geo-props[a].geo||props[b].n-props[a].n||a-b).slice(0,limit);
  let geo=c.kind===3?ctx.onSp*80:0,links=0,dual=0,nearCount=0,spCount=0;
  for(const i of picked){const a=props[i];geo+=a.geo;links+=a.n;if(a.n)nearCount++;if(a.n>=2)dual++;if(c.sp[i])spCount++}
  return {rank:geo*10000+links*100+dual,geo:geo/100,links,nearCount,spCount,dual,roleSp:ctx.onSp,filled:picked.length,used:picked};
}
function geometryForPlan(ctx,plan){
  // A manual move fixes the generic slots, even if another empty cell scores better.
  return geometry(ctx,plan.open.filter(i=>ctx.occ[i]<0&&(!plan.manual||plan.slots[i]>=0)));
}
function inspect(input,plan){
  const c=mk(input),ctx=context(c,plan.roles);
  let r=c.space?geometryForPlan(ctx,plan):score(ctx,plan.slots,true);
  if(plan.manual&&c.goal==='mix'&&c.workshop){
    // Keep the search reference intact. Cap each component at its weight when
    // the player finds a better value than the previous (possibly partial) scan.
    const ref=r.metrics.map((v,i)=>Math.max(v,c.reference?.[i]||0));
    if(c.reference&&ref.some((v,i)=>v>c.reference[i])){
      c.reference=ref;
      r=score(ctx,plan.slots,true);
    }
    r.reference=ref;
  }
  return {...r,props:ctx.props,occ:Array.from(ctx.occ),logic:ctx.logic,onSp:ctx.onSp};
}
function manual(input,plan){
  const b={...plan,manual:true},c=mk(input),r=inspect(c,b);
  const value=c.space?r.rank:matchRank(c,r);
  return {...b,geo:r.geo,stars:r.stars||0,metrics:r.metrics||[0,0,0,0,0],
    code:c.goal==='mix'?0:value,value,rank:value,parts:r.parts||null,reference:r.reference,
    valid:r.valid!==false,gap:r.gap||0,cost:b.route.length,
    key:b.ids.join('.')+'|'+b.roles.join('.')+'|'+b.slots.join('.')};
}
function frontier(m){
  const a=[];for(const i of ALL)if(!has(m,i)&&adj[i].some(j=>has(m,j)))a.push(i);return a;
}
function route(c,plan){
  const ctx=context(c,plan.roles),want=mask(plan.open),out=[];let m=c.origin;
  while(m!==want){
    const f=frontier(m).filter(i=>has(want,i));if(!f.length)break;
    const merit=i=>{const u=ctx.occ[i];return (u>=0?100+blocks[plan.roles[u]].filter(j=>has(m,j)).length*10:0)+(plan.slots[i]>=0?5:0)+ctx.props[i].n*2+c.sp[i]};
    f.sort((a,b)=>merit(b)-merit(a)||a-b);out.push(f[0]);m+=bit[f[0]];
  }
  return out;
}
// Explain the chosen solution without running another search. A card's
// marginal value includes bonuses that disappear (or reappear) on other cards.
// For a fixed placement, retain only the connector cells it still needs.
function explain(input,plan,onlyRoute=false){
  const c=mk(input),ctx=context(c,plan.roles),cards={},slots=plan.slots.slice();
  const full=c.space?geometryForPlan(ctx,plan):score(ctx,slots,true);
  const fixed=new Set([...c.open,...full.used,...plan.roles.flatMap(i=>blocks[i])]);
  if(!c.space&&!onlyRoute)for(const i of full.used){
    const id=slots[i];slots[i]=-1;
    const reduced=score(ctx,slots);slots[i]=id;
    cards[i]={stars:full.stars-reduced.stars,power:full.power-reduced.power};
  }
  const order=plan.route||route(c,plan),empty=order.filter(i=>!fixed.has(i));
  // Newly opened but unoccupied cells can be dropped if all occupied targets
  // stay connected to one of the pre-existing roots. Keep the order stable
  // where possible. The result is a valid opening sequence even after pruning.
  function grow(permitted){
    const reached=new Set(c.open),out=[];
    const pending=order.filter(i=>permitted.has(i)&&!reached.has(i));
    while(pending.length){
      const index=pending.findIndex(i=>adj[i].some(j=>reached.has(j)));
      if(index<0)break;
      const q=pending.splice(index,1)[0];out.push(q);reached.add(q);
    }
    return {reached,out};
  }
  const permitted=new Set(plan.open);
  for(const q of empty.slice().reverse()){
    permitted.delete(q);
    const {reached}=grow(permitted);
    if([...fixed].some(i=>!reached.has(i)))permitted.add(q);
    else for(const v of permitted)if(!reached.has(v))permitted.delete(v);
  }
  const {reached,out:recommended}=grow(permitted),optional=[];
  const rest=order.filter(q=>!reached.has(q));
  while(rest.length){
    const index=rest.findIndex(i=>adj[i].some(j=>reached.has(j)));
    if(index<0)break;
    const q=rest.splice(index,1)[0];optional.push(q);reached.add(q);
  }
  return {recommended,optional,cards};
}
function choose(n,k){let s=1;for(let i=1;i<=Math.min(k,n-k);i++)s=s*(n-i+1)/i;return Math.round(s)}
function perms(a){if(a.length<2)return [a];return a.flatMap((i,j)=>perms(a.filter((_,h)=>h!==j)).map(p=>[i,...p]))}
function solve(input,progress=()=>{}){
  const c=mk(input),deep=c.depth===1,prove=c.depth===2,k=Math.min(36-c.open.length,Math.max(0,Math.trunc(c.k)));
  const failed=(reason,minUnlock=null)=>({best:[],goal:c.goal,requested:c.units.length,reason,exact:true,minUnlock,
    minExtra:minUnlock==null?null:Math.max(0,minUnlock-k),tries:0,seen:0,maxR:0,geomCount:0});
  if(!c.open.length)return failed('请先点选至少一个已解锁格。');
  if(new Set(c.open).size!==c.open.length||c.open.some(q=>!Number.isInteger(q)||q<0||q>=36))return failed('棋盘格编号无效或有重复。');
  const maxRoles=c.maxRoles??(c.kind===4?1:3);
  if(c.units.length<1||c.units.length>Math.min(maxRoles,3))return failed(maxRoles===1?'此芯盒只能上阵 1 名选手。':'此芯盒可上阵 1 至 '+Math.min(maxRoles,3)+' 名选手。');
  let seed=c.seed||20261227;function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function pick(a){return a[Math.floor(rand()*a.length)]}
  function shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
  const required=c.units.length;
  const unlocked=c.open.length+k;
  const cap=deep?35000:12000, shapes=[],closed=ALL.filter(i=>!has(c.origin,i));
  let exhaustive=true,seen=0,tries=0,geomCount=0,maxR=-1,best=[],last=0,stage='搜索可解锁区域';
  function notify(pct,force=false){
    const now=Date.now();if(!force&&now-last<170)return;last=now;
    progress({pct,stage,tries,seen,best:best[0]||null});
  }
  function consider(res,roles,m,slots){
    tries++;
    if(c.collect){c.collect(res,roles,m,slots);return}
    if(best.length>=3&&res.rank<=best[2].rank)return;
    const key=roles.join('.')+'|'+m+'|'+(c.space?'':slots.map(t=>t<0?'':c.bag[t].id+'-'+c.bag[t].star).join('.'));
    if(best.some(b=>b.key===key))return;
    best.push({rank:res.rank,key,roles:roles.slice(),open:ALL.filter(i=>has(m,i)),slots:slots.slice()});
    best.sort((a,b)=>b.rank-a.rank);if(best.length>3)best.pop();
  }
  function connected(m,limit=k){
    let v=c.origin;
    for(let t=0;t<limit&&v!==m;t++){let a=frontier(v).filter(q=>has(m,q));if(!a.length)return false;for(let q of a)v+=bit[q]}
    return v===m;
  }
  // Enumerate unordered 2x2 footprints. The missing footprint cells are a lower
  // bound. If a footprint is detached, a tiny subset DP finds the exact number
  // of bridge cells. All initially open cells are independent legal roots.
  const union=(a,b)=>((a|b)>>>0)+(((a/4294967296)|(b/4294967296))>>>0)*4294967296;
  const footprints=[];
  function placements(at,start,occupied){
    if(at.length===required){
      let m=c.origin,missing=0;
      for(const p of at)for(const q of blocks[p])if(!has(m,q)){m+=bit[q];missing++}
      footprints.push({roles:at.slice(),m,missing});return;
    }
    for(let j=start;j<anchors.length;j++){const p=anchors[j],z=roleMask[p];if(intersects(occupied,z))continue;
      at.push(p);placements(at,j+1,occupied+z);at.pop()}
  }
  function bridge(g){
    const m=g.m,ids=g.roles,n=1<<ids.length,cost=ALL.map(i=>+!has(m,i));
    const dp=Array.from({length:n},()=>new Int16Array(36).fill(99));
    const extra=Array.from({length:n},()=>new Float64Array(36));
    for(let j=0;j<ids.length;j++)dp[1<<j][ids[j]]=0;
    for(let mask=1;mask<n;mask++){
      const d=dp[mask],a=extra[mask];
      for(let l=(mask-1)&mask;l;l=(l-1)&mask){
        const r=mask^l;if(l>r)continue;
        for(const v of ALL){
          const sum=dp[l][v]+dp[r][v]-cost[v];
          if(sum<d[v]){d[v]=sum;a[v]=union(extra[l][v],extra[r][v])}
        }
      }
      const used=new Uint8Array(36);
      for(let z=0;z<36;z++){
        let v=-1,dist=99;for(const i of ALL)if(!used[i]&&d[i]<dist){dist=d[i];v=i}
        if(v<0)break;used[v]=1;
        if(has(c.origin,v))for(const q of c.open)if(dist<d[q]){d[q]=dist;a[q]=a[v]}
        for(const q of adj[v])if(dist+cost[q]<d[q]){d[q]=dist+cost[q];a[q]=cost[q]?union(a[v],bit[q]):a[v]}
      }
    }
    return {m:m+extra[n-1][c.open[0]],missing:g.missing+dp[n-1][c.open[0]],roles:g.roles};
  }
  placements([],0,0);footprints.sort((a,b)=>a.missing-b.missing);
  let example=null;
  for(const g of footprints){
    if(example&&g.missing>=example.missing)break;
    if(connected(g.m,36)){example=g;break}
    const x=bridge(g);if(!example||x.missing<example.missing)example=x;
  }
  const minUnlock=example.missing;
  if(k<minUnlock)return failed('上阵 '+required+' 人需要至少再开 '+minUnlock+' 格，本次还差 '+(minUnlock-k)+' 格。',minUnlock);
  function buildShapes(){
    if(k===0){shapes.push(c.origin);return}
    if(choose(closed.length,k)<=cap*1.4){
      const take=(start,left,m)=>{if(!left){if(connected(m))shapes.push(m);return}for(let j=start;j<=closed.length-left;j++)take(j+1,left-1,m+bit[closed[j]])};
      take(0,k,c.origin);return;
    }
    let layers=new Set([c.origin]);
    for(let z=1;z<=k;z++){
      const nx=new Set();
      for(const m of layers){for(const q of frontier(m)){nx.add(m+bit[q]);if(nx.size>cap){exhaustive=false;return}}}
      layers=nx;notify(Math.round(z/k*10));
    }
    shapes.push(...layers);
  }
  const blank=()=>Array(36).fill(-1);

  let pool=[],bestProxy=-Infinity;
  const cache=new Map();
  function memo(roles){
    let key=roles.reduce((s,n)=>s*40+n+1,0);let ctx=cache.get(key);
    if(!ctx){ctx=context(c,roles.slice());if(cache.size<1650)cache.set(key,ctx)}
    return ctx;
  }
  const maxGeom=c.workshop&& !prove?(deep?23000:8500):(deep?64000:17500);
  function record(roles,m){
    const r=roles.length;
    if(r!==required)return;
    if(r>maxR){pool=[];best=[];maxR=r;geomCount=0;bestProxy=-Infinity}
    geomCount++;
    const ctx=memo(roles),free=ALL.filter(i=>has(m,i)&&ctx.occ[i]<0);
    if(c.space){
      const res=geometry(ctx,free),slots=blank();for(const i of res.used)slots[i]=0;
      consider(res,roles,m,slots);return;
    }
    let proxy=0;
    for(const q of free){
      const a=ctx.props[q];proxy+=a.n*(c.goal==='link'?14:c.goal==='power'?8:1.6)+c.sp[q]*.63+(c.kind===2&&r===3&&a.n>=2?10:0)+(c.kind===3&&r===2&&c.sp[q]?4:0)+(c.kind===5&&r===3&&a.cor?5:0);
    }
    if(c.kind===3)proxy+=ctx.onSp*.75;
    const item={roles:roles.slice(),m,free,proxy,jitter:rand()*3};
    bestProxy=Math.max(proxy,bestProxy);
    if(pool.length<maxGeom)pool.push(item);
    else{exhaustive=false;const idx=Math.floor(rand()*pool.length);if(proxy>pool[idx].proxy||rand()<.04)pool[idx]=item}
  }
  function scan(m){
    const legal=anchors.filter(a=>blocks[a].every(q=>has(m,q)));
    const at=[];
    function go(start,occ){
      const r=at.length;
      if(r===required){record(at,m);return}

      for(let z=start;z<legal.length;z++){
        const a=legal[z],rm=roleMask[a];if(intersects(occ,rm))continue;
        at.push(a);go(z+1,occ+rm);at.pop();
      }

    }
    go(0,0);seen++;
  }
  function expandForRoles(roles,randomness){
    const ctx=memo(roles);let m=c.origin;
    let need=ALL.filter(q=>ctx.occ[q]>=0&&!has(m,q));
    if(need.length>k)return;
    while(need.length){
      const f=frontier(m);let next=-1,high=-1e9;
      for(const i of f){
        const distance=Math.min(...need.map(q=>Math.abs(X(i)-X(q))+Math.abs(Y(i)-Y(q))));
        const v=(ctx.occ[i]>=0?90:0)-distance*4+c.sp[i]+rand()*2;
        if(v>high){next=i;high=v}
      }
      if(next<0)return;
      m+=bit[next];need=need.filter(q=>q!==next);if(ALL.reduce((a,i)=>a+has(m,i),0)>unlocked-need.length)return;
    }
    for(let t=ALL.reduce((a,i)=>a+has(m,i),0);t<unlocked;t++){
      const f=frontier(m);let next=-1,high=-1e9;
      for(const q of f){const a=ctx.props[q];let v=a.geo/100+a.n*.65+rand()*randomness;if(v>high){next=q;high=v}}
      m+=bit[next];
    }
    record(roles,m);seen++;
  }
  function sample(){
    let m=example.m;
    for(let t=minUnlock;t<k;t++)m+=bit[pick(frontier(m))];
    record(example.roles,m);seen++;
    for(const g of footprints){
      if(g.missing>k)break;
      expandForRoles(g.roles,.6);if(deep||required<3)expandForRoles(g.roles,3.25);
    }
    const count=Math.min(deep?1200:390,Math.max(32,Math.floor((deep?80000:25000)/Math.max(1,footprints.length*(unlocked/36)**(4*required)))));
    for(let t=0;t<count;t++){
      let m=c.origin;for(let j=0;j<k;j++)m+=bit[pick(frontier(m))];
      scan(m);if(t%50===0)notify(10+Math.round(20*t/count));
    }
  }
  notify(1,true);
  // Stream the connected supersets without duplicates when exhaustive mode is requested.
  function enumerate(onShape){
    if(choose(closed.length,k)<300000){
      function comb(i,left,m){if(!left){if(connected(m))onShape(m);return}for(let z=i;z<=closed.length-left;z++)comb(z+1,left-1,m+bit[closed[z]])}
      comb(0,k,c.origin);return;
    }
    function dfs(m,left,f,excluded){
      if(!left){onShape(m);return}
      let ban=excluded;
      for(let z=0;z<f.length;z++){
        const q=f[z],nm=m+bit[q],nx=f.slice(z+1);
        for(const j of adj[q])if(!has(nm,j)&&!has(ban,j)&&!nx.includes(j))nx.push(j);
        dfs(nm,left-1,nx,ban);ban+=bit[q];
      }
    }
    dfs(c.origin,k,frontier(c.origin),0);
  }
  const count=c.bag.length,allIds=c.bag.map((_,i)=>i);
  const priority=d=>d.rarity*3+d.star+(d.id>=94101?4:0);
  // Cards in this set can lose existing stars when extra neighbours are added.
  // Otherwise every additional base star is strictly beneficial: only full
  // assignments can win. Equal copies are interchangeable in either mode.
  // A manual swap fixes every copy in the supplied bag, even if dropping
  // one would improve a neighbour's effect or resolve a unit constraint.
  const canLose=!c.fixedDeck&&((c.workshop&&c.units.some(u=>u.highest))||c.bag.some(d=>[92201,92203,92404,93104,93201,93204,93301,93404,94202].includes(d.id)));
  const keyOf=d=>d.id*16+d.star;
  const idsSorted=allIds.slice().sort((x,y)=>priority(c.bag[y])-priority(c.bag[x])||keyOf(c.bag[x])-keyOf(c.bag[y]));
  const variants=perms(ALL.slice(0,required));
  const uniqueVariants=variants.filter((p,i)=>{
    const signature=v=>v.map(j=>{const u=c.units[j];return [u.w,u.l,u.p,u.attack,u.pressure,u.highest,...(u.base||[])].join(',')}).join('|');
    return variants.findIndex(j=>signature(j)===signature(p))===i;
  });
  function assignmentCount(f){
    // dp[j] counts unique placements of j cards in j ordered slots.
    const groups=new Map();
    for(const d of c.bag)groups.set(keyOf(d),(groups.get(keyOf(d))||0)+1);
    let dp=new Float64Array(f+1);dp[0]=1;
    for(const n of groups.values()){
      for(let j=f;j>=1;j--)for(let h=1;h<=Math.min(j,n);h++)dp[j]+=dp[j-h]*choose(j,h);
    }
    const m=Math.min(count,f);
    if(!canLose)return dp[m]*choose(f,m);
    return dp.reduce((s,v,i)=>s+v*choose(f,i),0);
  }
  // Dominated partial placements are omitted only when adding a card cannot
  // remove any existing stars, adjacency edge or active special-cell coverage.
  function exactCards(g){
    const a=blank(),free=g.free,ids=idsSorted;
    for(const v of uniqueVariants){
      const roles=g.roles.map((_,i)=>g.roles[v.indexOf(i)]);
      const ctx=memo(roles),used=new Uint8Array(count);
      function walk(j,num){
        if(j===free.length||num===count){
          consider(score(ctx,a),roles,g.m,a);if(!(tries%8192))notify(-1);return
        }
        const q=free[j];let previous=-1;
        for(const id of ids)if(!used[id]){
          const card=c.bag[id],key=card.id*16+card.star;
          if(key===previous)continue;previous=key;
          used[id]=1;a[q]=id;walk(j+1,num+1);used[id]=0;
        }
        a[q]=-1;if(canLose||free.length-j>count-num)walk(j+1,num);
      }
      walk(0,0);
    }
  }
  // When roles consume most of the budget, placing 2x2 footprints before
  // enumerating the remaining open squares saves orders of magnitude.
  const roleWays=footprints.reduce((n,g)=>n+(g.missing>k?0:choose(closed.length-g.missing,k-g.missing)),0);
  function visitRoles(){
    let checked=0;
    for(const g of footprints){
      if(g.missing>k)break;
      const spare=closed.filter(q=>!has(g.m,q));
      function take(start,left,m){
        if(!left){
          if(connected(m)){record(g.roles,m);seen++;if(prove&&!c.space){for(const item of pool)exactCards(item);pool=[]}}
          if(!(++checked%128))notify(prove?-1:10+Math.round(22*checked/roleWays));return;
        }
        for(let z=start;z<=spare.length-left;z++)take(z+1,left-1,m+bit[spare[z]]);
      }
      take(0,k-g.missing,g.m);
    }
  }
  const useRoles=roleWays<=(prove?4000000:maxGeom);
  if(prove){
    stage='穷举连通区域与所有摆法';let total=0;
    if(useRoles)visitRoles();
    else enumerate(m=>{
      scan(m);if(!c.space){for(const g of pool)exactCards(g);pool=[]}
      total++;if(total%32===0)notify(-1);
    });
  }else{
    if(useRoles){stage='核对机体与解锁格';visitRoles()}
    else{
      buildShapes();stage='核对机体位置';
      if(exhaustive){
        for(let z=0;z<shapes.length;z++){
          scan(shapes[z]);if(z%128===0)notify(10+Math.round(22*z/shapes.length));
          if(geomCount>(deep?340000:85000)&&z+1<shapes.length){exhaustive=false;break}
        }
      }
    }
    if(!exhaustive)sample();
    if(!c.space){
      const ways=assignmentCount(unlocked-4*required);
      if(exhaustive&&ways*pool.length*uniqueVariants.length<=(deep?1500000:225000)){
        stage='逐一核对卡片与空位';
        for(let j=0;j<pool.length;j++){exactCards(pool[j]);if(j%128===0)notify(32+Math.floor(66*j/pool.length))}
      }else{
        exhaustive=false;stage='优化卡片联动与位置';
        const loops=c.workshop?(deep?63000:17500):(deep?250000:46000);
        const deckPriority=idsSorted;
        const robust=pool.slice().sort((a,b)=>(b.proxy+b.jitter)-(a.proxy+a.jitter));
        const candidates=[],rounds=Math.min(deep?740:190,Math.max(26,pool.length*5));
        function init(g,j){
          let roles=j===0?g.roles.slice():shuffle(g.roles.slice()),ctx=memo(roles);
          let options=g.free.map(q=>[q,ctx.props[q].geo+ctx.props[q].n*20+rand()*(j%3?90:400)]).sort((a,b)=>b[1]-a[1]);
          const ids=deckPriority.slice();if(j%3)shuffle(ids);
          let a=blank();for(let h=0;h<Math.min(ids.length,options.length);h++)a[options[h][0]]=ids[h];
          let res=score(ctx,a);consider(res,roles,g.m,a);return {g,roles,a,res};
        }
        function improve(start,nsteps,temp){
          let {g,roles,a,res}=start,ctx=memo(roles);
          let local={g,roles,a:a.slice(),res},m=g.m,free=g.free.slice();
          const inUse=new Int16Array(count);
          function mark(){inUse.fill(-1);for(let q of free)if(a[q]>=0)inUse[a[q]]=q}mark();
          for(let it=0;it<nsteps;it++){
            const t=it/nsteps,heat=.045+temp*(1-t)*(1-t),dice=rand();
            let nextRoles=roles,next=ctx,nm=m,from=-1,to=-1,old=-1,before=-1,idx=-1,newFree=free;
            if(dice<.08&&roles.length>1){
              nextRoles=roles.slice();let j=Math.floor(rand()*roles.length),h=(j+1+Math.floor(rand()*(roles.length-1)))%roles.length;
              [nextRoles[j],nextRoles[h]]=[nextRoles[h],nextRoles[j]];next=memo(nextRoles);
            }else if(dice<.125&&free.length){
              // Translate one 2x2 unit inside the chosen shape. Cards in the way
              // move into the vacated edge. Undo without sharing mutable arrays.
              const j=Math.floor(rand()*roles.length),p=roles[j],q=pick(adj[p]);
              if(!anchors.includes(q))continue;
              const incoming=blocks[q].filter(h=>ctx.occ[h]!==j),outgoing=blocks[p].filter(h=>!blocks[q].includes(h));
              if(incoming.some(h=>!has(m,h)||ctx.occ[h]>=0))continue;
              nextRoles=roles.slice();nextRoles[j]=q;next=memo(nextRoles);
              const tempSlots=a.slice();newFree=free.slice();
              for(let h=0;h<incoming.length;h++){
                const z=incoming[h],w=outgoing[h];tempSlots[w]=a[z];tempSlots[z]=-1;newFree[newFree.indexOf(z)]=w;
              }
              const moved=score(next,tempSlots);
              consider(moved,nextRoles,m,tempSlots);
              if(moved.rank>local.res.rank)local={g:{m,free:newFree,roles:nextRoles},roles:nextRoles,a:tempSlots.slice(),res:moved};
              if(moved.rank>=res.rank||rand()<Math.exp((moved.energy-res.energy)/heat)){
                a=tempSlots;roles=nextRoles;ctx=next;free=newFree;res=moved;mark();
              }
              continue;
            }else if(dice<.20&&k>0&&unlocked<36&&free.length){
              from=pick(free);if(has(c.origin,from))continue;
              const f=frontier(m-bit[from]);to=pick(f);if(to===undefined||to===from)continue;
              nm=m-bit[from]+bit[to];if(!connected(nm))continue;
              newFree=free.slice();newFree[newFree.indexOf(from)]=to;old=a[from];before=a[to];a[to]=old;a[from]=-1;
            }else if(free.length&&count){
              from=pick(free);old=a[from];
              if(dice<.6){
                to=pick(free);before=a[to];if(old===before)continue;a[from]=before;a[to]=old;
              }else if(canLose&&dice<.635&&old>=0){a[from]=-1}
              else{
                idx=pick(allIds);to=inUse[idx];if(to===from)continue;
                if(to>=0){before=a[to];a[to]=old}a[from]=idx;
              }
            }else break;
            const nextRes=score(next,a);
            consider(nextRes,nextRoles,nm,a);
            if(nextRes.rank>local.res.rank)local={g:{m:nm,free:newFree,roles:nextRoles},roles:nextRoles,a:a.slice(),res:nextRes};
            if(nextRes.rank>=res.rank||rand()<Math.exp((nextRes.energy-res.energy)/heat)){
              roles=nextRoles;ctx=next;m=nm;free=newFree;res=nextRes;mark();
            }else{if(from>=0)a[from]=old;if(to>=0)a[to]=before}
          }
          return local;
        }
        if(!pool.length)throw Error('没有找到可用区域，请检查已开格。');
        for(let j=0;j<rounds;j++){
          const g=j%5===4?pick(pool):robust[Math.floor((j/rounds)**2*Math.min(robust.length-1,rounds*1.5))];
          candidates.push(improve(init(g,j),Math.floor(loops*.39/rounds),4));
          if(j%12===0)notify(33+Math.round(26*j/rounds));
        }
        candidates.sort((a,b)=>b.res.rank-a.res.rank);
        const rounds2=deep?80:28;
        for(let j=0;j<rounds2;j++){
          const start=candidates[j%Math.min(candidates.length,Math.ceil(rounds2*.7))];
          let x=improve({...start,a:start.a.slice()},Math.floor(loops*.61/rounds2),j%3===0?1.2:3.6);
          if(x.res.rank>start.res.rank)candidates[j%Math.min(candidates.length,Math.ceil(rounds2*.7))]=x;
          notify(60+Math.round(39*j/rounds2));
        }
      }
    }
  }
  for(const plan of best)plan.route=route(c,plan);
  return {best,exact:exhaustive,tries,seen,maxR,geomCount,minUnlock,minExtra:0,goal:c.goal,requested:required};
}

const categories=['破招','格挡','会心','闪避'],colMap=[-1,1,3,2,0],weight=[45,10,15,15,15];
function rating(metrics,reference){
 return weight.map((w,i)=>reference[i]?Math.floor((metrics[i]*w*10000+Math.floor(reference[i]/2))/reference[i]):0)
}
function assignment(c,ids){
 const units=ids.map(i=>c.units[i]);
 return {...c,units,count:ids.length,workshop:true,team:c.senseMode==='active'?units.reduce((s,u)=>s+u.p,0):c.team}
}
function panel(ctx,slots,used,stars,full){
 const {c,props}=ctx,U=c.units,n=U.length;
 const hits=new Int16Array(4*n),buff=new Float64Array(n*2);
 let act=0,missing=0,error=0;
 const flags=full?[]:null;
 for(const q of used){
  const id=slots[q],d=c.bag[id],bits=props[q].bits;
  if(d.feature&&c.sp[q]&&(bits||d.id===93303||c.traitRule==='cover')){
   if(full)flags.push(q);
   if(!act)act=new Set();act.add(d.id);
  }
  for(let j=0;j<n;j++)if(bits&(1<<j)){
    hits[j*4+colMap[d.tag]]++;buff[j*2]+=d.atk||0;buff[j*2+1]+=d.hp||0
  }
 }
 if(c.required)for(const id of c.required)if(!act||!act.has(id))missing++;
 const peaks=[0,0,0,0],people=full?[]:null;
 let attack=0,pressure=0;
 const bonus=stars*(c.kind===4&&n===1?2:1),hp=15*bonus+(c.kind===5&&stars>=100?3*stars:0);
 for(let i=0;i<n;i++){
  const unit=U[i],base=unit.base||[0,0,0,0],demand=unit.highest?categories.indexOf(unit.highest):-1;
  const v=full?[]:null;
  let target=-1,other=-1;
  for(let t=0;t<4;t++){
   const value=base[t]+hits[i*4+t]*stars;
   if(value>peaks[t])peaks[t]=value;
   if(full)v.push(value);
   if(t===demand)target=value;else if(value>other)other=value
  }
  if(demand>=0&&other>=target)error+=1+Math.min(1,(other-target)/Math.max(1,stars));
  const a=(unit.attack??40)*(1000+buff[2*i])+bonus*1000,h=(unit.pressure??400)*(1000+buff[2*i+1])+hp*1000;
  if(full)people.push({values:v,attack:a/1000,pressure:h/1000,atk:buff[2*i]/10,hp:buff[2*i+1]/10});
  attack+=a;pressure+=h
 }
 const min=Math.min(...peaks),sum=peaks[0]+peaks[1]+peaks[2]+peaks[3];
 return {metrics:[sum-min,min,Math.floor(attack/n),Math.floor(pressure/n),act?act.size:0],sum,top3:sum-min,min,peaks,people,active:flags,violation:error+missing*2,valid:!missing&&!error}
}
function evaluated(ctx,slots,used,r,full){
 const c=ctx.c,d=panel(ctx,slots,used,r.stars,full);
 let rank=r.rank,energy=r.energy;
 if(c.goal==='mix'){
  const ref=c.reference||d.metrics;
  const parts=rating(d.metrics,ref);let gap=0,points=0;
  for(let j=0;j<5;j++){points+=parts[j];if(c.floors)gap+=Math.max(0,Math.round(c.floors[j]*10000)-parts[j])}
  rank=points-gap*3;energy=rank/10000+r.stars*.002;
  if(full){d.parts=parts;d.points=points;d.gap=gap}
 }else if(['sum','min','top3','stars'].includes(c.goal)){
  const value=c.goal==='stars'?r.stars:d[c.goal];
  rank=value*10000+r.stars;energy=value/Math.max(1,c.goal==='min'?1:4)+r.stars*.05
 }
 if(!d.valid){rank=-1e12-d.violation*1e9+energy;energy-=d.violation*130}
 return {...r,...d,rank,energy}
}
function choices(c,n){
 const ids=c.units.map((_,i)=>i);
 if(n<1||n>c.maxRoles||n>ids.length)return [];
 if(c.pick==='order')return [ids.slice(0,n)];
 let out=[];
 for(let z=1;z<1<<ids.length;z++){
   const combo=ids.filter(i=>z&(1<<i));
   if(combo.length===n&&ids.every(i=>!c.units[i].must||combo.includes(i)))out.push(combo)
 }
 return out
}
function matchRank(c,r){
 if(c.goal==='mix')return r.points;
 if(c.goal==='stars')return r.stars;
 if(c.goal==='power')return r.power;
 if(c.goal==='link')return r.links;
 if(['top3','min','sum'].includes(c.goal))return r[c.goal];
 return r.rank
}
function crew(c,n,progress=()=>{}){
 const sets=choices(c,n),mix=c.goal==='mix',reference=[0,0,0,0,0],front=[];
 let tries=0,seen=0,exact=true,minUnlock=null,reason='',clipped=false,total=0,round=0;
 const start=Date.now(),timed=c.depth===1&&c.seconds>0;
 if(!sets.length)return {n,front,reference,exact:true,tries,reason:n>c.maxRoles?'芯盒人数上限为 '+c.maxRoles+' 人。':n>c.units.length?'候选机体不足，请先添加。':'必上机体多于指定的出战人数。'};
 let busy=0;
 function run(ids){
  const team=assignment(c,ids),cc=mk(team);
  if(round)team.seed=(c.seed||20261227)+round*193;
  team.reference=reference;
  team.collect=(r,roles,m,slots)=>{
    if(!cc.space&&!r.valid)return;
    const mt=r.metrics||[0,0,0,0,0],stars=r.stars||0;
    if(mix)for(let j=0;j<5;j++)if(mt[j]>reference[j])reference[j]=mt[j];
    const code=mix?0:cc.space?r.rank:matchRank(c,r);
    if(!mix&&front.length>=4&&code<front.at(-1).code)return;
    let duplicates=0;
    if(mix){
     for(let j=front.length-1;j>=0;j--){
      const b=front[j],a=b.metrics;
      if(a[0]>=mt[0]&&a[1]>=mt[1]&&a[2]>=mt[2]&&a[3]>=mt[3]&&a[4]>=mt[4]&&b.stars>=stars){
       if(b.stars>stars)return;
       if(a[0]===mt[0]&&a[1]===mt[1]&&a[2]===mt[2]&&a[3]===mt[3]&&a[4]===mt[4])duplicates++;
       else if(!b.cost)return
      }
     }
    }
    if(!mix&&front.length>=4&&code===front.at(-1).code&&stars<front.at(-1).stars)return;
    const raw={ids,geo:r.geo,roles:roles.slice(),slots:slots.slice(),open:ALL.filter(q=>has(m,q)),stars,code,metrics:mt};
    raw.route=route(cc,raw);
    let needed=raw.route;
    if(raw.route.length&&raw.route.some(q=>slots[q]<0&&!roles.some(pos=>blocks[pos].includes(q))))needed=explain(team,raw,true).recommended;
    raw.cost=needed.length;raw.route=needed;
    raw.open=[...c.open,...needed].sort((a,b)=>a-b);
    raw.key=ids.join('.')+'|'+roles.join('.')+'|'+raw.slots.join('.');
    if(mix){
      for(let i=front.length-1;i>=0;i--){
       const b=front[i],a=b.metrics;
       if(b.stars>=stars&&b.cost<=raw.cost&&a.every((x,j)=>x>=mt[j])){
         if(b.key===raw.key||b.stars>stars||b.cost<raw.cost||a.some((x,j)=>x>mt[j])||duplicates>=2)return
       }
      }
      for(let i=front.length-1;i>=0;i--){
       const b=front[i],a=b.metrics;
       if(stars>=b.stars&&raw.cost<=b.cost&&a.every((x,j)=>x<=mt[j])&&(stars>b.stars||raw.cost<b.cost||a.some((x,j)=>x<mt[j])))front.splice(i,1)
      }
      front.push(raw);
      if(front.length>600&&c.depth!==2){
        for(const v of front)v.temp=rating(v.metrics,reference).reduce((a,b)=>a+b,0);
        front.sort((x,y)=>y.temp-x.temp||y.stars-x.stars||x.cost-y.cost);front.length=360;clipped=true
      }
    }else{
      const same=front.findIndex(b=>b.key===raw.key);
      if(same>=0){if(front[same].cost<=raw.cost)return;front.splice(same,1)}
      front.push(raw);front.sort((a,b)=>b.code-a.code||b.stars-a.stars||a.cost-b.cost);
      if(front.length>4)front.pop()
    }
  };
  if(!round&&!cc.space&&c.baseline&&ids.length===c.baseline.roles.length&&ids.every((id,i)=>id===i)){
    const b=c.baseline,v=inspect(team,b);team.collect(v,b.roles,mask(b.open),b.slots)
  }
  const r=solve(team,p=>{
    if(Date.now()-busy>180){busy=Date.now();progress({tries:tries+p.tries,stage:n+' 人 · '+p.stage,round})}
  });
  tries+=r.tries;seen+=r.seen;exact=exact&&r.exact;
  if(r.reason)reason=r.reason;
  if(r.minUnlock!=null)minUnlock=r.minUnlock;
 }
 do{
  for(const ids of sets)run(ids);
  round++;total=Date.now()-start;
  if(timed&&!exact&&total<c.seconds*1000)progress({stage:'继续优化 '+n+' 人方案',tries,partial:{n,exact:false,front,reference,tries,seen,minUnlock,reason,round}})
 }while(timed&&!exact&&total<c.seconds*1000);
 return {n,front,reference,tries,seen,exact:exact&&!clipped,minUnlock,reason,round,combos:sets.length}
}
function compareGroups(c,groups){
 const res={},ref=[0,0,0,0,0],mix=c.goal==='mix';
 const all=Object.values(groups),finished=all.length===Math.min(c.maxRoles,c.units.length);
 for(const g of all)for(let i=0;i<5;i++)ref[i]=Math.max(ref[i],g.reference[i]);
 for(const g of all){
   const best=[],exact=g.exact&&(!mix||finished&&all.every(z=>z.exact));
   for(const b of g.front){
    const parts=mix?rating(b.metrics,ref):null;
    if(mix&&parts.some((x,i)=>x<Math.round((c.floors?.[i]||0)*10000)))continue;
    const value=mix?parts.reduce((a,b)=>a+b,0):b.code;
    best.push({...b,parts,value,rank:value})
   }
   best.sort((a,b)=>b.value-a.value||b.stars-a.stars||a.cost-b.cost);
   const reason=g.reason||(!best.length?(g.front.length?'分项最低分未达到，请降低限制或继续搜索。':(exact?'没有满足技能或必激活要求的摆法。':'搜索暂未找到满足技能或必激活要求的摆法。')):'');
   res[g.n]={best:best.slice(0,3),reference:ref,tries:g.tries,exact,reason,minUnlock:g.minUnlock,minExtra:Math.max(0,(g.minUnlock||0)-c.k),combos:g.combos}
 }
 const order=all.map(g=>g.n).filter(n=>res[n].best.length).sort((i,j)=>{const a=res[i].best[0],b=res[j].best[0];return b.value-a.value||b.stars-a.stars||a.cost-b.cost||i-j});
 return {results:res,preferred:order[0]||0,reference:ref}
}

return {solve,inspect,manual,explain,context,score,mk,adj,blocks,frontier,route,crew,compareGroups,assignment,rating,weight,choices};
}
if(typeof module!=='undefined')module.exports=coreBox;
