'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),E=coreBox(),clone=x=>JSON.parse(JSON.stringify(x));
const ALL=Array.from({length:36},(_,i)=>i),cell=i=>'ABCDEF'[i%6]+(1+Math.floor(i/6)),range=i=>`${cell(i)}–${cell(i+7)}`;
const esc=t=>String(t).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[c]));
const int=(v,min=0,max=9999)=>Math.min(max,Math.max(min,Math.trunc(Number(v)||0)));
const fmt=v=>Number(v).toLocaleString('zh-CN'),pad=n=>String(n).padStart(2,'0');
const tags=['任意','格挡','闪避','会心','破招'],qualities=['','绿','蓝','紫','橙'],goals={mix:'综合评分',sum:'四项拼点合计',stars:'芯盒总星',top3:'最高三项合计',min:'最弱项最大',power:'对抗增量',link:'邻接人次',space:'只算格位'};
const paths={
  scale:'<path d="M12 3v17m-5 1h10M3 7l9-2 9 2M5.5 7 2 14h7L5.5 7Zm13 0L15 14h7l-3.5-7Z"/><path fill="currentColor" d="M2 14a3.8 3.8 0 0 0 7 0zm13 0a3.8 3.8 0 0 0 7 0z"/>',
  image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m3 17 5-4 3 2 5-5 5 6"/>',
  config:'<path d="M4 7h8m4 0h4M4 17h3m4 0h9"/><circle cx="14" cy="7" r="2.5"/><circle cx="9" cy="17" r="2.5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.3"/><rect x="14" y="3" width="7" height="7" rx="1.3"/><rect x="3" y="14" width="7" height="7" rx="1.3"/><rect x="14" y="14" width="7" height="7" rx="1.3"/>',
  pen:'<path d="m4 16-1 5 5-1L21 7l-4-4L4 16Zm10-10 4 4M3 21h17"/>',
  arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',forward:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m6 9 6 6 6-6"/>',
  sparkle:'<path d="M10 4c1 6 2 7 8 8-6 1-7 2-8 8-1-6-2-7-8-8 6-1 7-2 8-8ZM19 2v6m-3-3h6m-3 12v4m-2-2h4"/>',
  pin:'<path d="M12 21s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.8 2.8 0 1 1 4.7 2c-1 .8-1.9 1.4-1.9 2.6m0 3.4v.1"/>',
  book:'<path d="M4 5a9 9 0 0 1 8 1 9 9 0 0 1 8-1v14a9 9 0 0 0-8 1 9 9 0 0 0-8-1ZM12 6v14"/>',
  file:'<path d="M3 6h7l2 2h9v11H3zM3 6V4h7l2 2h8v2"/>',add:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  lock:'<rect x="5.5" y="10" width="13" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/>',
  unlock:'<rect x="5.5" y="10" width="13" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0M12 14v2"/>',
  person:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
  cards:'<rect x="8" y="5" width="13" height="16" rx="2"/><path d="M16 2H5a2 2 0 0 0-2 2v12m11-6-2 3 2 3 2-3Z"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',tick:'<path d="m4 12 5 5L20 6"/>',
  star:'<path fill="currentColor" stroke-width="1" d="m12 2 3.05 6.3L22 9.35l-5 4.89 1.2 6.9-6.2-3.25-6.2 3.25 1.2-6.9-5-4.89L9 8.3Z"/>',
  diamond:'<path d="m12 2 9 10-9 10L3 12Z"/><path d="m12 8 3.5 4-3.5 4-3.5-4Z" fill="currentColor" stroke="none"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H3V3h12v2"/>',
  list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h1m-1 6h1m-1 6h1"/>',
  back:'<path d="m9 5-6 6 6 6M3 11h11a6 6 0 0 1 6 6v2"/>',
  reset:'<path d="M3 5v6h6M4 10a8 8 0 1 1 2 8"/>',
  chart:'<path d="M4 3v17h17M9 15v-4m5 4V5m5 10V8"/>',
  search:'<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>',
  t1:'<path d="M12 2 3.5 5v6c0 5 4 9 8.5 11 4.5-2 8.5-6 8.5-11V5Z"/><path d="M12 6v11m-5-7 5 2 5-2"/>',
  t2:'<path d="M3 8h6l-6 9h5l8-13h-5M12 20l9-14h-3m-3 14 6-9"/>',
  t3:'<path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="7.3"/><path fill="currentColor" d="m12 8.8 2 3.2-2 3.2-2-3.2Z"/>',
  t4:'<path d="M19 3 5 17l2 2L21 5V3ZM4 14l6 6m-4-2-3 3M5 4l4 4m7 8 4 4m-5-1 4-4"/>',
  bag:'<path d="M4 7h16l1 14H3Zm5 2V6a3 3 0 1 1 6 0v3"/>'
};
function icon(n,size=17){return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[n]||''}</svg>`}
const btn=(a,content,cls='sub',title='')=>`<button class="${cls}" data-a="${a}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''}>${content}</button>`;
const field=(k,n,min=0,max=9999,label='')=>`<input type="number" data-f="${k}" aria-label="${label||k}" inputmode="numeric" min="${min}" max="${max}" value="${n}">`;
const option=(v,t,current)=>`<option value="${v}" ${v==current?'selected':''}>${t}</option>`;
const select=(id,items,v,label)=>`<select data-f="${id}" aria-label="${label}">${items.map(([x,l])=>option(x,esc(l),v)).join('')}</select>`;
const cardById=new Map(DB.cards.map(x=>[x.id,x])),card=id=>cardById.get(id);
const getPreset=id=>DB.presets.find(x=>x.id===id),preset=()=>getPreset(S.board);
function cardArt(d,size){
 const url=d.art;
 return url?`<img class="cardArt" src="${url}" alt="" draggable="false">`:`<span class="fallbackArt" title="${tags[d.tag]}类心得卡">${icon('t'+d.tag,size)}</span>`
}
const qualityInk=['','#61d470','#59b3ff','#b98aff','#ffd83d'];
function matchesCard(d,category,rarity,query){
 if(category&&d.tag!==category||rarity&&d.rarity!==rarity)return false;
 return !query||[d.name,d.desc,...d.rules,DB.traits[d.feature]?.name,DB.traits[d.feature]?.desc].join(' ').includes(query.replaceAll('爆言','暴言'))
}

