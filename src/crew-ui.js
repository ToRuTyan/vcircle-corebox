let crewDraft,reading=null,scanToken=0,faceBook=[];
try{faceBook=JSON.parse(localStorage.getItem('vbox_faces_v1')||'[]')}catch{}
const activeGoal=()=>spaceMode()?'space':S.goal;
const checked=k=>!!$(`[data-f="${k}"]`)?.checked;
const mark=(k,on)=>`<input type="checkbox" data-f="${k}" ${on?'checked':''}>`;
const descGoal={mix:'最高三项 45 分，最弱项 10 分，攻击、抗压和不同特性各 15 分。各项对照本次所有人数中找到的最高值。',sum:'分别取所有出战者破招、格挡、会心、闪避的最高值，再将四项相加。',stars:'按所有卡封顶后的星数加上机体星数排序。',top3:'先取四种拼点各自的最高值，只累加其中最高的三项。',min:'取四种拼点各自的最高值，再尽可能提高其中最弱的一项。',power:'按总星数乘以相邻人次衡量面板总增量。',link:'优先增加卡片与机体的相邻人次。',space:'仅规划机体与通用卡位，暂停拼点和特性要求。'};
function startCrewDraft(){
 crewDraft={units:S.units.length?clone(S.units):[makeUnit({},0)],team:S.team,teamManual:S.teamManual,pick:S.pick,senseMode:S.senseMode,starter:S.starter,diag:S.diag}
}
function units(){
 startCrewDraft();
 showUnits()
}
function draftUnit(i){
 const k='u'+i;
 return makeUnit({name:val(k+'name'),...Object.fromEntries(['w','l','p','attack','pressure','highest','synergy','positive','panelScore'].map(f=>[f,val(k+f)])),base:combat.map((_,j)=>val(k+'v'+j)),must:checked('must'+i)},i)
}
function readUnits(){
 const d=crewDraft;
 d.units=d.units.map((_,i)=>draftUnit(i));
 d.teamManual=d.teamManual&&val('team')!=='';
 d.team=d.teamManual?int(val('team'),0,99999):candidateSense(d.units);
 d.pick=val('pick');d.senseMode=val('senseMode');d.starter=int(val('starter'),0,99);d.diag=+val('diag')===1;
 if(d.pick==='order')d.units.forEach(u=>u.must=false)
}
function showUnits(focusIndex){
 const d=crewDraft,p=preset(),limit=candidateLimit(p),full=d.units.length>=limit;
 if(!d.teamManual)d.team=candidateSense(d.units);
 dlg('候选机体',`<div id="unitsPane"><div class="crewTools">${select('pick',[['best','从候选中择优'],['order','固定前 N 台']],d.pick,'出战方式')}<small>${modes[p.mode]} · 最多 ${p.max} 人出战</small><span class="grow"></span>${btn('scan',icon('image',15)+' 识别属性')}</div>
 <div class="crewSense"><label>加星感知 ${select('senseMode',[['team','使用团队总感知'],['active','仅出战机体之和']],d.senseMode,'感知口径')}</label>
 <label>团队总感知 ${field('team',d.team,0,99999,'团队总感知')}</label>
 <button class="flat" data-a="sum" title="用全部候选机体的感知之和替代手填值"></button></div>
 <p class="tip" id="senseHint"></p>
 <datalist id="roleNames">${DB.roles.map(o=>`<option value="${esc(o.name)}"></option>`).join('')}</datalist>
 ${d.units.map((u,i)=>{
  const key='u'+i;
  const label=(k,t,v)=>`<label>${t}${field(key+k,v,0,9999,(i+1)+'号'+t)}</label>`;
  return `<div class="profile r${i}" data-draft-unit="${i}"><div class="crewTools"><b>${pad(i+1)}</b><input list="roleNames" data-f="${key}name" value="${esc(u.name)}" maxlength="18" aria-label="${i+1}号机体名称"><label class="pinCrew">${mark('must'+i,u.must)}必上</label><span class="grow"></span><button class="flat unitPeek" data-peek="${i}" aria-label="预览${i+1}号属性">${icon('chart',14)}属性</button>${btn('scan-'+i,'识别','flat')}${i>0?btn('moveUnit-'+i,'↑','flat','上移机体'+(i+1)):''}${d.units.length>1?btn('deleteUnit-'+i,icon('close',15),'flat','移除机体'+(i+1)):''}</div>
  <div class="attributes">${['意志','逻辑','感知','攻击','抗压'].map((t,j)=>{let k=['w','l','p','attack','pressure'][j];return label(k,t,u[k])}).join('')}</div>
  <div class="attributes battle">${combat.map((t,j)=>label('v'+j,t,u.base[j])).join('')}<label>技能要求${select(key+'highest',[['','无限制'],...combat.map(t=>[t,t+'严格最高'])],u.highest,(i+1)+'号技能要求')}</label></div>
  <div class="attributes roleExtras">${[['synergy','协同'],['positive','积极'],['panelScore','综合战力']].map(([k,t])=>`<label>${t}<input type="number" inputmode="numeric" min="0" max="${k==='panelScore'?999999999:9999}" placeholder="选填" data-f="${key+k}" aria-label="${i+1}号${t}" value="${u[k]??''}"></label>`).join('')}<button data-a="roleBase-${i}" class="sub" hidden>填入初始值</button></div></div>`
 }).join('')}
 <details><summary>相邻与基础星数</summary><label class="pair">每位机体贡献的星数${field('starter',d.starter,0,99,'每位机体基础星')}</label><label class="pair">相邻判定${select('diag',[[0,'四向相邻'],[1,'含对角线']],+d.diag,'相邻判定')}</label></details>
 <p class="tip">填配装前的数值，攻击 40、抗压 400 为可改的初始估值。「必上」只用于择优模式。技能要求仅约束出战者，最高项与其他项持平时不合格。</p></div>`,
 `<button class="sub addCandidate" data-a="newUnit" aria-label="增加机体" ${full?'disabled':''}>${icon('add',15)}增加机体 <small>${d.units.length}/${limit}</small></button><span class="grow"></span>`+cancelBtn()+btn('saveUnits','保存并计算','accent'));
 updatePin();updateSense();$$('[data-draft-unit]').forEach(row=>updateBaseButton(row));
 if(Number.isInteger(focusIndex))$('[data-draft-unit="'+focusIndex+'"]')?.scrollIntoView({block:'nearest'})
}
function updateSense(){
 const d=crewDraft,field=$('[data-f="team"]'),reset=$('#unitsPane [data-a="sum"]');
 const total=d.units.reduce((v,_,i)=>v+int(val('u'+i+'p')),0);
 if(!d.teamManual)field.value=total;
 reset.disabled=!d.teamManual;
 reset.textContent=d.teamManual?'恢复自动合计':'自动合计';
 const basis=val('senseMode')==='team'?'替补感知也计入加星和开格。':'仅出战机体参与加星，开格仍用团队总感知。';
 $('#senseHint').textContent=basis+(d.teamManual?'当前使用手填值，候选合计 '+total+'。':'未录全队时，可手填游戏内的团队总感知。')
}
function updateBaseButton(row){
 const name=row.querySelector('input[list]').value.trim(),b=row.querySelector('[data-a^="roleBase-"]');
 b.hidden=!Object.hasOwn(DB.panel.base,name);
 if(!b.hidden)b.title='用'+name+'初始形态的攻击、抗压和四项对抗值替换当前输入'
}
$('#modalBody').addEventListener('input',e=>{
 if(!e.target.closest('#unitsPane'))return;
 if(e.target.matches('input[list]'))updateBaseButton(e.target.closest('.profile'));
 const k=e.target.dataset.f;
 if(k==='team')crewDraft.teamManual=true;
 if(k==='team'||k==='senseMode'||/^u\d+p$/.test(k))updateSense()
});
function updatePin(){for(const el of $$('.pinCrew'))el.hidden=val('pick')==='order'}
function settings(){
 const goal=S.goal;
 dlg('更多设置',`<label class="pair">排序目标${select('mode',Object.entries(goals),goal,'设置排序目标')}</label><p id="descGoal"></p>
 <div id="floors"><h3>分项最低分 <small>填 0 表示不限</small></h3><div class="attributes">${E.weight.map((w,i)=>`<label>${partNames[i]} / ${w}<input type="number" min="0" max="${w}" step="0.01" data-f="floor${i}" aria-label="${partNames[i]}最低分" value="${S.floors[i]}"></label>`).join('')}</div>
 <p class="tip">最低分按折算分数判断，切换到其他目标会暂停限制。</p></div>
 <label class="pair">深度搜索秒数（每个人数）${field('seconds',S.seconds,1,120,'深度搜索秒数')}</label>
 ${budgetSettings()}
 <label class="pair">特性计分条件${select('traitRule',[['adj','特性格且相邻机体'],['cover','覆盖特性格即可']],S.traitRule,'特性计分条件')}</label>
 <p class="tip">「正面压制」只需覆盖特性格。同名特性计一次，战中能否触发仍取决于卡片条件。</p>
 <h3>必激活特性 <small>按卡名要求，任一等级均可</small></h3>
 <div class="mustGrid">${[...new Set(S.deck.map(d=>d[0]))].filter(id=>card(id).feature).map(id=>`<label>${mark('req'+DB.cards.indexOf(card(id)),S.required.includes(id))}${card(id).name}</label>`).join('')||'<p>背包中暂无带特性的卡。</p>'}</div>
 <details><summary>仅格位模式参数</summary><label class="pair">最多建议卡位（0 为不限）${field('geoLimit',S.limit,0,32,'卡位数量上限')}</label><label class="pair">特性格额外权重（百分值）${field('geoExtra',S.extra,0,999,'特性格权重')}</label><label class="pair">仅给邻接格加权 <input type="checkbox" data-f="requireAdj" ${S.requireAdj?'checked':''}></label></details>
 <details><summary>参考项目许可</summary>${$('#license').innerHTML}</details>
 <p class="tip">快速计算会在修改后自动进行。深度计算按完整一轮候选组合分配时间，可能稍超设定秒数。穷举不受秒数限制，可随时停止。</p>`,btn('resetFloors','清空限制')+cancelBtn()+btn('saveSettings','应用并计算','accent'));
 showGoal()
}
function showGoal(){$('#descGoal').textContent=descGoal[val('mode')];$('#floors').hidden=val('mode')!=='mix'}
function crewAction(a,n){
 switch(a){
 case 'units':units();return true;
 case 'roleBase':{
  const name=val('u'+n+'name').trim();
  if(!Object.hasOwn(DB.panel.base,name))return true;
  const data=DB.panel.base[name];
  ['attack','pressure','v0','v1','v2','v3'].forEach((k,j)=>{$('[data-f="u'+n+k+'"]').value=data[j]});
  return true
 }
 case 'moveUnit':case 'deleteUnit':case 'newUnit':{
  readUnits();const list=crewDraft.units;
  if(a==='moveUnit'&&n>0)[list[n-1],list[n]]=[list[n],list[n-1]];
  if(a==='deleteUnit'&&list.length>1)list.splice(n,1);
  if(a==='newUnit'&&list.length<candidateLimit(preset()))list.push(makeUnit({},list.length));
  showUnits(a==='newUnit'?list.length-1:a==='moveUnit'?n-1:Math.min(n,list.length-1));return true}
 case 'sum':crewDraft.teamManual=false;updateSense();return true;
 case 'saveUnits':readUnits();Object.assign(S,crewDraft);closeDlg();change();return true;
 case 'automatic':clearArrangement();S.chooseCount=true;index=0;regroup();save();$('#report').scrollTop=0;return true;
 case 'settings':settings();return true;
 case 'resetFloors':E.weight.forEach((_,i)=>$(`[data-f="floor${i}"]`).value='0');$$('[data-f^="req"]').forEach(el=>el.checked=false);return true;
 case 'saveSettings':{
  const fields=E.weight.map((_,i)=>$(`[data-f="floor${i}"]`));
  const invalid=fields.find(el=>!el.checkValidity());if(invalid){invalid.reportValidity();return true}
  S.limit=int(val('geoLimit'),0,32);S.extra=int(val('geoExtra'),0,999);S.requireAdj=checked('requireAdj');
   S.auto=checked('linkSense');
   S.floors=fields.map(el=>Math.round(+el.value*100)/100);S.seconds=int(val('seconds'),1,120);S.goal=val('mode');S.traitRule=val('traitRule');
  S.required=[...new Set(S.deck.map(x=>x[0]).filter(id=>checked('req'+DB.cards.indexOf(card(id)))))];closeDlg();change();return true}
 case 'acceptRoute':if(plan()?.route.length){undo=clone(S);S.open=plan().open.slice();S.k-=plan().route.length;change('已沿用推荐开格，左下可撤回',true)}return true;
 case 'scan':readUnits();scanStart(Number.isFinite(n)?n:0);return true;
 case 'scanFile':$('#unitFile').click();return true;
 case 'scanBack':scanToken++;reading=null;showUnits();return true;
 case 'saveScan':{
  if(!reading||!$('#scanZone'))return true;
  const v=scanAmounts();
  if(v.some((x,j)=>x===null&&j<9||Number.isNaN(x))){
    $('#scanAlert').textContent='请补齐前三项养成、攻击、抗压和四项对抗数值，绿字不能大于主值。';
    $('#scanAlert').scrollIntoView({block:'nearest'});return true
  }
  const i=+val('scanTarget'),u=crewDraft.units[i]||makeUnit({},i),a=unitScan.unitStats(v),name=val('scanName').trim()||u.name;
  if(name!==u.name){delete u.synergy;delete u.positive;delete u.panelScore}
  for(const [j,key] of ['synergy','positive','panelScore'].entries())if(v[j+9]!=null)u[key]=v[j+9];
  Object.assign(u,{name,w:a.will,l:a.logic,p:a.sense,attack:a.attack,pressure:a.pressure,base:a.base});crewDraft.units[i]=u;
  if(reading?.code&&checked('saveFace')){faceBook=[[name,reading.code],...faceBook.filter(x=>x[0]!==name&&x[1]!==reading.code)].slice(0,50);try{localStorage.setItem('vbox_faces_v1',JSON.stringify(faceBook))}catch{}}
  reading=null;showUnits(i);return true}
 default:return false
 }
}
let scanSlot=0;
const scanFields=['意志','逻辑','感知','攻击','抗压','会心','闪避','破招','格挡','协同','积极','综合战力'];
function scanAmounts(){
 const strip=checked('stripGain');
 return scanFields.map((label,j)=>{
  const raw=val('scan'+j),gain=$('[data-f="gain'+j+'"]'),added=strip&&gain?+gain.value:0;
  const value=raw===''?null:!Number.isInteger(+raw)||+raw>(j===11?999999999:9999)||!Number.isInteger(added)||added<0||+raw<added?NaN:+raw-added;
  $('#scanOut'+j).textContent=value===null?'—':isNaN(value)?'请核对':value;
  return value
 })
}
function scanStart(i,file){
 scanSlot=i;reading=null;scanToken++;
 dlg('识别机体属性',`<div id="scanZone"><p>打开游戏「更换机体」里的属性浮窗，保留养成、角色、对抗三组属性和四枚彩色图标。粘贴原图或选择本地图片。</p><p class="tip">仅在浏览器本地读取。识别后逐项核对，确认后写入候选草稿。</p><p id="scanAlert" class="cyan"></p></div>`,btn('scanBack','返回候选机体')+btn('scanFile','选择图片','accent'));
 if(file)scanRead(file)
}
async function scanRead(file){
 const token=++scanToken;
 try{
  const bitmap=await createImageBitmap(file);let hit;
  try{hit=unitScan.unit(bitmap)}finally{bitmap.close()}
  if(token!==scanToken||!$('#modal').open||!$('#scanZone'))return;
  if(!hit)throw Error('没找到完整机体属性浮窗。请换一张完整原图，或返回手动填写。');
  reading=hit;
  const match=unitScan.matchFace(hit.code,faceBook),i=crewDraft.units.findIndex(u=>u.name===match);
  const target=i>=0?i:scanSlot,opts=crewDraft.units.map((u,j)=>[j,`${j+1} · ${u.name}`]);if(opts.length<candidateLimit(preset()))opts.push([opts.length,'＋ 新机体']);
  const gains=hit.rows.some(r=>r.gain>0);
  dlg('核对属性截图',`<div id="scanZone"><label class="pair">导入位置${select('scanTarget',opts,target,'导入位置')}</label><label class="pair">机体名称<input data-f="scanName" aria-label="识别机体名称" maxlength="18" value="${esc(match||crewDraft.units[target]?.name||'')}"></label>${hit.code?`<label class="pair">${match?'头像相似，请核对':'在本机记住头像特征和名称'}${mark('saveFace',false)}</label>`:''}
  <label class="takeOff">${mark('stripGain',gains)}从主值扣除绿色加成，避免再次配卡时重复计算</label>
  <div class="scanAmounts scanCols"><span>属性</span><span>原图</span><span>主值</span><span>绿字</span><span>写入值</span></div>
  ${[0,1,2,3,4,9,10,5,6,7,8,11].map(j=>{
   const t=scanFields[j],row=hit.rows[j];
   return `<div class="scanAmounts"><span>${t}</span><span id="sl${j}"></span><input data-f="scan${j}" aria-label="识别${t}" type="number" min="0" max="${j===11?999999999:9999}" placeholder="${j<9?'必填':'选填'}" value="${row?.value??''}">${j>=3&&j<=10?`<input class="readGain" data-f="gain${j}" aria-label="${t}绿色加成" type="number" min="0" max="9999" placeholder="—" value="${row?.gain??''}">`:'<span></span>'}<output id="scanOut${j}"></output></div>`
  }).join('')}<p id="scanAlert" class="tip">请对照截图核对主值与绿字。协同、积极、综合战力可选填，战力只记录游戏显示值。</p></div>`,btn('scanBack','返回')+btn('scanFile','重新选择')+btn('saveScan','写入草稿','accent'));
  hit.rows.forEach((o,j)=>$('#sl'+j).append(o.line));
  $('#scanZone').addEventListener('input',scanAmounts);scanAmounts()
 }catch(err){if(token===scanToken&&$('#scanAlert'))$('#scanAlert').textContent=err.message||'无法读取这张图'}
}
$('#unitFile').onchange=e=>{const f=e.target.files[0];if(f)scanRead(f);e.target.value=''};
function pasteUnit(image){
 if($('#scanZone'))scanRead(image);
 else if($('#unitsPane')){readUnits();scanStart(0,image)}
 else{
   startCrewDraft();
   scanStart(0,image)
 }
}
