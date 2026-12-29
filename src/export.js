function exportImage(){
  if(!plan())return;
  const b=plan(),r=view,p=preset(),space=spaceMode();
  const css={bg:'#0f1218',sheet:'#191e27',tile:'#242e3b',lime:'#50f6cf',muted:'#9eaabd',white:'#f2f5fa',gold:'#fff277',sp:'#cbb2ff'};
  const col=['#9bb2c9','#cba8ff','#7fd5ff','#ff90b7','#ffce72'],bg=['#233343','#34294a','#1b3549','#47273a','#3e3020'],role=['#50f3be','#77d5ff','#c3aaff','#ffc18b'],rolebg=['#0c433d','#19365b','#322f5c','#522f32'];
  const canvas=document.createElement('canvas'),g=canvas.getContext('2d'),outline=()=>g.stroke(),size=108,gap=7,x0=90,y0=183;
  const listY=233+Math.max(1,Math.ceil(b.route.length/7))*38+45+b.roles.length*36+56;
  const lists=r.used.length>12?2:1;
  let W=1440,H=Math.max(1004,listY+Math.ceil(r.used.length/lists)*36+100);
  canvas.width=W*1.5;canvas.height=H*1.5;g.scale(1.5,1.5);
  function rect(x,y,w,h,rad,fill,border=''){
    g.beginPath();g.roundRect(x,y,w,h,rad);g.fillStyle=fill;g.fill();
    if(border){g.strokeStyle=border;g.lineWidth=1.8;outline()}
  }
  function draw(str,x,y,sz,color=css.white,weight=500,align='left',mw=1300){
    // Canvas implementations without variable-font support may parse 650 as a font size.
    g.font=`${Math.round(weight/100)*100} ${sz}px "Segoe UI","Microsoft YaHei",sans-serif`;g.fillStyle=color;g.textAlign=align;g.textBaseline='middle';g.fillText(str,x,y,mw)
  }
  rect(0,0,W,H,0,css.bg);rect(39,112,770,H-180,20,css.sheet);rect(831,112,570,H-180,20,css.sheet);
  draw('虚环',42,58,33,css.lime,750);draw('芯盒配卡器',133,58,30,css.white,700);
  draw(p.name+'   /   '+modes[p.mode]+'   ·   '+goals[space?'space':S.goal],799,59,22,css.muted,550,'right');
  draw((b.manual?'手动调整':b.rank<result.best[0].rank?'备选方案':result.exact?'已穷举最优':'搜索最佳')+'   ·   '+(space?'格位得分 '+r.geo.toFixed(2):scoreLabel(b)+' · '+r.stars+' ★'),1395,60,26,css.gold,700,'right');
  for(let j=0;j<6;j++){
    draw('ABCDEF'[j],x0+54+j*(size+gap),151,19,css.muted,650,'center');
    draw(j+1,64,y0+54+j*(size+gap),19,css.muted,650,'center')
  }
  const px=q=>x0+(q%6)*(size+gap),py=q=>y0+Math.floor(q/6)*(size+gap);
  for(let q of ALL){
    const x=px(q),y=py(q),u=r.occ[q],idx=b.slots[q],open=b.open.includes(q);
    if(u>=0){
      if(b.roles[u]!==q)continue;
      const span=size*2+gap,who=unitNumber(u,b)-1;
      rect(x,y,span,span,15,rolebg[who],role[who]);
      g.save();g.translate(x+span/2-61,y+46);g.scale(.36,.36);
      g.fillStyle=role[who];g.fill(new Path2D(unitMarkPath[who]));g.restore();
      draw(`${who+1} 号机体`,x+span/2+17,y+64,18,role[who],600,'center');
      draw(liveUnits(b)[u].name,x+span/2,y+107,31,css.white,700,'center',190);
      draw(range(q),x+span/2,y+151,19,role[who],600,'center');
      continue
    }
    const sp=S.special.includes(q),obj=idx<0||space?null:card(S.deck[idx][0]),tag=obj?.tag||0;
    rect(x,y,size,size,10,idx>=0?bg[tag]:open?css.tile:sp?'#242236':'#11151c',b.route.includes(q)?css.lime:idx>=0?col[tag]:sp?'#55456a':'#303846');
    if(idx>=0){
      draw(space?'心得卡':obj.name,x+54,y+43,18,space?css.white:qualityInk[obj.rarity],700,'center',98);
      draw(space?`邻接 ${r.props[q].n} 人`:`${tags[tag]}  Lv.${S.deck[idx][1]}`,x+54,y+68,14,col[tag],500,'center');
      if(!space)draw(r.vals[q]+' ★',x+54,y+89,16,css.gold,600,'center');
    }else draw(open?'空位':'未开',x+54,y+56,17,open?css.muted:'#627086',550,'center');
  }
  for(const q of ALL){
    let x=px(q),y=py(q);
    if(r.occ[q]>=0&&q-b.roles[r.occ[q]]>=6)y+=77;
    if(S.special.includes(q))draw('◈',x+92,y+15,20,css.sp,650,'center');
    if(b.route.includes(q)){rect(x+4,y+4,26,23,5,css.lime);draw(b.route.indexOf(q)+1,x+17,y+15,15,css.bg,700,'center')}
  }
  draw('◈  特性格',x0,903,17,css.sp,550);draw('青绿编号为开格顺序',x0+133,903,17,css.lime,550);
  draw(`已开 ${S.open.length} 格   +   新开 ${b.route.length} 格`,766,903,17,css.muted,550,'right');
  draw(`团队感知 ${S.team}       芯盒逻辑 ${r.logic}       邻接 ${r.links} 人次`,860,151,19,css.muted,550);
  draw('建议解锁顺序',860,202,22,css.white,650);
  b.route.forEach((q,j)=>{let x=860+j%7*75,y=226+Math.floor(j/7)*38;rect(x,y,68,31,6,'#2a3a25');draw(j+1+'  '+cell(q),x+34,y+15,16,css.lime,650,'center')});
  if(!b.route.length)draw('无需额外解锁',860,244,17,css.muted);
  const off=listY-b.roles.length*36-56;
  draw('选手位置',860,off-8,22,css.white,650);
  b.roles.forEach((q,j)=>{draw(`${unitNumber(j)} 号机体    ${liveUnits(b)[j].name}`,860,off+j*36+30,19,role[unitNumber(j)-1],600,'left',340);draw(range(q),1367,off+j*36+30,19,css.white,600,'right')});
  draw(`心得卡位置   /   ${r.filled} 张`,860,listY-4,22,css.white,650);
  r.used.forEach((q,j)=>{
    const x=860+(j%lists)*262,y=listY+32+Math.floor(j/lists)*36;
    const item=space?null:S.deck[b.slots[q]],d=item?card(item[0]):null;
    draw(cell(q),x,y,17,css.muted,650);draw(d?d.name+' Lv.'+item[1]:'任意心得卡',x+39,y,17,d?qualityInk[d.rarity]:col[0],550,'left',lists===2?147:295);
    draw(space?'邻 '+r.props[q].n:r.vals[q]+' ★',x+(lists===2?242:506),y,17,css.gold,600,'right')
  });
  draw('芯盒配卡器  ·  实际效果以游戏内为准',43,H-35,16,css.muted,500);
  draw(S.example?'示例数据   /   请按实际背包和属性重新计算':'根据所填属性和背包估算   /   星数不代表胜率',1397,H-35,16,css.muted,500,'right');
  canvas.toBlob(blob=>{if(blob)saveFile('芯盒方案_'+p.name+'_'+(b.manual?'手动调整':index+1)+'.png',blob,'image/png');else toast('未能生成图片，请使用文字清单')},'image/png');
}
