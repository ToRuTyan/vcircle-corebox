const cardImport=(()=>{
  const memoryKey='vbox_card_shapes_v1';
  const modal=$('#modal'),body=$('#modalBody'),foot=$('#modalFoot');
  let session=null,learned=[];
  try{
    const list=JSON.parse(localStorage.getItem(memoryKey)||'[]');
    if(Array.isArray(list))learned=list.filter(x=>Array.isArray(x)&&card(x[0])&&typeof x[1]==='string'&&/^[0-9a-f]{100,400}$/.test(x[1])).slice(0,150)
  }catch{}
  const live=s=>s===session&&modal.open&&!!$('#cardReader');
  const pick=()=>$('#cardImages').click();
  function open(){
    const s=session={pages:[],next:0,busy:false,manual:[]};
    dlg('截图识别心得卡',`<div id="cardReader">
      <input id="cardImages" type="file" multiple accept="image/png,image/jpeg,image/webp,image/bmp,image/avif" hidden>
      <div class="scanSources">
        <button type="button" id="cardDrop">${icon('image',32)}<span><strong>选择截图</strong><small>支持多选、拖入或按 Ctrl + V 粘贴</small></span></button>
        <button id="scanAddManual">${icon('add',16)}手动补卡</button>
      </div>
      <div id="scanGuide">
        <p><b>01</b><span>在游戏「装备心得」选择全部类型，关闭卡片详情。</span></p>
        <p><b>02</b><span>可以只截右侧卡栏。要识别盘上的卡，请保留黄色星数栏和完整棋盘。</span></p>
        <p><b>03</b><span>向下滚动时，让相邻两张图至少重复一整行，方便去重。</span></p>
      </div>
      <div id="scanFiles" aria-live="polite"></div>
      <div id="scanReview" hidden>
        <div class="scanLine"><h3 id="scanTotal"></h3><span class="grow"></span>
          <label id="separateLine"><input type="checkbox" id="scanSeparate"> 卡栏逐图累加</label>
          <button id="toggleCards" class="flat">全不选</button>
        </div>
        <div id="dedupInfo"></div>
        <div id="readCards"></div>
      </div>
      <div class="scanPrivacy">${icon('lock',13)} 截图仅在本机识别。只更新背包，棋盘和机体保持不变。</div>
    </div>`,`<div id="scanOptions" hidden>
       <select id="importMode" aria-label="导入方式">
         <option value="merge">合并背包</option><option value="append">追加到背包</option><option value="replace">仅保留截图</option>
       </select>
       <label><input type="checkbox" id="learnCards"> 记住修正的图标</label>
       <span id="scanOutcome" role="status"></span>
     </div>${cancelBtn()}<button id="applyCards" class="accent" disabled hidden>确认导入</button>`);
    $('#cardDrop').onclick=pick;
    $('#scanAddManual').onclick=()=>choose(s);
    $('#cardImages').onchange=e=>{add(Array.from(e.target.files));e.target.value=''};
    $('#scanFiles').onclick=e=>{
      const button=e.target.closest('[data-delete-shot]');if(!button)return;
      s.pages=s.pages.filter(p=>p.num!==Number(button.dataset.deleteShot));paint(s)
    };
    $('#scanSeparate').onchange=$('#importMode').onchange=()=>paint(s);
    $('#toggleCards').onclick=()=>{
      const skip=s.entries.some(h=>!h.skip);
      for(const p of s.pages)for(const h of p.hits)h.skip=skip;
      for(const h of s.manual)h.skip=skip;
      paint(s)
    };
    $('#readCards').onclick=e=>{
      const button=e.target.closest('button');if(!button)return;
      const h=s.entries[+button.closest('[data-hit]').dataset.hit];
      if(button.matches('.hitName'))choose(s,h);
      else if(button.matches('.removeManual')){
        s.manual=s.manual.filter(entry=>entry!==h);paint(s)
      }
    };
    $('#readCards').onchange=e=>{
      const target=e.target,h=s.entries[Number(target.closest('[data-hit]').dataset.hit)];
      if(!h)return;
      if(target.matches('.hitLevel'))h.level=+target.value;
      else if(target.matches('.hitKeep'))h.skip=!target.checked;
      h.touched=true;paint(s)
    };
    $('#applyCards').onclick=()=>apply(s)
  }
  function release(){
    session=null;
    if($('#cardReader')){body.replaceChildren();foot.replaceChildren()}
  }
  modal.addEventListener('close',()=>{if(!modal.open&&session)release()});

  function add(files,autoUnit=false){
    if(!files.length)return;
    if(!session||!live(session))open();
    const s=session;
    for(const file of files)s.pages.push({num:++s.next,file,hits:[],state:'排队中',autoUnit});
    paint(s);
    if(!s.busy)process(s)
  }
  async function process(s){
    s.busy=true;
    while(live(s)){
      const page=s.pages.find(p=>p.file);
      if(!page)break;
      const file=page.file;
      page.state='正在识别';paint(s);
      let bitmap;
      try{
        if(!file.type.startsWith('image/')||file.type==='image/svg+xml')throw Error();
        bitmap=await createImageBitmap(file);
        if(!live(s)||!s.pages.includes(page))continue;
        if(!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>48000000){
          page.error='图片尺寸过大，请截取卡栏后重试。';continue
        }
        if(page.autoUnit&&s.pages.length===1&&unitScan.unit(bitmap)){
          release();pasteUnit(file);return
        }
        const sample=await cardScan.templates(DB.cards);
        if(!live(s)||!s.pages.includes(page))continue;
        const result=cardScan.analyze(bitmap,sample,learned);
        page.hits=result.hits;
        if(!page.hits.length){page.error='没找到完整心得卡，可点「手动补卡」或换一张包含卡名的截图。';continue}
        const placed=page.hits.filter(h=>!h.side).length;
        page.state=(placed?'盘面 '+placed+' · ':'')+'卡栏 '+(page.hits.length-placed);
        for(const h of page.hits)h.page=page.num
      }catch{
        page.error='图片读取失败，请换用 PNG、JPG 或 WebP 截图。'
      }finally{
        bitmap?.close();delete page.file;
        if(live(s))paint(s)
      }
      // Give the dialog a chance to update and allow cancellation between images.
      await new Promise(done=>setTimeout(done,0))
    }
    s.busy=false;
    if(live(s))paint(s)
  }
  function choose(s,h=null){
    if(!live(s)||$('#shotPicker'))return;
    const picker=document.createElement('dialog');
    picker.id='shotPicker';picker.setAttribute('aria-labelledby','pickerTitle');
    const current=card(h?.id);
    let category=0,rarity=h&&!current?h.rarity||0:0;
    const cards=DB.cards.slice().sort((a,b)=>b.rarity-a.rarity||a.tag-b.tag);
    const levels=DB.cards[0].baseStars.map((_,i)=>option(i+1,'Lv.'+(i+1),1)).join('');
    picker.innerHTML=`<div class="heading">
      <h2 id="pickerTitle">${icon('cards',19)}${h?'选择卡名':'手动补卡'}</h2><span class="grow"></span>
      <button class="flat" aria-label="关闭选卡" data-end>${icon('close')}</button>
    </div>
    <div class="pickTools">
      <div class="pickSearch">
        <label>${icon('search',16)}<input type="search" id="pickQuery" placeholder="搜索卡名或效果" aria-label="补卡搜索"></label>
        <button class="flat" id="pickReset">重置筛选</button>
      </div>
      <div id="pickTags" class="pickFilter" role="group" aria-label="类别"><span>类别</span>
        ${[0,1,2,3,4].map(i=>`<button class="t${i}" data-category="${i}" aria-label="${i?tags[i]:'全部类别'}">${i?icon('t'+i,14)+tags[i]:'全部'}</button>`).join('')}
      </div>
      <div id="pickRarity" class="pickFilter" role="group" aria-label="品质"><span>品质</span>
        ${[0,4,3,2,1].map(i=>`<button class="q${i}" data-rarity="${i}" aria-label="${i?qualities[i]+'卡':'全部品质'}">${i?qualities[i]+'卡':'全部'}</button>`).join('')}
      </div>
    </div>
    <div class="pickMeta">
      <span id="pickCount"></span><span class="grow"></span>
      ${h?`<span class="pickOriginal">${current?'当前为「'+esc(current.name)+'」':'请对照原图选卡'}</span>`:
        `<label>添加等级<select id="pickLv" aria-label="补卡等级">${levels}</select></label>`}
    </div>
    <div id="pickGrid" class="scroll"></div>
    <div class="pickFoot"><span id="pickHint" role="status">${h?'点选卡片即可返回核对。':'点击卡片补入一张，可重复添加。'}</span>
      <button class="${h?'sub':'accent'}" data-end>${h?'取消':'返回核对'}</button>
    </div>`;
    document.body.append(picker);
    if(h?.face){
      const face=unitScan.tools.crop(h.face,0,0,h.face.width,h.face.height);
      picker.querySelector('.pickOriginal').prepend(face)
    }
    const grid=picker.querySelector('#pickGrid'),query=picker.querySelector('#pickQuery');
    function refresh(){
      for(const b of picker.querySelectorAll('[data-category]'))b.setAttribute('aria-pressed',+b.dataset.category===category);
      for(const b of picker.querySelectorAll('[data-rarity]'))b.setAttribute('aria-pressed',+b.dataset.rarity===rarity);
      const kept=cards.filter(d=>matchesCard(d,category,rarity,query.value.trim()));
      $('#pickCount').textContent='匹配 '+kept.length+' 种';
      grid.innerHTML=kept.map(d=>`<button type="button" class="pickTile t${d.tag} q${d.rarity}${current===d?' current':''}" data-choice="${DB.cards.indexOf(d)}" aria-label="${h?'选择':'补入'}${esc(d.name)}" title="${esc(d.rules[0])}">
        <span class="sigil">${cardArt(d,24)}</span>
        <span><strong>${esc(d.name)}</strong><small>${tags[d.tag]} · ${qualities[d.rarity]}卡</small></span>
        ${h?'':icon('add',14)}
      </button>`).join('')||'<div class="pickNone">没有符合条件的卡，请调整类别或品质。</div>';
      grid.scrollTop=0
    }
    picker.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-end')){picker.close();return}
      if(b.hasAttribute('data-choice')){
        const d=DB.cards[+b.dataset.choice];
        if(h){
          if(h.id!==d.id){
            h.id=d.id;h.corrected=!h.manual;h.origin=h.manual?'手动添加':'手动修正';
            if(!h.manual)h.level=undefined
          }
          h.skip=false;h.touched=true;picker.close()
        }else{
          const level=+$('#pickLv').value;
          s.manual.push({id:d.id,level,manual:true,origin:'手动添加'});
          $('#pickHint').textContent='已补入 '+d.name+' Lv.'+level+'　共补 '+s.manual.length+' 张'
        }
        paint(s);return
      }
      if(b.id==='pickReset'){category=rarity=0;query.value=''}
      else if(b.hasAttribute('data-category'))category=+b.dataset.category;
      else if(b.hasAttribute('data-rarity'))rarity=+b.dataset.rarity;
      refresh()
    };
    picker.onclose=()=>picker.remove();
    query.oninput=refresh;refresh();picker.showModal()
  }
  function row({h,lv},i){
    const d=card(h.id),r=d?.rarity||h.rarity;
    const source=h.manual?'手动补卡 '+(session.manual.indexOf(h)+1):'图 '+h.page+' · '+(h.side?'卡栏 '+(h.slot+1):'棋盘 '+cell(h.place));
    const title=source+' '+(d?.name||'待核对');
    return `<div data-hit="${i}" class="readCard q${r} ${h.manual?'manualHit':''} ${h.skip?'off':!d?'unknown':''}">
      <input type="checkbox" class="hitKeep" aria-label="选中${title}" ${h.skip?'':'checked'}>
      <span class="readThumb${h.manual?' sigil t'+d.tag:''}">${h.manual?cardArt(d,25):''}</span>
      <div class="hitFields">
        <button class="hitName" aria-label="${source} ${d?'更改'+esc(d.name):'选择卡名'}">${d?esc(d.name):'选择卡名'}${icon('down',14)}</button>
        <select class="hitLevel" aria-label="${title}等级" ${d?'':'disabled'}>${(d||DB.cards[0]).baseStars.map((_,k)=>option(k+1,'Lv.'+(k+1),lv)).join('')}</select>
        <small>${source}${h.manual?`<button class="flat removeManual" aria-label="移除${title}">移除</button>`:`<i>${h.skip?'已忽略':h.origin}</i>`}</small>
      </div>
    </div>`
  }
  function paint(s){
    if(!live(s))return;
    const top=body.scrollTop,focus=document.activeElement;
    const last=focus.closest('[data-hit]')?.dataset.hit,cls=focus.className;
    const has=s.pages.length>0||s.manual.length>0,busy=s.pages.some(p=>p.file);
    $('#cardReader').classList.toggle('hasFiles',has);
    $('#cardDrop strong').textContent=s.pages.length?'继续添加截图':'选择截图';
    $('#scanGuide').hidden=has;
    $('#scanFiles').innerHTML=s.pages.map(p=>`<div class="shot ${p.error?'bad':''}"><b>图 ${p.num}</b> ${p.error||p.state}
      <button class="flat" data-delete-shot="${p.num}" aria-label="移除截图 ${p.num}">${icon('close',14)}</button></div>`).join('');
    const separate=$('#scanSeparate').checked;
    const {entries,removed,overlap,uncertain}=cardMerge.distinct(s.pages,separate);
    entries.push(...s.manual);
    s.entries=entries;
    const hasCards=!!entries.length;
    $('#scanReview').hidden=$('#scanOptions').hidden=$('#applyCards').hidden=!hasCards;
    $('#separateLine').hidden=s.pages.filter(p=>p.hits.some(h=>h.side)).length<2;
    const mode=$('#importMode').value;
    const plan=cardMerge.preview(entries,S.deck,mode);
    $('#scanTotal').textContent='已选 '+plan.selected+' / '+entries.length+' 张'+(removed?'　去重 '+removed+' 张':'');
    $('#toggleCards').textContent=plan.selected?'全不选':'全选';
    const notes=[];
    if(uncertain)notes.push('有卡栏无法对齐，已按同名卡较多的张数合并。若各图不重叠，可勾选「卡栏逐图累加」。');
    if(overlap)notes.push('卡栏重叠 '+overlap+' 张。');
    if(separate)notes.push('各图卡栏均计入，盘面同一格的相同卡只算一次。');
    notes.push(mode==='append'?'全部追加，新卡默认 Lv.1。':mode==='replace'?'将移除本次未选的背包卡，保留同名卡原等级。':'背包与截图按同名卡较多的张数合并，保留原等级。');
    notes.push('请核对卡名和等级。');
    $('#dedupInfo').textContent=notes.join('');
    $('#dedupInfo').classList.toggle('warn',uncertain||mode==='replace');
    $('#scanOutcome').textContent=busy?'识别中…':plan.pending?plan.pending+' 张待选卡名':!plan.selected?'请选择心得卡':'导入后 '+plan.deck.length+' 张';
    $('#scanOutcome').classList.toggle('warn',!!plan.pending);
    $('#applyCards').disabled=busy||!!plan.pending||!plan.selected;
    $('#readCards').innerHTML=plan.rows.map(row).join('');
    $$('#readCards .readThumb').forEach((el,i)=>{if(entries[i].face)el.append(entries[i].face)});
    if(last!==undefined&&['hitKeep','hitName','hitLevel'].includes(cls)){
      $('#readCards [data-hit="'+last+'"] .'+cls)?.focus({preventScroll:true})
    }
    body.scrollTop=top
  }
  function apply(s){
    if(!live(s)||s.pages.some(p=>p.file))return;
    const plan=cardMerge.preview(s.entries,S.deck,$('#importMode').value);
    if(plan.pending||!plan.selected)return;
    let saved=true;
    if($('#learnCards').checked){
      for(const h of s.entries)if(h.corrected&&!h.skip&&h.id&&h.code){
        learned=learned.filter(([,code])=>cardScan.diff(code,h.code)>.077);
        learned.unshift([h.id,h.code])
      }
      learned=learned.slice(0,150);
      try{localStorage.setItem(memoryKey,JSON.stringify(learned))}catch{saved=false}
    }
    undo=clone(S);
    if(!S.deck.length&&S.goal==='space')S.goal='mix';
    S.deck=plan.deck;
    owned=true;tag=quality=0;search=$('#query').value='';$('#cards').scrollTop=0;
    closeDlg();release();
    change('背包共 '+S.deck.length+' 张，左下可撤回'+(saved?'':'。未能记住图标'),true)
  }
  function canOpen(){return !editing&&!$('dialog[open]:not(#modal)')&&!$('#shotPicker')&&(!modal.open||!!$('#cardReader'))}
  document.addEventListener('paste',e=>{
    const files=Array.from(e.clipboardData?.files||[]).filter(f=>f.type.startsWith('image/'));
    if(!files.length||editing||$('dialog[open]:not(#modal)'))return;
    if(modal.open&&($('#scanZone')||$('#unitsPane'))){e.preventDefault();pasteUnit(files[0]);return}
    if(!canOpen())return;
    e.preventDefault();add(files,!modal.open&&files.length===1)
  });
  document.addEventListener('dragover',e=>{
    if(!e.dataTransfer?.types.includes('Files'))return;
    e.preventDefault();e.dataTransfer.dropEffect=canOpen()?'copy':'none';
    if(canOpen())$('#cardDrop')?.classList.add('dragging')
  });
  document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#cardDrop')?.classList.remove('dragging')});
  document.addEventListener('drop',e=>{
    if(!e.dataTransfer?.types.includes('Files'))return;
    e.preventDefault();$('#cardDrop')?.classList.remove('dragging');
    if(canOpen())add(Array.from(e.dataTransfer.files))
  });
  return {open}
})();
