const signed=x=>x>0?'+'+fmt(x):fmt(x);
const labelOf=(b,q)=>card(S.deck[b.slots[q]][0]);
const statText=(d,lv)=>Object.entries(d.values[lv-1]).map(([k,v])=>`${k} +${v}%`).join(' · ');
function neighbours(q){return liveUnits().filter((u,i)=>view.props[q].bits&(1<<i)).map(u=>esc(u.name)).join('、')}
function detailTrait(d,logic){let t=DB.traits[d.feature];if(!t)return '';
 return t.template.replace(/\{(\d+)\}/g,(_,num)=>{let values=t.fields[num]?.values;return values?.[Math.min(values.length-1,Math.floor(logic/50))]??'待核对'})}
function why(q){
 let u=view.occ[q],b=plan(),sp=S.special.includes(q);
 if(u>=0)return `为${esc(liveUnits(b)[u].name)}留出 ${range(b.roles[u])}`+(sp&&preset().kind===3?' · 覆盖特性格':'');
 if(b.slots[q]>=0)return (spaceMode()?'预留卡位':`放<span class="qualityName q${labelOf(b,q).rarity}">${labelOf(b,q).name}</span> · ${view.vals[q]}★`)+(sp?' · 特性格':'')+(view.props[q].n?' · 邻接 '+view.props[q].n+' 人':'');
 return '连接后续位置，保留四向开格路径'
}
function stats(){
 const r=view,p=preset(),s=r.stars,attack=s*(p.kind===4?2:1),hp=attack*15+(p.kind===5&&s>=100?3*s:0),follow=Math.min(50,s)*30+Math.max(0,s-50)*60+(p.kind===6?10*s:0);
 return [['攻击',attack],['抗压',hp],['同接',follow]]
}

function scoreLabel(b){
 const g=activeGoal();
 return g==='mix'?(b.value/10000).toFixed(2)+' 分':g==='space'?b.geo.toFixed(2)+' 分':g==='stars'?b.stars+' ★':fmt(b.value)
}
function comparison(){
 const g=activeGoal(),geom=g==='space';
 return `<div class="compare"><div class="line"><span>出战</span><span>${({mix:'综合分',sum:'拼点和',stars:'总星数',top3:'前三项',min:'最弱项',space:'格位分',power:'增量',link:'邻接'})[g]}</span><span>${g==='stars'||geom?'邻接':'总星'}</span><span>出战机体</span><span>验证</span></div>`+nums.map(n=>{
  const r=cache[n],custom=n===S.count&&plan()?.manual,p=custom?plan():r?.best[0],v=p?E.inspect(config(n,p),p):null,dis=n>countCap();
  const why=dis?n>preset().max?'芯盒人数受限':'候选不足':jobs[n]?'计算中…':r?(r.minExtra?'还缺 '+r.minExtra+' 格':r.reason?.includes('必上')?'必上人数超限':r.reason?.includes('最低分')?'分项未达标':r.reason?.includes('停止')?'已停止':'未找到可行方案'):'等待计算';
  return `<button class="line ${S.count===n?'chosen':''}" data-a="count-${n}" ${dis?'disabled':''}><span>${n} 人${!custom&&preferred===n?' ✓':''}</span>${v?`<b>${geom?v.geo.toFixed(2):scoreLabel(p).replace(' 分','')}</b><span>${g==='stars'||geom?v.links:v.stars}</span><span>${p.ids.map(i=>pad(i+1)).join(' ')}</span><small>${custom?'手动':jobs[n]?'计算中':r.exact?'已穷举':'搜索'}</small>`:`<span class="wide">${why}</span>`}</button>`
 }).join('')+'</div>'
}
function crewDetails(b,r){
 const ref=b.reference||result.reference;
 const show=(v,i)=>fmt(i===2||i===3?v/1000:v);
 return `<h3>${goals[activeGoal()]} · ${scoreLabel(b)}</h3><p>${esc(descGoal[activeGoal()])}</p>`+
 (b.parts?`<div class="metricRow"><small>分项</small><small>方案值</small><small>计分基准</small><small>得分</small></div>${partNames.map((name,i)=>`<div class="metricRow"><span>${name}</span><span>${show(r.metrics[i],i)}</span><span>${show(ref[i],i)}</span><b>${(b.parts[i]/10000).toFixed(2)} / ${E.weight[i]}</b></div>`).join('')}<p class="tip">各人数共用本轮的分项最高值。手动调整高于该值时，该项按满分计算。以万分之一分比较最低限制和排序，显示时保留两位。某项最高为 0 时该项得 0 分。</p>`:'')+
 `<h3>拼点与基础面板</h3><p>${combat.map((k,i)=>k+' '+r.peaks[i]).join('　')}<br>四项合计 ${r.sum}　最高三项 ${r.top3}　最弱项 ${r.min}</p>`+
 r.people.map((m,i)=>`<h3>${pad(unitNumber(i))}　${esc(liveUnits(b)[i].name)}　${range(b.roles[i])}</h3><p>${combat.map((k,j)=>k+' '+m.values[j]).join('　')}<br>攻击 ${m.attack.toFixed(1)}（相邻卡 +${+m.atk.toFixed(2)}%）　抗压 ${m.pressure.toFixed(1)}（+${+m.hp.toFixed(2)}%）${liveUnits(b)[i].highest?'<br>✓ '+liveUnits(b)[i].highest+'严格最高':''}</p>`).join('')+
 `<p>计分特性 ${r.metrics[4]} 种　${[...new Set(r.active.map(q=>labelOf(b,q).name))].join('、')||'无'}。加星感知 ${config(S.count,b).team}，芯盒逻辑 ${r.logic}。百分比先乘基础面板，再叠加芯盒固定值。意志发挥和临场效果未折算。</p><h3>总星与芯盒固定值</h3>`
}

