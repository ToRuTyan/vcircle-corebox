let S=clone(DB.initial),index=0,result=null,view=null,ex=null,current=null,mode='plan',editing='',draft=null,owned=false,tag=0,quality=0,search='',levels={},undo=null;
const plan=()=>current,spaceMode=()=>S.goal==='space',canSolve=()=>S.units.length>0&&(S.deck.length>0||spaceMode()),nums=[1,2,3],seg=(a,t,on)=>btn(a,t,on?'sel':'');
const storeKey='vbox_local_config_2',modes={pve:'联赛',pvp:'天平赛'};
let cache={},jobs={},tick,toastTimer;
const money=()=>{let p=preset(),earned=Math.min(36-p.open.length,p.threshold.filter(v=>v<=S.team).length),spent=Math.max(0,S.open.length-p.open.length);return {spent,earned,left:Math.min(36-S.open.length,Math.max(0,earned-spent))}};

let groups={},preferred=0,attempt=0;
const countCap=()=>Math.min(3,S.units.length,preset().max);
const liveUnits=(b=plan())=>b?.ids?.map(i=>S.units[i])||S.units.slice(0,S.count);
const unitNumber=(i,b=plan())=>(b?.ids?.[i]??i)+1;
function inputs(depth=0){
 const source=DB.teams.find(t=>t.ref===S.source);
 const base=source?{roles:source.roles.slice(),open:source.open,slots:ALL.map(q=>source.positions.indexOf(q)),route:[]}:null;
 return rosterInput(S,preset(),card,depth,base)
}
function config(n,b=plan()){
 return {...E.assignment(inputs(),b?.ids||S.units.slice(0,n).map((_,i)=>i)),reference:b?.manual?b.reference:cache[n]?.reference}
}
function regroup(){
 if(!canSolve()){renderSolution();return}
 const all=E.compareGroups(inputs(),groups);cache=all.results;preferred=all.preferred;
 if(S.chooseCount&&preferred&&S.count!==preferred){S.count=preferred;index=0;save()}
 renderSolution()
}
function normalize(d){
 if(d?.config)d=d.config;
 if([1001,1007,10001,11001,13003,13005,13006,13007,13008,13010,14006].includes(d?.board)){
  const next=getPreset([13003,13006,13007,13008].includes(d.board)?13009:[11001,14006].includes(d.board)?14002:13001);
  d={...d,board:next.id,open:next.open,special:next.special,source:null,example:false};
  toast('原芯盒已移除，已保留背包和机体并改用'+modes[next.mode]+'「'+next.name+'」初始布局');
 }
 if(!d||!getPreset(d.board)||!Array.isArray(d.deck)||!Array.isArray(d.units))throw Error('未识别芯盒、背包或选手列表');
 const p=getPreset(d.board),a=clone(DB.initial);
 function coords(v){if(!Array.isArray(v)||v.some(q=>!Number.isInteger(q)||q<0||q>35)||v.length!==new Set(v).size)throw Error('请检查棋盘中有无重复或越界的格子');return [...v].sort((a,b)=>a-b)}
 const ref=d.source&&presetRef(d.source);
 if(ref&&DB.teams.some(t=>t.ref===ref&&t.board===p.id&&JSON.stringify(t.deck)===JSON.stringify(d.deck)&&JSON.stringify(t.open)===JSON.stringify(d.open)&&JSON.stringify(p.special)===JSON.stringify(d.special)&&d.k===0&&!d.auto))a.source=ref;
 a.board=p.id;a.open=coords(d.open??p.open);a.special=coords(d.special??p.special);
 a.deck=d.deck.map(row=>{const [id,lv]=row;if(!card(id)||!Number.isInteger(lv)||lv<1||lv>card(id).baseStars.length)throw Error('有心得卡或等级无法识别，请重新选择');return [id,lv]});
 if(!a.open.length)throw Error('至少需要一个已开格');

 if(d.units.length>4)throw Error('联赛最多 4 台候选机体，天平赛最多 3 台');
 a.units=d.units.map(makeUnit);a.team=int(d.team,0,99999);
 a.teamManual=d.teamManual==null?a.team>0&&a.team!==candidateSense(a.units):d.teamManual===true;
 if(d.leagueReserve&&a.units.length<4)a.leagueReserve=makeUnit(d.leagueReserve,3);
 syncRoster(a,p);
 a.count=int(d.count??a.units.length,1,Math.max(1,Math.min(3,p.max,a.units.length)));a.k=int(d.k,0,36-a.open.length);
 a.pick=d.pick==='order'?'order':'best';
 a.chooseCount=d.chooseCount===true;
 a.seconds=int(d.seconds??4,1,120);a.senseMode=d.senseMode==='active'?'active':'team';
 a.traitRule=d.traitRule==='cover'?'cover':'adj';
 a.floors=E.weight.map((w,i)=>Math.max(0,Math.min(w,Math.round((Number(d.floors?.[i])||0)*100)/100)));
 a.required=[...new Set((Array.isArray(d.required)?d.required:[]).filter(id=>card(id)?.feature&&a.deck.some(x=>x[0]===id)))];
 a.goal=d.goal==='star'?'stars':Object.hasOwn(goals,d.goal)?d.goal:'mix';a.starter=int(d.starter??3,0,99);a.diag=d.diag===true;a.auto=d.auto===true;a.example=d.example===true;
 a.extra=int(d.extra??30,0,999);a.limit=int(d.limit,0,32);a.requireAdj=d.requireAdj===true;return a;
}
function restoreLocal(prior){
 const s=normalize(prior);
 if(previewSignature(s)===DB.oldPreview)return null;
 if(!Object.hasOwn(prior,'pick')){s.goal='mix';s.pick='best';s.chooseCount=true}
 // Older releases saved the active-only default even if the player never touched it.
 if(!Object.hasOwn(prior,'teamManual'))s.senseMode='team';
 return s
}
function save(){try{localStorage.setItem(storeKey,JSON.stringify(S))}catch{}}
function toast(s){let n=$('#notice');n.textContent=s;n.className='on';clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.className='',3200)}
function saveFile(name,body,mime){let a=document.createElement('a');a.href=URL.createObjectURL(body instanceof Blob?body:new Blob([body],{type:mime}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
function stop(n){if(jobs[n]){jobs[n].w.terminate();delete jobs[n]}}

function combine(n,old,g){
 if(!old||g.exact||!old.front.length)return g;
 if(old.exact)return old;
 const combined={...g,tries:g.tries+old.tries,reference:g.reference.map((v,i)=>Math.max(v,old.reference[i])),front:[]};
 const map=new Map();
 for(const b of [...old.front,...g.front])if(!map.has(b.key)||map.get(b.key).cost>b.cost)map.set(b.key,b);
 combined.front=[...map.values()];return combined
}
function start(n,depth){
 if(n>countCap())return;stop(n);const input=inputs(depth);if(depth===1)input.seed=20261227+(++attempt)*311;
 const url=URL.createObjectURL(new Blob([coreBox.toString(),'\nself.onmessage=e=>{try{const {input,n}=e.data;const r=coreBox().crew(input,n,p=>postMessage({p}));postMessage({r})}catch(error){postMessage({error:error.message})}}'],{type:'text/javascript'}));
 const w=new Worker(url);URL.revokeObjectURL(url);jobs[n]={w,depth,stage:'正在计算',tries:0,begin:Date.now()};
 function finish(r){if(jobs[n]?.w!==w)return;stop(n);
   groups[n]=combine(n,groups[n],r);if(n===S.count)index=0;regroup()
 }
 function fail(msg){toast(msg);finish({n,front:[],reference:[0,0,0,0,0],tries:0,exact:false,reason:msg})}
 w.onmessage=({data:{p,r,error}})=>{if(jobs[n]?.w!==w)return;if(p){Object.assign(jobs[n],p);solverUI();return}if(error)fail('暂时无法完成计算，请检查棋盘与出战人数后重试。');else finish(r)};
 w.onerror=()=>fail('计算中断，请刷新页面或换用新版浏览器。');w.postMessage({input,n})
}
function launch(depth){
 if(!canSolve())return;
 if(swapWorker)return toast('正在重排，可先取消换卡');
 if(plan()?.reflow)return refineSwap(depth);
 clearArrangement();
 clearTimeout(tick);
 const counts=S.chooseCount||S.goal==='mix'?nums:[S.count];
 for(const n of counts)if(n<=countCap()&&!groups[n]?.exact)start(n,depth);
 if(!Object.keys(jobs).length)toast('当前条件已完成穷举');
 renderSolution()
}
function cancelWork(){
 clearTimeout(tick);for(const n of nums){const j=jobs[n];if(!j)continue;
  if(j.partial)groups[n]=combine(n,groups[n],j.partial);
  if(!groups[n])groups[n]={n,exact:false,front:[],reference:[0,0,0,0,0],tries:0,reason:'已停止计算，可重新开始。'};
  stop(n)
 }
 regroup()
}
function recalc(){
 clearArrangement();
 syncRoster(S,preset());
 clearTimeout(tick);nums.forEach(stop);groups={};cache={};preferred=0;index=0;
 S.count=Math.max(1,Math.min(countCap(),S.count));S.k=S.auto?money().left:int(S.k,0,36-S.open.length);save();setupUI();renderSolution();
 if(canSolve())tick=setTimeout(()=>{for(let n of nums)start(n,0);renderSolution()},100)
}
function change(msg='',list=false){
 S.example=false;delete S.source;
 S.required=S.required.filter(id=>S.deck.some(x=>x[0]===id));if(list)catalogue();recalc();if(msg)toast(msg)
}
function loadState(next){
 const validated=normalize(next);clearArrangement();undo=clone(S);S=validated;editing='';mode='plan';tag=quality=0;owned=false;$('#query').value=search='';catalogue();
 recalc()
}
function setupUI(){
 $('#setup').innerHTML=`<label>芯盒<select data-f="board" aria-label="选择芯盒">${Object.entries(modes).map(([m,label])=>`<optgroup label="${label}">${DB.presets.filter(p=>p.mode===m).map(p=>option(DB.presets.indexOf(p),label+' · '+p.name,DB.presets.indexOf(preset()))).join('')}</optgroup>`).join('')}</select></label><div class="split"></div><label>拥有开格数<div class="num">${btn('dec','−','flat','减少开格')}${field('k',S.k,0,36-S.open.length,'拥有开格数')}${btn('inc','＋','flat','增加开格')}</div></label>${btn('arena',icon('scale',19)+'天平赛助手'+icon('forward',15),'arenaEntry')}`;
 $('#settingsLink').innerHTML=icon('config')+'更多设置';
 $('#context').textContent=(S.source?'游戏预设 · 团队感知仅含预设出战选手':S.example?'示例配置 · 请按实际背包和队伍修改':'本机配置')+`　/　${modes[preset().mode]} · ${preset().name}　·　已开 ${S.open.length}/36　·　特性格 ${S.special.length}`;
}
function catalogue(){
 $('#leftHead').innerHTML=`<div class="tabs">${seg('library','心得卡库',!owned)}${seg('bag','已添加 <b>'+S.deck.length+'</b>',owned)}</div>${btn('scanCards',icon('image',15)+'截图识别','scanLaunch')}`;
 $('#findIcon').innerHTML=icon('search',16);
 $('#filters').innerHTML=[0,1,2,3,4].map(i=>btn('filter-'+i,i?icon('t'+i,15)+tags[i]:'全部','t'+i+(tag===i?' sel':''))).join('');
 $('#qualityBox').innerHTML=select('quality',[[0,'全部品质'],...[4,3,2,1].map(i=>[i,qualities[i]+'卡'])],quality,'品质筛选');
 $('#bagFoot').innerHTML=`<span id="matchCount"></span><span class="grow"></span>${undo?btn('undo','撤回替换','flat'):''}${S.deck.length?btn('clear','清空背包','flat'):''}`;
 drawCards()
}
function drawCards(){
 const counts={};for(let [id] of S.deck)counts[id]=(counts[id]||0)+1;
 let rows=owned?S.deck.map(([id,lv],i)=>({d:card(id),lv,i})):DB.cards.map(d=>({d,lv:levels[d.id]||1})).sort((a,b)=>b.d.rarity-a.d.rarity||a.d.tag-b.d.tag);
 rows=rows.filter(({d})=>matchesCard(d,tag,quality,search));
 $('#matchCount').textContent=`${rows.length} ${owned?'张':'种'}`;
 $('#cards').innerHTML=rows.map(({d,lv,i})=>{
  const row=DB.cards.indexOf(d),key=owned?'ownedLv-'+i:'level-'+row,tip=owned?'移除':'添加';
  return `<div class="cardRow t${d.tag} q${d.rarity}"><button class="cardInfo" data-a="card-${row}-${lv}" aria-label="查看${d.name}"><span class="sigil">${cardArt(d,24)}</span><span class="name"><strong>${d.name}</strong>${!owned&&counts[d.id]?`<i>×${counts[d.id]}</i>`:''}<small>${tags[d.tag]}　<span>${qualities[d.rarity]}卡</span>　${d.cap}★ 上限</small></span></button>
  ${select(key,d.baseStars.map((_,j)=>[j+1,'Lv.'+(j+1)]),lv,`${d.name}${owned?'第'+(i+1)+'张':''}等级`)}
  ${btn((owned?'remove-'+i:'add-'+row),icon(owned?'minus':'add',16),owned?'remove':'add',tip+d.name)}
  <button class="summary" data-a="card-${row}-${lv}" title="${esc(d.rules.join(' / '))}">${esc(d.rules[0])}</button></div>`
 }).join('')||`<div class="empty">${icon('bag',28)}<p>${owned&&!S.deck.length?'还没有添加心得卡':'没有符合筛选条件的卡'}</p>${btn('clearfilter',owned&&!S.deck.length?'去卡库添加':'重置筛选')}</div>`;
}
function renderSolution(){
 stopSwapTasks();
 swapPick=null;
 result=cache[S.count]||null;
 if(!result?.best?.[index])index=0;
 const b=manualPlan||result?.best?.[index];view=ex=current=null;
 if(b){const c=config(S.count,b);view=E.inspect(c,b);ex=E.explain(c,b);
 current={...b,route:ex.recommended,open:b.open.filter(q=>!ex.optional.includes(q))}}
 boardUI();reportUI();solverUI();beginSwapHints()
}
function boardUI(){
 roleTip.hide();
 cancelDrag();
 const p=preset();
 $('#toolbar').innerHTML=editing?`<h2>校准芯盒</h2><div class="grow"></div>${btn('cancel','取消','flat')}${btn('done',icon('tick')+'完成','accent')}`:
 `<h2>${icon('grid',18)}${p.name}</h2>${btn('rules','芯盒特性','flat')}<div class="grow"></div><div class="seg">${seg('automatic','自动',S.chooseCount)}${nums.map(n=>`<button data-a="count-${n}" class="${S.count===n&&!S.chooseCount?'sel':''}" ${n>countCap()?'disabled title="候选数量不足或超出芯盒上限"':''}>${n} 人</button>`).join('')}</div>`;
 $('#modebar').innerHTML=editing?`<div class="seg">${seg('open','已开格',editing==='open')}${seg('special','特性格',editing==='special')}</div><span class="muted">已开 ${draft.open.length} 格</span><div class="grow"></div>${btn('resetBoard','初始')}${btn('full','全开')}`:
 `<div class="seg">${seg('plan','摆放图',mode==='plan')}${seg('route','解锁图',mode==='route')}</div><span class="muted">${S.open.length} 已开${current?'　+'+current.route.length+' 建议':''}</span><div class="grow"></div>${btn('edit',icon('pen',14)+' 编辑棋盘','flat')}${btn('resetNow',icon('reset',14)+' 重置棋盘','flat')}`;
 gridUI();
 if(swapPick)markSwapTargets();
 $('#roster').innerHTML=!editing&&!S.units.length?`<span class="muted">尚未添加机体</span><div class="grow"></div>${btn('units',icon('person',15)+' 候选机体 0','flat')}`:editing?`<p>点格子切换${editing==='open'?'解锁状态':'特性标记'}，保留实际已开的格子。</p>`:`${liveUnits().map((u,i)=>btn('units',`<b>${unitNumber(i)}</b> ${esc(u.name)} <small>${current?range(current.roles[i]):'待排'}</small>`,'member r'+(unitNumber(i)-1))).join('')}<div class="grow"></div>${btn('units',icon('person',15)+' 候选机体 '+S.units.length,'flat')}`;
 $$('#roster .member').forEach((el,i)=>{el.dataset.hero=i});
}

function solverUI(){
 const j=jobs[S.count]||Object.values(jobs)[0];$('#solver').innerHTML=editing?'':`${select('goal',Object.entries(goals),S.goal,'排序目标')}<span class="grow"></span>${!canSolve()?'<small>准备好后自动计算</small>':j?`<small>${esc(j.stage)} ${fmt(j.tries)}</small>${btn('stop','停止','sub')}`:`${btn('prove','穷举验证','sub')}${btn('deep',icon('sparkle',16)+' 深度计算','accent')}`}`;
}

