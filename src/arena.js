// 独立文档隔离截图库、快捷键和样式。切换时保留双方的输入及棋盘编辑进度。
const arenaDocument=/*ARENA_HTML*/null;
let arenaDialog,arenaFrame;
const arenaHash='#tianping';
function showArena(){
 if(!arenaDialog){
  arenaDialog=document.createElement('dialog');
  arenaDialog.id='arenaDialog';
  arenaDialog.setAttribute('aria-label','天平赛助手');
  arenaFrame=document.createElement('iframe');
  arenaFrame.title='天平赛助手';
  const art=Object.fromEntries(DB.cards.map(c=>[c.name,c.art]));
  arenaFrame.srcdoc=arenaDocument.replace('/*CORE_ART*/null',()=>JSON.stringify(art).replaceAll('<','\\u003c'));
  arenaFrame.addEventListener('load',()=>{
   const page=arenaFrame.contentDocument,bar=page?.querySelector('header .top');
   if(!bar||bar.querySelector('.draftReturn'))return;
   const back=page.createElement('button');
   back.className='draftReturn';
   back.innerHTML=icon('back',16)+'返回配卡器';
   back.addEventListener('click',leaveArena);
   bar.prepend(back);
   page.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!page.querySelector('dialog[open]')){e.preventDefault();leaveArena()}
   });
   if(arenaDialog.open)back.focus({preventScroll:true});
  });
  arenaDialog.addEventListener('cancel',e=>{e.preventDefault();leaveArena()});
  arenaDialog.append(arenaFrame);
  document.body.append(arenaDialog);
 }
 if(!arenaDialog.open){
  arenaDialog.showModal();
  document.title='天平赛助手 · 虚环';
  arenaFrame.focus({preventScroll:true});
 }
}
function openArena(){
 if(location.hash!==arenaHash)history.pushState({fromCore:true},'',arenaHash);
 showArena();
}
function leaveArena(){
 if(history.state?.fromCore&&location.hash===arenaHash){history.back();return}
 history.replaceState(null,'',location.pathname+location.search);
 syncArena();
}
function syncArena(){
 if(startupPromptOpen())return;
 if(location.hash===arenaHash)showArena();
 else if(arenaDialog?.open){
  arenaDialog.close();document.title='虚环 · 芯盒配卡器';
  $('#setup .arenaEntry')?.focus({preventScroll:true});
 }
}
window.addEventListener('popstate',syncArena);
window.addEventListener('hashchange',syncArena);
initStartupPrompts();
