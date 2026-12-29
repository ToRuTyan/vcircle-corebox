let manualPlan=null,moveStack=[],drag=null,squelchClick=0,swapPick=null;
function clearArrangement(){
 manualPlan=null;moveStack=[];swapPick=null;cancelDrag()
}
function cancelDrag(){
 if(!drag)return;
 const d=drag;drag=null;clearTimeout(d.timer);
 if(d.ghost){
   squelchClick=performance.now()+480;
   d.ghost.remove();d.mark.remove();d.source.classList.remove('lifting');
   document.body.classList.remove('repositioning')
 }
 if(d.source.hasPointerCapture(d.id))d.source.releasePointerCapture(d.id)
}
function beginDrag(){
 const d=drag;if(!d||d.ghost)return;
 if(!d.source.isConnected||plan()!==d.b)return cancelDrag();
 if(Object.keys(jobs).length){cancelDrag();toast('计算完成或停止后，可长按拖动');return}
 const rect=d.source.getBoundingClientRect();
 d.source.setPointerCapture(d.id);
 const ghost=d.ghost=d.source.cloneNode(true);
 ghost.removeAttribute('data-a');ghost.removeAttribute('data-pos');ghost.removeAttribute('title');
 ghost.classList.add('dragGhost');ghost.classList.remove('hi');ghost.setAttribute('aria-hidden','true');
 ghost.tabIndex=-1;
 const boundary=d.grid.getBoundingClientRect();ghost.removeAttribute('style');
 Object.assign(ghost.style,{top:(rect.top-boundary.top)+'px',left:(rect.left-boundary.left)+'px',width:rect.width+'px',height:rect.height+'px'});
 d.grid.appendChild(ghost);
 d.mark=document.createElement('div');d.mark.className='dropMark';d.grid.appendChild(d.mark);
 d.source.classList.add('lifting');document.body.classList.add('repositioning');
 dragOver();
}
function dragOver(){
 const d=drag,dx=d.x-d.startX,dy=d.y-d.startY;
 d.ghost.style.transform=`translate(${dx}px,${dy}px) scale(1.035)`;
 const rect=d.grid.getBoundingClientRect(),gap=parseFloat(getComputedStyle(d.grid).columnGap)||0;
 const stepX=(rect.width+gap)/6,stepY=(rect.height+gap)/6;
 const col=d.from%6+Math.round(dx/stepX),row=Math.floor(d.from/6)+Math.round(dy/stepY);
 const inside=col>=0&&col<6&&row>=0&&row<6&&d.x>=rect.left&&d.x<=rect.right&&d.y>=rect.top&&d.y<=rect.bottom;
 let to=inside?row*6+col:-1;
 if(to===d.to)return;
 d.to=to;d.out=movePlacement(E,d.c,d.b,d.from,to);
 const width=d.hero?2:1;
 d.mark.hidden=!inside||row+width>6||col+width>6;
 if(!d.mark.hidden){
   d.mark.style.gridColumn=`${col+1}/span ${width}`;
   d.mark.style.gridRow=`${row+1}/span ${width}`;
 }
 d.mark.classList.toggle('denied',!!d.out.error);
 d.ghost.classList.toggle('denied',!!d.out.error)
}
const boardHost=$('#boardWrap');
boardHost.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||e.button!==0||editing||mode!=='plan'||!plan()||drag||swapPick)return;
 const source=e.target.closest('.tile.card,.tile.hero,.tile.generic');if(!source)return;
 squelchClick=0;
 const b=plan();
 drag={source,b,grid:source.closest('.grid'),hero:source.classList.contains('hero'),from:+source.dataset.pos,
   startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,id:e.pointerId,c:{...config(S.count,b),reference:result.reference}};
 drag.timer=setTimeout(beginDrag,300)
});
document.addEventListener('pointermove',e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 d.x=e.clientX;d.y=e.clientY;
 if(!d.ghost){
   const distance=Math.hypot(d.x-d.startX,d.y-d.startY);
   if(e.pointerType==='mouse'&&distance>6)beginDrag();
   else if(distance>16)cancelDrag();
 }else{e.preventDefault();dragOver()}
},{passive:false});
document.addEventListener('pointerup',e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 if(!d.ghost){cancelDrag();return}
 e.preventDefault();d.x=e.clientX;d.y=e.clientY;dragOver();cancelDrag();
 applyMove(d)
});
function commitManual(b,out){
 if(out.error){toast(out.error);return false}
 if(!out.plan||plan()!==b)return false;
 moveStack.push(manualPlan);if(moveStack.length>60)moveStack.shift();
 manualPlan=out.plan;swapPick=null;renderSolution();
 return true
}
function applyMove(d){
 if(!commitManual(d.b,d.out))return;
 const before=scoreLabel(d.b),now=scoreLabel(manualPlan);
 toast(`${cell(d.from)} → ${cell(d.to)}　${before} → ${now}`)
}

boardHost.addEventListener('keydown',e=>{
 const directions={ArrowUp:-6,ArrowDown:6,ArrowLeft:-1,ArrowRight:1};
 const step=directions[e.key],source=e.target.closest('.tile.card,.tile.hero,.tile.generic');
 if(!source||!step||drag||swapPick||editing||mode!=='plan'||!plan()||e.altKey||e.metaKey||e.ctrlKey)return;
 e.preventDefault();
 if(Object.keys(jobs).length){toast('计算完成或停止后可移动');return}
 const from=+source.dataset.pos,b=plan(),to=from+step*(e.shiftKey?2:1);
 if(Math.abs(step)===1&&Math.floor(from/6)!==Math.floor(to/6))return;
 const c={...config(S.count,b),reference:result.reference};
 const out=movePlacement(E,c,b,from,to);
 applyMove({b,from,to,out});
 if(out.plan)$(`[data-pos="${to}"]`)?.focus({preventScroll:true})
});
document.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)cancelDrag()});
document.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id&&e.target===drag.source)cancelDrag()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
window.addEventListener('blur',cancelDrag);window.addEventListener('resize',cancelDrag);
boardHost.addEventListener('contextmenu',e=>{if(drag||e.target.closest('.card,.hero,.generic'))e.preventDefault()});
boardHost.addEventListener('dragstart',e=>e.preventDefault());
boardHost.addEventListener('click',e=>{
 if(e.detail&&performance.now()<squelchClick){e.preventDefault();e.stopImmediatePropagation();squelchClick=0}
},true);
