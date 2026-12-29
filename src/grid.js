// Use the original candidate number on both the board and exported image.
const unitMarkPath=[
  'M50 11 58 40 87 50 58 58 50 89 42 58 13 50 42 40Z',
  'M11 32 47 46 69 17 62 40 91 31 55 62 48 83 41 61Z',
  'm50 15-4 27-23 10 23 8 4 24 5-25 23-8-22-9Z',
  'M62 14A36 36 0 1 0 86 62A30 30 0 1 1 62 14ZM68 22L73 36 87 41 73 46 68 60 63 46 49 41 63 36Z'
];
function emblem(i){
  const logo=[
    '<path d="m33 32 17 8 17-8-6 18 6 18-17-8-17 8 6-18Z" fill="currentColor" opacity=".44"/><path d="m50 36 6 14-6 14-6-14Z" fill="#132748"/>',
    '<path d="m17 50 21 12 7 15-20-16Zm65 0L59 63l-6 14 20-15Z" fill="currentColor" opacity=".55"/><path d="m36 47 12 5 15-11-15 20Z" fill="#152849"/>',
    '<path d="M15 53 51 18 85 53 50 82Z" fill="none" stroke-width="4" stroke="currentColor"/><path d="m33 29 17-17 17 17m-34 42 17 17 17-17" stroke="currentColor" stroke-width="2" fill="none"/>',
    '<path d="M22 44A30 30 0 0 0 58 79" fill="none" stroke="#352743" stroke-width="2" opacity=".65"/><path d="M46 21v13m-6-6h12" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".75"/>'
  ];
  return `<svg class="emblem" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="50" cy="50" r="43" opacity=".20"/><circle cx="50" cy="50" r="37" stroke-dasharray="1 5" opacity=".6"/><path d="m5 50h8m74 0h8M50 5v8m0 74v8" stroke-width="1.5" opacity=".7"/></g><path d="${unitMarkPath[i]}" fill="currentColor"/>${logo[i]}</svg>`;
}
function gridUI(){

  const p=preset(),b=plan(),isEdit=!!editing,space=spaceMode(),map=mode==='route'&&!isEdit&&b,show=b&&!isEdit&&!map;
  const route=b?.route||[],chosen=show||map?b.open:isEdit?draft.open:S.open,sp=isEdit?draft.special:S.special;
  const grid=ALL.map(q=>{
    const n=route.indexOf(q)+1,added=n>0&&!isEdit,spot=sp.includes(q),open=chosen.includes(q),u=show?view.occ[q]:-1;
    if(u>=0&&b.roles[u]!==q)return '';
    const id=show?b.slots[q]:-1;
    const pos=`grid-column:${q%6+1}${u>=0?'/span 2':''};grid-row:${Math.floor(q/6)+1}${u>=0?'/span 2':''}`;
    let info='',content='',cls='tile',item='info-'+q;
    if(u>=0){
      const who=liveUnits(b)[u],order=unitNumber(u,b),sq=E.blocks[q];
      info=`${order} 号 ${who.name} ${range(q)}`;cls+=` hero r${order-1}`;
      content=`${emblem(order-1)}<strong><span class="heroNo">${pad(order)}</span>${esc(who.name)}</strong><small>${range(q)}</small>
      ${sq.map((j,k)=>`<span class="cornerBadge cb${k}">${route.includes(j)?`<i class="newMark">${route.indexOf(j)+1}</i>`:''}${sp.includes(j)?icon('diamond',14):''}</span>`).join('')}`;
    }else{
      cls+=open?' open':' locked';if(spot)cls+=' spot';if(added)cls+=' isNew';
      info=cell(q)+(open?' 已开':' 未开')+(spot?' 特性格':'')+(added?' 第 '+n+' 步解锁':'');
      if(id>=0){
        if(space){cls+=' generic';content=`${icon('cards',22)}<b>心得卡</b><small>邻接 ${view.props[q].n} 人</small>`;info+=' 心得卡'}
        else{
          const [cid,lvl]=S.deck[id],d=card(cid);cls+=' card t'+d.tag+' q'+d.rarity;
          info+=` ${d.name} ${view.vals[q]} 星，等级 ${lvl}`;
          content=`${cardArt(d,22)}<b class="${d.name.length>4?'long':''}">${d.name}</b><span class="starMini">${icon('star',12)}${view.vals[q]}</span>`;
        }
      }else if(map&&added){content=`<span class="routeNo">${pad(n)}</span><small>${cell(q)}</small>`;cls+=' via'}
      else if(!open){content=icon('lock',18);if(spot)content=`<span class="spLock">${icon('diamond',25)}</span>`}
      else{content=isEdit?icon('tick',21):'<span class="plus">＋</span>';cls+=' bare'}
      if(spot&&(open||!isEdit&&id>=0))content+=`<span class="spMark">${icon('diamond',14)}</span>`;
      if(added&&!map)content+=`<i class="newMark">${n}</i>`;
      if(isEdit){item='editCell-'+q;if(spot&&editing==='special')cls+=' selectedSp'}
    }
    return `<button class="${cls}" data-a="${item}" ${u>=0?`data-hero="${u}"`:`title="${esc(info)}"`} aria-label="${esc(info)}" data-pos="${q}" style="${pos}">${content}</button>`;
  }).join('');
  $('#boardWrap').innerHTML=`<div class="boardFrame"><div class="letterAxis">${'ABCDEF'.split('').map(c=>`<span>${c}</span>`).join('')}</div><div class="numAxis">${[1,2,3,4,5,6].map(c=>`<span>${c}</span>`).join('')}</div><div class="grid">${grid}</div></div>`;
  $('#legend').innerHTML=`<span><i class="key openKey"></i>已解锁</span><span>${icon('lock',14)}未解锁</span><span>${icon('diamond',15)}特性格</span>${isEdit?'':`<span><i class="key freshKey">1</i>解锁顺序</span>`}${!show?'':b.manual?`<span class="manualTools">${btn('undoMove','撤销移动','flat')}${btn('restorePlan','恢复推荐','flat')}</span>`:'<span class="dragHint">长按拖动换位</span>'}`;
}