function setupGuide(){
 const hasUnits=S.units.length>0,hasCards=S.deck.length>0;
 const row=(a,symbol,name,detail,done)=>btn(a,`<i>${icon(done?'tick':symbol,19)}</i><span><strong>${name}</strong><small>${detail}</small></span>${icon('forward',16)}`,'setupRow'+(done?' complete':''));
 return `<div class="setupGuide">
  <div class="startMark">${icon('grid',31)}${icon('sparkle',17)}</div>
  <h2>${!hasUnits&&!hasCards?'开始配卡':!hasUnits?'添加出战机体':'添加心得卡'}</h2>
  <p>${spaceMode()?'添加机体后即可规划通用卡位。':'选好机体和心得卡后，自动计算推荐摆法。'}</p>
  ${row('edit','grid','核对棋盘',`已开 ${S.open.length} 格 · 可再开 ${S.k} 格`,false)}
  ${row('units','person',hasUnits?'候选机体':'添加候选机体',hasUnits?`已添加 ${S.units.length} 台`:'手动填写或识别属性截图',hasUnits)}
  ${spaceMode()?'':row('pickCard','cards',hasCards?'心得卡背包':'添加心得卡',hasCards?`已添加 ${S.deck.length} 张`:'在卡库选择等级，点击加号',hasCards)}
  ${hasUnits&&!hasCards?btn('planSpace','先只算格位'+icon('arrow',15),'flat'):''}
 </div>`
}

