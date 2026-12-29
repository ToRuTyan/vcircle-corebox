// An unused card is a particular copy in S.deck. Only the placement changes.
function copyName(i){
 const [id,lv]=S.deck[i];
 return card(id).name+' Lv.'+lv
}
function unusedCardsUI(indices){
 return `<section id="unusedCards"><h3>${icon('bag',16)}未放入 · ${indices.length} 张<small id="swapStatus"></small></h3>`+
 indices.map(i=>{
  const [id,lv]=S.deck[i],d=card(id),picked=swapPick?.i===i;
  return `<div class="swapRow q${d.rarity} t${d.tag}">
    <button class="swap" data-a="swap-${i}" aria-pressed="${picked}" ${view.used.length?'':'disabled'}>
     ${cardArt(d,22)}<strong>${esc(d.name)}</strong><em class="betterSwap" data-offer="${i}" hidden></em><small>Lv.${lv}</small><span>${picked?'已选':'换入'}</span>
    </button>${btn('compareSwap-'+i,'比较','flat compareSwap','比较'+copyName(i)+'的替换收益')}</div>`
 }).join('')+'</section>'
}
function offerGain(a,b){
 if(a.value!==b.value){
  const diff=a.value-b.value;
  if(activeGoal()==='mix')return '+'+Number((diff/10000).toFixed(diff<100?4:2))+' 分';
  return signed(diff)+(activeGoal()==='stars'?'★':'')
 }
 return a.stars>b.stars?signed(a.stars-b.stars)+'★':'省 '+(b.route.length-a.route.length)+' 格'
}
function paintSwapHints(failed=false,only){
 const status=$('#swapStatus');if(!status)return;
 const b=plan(),total=swapHints.size;
 status.textContent=swapWorker?'正在自动重排…':swapPick?'选择要换下的卡':!view.used.length?'当前无上阵卡位':
  failed?'比较中断，请重新选择方案':hintWorker?'正在比较换卡收益…':total?total+' 张更优 · 点比较查看':'换入后自动重排';
 const jump=$('.toUnused');
 if(jump)jump.classList.toggle('hasOffer',!!total);
 for(const {q,i,plan:a} of swapHints.values()){
  if(only!=null&&only!==i)continue;
  const badge=$('[data-offer="'+i+'"]');if(!badge)continue;
  badge.hidden=false;badge.textContent='更优';
  const row=badge.closest('.swapRow');
  row.classList.add('hasOffer');
  row.querySelector('.swap').title='建议换下 '+cell(q)+' '+copyName(b.slots[q])+'，重排后'+offerGain(a,b)+'。点击「比较」查看方案';
 }
}
function swapDelta(out){
 if(!out.plan)return '<span class="swapDiff blocked">试排</span>';
 const delta=out.plan.stars-view.stars;
 return `<span class="swapDiff ${delta<0?'loss':delta>0?'gain':''}">${delta?signed(delta):'±0'}★</span>`
}
function swapTargetText(q,out){
 return cell(q)+' · '+copyName(plan().slots[q])+'　'+(out.error?'原位受限，点击尝试重排':'换为'+copyName(swapPick.i)+'，原位总星 '+view.stars+' → '+out.plan.stars)
}
function swapTargetRow(q,d,lv){
 const out=swapPick.targets.get(q);
 return btn('replace-'+q,`<span class="pos">${cell(q)}</span>${cardArt(d,21)}<strong>${esc(d.name)}</strong><small>Lv.${lv}</small>${swapDelta(out)}`,
  'placed swapTarget t'+d.tag+' q'+d.rarity+(out.error?' restricted':''),'列表换卡 '+swapTargetText(q,out))
}
// Keep the selected or returned copy visible as the detailed rows change height.
// Scrolling just the report leaves the board in view on narrow screens.
function revealUnused(i){
 const area=$('#report'),button=$('#unusedCards [data-a="swap-'+i+'"]');
 if(!button)return;
 const bounds=area.getBoundingClientRect(),row=button.getBoundingClientRect();
 if(row.bottom>bounds.bottom-12)area.scrollTop+=row.bottom-bounds.bottom+12;
 else if(row.top<bounds.top+6)area.scrollTop+=row.top-bounds.top-6;
 return button
}
function markSwapTargets(){
 const {i,targets}=swapPick,[id,lv]=S.deck[i],d=card(id);
 const offer=swapHints.get(i),msg=swapWorker?'正在自动重排…':offer?'建议换下 '+cell(offer.q)+' · '+offerGain(offer.plan,plan()):'点击上阵卡替换';
 $('#modebar').innerHTML=`<div class="swapBar q${d.rarity}" role="status">${cardArt(d,22)}<strong>${esc(d.name)}</strong><small>Lv.${lv}</small><span>${msg}</span></div>`+btn('cancelSwap',swapWorker?'取消重排':'取消换卡','flat stopSwap');
 $('#legend').innerHTML='<span class="swapKey">卡面显示原位星数变化</span><span>换入后自动重排</span>';
 for(const el of $$('#boardWrap [data-pos]')){
  const q=+el.dataset.pos,out=targets.get(q);
  if(!out||swapWorker){el.disabled=true;continue}
  el.classList.add('swapTarget');
  if(q===offer?.q)el.classList.add('suggested');
  if(out.error)el.classList.add('restricted');
  el.dataset.a='replace-'+q;
  el.title=swapTargetText(q,out);
  el.setAttribute('aria-label',el.title);
  el.querySelector('.starMini').innerHTML=swapDelta(out)
 }
}
function chooseSwap(i){
 if(swapWorker)return toast('正在自动重排，可先取消重排');
 if(swapPick?.i===i)return cancelSwap();
 const b=plan();
 if(!b||spaceMode()||!S.deck[i]||b.slots.includes(i))return;
 if(Object.keys(jobs).length)return toast('计算完成或停止后可换卡');
 if(!view.used.length)return toast('当前方案没有上阵的心得卡');
 const c=swapConfig(b);
 const targets=new Map(view.used.map(q=>[q,replacePlacement(E,c,b,i,q)]));
 const first=swapHints.get(i)?.q??view.used.find(q=>targets.get(q).plan)??view.used[0];
 swapPick={i,b,targets};mode='plan';squelchClick=0;
 boardUI();reportUI();revealUnused(i);
 const target=$('#boardWrap [data-pos="'+first+'"]');
 target?.focus({preventScroll:true});
 $('#boardWrap').closest('.center').scrollIntoView({block:'nearest'})
}
function cancelSwap(){
 if(!swapPick)return;
 const i=swapPick.i;
 swapWorker?.terminate();swapWorker=null;
 swapPick=null;boardUI();reportUI();
 revealUnused(i)?.focus({preventScroll:true})
}
function placeSwap(q){
 if(swapWorker||!swapPick||swapPick.b!==plan())return;
 const {b,i,targets}=swapPick,out=targets.get(q);
 if(!out)return;
 const slots=b.slots.slice();slots[q]=i;
 const offer=swapHints.get(i);
 const seed=offer?.q===q?offer.plan:out.plan||{...b,slots,manual:true};
 runSwap(seed,0,b.slots[q])
}
function applySwapHint(i){
 const offer=swapHints.get(i);closeDlg();
 if(!offer||swapWorker)return;
 if(swapPick?.i!==i)chooseSwap(i);
 if(swapPick?.i===i)placeSwap(offer.q)
}
function refineSwap(depth){
 const b=plan();
 if(b.reflow.exact)return toast('换入后的卡组已完成穷举');
 swapPick={b,i:b.reflow.i,targets:new Map()};mode='plan';
 runSwap(b,depth,null)
}
function runSwap(seed,depth,previous){
 const {b,i}=swapPick,c=swapConfig(b),w=swapWorker=newSwapWorker();
 if(depth===1)c.seed=20261227+(++attempt)*311;
 boardUI();reportUI();
 function fail(message){
  if(swapWorker!==w)return;
  cancelSwap();toast(message)
 }
 w.onerror=()=>fail('重排中断，已保留原方案');
 w.onmessage=({data})=>{
  if(swapWorker!==w||plan()!==b)return;
  if(data.tries!=null){
   const status=$('.swapBar span:last-child');if(status)status.textContent='正在重排 · '+fmt(data.tries);
   return
  }
  if(data.error)return fail('重排失败，已保留原方案');
  const {plan:a,exact}=data.result;
  if(!a)return fail((exact?'换入后没有满足要求的摆法':'暂未找到满足要求的摆法')+'，已保留原方案');
  const pos=a.slots.indexOf(i);
  if(pos<0||a.slots.includes(previous)||!a.valid||a.gap)return fail('重排无效，已保留原方案');
  a.reflow={i,exact};
  if(!commitManual(b,{plan:a}))return;
  if(previous!=null)revealUnused(previous)?.classList.add('returned');
  $('#boardWrap [data-pos="'+pos+'"]')?.focus({preventScroll:true});
  toast(`${copyName(i)} 已排至 ${cell(pos)}${previous==null?'':'，'+copyName(previous)+' 已退回「未放入」'}　${scoreLabel(b)} → ${scoreLabel(a)}`)
 };
 w.postMessage({c,b:seed,depth,incoming:i})
}
document.addEventListener('keydown',e=>{
 if(swapPick&&e.key==='Escape'&&!$('#modal').open){e.preventDefault();cancelSwap()}
});
