const val=k=>$(`[data-f="${k}"]`).value;
function dlg(title,html,buttons=btn('dismiss','关闭','accent')){
 $('#modalHead').innerHTML=`<h2>${esc(title)}</h2><div class="grow"></div>${btn('dismiss',icon('close'),'flat','关闭窗口')}`;
 $('#modalBody').innerHTML=html;$('#modalFoot').innerHTML=buttons;
 if(!$('#modal').open)$('#modal').showModal();$('#modalBody').scrollTop=0;
}
const closeDlg=()=>$('#modal').close(),cancelBtn=()=>btn('dismiss','取消');
function rules(){const p=preset();dlg(p.name+' · 芯盒特性',`<p>${modes[p.mode]} · 最多 ${p.max} 人 · 初始 ${p.open.length} 格 · ${p.special.length} 个特性格</p>`+p.features.map(x=>`<h3>${esc(x.name)}</h3><p class="cyan">${esc(x.condition||'常驻')}</p><p class="pre">${esc(x.desc)}</p>`).join('')+`<p class="tip">战斗效果需满足对应条件，配卡收益按当前排序目标计算。</p>`)}
function budgetSettings(){
 const a=money(),p=preset();
 return `<label class="pair">按团队感知估算开格数（${a.left} 格）${mark('linkSense',S.auto)}</label>
 <details><summary>开格与感知门槛</summary><p>团队感知 ${S.team}，在「${p.name}」已达到 ${a.earned} 档。初始 ${p.open.length} 格，已额外开 ${a.spent} 格，预计还能开 ${a.left} 格。</p>
 <p class="tip">在「候选机体」中修改团队感知。如有赠送次数，请直接填写顶部的「拥有开格数」，手动填写会关闭感知联动。</p><div class="thresholds">${p.threshold.slice(0,36-p.open.length).map((t,i)=>`<span class="${i<a.earned?'met':''}">第 ${i+1} 格 <b>${t}</b></span>`).join('')}</div></details>`
}
async function copyPlan(){
 const b=plan();if(!b)return;
 let text=[preset().name+' · '+S.count+' 人 · '+(spaceMode()?view.geo+' 分':view.stars+'★')+' · '+goals[activeGoal()]+' '+scoreLabel(b)+' · '+(b.manual?'手动调整':index?'方案 '+(index+1):result.exact?'穷举最优':'搜索最佳'),
 '建议解锁　'+(b.route.map(cell).join(' → ')||'无'),...b.roles.map((q,i)=>liveUnits(b)[i].name+'　'+range(q)),...view.used.map(q=>cell(q)+'　'+(spaceMode()?'通用卡位':labelOf(b,q).name+' Lv.'+S.deck[b.slots[q]][1]+'　'+view.vals[q]+'★'))].join('\n');
 try{await navigator.clipboard.writeText(text);toast('已复制位置清单')}catch{dlg('位置清单',`<textarea readonly rows="14">${esc(text)}</textarea>`)}
}
function action(key){
 if(key==='arena'){openArena();return}
 let [a,x,y]=key.split('-'),n=Number(x),p=preset(),b=plan();
 if(editing&&!['editCell','done','cancel','open','special','resetBoard','full','dismiss'].includes(a)){toast('请先完成或取消棋盘编辑');return}
 if(crewAction(a,n))return;
 switch(a){
 case 'scanCards':cardImport.open();break;
 case 'dismiss':closeDlg();break;
 case 'library':case 'bag':owned=a==='bag';catalogue();$('#cards').scrollTop=0;break;
 case 'filter':tag=n;catalogue();$('#cards').scrollTop=0;break;
 case 'planSpace':S.goal='space';change();break;
 case 'pickCard':owned=false;tag=quality=0;$('#query').value=search='';catalogue();$('#cards').scrollTop=0;$('#query').focus();break;
 case 'clearfilter':if(owned&&!S.deck.length)owned=false;search=$('#query').value='';quality=tag=0;catalogue();break;
 case 'add':{const d=DB.cards[n],lv=levels[d.id]||1;S.deck.push([d.id,lv]);if(S.goal==='space'&&S.deck.length===1)S.goal='mix';change('已添加 '+d.name+' Lv.'+lv,true);break}
 case 'remove':S.deck.splice(n,1);change('',true);break;
 case 'clear':undo=clone(S);S.deck=[];change('背包已清空，可撤回',true);break;
 case 'undo':if(undo){const u=undo;loadState(u);undo=null;catalogue()}break;
 case 'card':cardDetail(DB.cards[n].id,+y);break;
 case 'count':if(n<=countCap()){clearArrangement();S.chooseCount=false;S.count=n;index=0;save();renderSolution();$('#report').scrollTop=0}break;
 case 'alt':clearArrangement();index=n;renderSolution();break;
 case 'plan':case 'route':mode=a;boardUI();break;
 case 'inc':case 'dec':S.auto=false;S.k=int(S.k+(a==='inc'?1:-1),0,36-S.open.length);change();break;
 case 'need':S.auto=false;S.k=result.minUnlock;change();break;
 case 'info':{
  if(b&&view.occ[n]>=0){const i=view.occ[n];dlg('角色属性',roleSheet(i,true),btn('units','修改队伍')+btn('dismiss','关闭','accent'))}
  else if(b&&b.slots[n]>=0&&!spaceMode())cardDetail(...S.deck[b.slots[n]],n);
  else dlg(cell(n)+' · '+(S.special.includes(n)?'特性格':'普通格'),`<p>${b?.route.includes(n)?'第 '+(b.route.indexOf(n)+1)+' 步解锁，'+why(n):S.open.includes(n)?'已解锁':'当前未解锁'}。</p><p>${b?'相邻选手　'+(neighbours(n)||'无'):''}</p>`,btn('edit','编辑棋盘')+btn('dismiss','关闭','accent'));break}
 case 'swap':chooseSwap(n);break;
 case 'applySwap':applySwapHint(n);break;
 case 'compareSwap':compareSwap(n);break;
 case 'replace':placeSwap(n);break;
 case 'cancelSwap':cancelSwap();break;
 case 'unused':$('#unusedCards h3')?.scrollIntoView({block:'start'});$('#unusedCards .swap')?.focus({preventScroll:true});break;
 case 'math':math();break;
 case 'edit':closeDlg();draft={open:S.open.slice(),special:S.special.slice()};editing='open';renderSolution();break;
 case 'open':case 'special':editing=a;boardUI();break;
 case 'editCell':{const v=draft[editing];if(v.includes(n))v.splice(v.indexOf(n),1);else v.push(n);v.sort((a,b)=>a-b);boardUI();break}
 case 'undoMove':manualPlan=moveStack.pop()||null;renderSolution();break;
 case 'restorePlan':clearArrangement();renderSolution();break;
 case 'resetNow':undo=clone(S);S.open=p.open.slice();S.special=p.special.slice();mode='plan';change('已恢复初始棋盘，保留背包和机体，左下可撤回',true);break;
 case 'resetBoard':draft={open:p.open.slice(),special:p.special.slice()};boardUI();break;
 case 'full':draft.open=ALL.slice();boardUI();break;
 case 'cancel':editing='';renderSolution();break;
 case 'done':if(!draft.open.length){toast('请至少保留一个已开格');break}Object.assign(S,draft);editing='';change();break;
 case 'rules':rules();break;
 case 'retry':recalc();break;
 case 'deep':case 'prove':launch(a==='prove'?2:1);break;
 case 'stop':cancelWork();break;
 case 'copy':copyPlan();break;
 case 'png':exportImage();break;
 }
}
document.addEventListener('click',e=>{const button=e.target.closest('[data-a]');if(button&&!button.disabled)action(button.dataset.a)});
$('#query').oninput=e=>{search=e.target.value.trim();drawCards();$('#cards').scrollTop=0};
document.addEventListener('change',e=>{
 const el=e.target;if(!el.dataset.f)return;const [f,key]=el.dataset.f.split('-'),n=+key,v=el.value;
 if(editing){setupUI();catalogue();return}
 switch(f){
  case 'mode':showGoal();break;
  case 'pick':updatePin();break;
  case 'scanTarget':$('[data-f="scanName"]').value=crewDraft.units[+v]?.name||'';break;
  case 'board':{undo=clone(S);const p=DB.presets[+v];S.board=p.id;S.open=p.open.slice();S.special=p.special.slice();S.count=Math.min(p.max,S.count);mode='plan';change('已换为该芯盒的初始布局',true);break}
  case 'k':S.auto=false;S.k=int(v,0,36-S.open.length);change();break;
  case 'goal':S.goal=v;change();break;
  case 'quality':quality=+v;drawCards();$('#cards').scrollTop=0;break;
  case 'level':levels[DB.cards[n].id]=+v;el.closest('.cardRow').querySelectorAll('[data-a^="card-"]').forEach(b=>b.dataset.a=`card-${n}-${v}`);break;
  case 'ownedLv':S.deck[n][1]=+v;change('',true);break;
 }
});
function showHighlight(e){
 const el=e.target.closest('[data-a^="info-"],[data-a^="replace-"]');if(!el||!plan())return;let q=+el.dataset.a.split('-')[1];
 if(mode==='plan'&&view.occ[q]>=0)q=plan().roles[view.occ[q]];
 $(`[data-pos="${q}"]`)?.classList.toggle('hi',e.type==='mouseover')
}
$('#report').addEventListener('mouseover',showHighlight);$('#report').addEventListener('mouseout',showHighlight);
let saved=null;try{const v=localStorage.getItem(storeKey);if(v)saved=restoreLocal(JSON.parse(v))}catch{}
loadState(saved||DB.initial);undo=null;catalogue();
function initFollowPrompt(){
 const dialog=$('#followPrompt'),key='vbox_hide_mizuki_reminder_v1';
 try{if(localStorage.getItem(key)==='1')return}catch{}
 $('#neverRemind').addEventListener('click',()=>{
   dialog.close();
   try{localStorage.setItem(key,'1')}catch{toast('浏览器禁止本地存储，本次已关闭提醒')}
 });
 $('#visitMizuki').addEventListener('click',()=>dialog.close());
 dialog.showModal()
}
function startupPromptOpen(){
 return $('#releasePrompt').open||$('#followPrompt').open
}
function initStartupPrompts(){
 const dialog=$('#releasePrompt'),follow=$('#followPrompt'),log=DB.release;
 // 只有日志本身变更才提示，普通重新打包和配卡存档变化均不影响已读状态。
 const key='vbox_acknowledged_release',version=JSON.stringify([log.publishedAt,log.title,log.items]);
 function next(){
  follow.addEventListener('close',syncArena,{once:true});
  initFollowPrompt();
  if(!follow.open)syncArena()
 }
 for(const storage of ['localStorage','sessionStorage']){
  try{if(window[storage].getItem(key)===version)return next()}catch{}
 }
 const time=$('#releaseTime');
 time.dateTime=log.publishedAt;
 time.textContent=log.publishedAt.slice(0,16).replace('T',' ')+'　北京时间';
 $('#releaseMark').innerHTML=icon('scale',25);
 $('#releaseFeature').textContent=log.title;
 $('#releaseItems').replaceChildren(...log.items.map(text=>{
  const item=document.createElement('li');item.textContent=text;return item
 }));
 $('#releaseAck').addEventListener('click',()=>{
  try{localStorage.setItem(key,version)}
  catch{
   try{sessionStorage.setItem(key,version)}catch{}
   toast('浏览器限制了本地存储，下次打开时可能再次提醒')
  }
  dialog.close()
 },{once:true});
 dialog.addEventListener('close',next,{once:true});
 dialog.showModal()
}

