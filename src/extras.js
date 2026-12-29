function original(){
 const t=DB.teams.find(t=>t.ref===S.source);if(!t||S.count!==t.roles.length||spaceMode())return '';
 const slots=ALL.map(q=>t.positions.indexOf(q)),b={roles:t.roles.slice(),open:t.open,slots},v=E.inspect(config(S.count,b),b);
 return '<details><summary>与预设原摆法比较　'+v.stars+'★ → '+view.stars+'★</summary><p>原摆法邻接 '+v.links+' 人次，对抗估值 '+fmt(v.power)+'。当前星数变化 '+signed(view.stars-v.stars)+'，对抗变化 '+signed(view.power-v.power)+'。</p><p>'+b.roles.map((q,i)=>esc(S.units[i].name)+' '+range(q)).join('　')+'</p><p>'+t.positions.map((q,i)=>cell(q)+' '+card(t.deck[i][0]).name).join('　')+'</p><p class="tip">两种摆法均按当前工具规则重算，团队感知暂按预设出战选手之和计算。</p></details>'
}
function boardBonus(q,d){
 const k=preset().kind,a=view.props[q],lines=[],give=(v,why)=>{if(v>0)lines.push(why+' +'+v+'★')},team=config(S.count).team;
 if([1,4].includes(k))give(Math.floor(a.w/200),'相邻最高意志 '+a.w+'，每满 200');
 if(k===2){
  if([2,3].includes(d.tag))give(Math.min(5,Math.floor(view.logic/240)),'芯盒逻辑 '+view.logic+'，每满 240');
  if(S.count===3&&a.n>=2)give(10,'出战 3 人，且相邻至少 2 人')
 }
 if(k===3||k===5){
  if(d.tag===4||d.tag===(k===3?1:3))give(Math.min(5,Math.floor(team/300)),'团队感知 '+team+'，每满 300');
  if(k===3&&S.count===2&&S.special.includes(q))give(4,'恰好 2 人且在特性格上');
  if(k===5&&S.count===3&&a.cor)give(5,'出战 3 人，且相邻角落选手')
 }
 if(k===6&&!a.n)give(Math.min(5,Math.floor(team/300)*2),'未邻接选手，团队感知 '+team+'，每满 300 得 2 星，最多 5 星');
 return lines.length?`<p class="cyan">芯盒加星　${lines.join('　/　')}</p>`:''
}
function situational(){
 const k=preset().kind,r=view,n=S.count;
 let t=[];
 if(k===2&&n===3)t.push('援助增伤 +20%',r.dual+' 张卡满足双邻接，每张 +10★（封顶前）');
 if(k===3){if(n===2)t.push('恰好 2 人，'+r.spCount+' 张特性格卡各 +4★（封顶前）');if(r.onSp)t.push(r.onSp+' 名覆盖特殊格的选手驻场增伤 +20%')}
 if(k===1){if(n>=2)t.push('2 号位首次登场后全队驻场增伤 +15%');if(r.stars>=50)t.push('达到 50 星，1 号位克制时对抗结束后该属性 +25%')}
 if(k===4)t.push('单人驻场增伤 +'+(r.stars/10).toFixed(1)+'%');
 if(k===5){if(n===3)t.push(r.used.filter(q=>r.props[q].cor).length+' 张卡邻接角落选手，各 +5★（封顶前）');if(r.stars>=100)t.push('驻场增伤 +'+(r.stars/10).toFixed(1)+'%')}
 if(k===6&&n===3)t.push('格挡策略对抗克制时，结束后 1 号位格挡值 +50%');
 return t.length?`<p class="tip activeBonus">${t.join(' · ')}</p>`:''
}
