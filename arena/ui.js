// 天平赛选人和芯盒选择。所有图片仅保存在当前页面内存中。
(() => {
'use strict'
const {DB,icons,samples}=window.DraftData
const $=id=>document.getElementById(id)
const paths={
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 116 0c0 2-3 2-3 4m0 3v.2"/>',
 reset:'<path d="M3 5v6h6M4 10a8.5 8.5 0 118 10.5 8.5 8.5 0 01-7-3.5"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 002 2h12a2 2 0 002-2v-5"/>',
 scan:'<path d="M3 8V3h5m8 0h5v5m0 8v5h-5M8 21H3v-5M1 12h22"/><path d="M7 8h10M7 16h10" opacity=".6"/>',
 play:'<path d="m7 4 13 8-13 8z"/>',
 down:'<path d="m6 9 6 6 6-6"/>',check:'<path d="m5 12 4 4L19 6"/>',next:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a6 6 0 016-5h4a6 6 0 016 5v2"/>',
 users:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a5 5 0 015-5h4a5 5 0 015 5v2m0-17a4 4 0 010 8m2 2a5 5 0 014 5v2"/>',
 star:'<path d="M12 2c1.4 6.7 3.3 8.6 10 10-6.7 1.4-8.6 3.3-10 10C10.6 15.3 8.7 13.4 2 12 8.7 10.6 10.6 8.7 12 2Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 pen:'<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16H3V3h13v1"/>',
 photo:'<rect x="2" y="4" width="20" height="16" rx="2"/><circle cx="8" cy="9" r="1.3"/><path d="m3 18 5-5 3 3 5-6 6 6"/>'
}
const icon=(id,size=18)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${paths[id]}</svg>`
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const places=['上方','中间','下方'],sides=['左侧','中间','右侧'],axes=['意志','逻辑','感知']
const steps=['第一轮选人','第二轮选人','第三轮选人','芯盒三选一']
const styleList=name=>DB.styles.filter(t=>t.characterName===name)
const styleOf=r=>styleList(r.name).find(t=>+t.styleId===+r.style)
const person=name=>DB.characters.find(t=>t.name===name)
const display=name=>name==='雫lulu'?'雫るる':name
const demoStyles=[['好大哥','不灭之纸','奶豆'],['圣恩','破军','铁壁'],['至高之塔','冲锋之骑','武牙']]
const cards=new Map()
for(const c of DB.chess)if(c.group!=='基础'||!cards.has(c.name))cards.set(c.name,c)
const attrs=['格挡','闪避','会心','破招']
const cardAttr=c=>c.attribute||attrs[c.tag-1]||''
const option=(v,t,a)=>`<option value="${esc(v)}"${String(v)===String(a)?' selected':''}>${esc(t)}</option>`
const choices=(arr,active,label=v=>v)=>arr.map(v=>option(v,label(v),active)).join('')
const cardMenu=active=>[false,true].map(base=>attrs.map(attr=>{
 const list=[...cards.values()].filter(c=>(c.group==='基础')===base&&cardAttr(c)===attr)
 return list.length?`<optgroup label="${base?'基础 · ':''}${attr}">${choices(list.map(c=>c.name),active)}</optgroup>`:''
}).join('')).join('')
const three=cb=>Array.from({length:3},(_,i)=>cb(i))
const empty=box=>box?{name:'',cards:['','','']}:{name:'',style:'',grades:['','','']}
const fresh=()=>steps.map((_,i)=>({items:three(()=>empty(i===3)),pick:null,preview:'',demo:false}))
let state=fresh(),step=0,busy=false,serial=0,ranking=[],toastTimer
const current=()=>state[step]
const team=()=>state.slice(0,step).map(r=>r.items[r.pick])
const winner=()=>ranking.find(r=>r.eligible)
function button(act,text,cls='',more=''){return `<button data-act="${act}" class="${cls}" ${more}>${text}</button>`}
function select(field,i,label,placeholder,options,active,disabled=false,j=''){
 return `<span class="sel ${active?'':'blank'}"><select aria-label="${label}" data-i="${i}" data-field="${field}" data-j="${j}" ${disabled?'disabled':''}>${option('',placeholder,active)}${options}</select>${icon('down',14)}</span>`
}
function avatar(r){
 if(r?.photo&&r.original===r.name)return `<img src="${r.photo}" alt="">`
 return r?.name?`<span>${esc(display(r.name)[0])}</span>`:icon('user',23)
}
function notify(s){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').classList.add('visible');toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3000)}
function feedback(s=''){$('feedback').hidden=!s;$('feedback').textContent=s}
function modal(title,content,buttons=''){
 $('title').textContent=title;$('modalContent').innerHTML=content
 $('modalActions').innerHTML=buttons||button('close','知道了','primary')
 if(!$('dialog').open)$('dialog').showModal()
}
// 装饰图取自随附的三选一示例，不参与用户本轮的识别。
let bannerArt=[]
function strip(){
 return `<div class="strip${samples?'':' symbols'}" aria-hidden="true">${bannerArt.map(src=>`<b><img alt="" src="${src}"></b>`).join('')}</div>`
}
async function createBanner(){
 if(!samples){
  bannerArt=['限流','心之壁','鲸落'].map(k=>icons[k])
  renderSource()
  return
 }
 const originals=await Promise.all(samples.slice(0,2).map(async url=>{
  const img=new Image();img.src=url;await img.decode();return img
 }))
 bannerArt=[[1,58,756],[0,51,902],[1,49,418]].map(([id,x,y])=>crop(originals[id],[x,y,159,149],160))
 if(!current().preview&&!busy)renderSource()
}
function renderSource(){
 const r=current(),box=step===3,imported=!!r.preview||r.demo
 $('source').className=imported?'loaded':''
 const text=busy?'正在本地识别…':imported?(r.demo?'示例截图已载入':'截图已载入'):box?'导入芯盒三选一截图':'导入角色三选一截图'
 const hint=imported?(box?'核对三个芯盒和各自附带的心得卡。':r.demo?'已按示例选好风格，所有下拉菜单都可以修改。':'请核对角色和评级，按游戏显示选择机体风格。'):`拖入截图，或按 <kbd>Ctrl</kbd> + <kbd>V</kbd> 粘贴${box?'三个完整芯盒':'备选机体列表'}`
 $('source').innerHTML=`${!r.preview?strip():button('preview',`<img alt="" src="${r.preview}"><span>查看截图</span>`,'thumbnail')}<div class="uploadText"><h2>${icon('scan',21)}${r.demo&&!r.preview&&!busy?'本轮示例已载入':text}</h2><p>${hint}</p><div class="row">${button('file',icon('upload',16)+(r.preview?'更换截图':'选择截图'),'primary',busy?'disabled':'')}${button('sample',icon('play',14)+(step?'本轮示例':'体验示例'),'ghost',busy?'disabled':'')}</div></div>`
}
// 集成版只分发样例字段，玩家的原始截图不会随网页发布。
function demoRound(){
 if(samples){readImage(samples[step],true);return}
 const rows=[
  [['折原露露','B+ A B+'],['宣小纸','S B+ C'],['恬豆','B+ A B+']],
  [['东爱璃','B- B- A+'],['星瞳','B+ A- A-'],['扇宝','A+ C+ B+']],
  [['塔菲','B+ S C+'],['宣小纸','C B+ A+'],['雫lulu','B+ A B+']],
  [['区域骑士','钓鱼 暴言 限流'],['合锋破阵','暴言 中门对狙 心之壁'],['合锋破阵','暴言 限流 鲸落']]
 ]
 const items=rows[step].map(([name,values],i)=>step===3?{name,cards:values.split(' ')}:
  {name,grades:values.split(' '),style:styleList(name).find(s=>s.name===demoStyles[step][i]).styleId})
 state[step]={items,demo:true,preview:'',pick:null}
 feedback();renderSource();renderOptions()
}
function renderProgress(){
 $('progress').innerHTML=steps.map((s,i)=>button('step',`<span class="num">${i<step?icon('check',16):'0'+(i+1)}</span><span>${s}</span>`,i<step?'done':i===step?'current':'',`data-to="${i}" ${i===step?'aria-current="step"':''} ${i>=step?'disabled':''}`)).join('')
}
function heroRow(r,i){
 const t=styleOf(r),o=person(r.name),st=styleList(r.name),label=places[i]
 const best=winner()?.index===i,duplicate=team().some(v=>v.name===r.name)
 return `<div class="candidate ${best?'best':''}">
 <div class="face">${avatar(r)}<em>${label[0]}</em></div>
 <div class="field"><label>角色</label>${select('name',i,label+'角色','选择角色',choices(DB.characters.map(c=>c.name),r.name,display),r.name)}${o?`<small>${o.modelName}${duplicate?' · 已入队':''}</small>`:''}</div>
 <div class="field"><label>机体风格</label>${select('style',i,label+'机体风格','选择风格',st.map(s=>option(s.styleId,s.name,r.style)).join(''),r.style,!r.name)}${t?`<small>${t.roles.join(' · ')}　${t.recommendedPositions.join('/')}号位</small>`:o?'<small class="warm">按游戏显示选择</small>':''}</div>
 <div class="grades">${axes.map((a,j)=>`<div class="field grade g${(r.grades[j]||'')[0]||'x'}"><label>${a}</label>${select('grade',i,label+a,'—',choices(DB.grades,r.grades[j]),r.grades[j],false,j)}</div>`).join('')}</div>
 <div class="action">${best?'<span class="tag">推荐</span>':''}${button('pick',duplicate?'已入队':'选入',best?'accent':'border',`data-i="${i}" aria-label="选入${label}角色" ${!t||duplicate?'disabled':''}`)}</div></div>`
}
function boxRow(r,i){
 const best=winner()?.index===i,rec=ranking.find(v=>v.index===i),label=sides[i]
 return `<div class="boxOption ${best?'best':''}"><div class="row"><strong>${label}芯盒</strong><span class="push"></span>${best?'<span class="tag">推荐</span>':''}</div>
 ${select('board',i,label+'芯盒','选择芯盒',choices(DB.boards.map(b=>b.name),r.name),r.name)}
 <div class="line"></div><label>自带心得卡</label>${r.cards.map((name,j)=>{
 const c=cards.get(name),img=icons[name]
 return `<div class="cardPick"><div class="cardIcon">${img?`<img src="${img}" alt="">`:icon('grid',18)}</div><div>${select('card',i,label+'心得卡'+(j+1),'选择心得卡',cardMenu(name),name,false,j)}${c?`<small>${cardAttr(c)}${c.group==='基础'?' · 基础':''}</small>`:''}</div></div>`
 }).join('')}${rec?.eligible?button('details','查看搭配理由','link',`data-i="${i}" aria-label="查看${label}芯盒理由"`):''}</div>`
}
function renderTeam(){
 const roster=team(),full=step===3,positions=DraftRank.formation(roster,DB)
 const slots=three(i=>full?positions.indexOf(i+1):i)
 $('team').innerHTML=`<div class="sectionHead"><h2>${icon('users')}${full?'建议出战站位':'已选阵容'}</h2><span class="count"><b>${step}</b> / 3</span></div><div class="slots">${slots.map((i,k)=>{
 const r=roster[i]
 return `<div class="slot ${r?'filled':''}"><span class="slotId">${full?(k+1)+'号位':'0'+(k+1)}</span><div class="mini">${avatar(r)}</div><div class="slotName">${r?`<strong>${display(r.name)}</strong><span>${styleOf(r).name}</span>`:k===step?'本轮待选':'待选择'}</div>${r?button('step',icon('pen',15),'link',`aria-label="重选第${i+1}轮" data-to="${i}"`):''}</div>`
 }).join('')}</div>`
}
function explain(v,placement=true){
 return `<ul>${v.reasons.filter(Boolean).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>${placement&&v.placement?`<p class="place">${esc(v.placement)}</p>`:''}`
}
function renderAdvice(){
 const box=step===3,rows=current().items,v=winner(),r=rows[v?.index]
 const hasNames=rows.filter(t=>t.name).length
 const missing=rows.filter(r=>r.name&&!styleOf(r)).length
 const title=box?'芯盒推荐':'本轮推荐'
 let content=''
 if(!v){
 const message=box?'等待核对芯盒':hasNames!==3?'等待选择角色':missing?'等待选择机体风格':'候选角色已入队'
 const hint=box?'上传三个芯盒的截图，或在左侧选好芯盒与九张附卡。':hasNames!==3?'上传截图或手动选好三名候选，再选择各自的机体风格。':missing?`还有 ${missing} 名候选需要选择风格，选好后自动比较。`:'请核对候选角色，已入队的角色不能重复选入。'
 content=`<div class="waiting"><div class="radar">${icon(box?'grid':'star',28)}</div><h3>${message}</h3><p>${hint}</p></div>`
 }else{
 const label=box?sides[v.index]:places[v.index]
 const name=box?r.name:display(r.name)+' · '+styleOf(r).name
 const tags=box?r.cards.join(' / '):styleOf(r).recommendedAttributes.join('、')
 content=`<div class="result"><div class="eyebrow">建议选${label}</div><h3>${name}</h3><div class="fav">${box?'附卡':'推荐属性'}　${tags}</div>${explain(v)}
 ${box?button('copy',icon('copy',16)+'复制阵容与芯盒','primary wide'):button('pick','确认选择'+display(r.name)+icon('next',17),'primary wide',`data-i="${v.index}"`)}
 ${!box?button('compare','比较三名候选','link wide'):''}</div>`
 }
 $('advice').className='panel'+(v?' active':'')
 $('advice').innerHTML=`<div class="sectionHead"><h2>${icon('star')}${title}</h2></div>${content}`
}
function renderOptions(){
 const rows=current().items,box=step===3
 const complete=box?rows.every(r=>r.name&&r.cards.every(Boolean)):rows.every(r=>styleOf(r))
 ranking=complete?(box?DraftRank.boxes(team(),rows,DB):DraftRank.heroes(team(),rows,DB)):[]
 const title=box?'芯盒与附卡':'候选机体'
 const tip=box?'按截图从左到右核对':'按截图从上到下排列，识别有误可直接修改'
 $('options').innerHTML=`<div class="sectionHead"><h2>${icon(box?'grid':'user')}${title}</h2><span class="hint">${tip}</span></div>
 <div class="${box?'boxList':'heroList'}">${rows.map(box?boxRow:heroRow).join('')}</div>`
 renderAdvice()
}
function render(){
 renderProgress();renderSource();renderTeam();renderOptions()
}

// 可手动编辑每个识别值，换角色后清除旧风格，评级仍对应截图的该行。
document.addEventListener('change',e=>{
 const z=e.target
 if(!z.matches('select[data-field]'))return
 const {field,i,j}=z.dataset,r=current().items[i],v=z.value
 if(busy){serial++;busy=false;renderSource()}
 if(field==='name'){
  r.name=v;r.style=''
  const st=styleList(v)
  if(st.length===1)r.style=st[0].styleId
 }else if(field==='style')r.style=v?Number(v):''
 else if(field==='grade')r.grades[j]=v
 else if(field==='board')r.name=v
 else if(field==='card')r.cards[j]=v
 renderOptions()
 $('options').querySelector(`[data-field="${field}"][data-i="${i}"][data-j="${j}"]`)?.focus({preventScroll:true})
})
function go(n){
 serial++;busy=false;step=n;feedback();render()
 window.scrollTo({top:0,behavior:'instant'})
}
function pick(i){
 if(step===3)return
 const r=current().items[i]
 if(!styleOf(r)||team().some(t=>t.name===r.name))return
 current().pick=i;go(step+1)
 notify(display(r.name)+' · '+styleOf(r).name+' 已入队')
}
function back(i){
 for(let d=i;d<3;d++)state[d].pick=null
 go(i)
}
function summaryText(){
 const v=winner(),r=current().items[v.index],all=team(),pos=DraftRank.formation(all,DB)
 return ['虚环 · 天平赛',...three(i=>{const a=all[pos.indexOf(i+1)];return (i+1)+'号位　'+display(a.name)+' · '+styleOf(a).name}),sides[v.index]+'芯盒 · '+r.name,'心得卡　'+r.cards.join('、'),...v.reasons,v.placement].filter(Boolean).join('\n')
}
async function copy(){
 const text=summaryText()
 try{await navigator.clipboard.writeText(text);notify('阵容与芯盒已复制')}
 catch{modal('复制阵容与芯盒',`<textarea aria-label="方案文字" readonly>${esc(text)}</textarea><p>浏览器未允许自动复制，请按 Ctrl + C 复制已选内容。</p>`);$('modalContent').querySelector('textarea').select()}
}
function help(){
 modal('怎样使用天平赛助手',`<div class="guide"><h3>选人时</h3>
 <p>每轮截取「备选机体列表」，保留从上到下三行完整的立绘、名字和评级。选择图片、拖入或直接按 Ctrl + V 粘贴均可。</p>
 <p>每行都能重选角色。请按游戏中的实际风格选择名称，例如恬豆的「战豆」或「奶豆」。改换角色会清空原风格，只有一种可用风格时会自动填入。评级可修改或留空。</p>
 <p>选好三个风格后会自动推荐。可点「选入」自行决定，点已完成的轮次可以回去修改。需要快速体验时，每一轮都可以载入示例。</p>
 <h3>选择芯盒时</h3><p>截取横排三个完整芯盒，包含标题、标志与下方三张心得卡。即便芯盒同名，仍会按附卡分别比较。识别不全或旧卡图标相同时可手动修正。</p>
 <h3>推荐的依据</h3><p>选人时结合可用风格的技能、定位、推荐站位、队伍互补及三维评级。选芯盒时比较出战人数、加星条件、附卡属性与摆放条件。站位和摆法仅作建议，未模拟实际胜率、敌方阵容或全部开格情况。</p>
 <h3>本地处理</h3><p>截图只在当前页面识别，关闭或刷新会清空本局。无需联网或安装插件。</p></div>`)
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]')
 if(!b||b.disabled)return
 const act=b.dataset.act,i=Number(b.dataset.i),n=Number(b.dataset.to)
 switch(act){
 case 'file':$('file').click();break
 case 'sample':demoRound();break
 case 'help':help();break
 case 'preview':modal('本轮截图',`<img class="full" src="${current().preview}" alt="本轮截图">`);break
 case 'close':$('dialog').close();break
 case 'pick':pick(i);break
 case 'step':
  if(n>=step)return
  if(n===step-1)back(n)
  else modal('回到'+steps[n]+'？','<p>将保留每轮截图和下拉菜单内容。从该轮起，需要重新确认入队人选。</p>',button('close','取消','border')+button('rewind','返回重选','primary',`data-to="${n}"`))
  break
 case 'rewind':$('dialog').close();back(n);break
 case 'reset':
  modal('重新开始天平赛？','<p>本局已选角色、截图和手动修改都会清空。</p>',button('close','取消','border')+button('clear','清空本局','primary'));break
 case 'clear':$('dialog').close();state=fresh();go(0);notify('已清空本局');break
 case 'copy':copy();break
 case 'compare':modal('三名候选对比',ranking.map((v,k)=>{
  const r=current().items[v.index]
  return `<article><h3>${!k?'推荐 · ':''}${places[v.index]}　${display(r.name)} · ${styleOf(r).name}</h3>${explain(v)}</article>`
 }).join(''));break
 case 'details':{
  const r=current().items[i],v=ranking.find(z=>z.index===i)
  modal(sides[i]+' · '+r.name,`<p>${r.cards.join(' / ')}</p>${explain(v)}`);break
 }
 }
})
// 先解码至画布，再交给本地识别器。多次导入时只应用最新结果。
function crop(canvas,rect,limit){
 if(!rect||!rect[2]||!rect[3])return ''
 const [x,y,w,h]=rect,ratio=Math.min(1,limit/Math.max(w,h)),out=document.createElement('canvas')
 out.width=Math.max(1,Math.round(w*ratio));out.height=Math.max(1,Math.round(h*ratio))
 out.getContext('2d').drawImage(canvas,x,y,w,h,0,0,out.width,out.height)
 return out.toDataURL('image/jpeg',.92)
}
async function readImage(input,demo=false){
 if(!input||$('dialog').open)return
 if(!demo&&(!input.type.startsWith('image/')||input.type.includes('svg'))){feedback('请选择游戏截图，支持 PNG、JPG 和 WebP。');return}
 const ticket=++serial,box=step===3
 busy=true;renderSource();feedback()
 const url=demo?input:URL.createObjectURL(input)
 try{
  const img=new Image();img.src=url;await img.decode()
  if(ticket!==serial)return
  const scale=Math.min(1,4096/Math.max(img.naturalWidth,img.naturalHeight))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale))
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0,canvas.width,canvas.height)
  const pixels=ctx.getImageData(0,0,canvas.width,canvas.height)
  const hits=(box?window.BoxOCR:window.HeroOCR).scan(pixels)
  if(hits.length!==3){
   feedback((box?'未定位到横排三个完整的芯盒，请保留标题和底部附卡。':'未定位到完整的三行机体，请保留头像、姓名和评级。')+' 本轮输入已保留，也可直接手动选择。')
   return
  }
  let uncertain=false
  const items=hits.map((v,i)=>{
   const t=empty(box)
   if(box){
    t.name=DB.boards.some(b=>b.name===v.name)?v.name:''
    t.cards=v.cards.map(c=>cards.has(c.name)?c.name:'')
    if(!t.cards.every(Boolean)||v.cards.some(c=>c.confidence<.55))uncertain=true
   }else{
    t.original=t.name=person(v.name)?v.name:''
    t.grades=three(j=>DB.grades.includes(v.grades[j])?v.grades[j]:'')
    t.photo=crop(canvas,v.portrait,150)
    const st=styleList(t.name)
    if(demo)t.style=st.find(s=>s.name===demoStyles[step][i])?.styleId||''
    else if(st.length===1)t.style=st[0].styleId
    if(!t.grades.every(Boolean))uncertain=true
   }
   if(!t.name||v.confidence<.7)uncertain=true
   return t
  })
  if(ticket!==serial)return
  state[step]={items,demo,preview:crop(canvas,[0,0,canvas.width,canvas.height],1800),pick:null}
  if(uncertain)feedback(box?'部分芯盒或附卡识别不确定，请核对下拉菜单。':'部分姓名或评级不确定，请对照截图修正。')
  renderOptions()
 }catch(error){
  if(ticket===serial)feedback('图片读取失败，请改用完整的 PNG 或 JPG 截图。也可在下方手动选择。')
 }finally{
  if(!demo)URL.revokeObjectURL(url)
  if(ticket===serial){busy=false;renderSource()}
 }
}
$('file').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(f)readImage(f)})
document.addEventListener('paste',e=>{
 if($('dialog').open)return
 const image=Array.from(e.clipboardData?.items||[]).find(t=>t.type.startsWith('image/'))
 if(image){e.preventDefault();readImage(image.getAsFile())}
})
document.addEventListener('dragover',e=>{e.preventDefault();if(!$('dialog').open)$('source').classList.add('drag')})
document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('source').classList.remove('drag')})
document.addEventListener('drop',e=>{
 e.preventDefault();$('source').classList.remove('drag')
 if(e.dataTransfer?.files?.length)readImage(e.dataTransfer.files[0])
})
render()
createBanner().catch(()=>{})
})()

