// 天平赛离线排序。内部得分只用于比较同一轮选择，不代表实测战力或胜率。
(function(root){
'use strict'
const grades='F F+ E- E E+ D- D D+ C- C C+ B- B B+ A- A A+ S S+ SS'.split(' ')
const dimensions=['意志','逻辑','感知']
const tagNames=['','格挡','闪避','会心','破招']
// 每项均按对应形态的游戏说明概括，保留触发前提。其余字段为组队策略标签。
const tactics={
 '七杀':{burst:true,tip:'第3回合可消耗全部行动值打出高额直伤。'},
 '破军':{burst:true,tip:'全队耗行动值可叠黑星增攻，破防敌人时有条件追击。'},
 '心之渊':{sustain:true,tip:'损失抗压可叠格挡，自身破防时可反击回血。'},
 '鲨之海':{tip:'造成破招或直伤可叠撕咬，在2号位逐层增攻。'},
 '铁壁':{tip:'闪避可蓄内劲提高格挡，消耗内劲可触发追击。'},
 '霸摔':{buff:'破招',tip:'连携可叠拳势提升全队破招，还能逼退敌方前排。'},
 '战豆':{buff:'闪避',tip:'连携命中可提高全队闪避，宇宙叠满可追击。'},
 '奶豆':{sustain:true,healAll:true,reentry:true,tip:'自身或队友破防时可登场，为全队恢复抗压。'},
 '砥牙':{sustain:true,cover:true,tip:'在后排替1号位分担抗压伤害，耗尽后可反击救援。'},
 '武牙':{reentry:true,tip:'每次进入1号位都能叠刃魂，行动点耗尽时可翻倍。'},
 '圣恩':{tip:'首次登场获得圣衣，受击消耗圣衣减伤并蓄反击。'},
 '王道':{cover:true,tip:'为1号位减伤，闪耀叠够后可跟随队友核心招式追击。'},
 '不灭之塔':{tip:'抗压比例领先时提升格挡，但自身闪避固定为零。'},
 '至高之塔':{slow:true,burst:true,tip:'要先触发连携才能解除封印并恢复行动值。'},
 '大馋麂子':{tip:'会心可转移饥饿，叠够后能吞吃敌人，但会削弱自身。'},
 '好大哥':{slow:true,eats:true,tip:'破招为全队最高时，连携可吞吃队友，需规划牺牲顺序。'},
 '运筹帷幄':{cover:true,giveFront:true,tip:'在后排会把部分破招和会心提供给1号位。'},
 '以身入局':{reentry:true,tip:'站1号位能将部分伤害分给队友，破防后与3号位换位。'},
 '怠惰之罪':{slow:true,tip:'连携可施加睡意，斩杀还需满足回合、站位与同接条件。'},
 '贪婪之罪':{sustain:true,tip:'开局扣除部分抗压换取命中恢复，低同接时可追击。'},
 '傻子前辈':{tip:'我方行动时叠豹击率提高全队伤害，后续可封特殊资源。'},
 '幸运豹豹':{tip:'触发破招或会心能积累豹复心，叠够后可连携追击。'},
 '不灭之纸':{sustain:true,tip:'真纸棒提高格挡，每消耗10层可反击并恢复自身抗压。'},
 '冲锋之骑':{burst:true,slow:true,tip:'末次行动后可追击，连续赢下会心对抗还有额外直伤。'},
 '街斗士':{tip:'破防前格挡可叠减伤，濒败追击若未取胜会直接落败。'}
}
const actor=(u,DB)=>{
 const style=DB.styles.find(x=>x.characterName===u.name&&+x.styleId===+u.style&&x.available!==false)
 if(!style)return null
 const v=tactics[style.name]||{}
 const roles=style.roles||[],positions=style.recommendedPositions||[]
 const attrs=(style.recommendedAttributes||[]).filter(v=>tagNames.includes(v))
 return {...v,u,style,positions,attrs,tank:roles.includes('承伤'),damage:roles.some(r=>['输出','伤害','斩杀'].includes(r)),control:roles.includes('控制')}
}
const permutations=[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]
// 先让尽可能多的机体处于推荐位，再处理位置有冲突时的前后排分工。
function lineup(actors){
 let best=null
 for(const order of permutations){
  let matched=0,tie=0
  for(let i=0;i<actors.length;i++){
   const t=actors[i],pos=order[i]
   if(!t)continue
   if(t.positions.includes(pos))matched++
   if(pos===1)tie+=t.tank?5:t.positions.includes(1)?3:-2
   if(pos===2&&t.healAll)tie+=2
   if(pos===3&&t.cover)tie++
   if(pos===1&&t.style.name==='鲨之海')tie-=4
   if(t.positions.length===1&&t.positions[0]===pos)tie++
  }
  if(!best||matched>best.matched||matched===best.matched&&tie>best.tie)
   best={matched,tie,positions:order.slice(0,actors.length)}
 }
 return best
}
function formation(team,DB){return lineup(team.map(u=>actor(u,DB))).positions}
function gradeInfo(u){
 const list=(u.grades||[]).slice(0,3).map((v,i)=>({i,v,k:grades.indexOf(String(v||'').trim().toUpperCase().replace(/−/g,'-'))})).filter(x=>x.k>=0)
 // 只使用等级的顺序，未知项不推算实际属性值。
 const mean=list.reduce((n,t)=>n+t.k,0)/Math.max(1,list.length)
 const value=list.length?(mean-grades.indexOf('B'))*Math.min(1,list.length/3):0
 return {list:list.sort((a,b)=>b.k-a.k),value}
}
function heroes(team,candidates,DB){
 const allies=team.map(v=>actor(v,DB)).filter(Boolean)
 const hasDmg=allies.some(t=>t.damage),hasTank=allies.some(t=>t.tank)
 const hasFront=allies.some(t=>t.positions.includes(1))
 const frontOnly=allies.find(t=>t.positions.join()==='1')
 const hasFlexFront=allies.some(t=>t.positions.includes(1)&&t.positions.length>1)
 return candidates.map((u,index)=>{
  const a=actor(u,DB),duplicate=team.some(t=>t.name===u.name)
  if(!a||duplicate)return {index,eligible:false,score:-Infinity,reasons:[duplicate?'这名角色已经入队。':'请核对角色和机体风格。'],positions:formation(team,DB)}
  const all=allies.concat(a),layout=lineup(all),pos=layout.positions.at(-1)
  const fit=a.positions.includes(pos),g=gradeInfo(u)
  let score=g.value*1.25+(layout.matched-all.length)*14
  if(all.length<3)score+=(a.positions.length-1)*2
  if(a.tank&&!hasTank)score+=4
  if(a.damage&&!hasDmg)score+=a.tank?4:7
  if(a.healAll&&!allies.some(t=>t.healAll))score+=6
  else if(a.sustain&&!allies.some(t=>t.sustain))score+=2
  if(a.slow)score-=1.5
  if(a.eats&&allies.some(t=>t.healAll))score-=2
  if(a.control&&!allies.some(t=>t.control))score+=1.5
  if(!hasFront&&a.positions.includes(1))score+=all.length===3?7:1
  if(all.length===3&&hasFlexFront&&!frontOnly&&a.positions.join()==='1'&&fit)score+=3
  if(all.length===3&&!all.some(t=>t.damage))score-=6
  if(all.length===3&&!all.some(t=>t.tank||t.cover))score-=4
  const pair=[]
  for(const ally of allies){
   const name=ally.style.name
   if(a.buff&&ally.attrs.includes(a.buff)||ally.buff&&a.attrs.includes(ally.buff)){
    const attr=a.buff&&ally.attrs.includes(a.buff)?a.buff:ally.buff
    score+=3
    pair.push('与'+name+'配合，可用全队'+attr+'增益强化推荐属性。')
   }
   if(a.reentry&&ally.reentry){
    score+=2
    pair.push('与'+name+'轮换登场，可多次利用入场效果。')
   }
   if(a.cover&&ally.positions.includes(1)||ally.cover&&a.positions.includes(1)){
    score+=2
    pair.push('与'+name+'组成前后排，后排能支援1号位。')
   }
   if(a.healAll&&ally.damage||ally.healAll&&a.damage){
    score+=2
    pair.push(a.healAll?'为'+name+'提供全队续航，争取更多输出机会。':name+'负责恢复抗压，'+a.style.name+'补充输出。')
   }
   if(a.attrs.some(t=>ally.attrs.includes(t)))score+=0.5
  }
  const reason=pair[0]||(!allies.length?
    a.healAll?'首轮拿团队恢复，后面可灵活补输出或前排。':a.tank?'先拿承伤位，后续可优先补输出。':a.damage?'先确定输出核心，后续补承伤与续航。':'先保留辅助选择，后续补输出和前排。':
    !hasDmg&&a.damage?'队伍缺少输出，可补上主要伤害。':!hasTank&&a.tank?'补上承伤位，给现有输出创造机会。':
    !hasFront&&pos===1?'补齐1号位，给现有队友保留后排位置。':a.control?'增加控制手段，打乱对方节奏。':
    layout.matched<all.length?'与已有机体存在站位冲突，需调整出战顺序。':'现有队友和这台机体都能排到推荐站位。')
  const stat=g.list[0]
  const extra=stat?'，'+dimensions[stat.i]+' '+stat.v:''
  const seat=!fit?'推荐位冲突，暂排'+pos+'号位':layout.matched<all.length?'建议'+pos+'号位，需调整队友站位':all.length===3?'可排'+pos+'号位，三人均在推荐位':a.positions.length>1?'推荐'+a.positions.join('、')+'号位':'推荐'+pos+'号位'
  const reasons=[a.tip||a.style.coreMove,reason,seat+extra+'。']
  return {index,eligible:true,score,reasons,positions:layout.positions}
 }).sort((a,b)=>b.score-a.score||a.index-b.index)
}
// 仅比较三张初始卡之间可以从文本确认的几何条件。枚举局部形状，不承诺开局即有空格。
// 不把角色三维字母强行换算成数值，也不把未实测的星数当成战力。
const patterns=[]
for(let p=0;p<9;p++)for(let q=0;q<9;q++)for(let r=0;r<9;r++){
 const a=[p,q,r]
 if(new Set(a).size===3&&Math.min(...a.map(v=>v%3))===0&&Math.min(...a.map(v=>Math.floor(v/3)))===0)patterns.push(a)
}
const rule=(c,re)=>re.test(c?.rules?.[0]||'')
function spatial(cards){
 if(cards.length!==3||cards.some(c=>!c))return {score:0,placement:''}
 let best=null
 for(const cells of patterns){
  const row=cells.map(v=>Math.floor(v/3)),col=cells.map(v=>v%3)
  let score=0,main=0,peak=0
  for(let i=0;i<3;i++){
   const c=cards[i],others=[0,1,2].filter(j=>j!==i)
   const nearby=others.filter(j=>Math.abs(row[j]-row[i])+Math.abs(col[j]-col[i])===1)
   const around=others.filter(j=>Math.max(Math.abs(row[j]-row[i]),Math.abs(col[j]-col[i]))===1)
   const sameRow=others.filter(j=>row[j]===row[i]),sameCol=others.filter(j=>col[j]===col[i])
   const match=(indices,attr)=>indices.filter(j=>cards[j].attribute===attr).length
   // 表中的第二条常有角色或感知门槛，只对首条确定的卡间条件排序。
   const text=c.rules?.[0]||''
   let fit=0
   if(text.includes('每相邻1张心得卡'))fit=nearby.length
   else if(text.includes('同列恰好2张心得卡'))fit=sameCol.length===1?2:0
   else if(text.includes('同行恰好2张心得卡'))fit=sameRow.length===1?2:0
   else if(text.includes('相邻恰好1张心得卡'))fit=nearby.length===1?2:0
   else if(text.includes('同列无其他心得卡'))fit=!sameCol.length?1:0
   else if(text.includes('同列心得卡均为会心卡'))fit=match(sameCol,'会心')===sameCol.length?sameCol.length:0
   else if(text.includes('同行至少3张会心卡'))fit=match(sameRow,'会心')===2?2:0
   else if(text.includes('周围8格有破招卡'))fit=match(around,'破招')>0?match(around,'破招')+match(around,'会心'):0
   else if(text.includes('周围8格有闪避卡'))fit=match(around,'闪避')?around.length:0
   else if(text.includes('周围8格有会心卡'))fit=match(around,'会心')?around.length:0
   else if(text.includes('本卡及周围8格心得卡'))fit=around.length
   else if(text.includes('周围8格内的格挡卡'))fit=match(around,'格挡')
   else if(text.includes('相邻无格挡卡'))fit=match(nearby,'格挡')?0:1
   else if(rule(c,/相邻无心得卡/))fit=nearby.length===0?1:0
   else if(text.includes('同行心得卡'))fit=sameRow.length
   else if(text.includes('同列心得卡'))fit=sameCol.length
   else if(text.includes('同行有其他'))fit=match(sameRow,c.attribute)>0?2:0
   else if(text.includes('同列有其他'))fit=match(sameCol,c.attribute)>0?2:0
   else if(text.includes('同行'))fit=match(sameRow,c.attribute)
   else if(text.includes('同列'))fit=match(sameCol,c.attribute)
   else if(/相邻(?:有|每有1张)?(?:破招|会心|格挡|闪避)卡/.test(text))fit=match(nearby,c.attribute)
   score+=fit
   const importance=fit+(text.includes('每相邻1张心得卡')?0.7:0)+nearby.length*0.05
   if(importance>peak){main=i;peak=importance}
  }
  const compact=Math.max(...row)+Math.max(...col),ties=nearCenter(cells,main)
  if(!best||score>best.score||score===best.score&&(compact<best.compact||compact===best.compact&&ties>best.ties))
   best={score,compact,ties,main,cells,row,col}
 }
 function nearCenter(cells,i){
  // 优先用左上角作描述基准，避免无意义的空行或空列。
  return -cells[i]
 }
 if(!best.score)return {score:0,placement:''}
 const {main,row,col}=best
 const dir=(d,a,b)=>d===0?'':(d<0?a:b)+Math.abs(d)+'格'
 let detail=[0,1,2].filter(j=>j!==main).map(j=>cards[j].name+'放'+dir(col[j]-col[main],'左','右')+dir(row[j]-row[main],'上','下')).join('，')
 const lock=cards.find((c,i)=>rule(c,/同列恰好2张心得卡/)&&col.filter(v=>v===col[i]).length===2)
 if(lock)detail+='，'+lock.name+'所在列只留两张心得卡'
 const rowLock=cards.find((c,i)=>rule(c,/同行恰好2张心得卡/)&&row.filter(v=>v===row[i]).length===2)
 if(rowLock)detail+='，'+rowLock.name+'所在行只留两张心得卡'
 const required=cards.filter(c=>rule(c,/相邻有角色/))
 if(required.length)detail+='。'+required.map(c=>c.name).join('、')+'还需紧邻角色'
 return {score:best.score,placement:'可用空格足够时，以'+cards[main].name+'为中心，'+detail+'。'}
}
const boardRules={
 '村好剑':{axis:0,boost:'相邻角色最高意志每满200，心得卡加1星。',effect:'至少两人时，2号位首次登场后全队驻场增伤提高15%。'},
 '三角进攻':{axis:1,tags:['会心','闪避'],boost:'芯盒逻辑每满240，匹配卡各加1星，上限5星。',effect:'三人同上时，邻接至少两名角色的卡可加10星。'},
 '区域骑士':{axis:2,tags:['破招','格挡'],boost:'团队感知每满300，匹配卡各加1星，上限5星。',effect:'角色占特殊格可提高驻场增伤，特殊格卡加4星须恰好两人。'},
 '聚光灯':{axis:0,boost:'角色意志每满200，相邻心得卡加1星。',effect:'限单人上阵，需要在三名机体中另选主力。'},
 '合锋破阵':{axis:2,tags:['破招','会心'],boost:'团队感知每满300，匹配卡各加1星，上限5星。',effect:'三人同上时，角落角色相邻的卡可加5星。'},
 '芯盒储备B':{axis:2,boost:'团队感知每满300，不邻接角色的卡加2星，上限5星。',effect:'三人同上时，格挡策略克制可提高1号位格挡。'}
}
function boxes(team,choices,DB){
 const actors=team.map(t=>actor(t,DB)).filter(Boolean)
 const counts=new Map()
 for(const a of actors)for(const attr of a.attrs)counts.set(attr,(counts.get(attr)||0)+1)
 const byName=new Map()
 for(const card of DB.chess)if(!byName.has(card.name)||card.group!=='基础'){
  byName.set(card.name,{...card,attribute:card.attribute||tagNames[card.tag]})
 }
 const positions=formation(team,DB)
 return choices.map((choice,index)=>{
  const name=choice.name,board=DB.boards.find(x=>x.name===name)
  const ruleSet=boardRules[name]
  const cards=(choice.cards||[]).map(v=>{const name=typeof v==='string'?v:v?.name;return byName.get(name==='爆言'?'暴言':name)})
  if(!ruleSet||!board||cards.length!==3||cards.some(c=>!c))
   return {index,eligible:false,score:-Infinity,matchedCards:0,bonusCards:null,reasons:['请先核对芯盒和三张自带心得卡。'],positions,placement:''}
  const tags=ruleSet.tags||[],bonusCards=tags.length?cards.filter(c=>tags.includes(c.attribute)).length:null
  const matchedCards=cards.filter(c=>counts.has(c.attribute)).length
  const recipients=actors.filter(a=>cards.some(c=>a.attrs.includes(c.attribute)))
  const declaredTags=cards.map(c=>c.attribute)
  const combo=spatial(cards),full=team.length>=3
  const roleCap=board.max??board.maxMember??3
  const axis=team.map(u=>grades.indexOf(String(u.grades?.[ruleSet.axis]||'').trim())).filter(v=>v>=0)
  const grade=axis.length?axis.reduce((a,b)=>a+b,0)/axis.length-grades.indexOf('B'):0
  const mismatch=Math.max(0,team.length-roleCap)
  // 队伍容量优先。匹配当前卡色、后续选卡方向、可组成的相邻条件在同一容量下比较。
  const affinity=tags.reduce((n,tag)=>n+(counts.get(tag)||0),0)
  const three=full&&[2,5].includes(board.kind)?2.8:full&&board.kind===3?-1:0
  const score=-mismatch*30+matchedCards*2.5+recipients.length*1.5+
   (bonusCards??1.5)*2+affinity*0.8+three+combo.score*0.55+grade*0.35
  const cardStats=[...new Set(declaredTags)].map(tag=>declaredTags.filter(v=>v===tag).length+'张'+tag+'卡').join('、')
  const who=recipients.map(a=>a.style.name).join('、')
  const heroReason=who?cardStats+'，契合'+who+'的推荐属性。':cardStats+'，没有命中队伍指定属性。'
  const bonusReason=tags.length?bonusCards?ruleSet.boost.replace('匹配卡各',bonusCards+'张匹配卡各'):'自带卡不符合'+tags.join('、')+'加星条件。':ruleSet.boost
  const teamReason=name==='区域骑士'&&full?'三人同上时，特殊格心得卡的额外4星无法触发。':ruleSet.effect
  return {index,eligible:true,score,matchedCards,bonusCards,positions,reasons:[heroReason,bonusReason,teamReason],placement:combo.placement}
 }).sort((a,b)=>b.score-a.score||a.index-b.index)
}
const api={heroes,boxes,formation}
if(typeof module!=='undefined'&&module.exports)module.exports=api
else root.DraftRank=api
})(globalThis)
