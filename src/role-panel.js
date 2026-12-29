// The solver orders its combat vector as crush, block, focus, dodge.
// The in-game inspection panel uses focus, dodge, crush, block.
function roleValues(panel,u,i,b,v,deck,lookup,kind,space){
 const person=!space&&b?v?.people?.[i]:null;
 const near=person?v.used.filter(q=>(v.props[q].bits&(1<<i))!==0):[];
 const bonus={};
 for(const q of near){
  const [id,lv]=deck[b.slots[q]];
  for(const [name,num] of Object.entries(lookup(id).values[lv-1]))bonus[name]=(bonus[name]||0)+num
 }
 if(person&&(kind===4&&b.roles.length===1||kind===5&&v.stars>=100)){
   bonus['驻场加成']=(bonus['驻场加成']||0)+v.stars/10
 }
 const training=[u.w,u.l,u.p].map((value,j)=>({
   name:panel.training[j],value,grade:panel.grades.findLast(([min])=>value>=min)?.[1]||'F'
 }));
 function score(name,base,total){
   const value=base==null?null:total??base;
   return {name,value,gain:value==null?0:value-base}
 }
 const normal=[
   score(panel.normal[0],u.attack,person?.attack),score(panel.normal[1],u.pressure,person?.pressure),
   score(panel.normal[2],u.synergy),score(panel.normal[3],u.positive)
 ];
 const against=[2,3,0,1].map((k,j)=>score(panel.against[j],u.base[k],person?.values[k]));
 return {training,normal,against,near,power:u.panelScore,equipped:!!person,
   // Card values are percentages. The game's conversion to panel points is unknown.
   extra:[...panel.normal.slice(2),...panel.bonus].filter(k=>bonus[k]).map(k=>[k,bonus[k]])}
}
function roleSheet(i,expanded=false,draftMode=false){
 const b=draftMode?null:plan(),u=draftMode?draftUnit(i):liveUnits(b)[i];
 if(!u)return '';
 const n=draftMode?i+1:unitNumber(i,b);
 const data=roleValues(DB.panel,u,i,b,view,S.deck,card,preset().kind,spaceMode());
 const pos=b?range(b.roles[i]):'';
 const figure=x=>String(+x.toFixed(1));
 const title=(name,tail='')=>`<div class="rpTitle">${name}${tail?`<small>${tail}</small>`:''}</div>`;
 function line(item,j,against){
   const {name,value,gain}=item,tag=against?[3,2,4,1][j]:0;
   return `<div class="rpLine ${against?'rpVs t'+tag:''}">
     <span>${against?icon('t'+tag,16):''}${name}</span>
     <b class="${value==null?'rpBlank':against||j<2?'rpValue':''}">${value==null?'—':figure(value)}</b>
     ${Math.abs(gain)>.001?`<em>(${gain>0?'+':''}${figure(gain)})</em>`:''}
   </div>`
 }
 const side=data.equipped?'方案预估':spaceMode()&&!draftMode?'仅格位 · 原值':'配卡前';
 const details=data.extra.length?data.extra.map(([k,v])=>`<span>${k} <em>+${figure(v)}%</em></span>`).join(''):'';
 return `<section class="roleSheet r${n-1}">
   <div class="rpHead"><b>${pad(n)}</b><strong>${esc(u.name)}</strong><small>${pos}</small></div>
   <div class="rpBlock">${title('养成属性',side)}
    ${data.training.map(a=>`<div class="rpLine rpTraining"><span>${a.name}</span><b>${a.grade}</b><span>(${a.value})</span></div>`).join('')}
   </div>
   <div class="rpBlock">${title('角色属性',data.equipped?'括号内加成已计入':'')}
    ${data.normal.map((row,j)=>line(row,j,false)).join('')}
   </div>
   <div class="rpBlock">${title('对抗属性',data.equipped?'相邻 '+data.near.length+' 张':'')}
    ${data.against.map((row,j)=>line(row,j,true)).join('')}
   </div>
   ${details?`<div class="rpBlock rpBonus">${title('加成属性','芯盒与相邻卡')}${details}</div>`:''}
   <div class="rpBlock rpPower">${title('综合战力')}<small>${data.power==null?'未录入':'游戏记录'}</small>${data.power==null?'':`<b>${data.power}</b>`}</div>
   ${expanded?`<div class="rpNote">${data.equipped?'相邻卡位　'+(data.near.map(cell).join('、')||'无')+'<br>':''}综合战力来自游戏截图或手填，换卡不会自动改写。${data.normal.some(x=>x.value==null)?'「—」表示未录入基础值。':''}</div>`:''}
 </section>`
}
const roleTip=(()=>{
 const layer=document.createElement('div');
 layer.id='roleTip';layer.setAttribute('role','tooltip');layer.hidden=true;
 let active=null,timeout;
 function hide(){
   clearTimeout(timeout);
   if(active)active.removeAttribute('aria-describedby');
   active=null;layer.hidden=true;layer.remove()
 }
 function target(node){
   if(!(node instanceof Element))return null;
   return node.closest('[data-hero]:not(.dragGhost),[data-peek]')
 }
 function show(el){
   if(!el?.isConnected||drag||editing||$('#followPrompt').open||$('#releasePrompt')?.open)return;
   const draft=el.hasAttribute('data-peek'),dialog=el.closest('dialog');
   if(!draft&&$('#modal').open)return;
   const index=Number(draft?el.dataset.peek:el.dataset.hero);
   const html=roleSheet(index,false,draft);
   if(!html)return;
   hide();active=el;
   (dialog||document.body).append(layer);
   layer.innerHTML=html;layer.hidden=false;el.setAttribute('aria-describedby',layer.id);
   const box=el.getBoundingClientRect(),w=layer.offsetWidth,h=layer.offsetHeight;
   const padding=9,gap=13,limitX=innerWidth-w-padding,limitY=innerHeight-h-padding;
   let x=box.right+gap,y=box.top+(box.height-h)/2;
   if(dialog){
     const area=dialog.getBoundingClientRect();
     if(area.right+gap<limitX)x=area.right+gap;
     else if(area.left-w-gap>=padding)x=area.left-w-gap;
   }
   if(x>limitX)x=box.left-w-gap;
   if(x<padding){
     x=(innerWidth-w)/2;
     if(box.top>h+gap)y=box.top-h-gap;
     else if(box.bottom+gap<=limitY)y=box.bottom+gap
   }
   layer.style.left=Math.round(Math.max(padding,Math.min(x,limitX)))+'px';
   layer.style.top=Math.round(Math.max(padding,Math.min(y,limitY)))+'px'
 }
 document.addEventListener('pointerover',e=>{
   if(e.pointerType==='touch'||e.buttons||drag)return;
   const el=target(e.target);if(!el||el===target(e.relatedTarget))return;
   hide();timeout=setTimeout(()=>show(el),100)
 });
 document.addEventListener('pointerout',e=>{
   const el=target(e.target);
   if(el&&el!==target(e.relatedTarget))hide()
 });
 document.addEventListener('focusin',e=>{
   const el=target(e.target);
   if(el&&el.matches(':focus-visible'))show(el)
 });
 document.addEventListener('focusout',e=>{if(target(e.target))hide()});
 document.addEventListener('pointerdown',hide,true);
 document.addEventListener('click',e=>{
   const el=e.target.closest('[data-peek]');
   if(el)show(el);else hide()
 },true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
 document.addEventListener('scroll',hide,true);
 $('#modal').addEventListener('close',hide);
 window.addEventListener('resize',hide);window.addEventListener('blur',hide);
 return {hide}
})();