function reportUI(){
 const b=plan(),r=view,p=preset(),space=spaceMode(),j=jobs[S.count];
 $('#rightHead').innerHTML=`<h2>${icon('chart',18)}方案分析</h2><div class="grow"></div>`+(b&&!editing?btn('copy',icon('copy',15)+'清单','flat')+btn('png',icon('image',15)+'图片','flat'):'');
 let area=$('#report');
 if(editing){area.innerHTML=`<div class="empty">${icon('pen',30)}<h3>正在校准棋盘</h3>按游戏内的当前状态点选已开格和特性格后，点击「完成」。</div>`;return}
 if(!canSolve()){area.innerHTML=setupGuide();return}
 let html=comparison();
 if(liveUnits().some(u=>!u.w&&!u.l&&!u.p))html+='<p class="tip">有出战选手尚未填写属性，当前按 0 计算。请在「候选机体」中补全。</p>';
 if(!b){area.innerHTML=html+`<div class="empty">${icon(j?'sparkle':'grid',29)}<h3>${!result||j?'计算中…':'暂无可用方案'}</h3><p>${esc(result?.reason||'正在比较开格位置和选手、卡片的组合。')}</p>${result?.minExtra?btn('need','将预算设为 '+result.minUnlock+' 格','accent'):result&&!j?btn('retry','重新计算'):''}</div>`;return}
 const selected=b.reflow?'换卡重排 · '+(b.reflow.exact?'穷举最优':'搜索最佳'):b.manual?'手动调整':index&&b.rank<result.best[0].rank?'备选方案':result.exact?'穷举最优':'搜索最佳';

 html+=`<div class="score"><div><small>${S.count} 人 · ${selected}</small><div class="big">${space?r.geo.toFixed(2)+' 分':scoreLabel(b)}</div></div><div class="scoreRight">${space?`通用卡位 ${r.filled} 个<br>双邻接 ${r.dual} 个`:`${r.stars}★　·　${r.filled}/${S.deck.length} 张　·　${r.metrics[4]} 特性<br>${liveUnits(b).map(u=>esc(u.name)).join(' / ')}`}</div></div>`;
 const unused=space?[]:S.deck.map((_,i)=>i).filter(i=>!b.slots.includes(i));
 const reserve=S.units.filter((u,i)=>!b.ids.includes(i));
 const sense=S.senseMode==='active'?candidateSense(liveUnits(b)):S.team;
 if(!space||reserve.length)html+=`<div class="crewReadout">${space?'':`<span>加星感知 <b>${sense}</b> · ${S.senseMode==='active'?'仅出战':S.teamManual?'团队手填':'团队合计'}</span>`}${reserve.length?`<span>替补　${reserve.map(u=>esc(u.name)).join(' / ')}</span>`:''}${unused.length?btn('unused','未放入 '+unused.length+' '+icon('down',12),'flat toUnused'):''}</div>`;
 if(!space)html+=`<button class="peaks" data-a="math" title="查看机体和评分明细">${combat.map((t,i)=>`<span class="t${[4,1,3,2][i]}">${t}<b>${r.peaks[i]}</b></span>`).join('')}</button>`;
 if(!space)html+=`<div class="stats">${stats().map(([k,v])=>`<span>${k} <b>+${fmt(v)}</b></span>`).join('')}</div>`;
 html+=`<div class="hrow">${result.best.map((a,i)=>seg('alt-'+i,'方案 '+(i+1),!b.manual&&index===i)).join('')}<div class="grow"></div>${btn('math','收益明细','flat')}</div>`;
 html+=`<p class="tip">${b.manual?`原方案 ${index+1} 为 ${scoreLabel(result.best[index])} · ${space?`现有邻接 ${r.links} 人次`:`总星变化 ${signed(r.stars-result.best[index].stars)}★`}。切换方案可返回推荐。`:space?(!S.deck.length?'背包为空，暂按格位估算。加卡后自动重算。':'仅比较格位权重，未使用背包。'):result.exact?'已在当前模型与输入范围内穷举。':'已搜索 '+fmt(result.tries)+' 种摆法，未证明全局最优。'}</p>`;
 if(!space&&!r.filled&&S.deck.length&&S.open.length+S.k<=4*S.count)html+='<p class="tip activeBonus">机体已占满可用格子。请核对「拥有开格数」或在「编辑棋盘」中补上已开格。</p>';
 if(!space)html+=situational()+original();
 const rest=S.k-b.route.length;
 html+=`<h3>${icon('unlock',16)}推荐解锁 ${b.route.length?btn('acceptRoute','沿用解锁','flat keep'):''}<small>${b.route.length} 格${rest?' · 可省 '+rest+' 次':''}</small></h3>`;
 html+=b.route.map((q,i)=>btn('info-'+q,`<i>${i+1}</i><b>${cell(q)}</b><span>${why(q)}</span>`,'step')).join('')||'<p class="tip">现有格子可完成这套摆法，无需解锁。</p>';
 html+=`<h3>${icon('cards',16)}心得卡位置 <small>${swapWorker?'正在重排…':swapPick?'点击替换 · 原位星数变化':'点击查看联动'}</small></h3>`;
 html+=r.used.map(q=>{
  if(space)return btn('info-'+q,`<b>${cell(q)}</b>　通用卡位 · 邻接 ${r.props[q].n} 人`,'step');
  const d=labelOf(b,q),lv=S.deck[b.slots[q]][1],delta=ex.cards[q],a=r.props[q],t=DB.traits[d.feature];
  if(swapPick&&!swapWorker)return swapTargetRow(q,d,lv);
  return btn('info-'+q,`<span class="pos">${cell(q)}</span><span class="grow"><strong>${d.name}</strong> <small>Lv.${lv}</small><small class="break">${a.n?'邻接 '+neighbours(q):'未邻接选手'} · 全盘净增 ${signed(delta.stars)}★</small>${a.n?`<small class="break">${tags[d.tag]} +${r.stars} / 人　${statText(d,lv)}</small>`:''}${t&&r.active.includes(q)?`<small class="break purple">◇ ${esc(t.short||t.condition)}</small>`:''}</span><b>${r.vals[q]}★</b>`,'placed t'+d.tag+' q'+d.rarity)
 }).join('')||'<p class="tip">全部可用格已被选手占用。</p>';
 if(unused.length)html+=unusedCardsUI(unused);
 area.innerHTML=html;
 if(unused.length)paintSwapHints();
}
function cardDetail(id,lv,q){
 const d=card(id),placed=q!=null,t=DB.traits[d.feature],a=placed?view.props[q]:null;
 let html=`<div class="cardIntro t${d.tag} q${d.rarity}"><span class="sigil">${cardArt(d,25)}</span><span>${tags[d.tag]} · ${qualities[d.rarity]}卡 · Lv.${lv} · 上限 ${d.cap}★${d.desc?`<small class="break">${esc(d.desc)}</small>`:''}</span></div>`;
 if(placed){
  const tr=view.traces[q],raw=tr.reduce((s,x)=>s+x[2],0),delta=ex.cards[q];
  html+=`<h3>本卡 ${view.vals[q]}★ · 全盘净增 ${signed(delta.stars)}★</h3><p>${tr.map(([src,k,v])=>(src===-1?'等级':src===-2?'芯盒':src===q?'自身条件 '+k:cell(src)+' '+labelOf(plan(),src).name+' 的条件 '+k)+' +'+v).join('　/　')}${raw>d.cap?'　/　超出上限扣除 '+(raw-d.cap):''}</p>
  ${boardBonus(q,d)}<p>固定其他摆位，移除这张卡并重新结算后，全盘星数为 ${view.stars-delta.stars}，对抗估值为 ${view.power-delta.power}。联动会相互影响，逐卡净增不能直接相加。</p>`;
  const out=view.used.filter(j=>j!==q&&view.traces[j].some(t=>t[0]===q));
  if(out.length)html+=`<p>向其他卡赠星（截断前）　${out.map(j=>cell(j)+' +'+view.traces[j].filter(t=>t[0]===q).reduce((v,t)=>v+t[2],0)).join('　')}</p>`;
 }
 html+=`<h3>加星条件</h3>${d.rules.map((rule,i)=>`<p>${i+1}　${esc(rule)}</p>`).join('')}<h3>相邻选手收益</h3><p>${placed?(a.n?neighbours(q)+' 各获得 '+tags[d.tag]+' +'+view.stars+'（按面板估算）':'此格未邻接选手，无相邻属性加成。'):'每颗芯盒星为相邻选手增加 1 点'+tags[d.tag]+'值。'}</p><p>Lv.${lv}　${statText(d,lv)}。实际发挥度受意志影响。</p>`;
 if(t)html+=`<h3>特性格效果 ${placed?view.active.includes(q)?'· 已计分':S.special.includes(q)?'· 已覆盖，未计分':'· 未覆盖':''}</h3><p>${esc(placed?detailTrait(d,view.logic):t.desc)}</p><p class="tip">${esc(t.condition||'')}　${placed?'按每 50 逻辑一档估算。':''}需覆盖特性格并满足战斗条件。</p>`;
 dlg((placed?cell(q)+'　':'')+d.name,html);$('#modalHead h2').style.color=qualityInk[d.rarity]
}
function compareSwap(i){
 const b=plan(),c=swapConfig(b),offer=swapHints.get(i);
 let best=null,html='',buttons=btn('dismiss','关闭','sub');
 if(offer){
  const {q,plan:a}=offer;
  html=`<h3 class="betterTitle">更优方案　${offerGain(a,b)}</h3>
   <p>换下 ${cell(q)} 的「${esc(copyName(b.slots[q]))}」，将「${esc(copyName(i))}」排至 ${cell(a.slots.indexOf(i))}。</p>
   <p>${goals[activeGoal()]}　${scoreLabel(b)} → <b>${scoreLabel(a)}</b><br>总星　${b.stars}★ → ${a.stars}★　·　建议开格　${b.route.length} → ${a.route.length}</p>
   <p class="tip">保留出战阵容和换入后的整组卡，重新计算摆位及开格。</p>`;
  if(!swapWorker)buttons+=btn('applySwap-'+i,'换入并重排','accent')
 }
 for(const q of b.open)if(view.occ[q]<0){
  const slots=b.slots.slice();slots[q]=i;
  const a=E.manual(c,{...b,slots});
  if(a.valid&&!a.gap&&(!best||best.a.value<a.value||best.a.value===a.value&&best.a.stars<a.stars))best={a,q}
 }
 html+='<h3>原位比较</h3>';
 if(best){
  const {q,a}=best,v=E.inspect(c,a);
  html+=`<p>固定机体和其他卡的位置，最佳单步选择为 ${cell(q)}${b.slots[q]>=0?'，替换「'+esc(copyName(b.slots[q]))+'」':' 的空位'}。</p>
   <p>${goals[activeGoal()]}　${scoreLabel(b)} → ${scoreLabel(a)}<br>总星数 ${v.stars}（${signed(v.stars-view.stars)}）　邻接 ${v.links}（${signed(v.links-view.links)}）　对抗 ${v.power}（${signed(v.power-view.power)}）</p>`
 }else html+='<p>原位放置无法满足当前限制，可尝试换入后重排。</p>';
 dlg(copyName(i),html,buttons)
}
function math(){
 let r=view,b=plan(),p=preset(),s=r.stars;
 let content=spaceMode()?`<p>格位分 ${r.geo.toFixed(2)}，邻接 ${r.links} 人次，特性格 ${r.spCount} 个。通用卡位只评估位置。</p>`:`<p>选手 ${S.count*S.starter} + 卡片基础 ${r.base} + 芯盒 ${r.board} + 卡片条件与互赠 ${r.raw-r.base-r.board} − 超出品质上限 ${r.raw-s+S.count*S.starter} = <b>${s}★</b></p>
 <p>每星攻击 +1、抗压 +15。同接前 50 星每星 +30，之后每星 +60。${p.kind===4?'聚光灯单人额外获得同等攻击和抗压，驻场增伤 +'+(s/10).toFixed(1)+'%。':p.kind===5&&s>=100?'合锋破阵满 100 星，额外抗压 +'+s*3+'，驻场增伤 +'+(s/10).toFixed(1)+'%。':p.kind===6?'储备 B 每星另加 10 同接。':''}</p>
 <h3>相邻选手面板估值</h3>${b.roles.map((q,i)=>{let a=r.used.filter(z=>r.props[z].bits&(1<<i));return `<p>${esc(liveUnits(b)[i].name)}　${[1,2,3,4].map(tag=>[tag,a.filter(z=>labelOf(b,z).tag===tag).length]).filter(x=>x[1]).map(([t,n])=>tags[t]+' +'+s*n).join('　')||'无相邻卡'}</p>`}).join('')}<p>对抗估值 ${s} × ${r.links} = ${fmt(r.power)}。该数合计四类对抗面板，未模拟意志发挥、战中触发和胜率。</p>
 <h3>特性格覆盖</h3>${r.used.filter(q=>S.special.includes(q)&&labelOf(b,q).feature).map(q=>`<p>${cell(q)} · ${labelOf(b,q).name}　${esc(detailTrait(labelOf(b,q),r.logic))}</p>`).join('')||'<p>当前没有带特性的卡覆盖特性格。</p>'}<p class="tip">以每 50 逻辑一档估算，战斗效果仍需满足对应条件。</p>`;
 dlg((b.manual?'手动调整':'方案 '+(index+1))+' · 收益明细',(spaceMode()?'':crewDetails(b,r))+content+`<h3>本次比较</h3>${result.best.map((a,i)=>{let v=E.inspect(config(S.count,a),a);return `<p>方案 ${i+1}　${spaceMode()?v.geo+' 分':scoreLabel(a)+'　'+v.stars+'★　'+liveUnits(a).map(u=>esc(u.name)).join('、')}　邻接 ${v.links} 人次　${a.roles.map(range).join(' / ')}</p>`}).join('')}<p class="tip">已评估 ${fmt(result.tries)} 个候选。${result.exact?'已穷举验证当前首选。':'搜索结果可能继续改善。'}</p>`)
}
