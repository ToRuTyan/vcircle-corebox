// Grid calibration adapted from VCircle_optimizer static/scan.js (MIT, see optimizer-LICENSE.txt).
const cardScan=(()=>{
  const {canvas,crop,pixels,glyph,readText,icon,diff}=unitScan.tools;
  // 先找顶部星数所在的黄色矩形，再用六列和六行的边缘微调格距，避开黑边和窗口偏移。
  function locate(src) {
    const factor=Math.min(1,1900/src.width)
    const c=canvas(Math.round(src.width*factor),Math.round(src.height*factor))
    const w=c.width,h=c.height,ctx=c.getContext('2d')
    ctx.drawImage(src,0,0,w,h)
    const rgba=ctx.getImageData(0,0,w,h).data
    const rows=new Uint32Array(h)
    const yellow=i=>rgba[i]>208 && rgba[i+1]>208 && rgba[i+2]<148 && Math.abs(rgba[i]-rgba[i+1])<28
    for(let i=0;i<rgba.length;i+=4) if(yellow(i)) rows[Math.floor(i/(w*4))]++
    const max=rows.reduce((a,b)=>Math.max(a,b),0)
    let top=0,bottom=0
    for(let y=0;y<h;y++){
      if(rows[y]<max*.42)continue
      let a=y
      while(y<h&&rows[y]>=max*.42)y++
      if(y-a>bottom-top){top=a;bottom=y}
    }
    const columns=[]
    for(let x=0;x<w;x++){
      let n=0
      for(let y=top;y<bottom;y++)if(yellow((y*w+x)*4))n++
      if(n>(bottom-top)*.32)columns.push(x)
    }
    const left=columns[0], width=columns.at(-1)+1-left
    let pitch=width*151/194
    const fail=()=>{throw Error('定位失败。请保留顶部黄色星数栏和完整的 6×6 盘面，关闭卡牌详情后再截一张。')}
    if(left===undefined||!Number.isFinite(pitch)||pitch<35||Math.abs((bottom-top)/pitch-.435)>.06)fail()
    const ox=left+.18*pitch,oy=top+.845*pitch
    if(ox+5.9*pitch>w||oy+5.9*pitch>h)fail()
    const xs=new Float32Array(w),ys=new Float32Array(h)
    for(let y=Math.max(1,Math.floor(oy));y<Math.min(h,oy+6*pitch);y++){
      for(let x=Math.max(1,Math.floor(ox));x<Math.min(w,ox+6*pitch);x++){
        const i=(y*w+x)*4+1
        xs[x]+=Math.min(40,Math.abs(rgba[i]-rgba[i-4]))
        ys[y]+=Math.min(40,Math.abs(rgba[i]-rgba[i-4*w]))
      }
    }
    function fit(v,start){
      let best=-1,first,step
      for(let j=-25;j<=25;j++){
        const s=pitch*(1+j/1000)
        for(let a=start-pitch*.045;a<=start+pitch*.045;a+=.5){
          let score=0
          for(let k=0;k<6;k++)for(const off of [.058,.942]){
            const i=Math.round(a+(k+off)*s)
            score+=(v[i]||0)+.45*((v[i-1]||0)+(v[i+1]||0))
          }
          if(score>best){best=score;first=a;step=s}
        }
      }
      if(best<pitch*320)fail()
      return [first,step]
    }
    const [x,sx]=fit(xs,ox),[y,sy]=fit(ys,oy)
    return {x:x*src.width/w,y:y*src.height/h,sx:sx*src.width/w,sy:sy*src.height/h}
  }

  // 所有识别区域转换为统一的网格坐标，便于比较不同分辨率的图标。
  function alignBoard(src,box){
    const c=canvas(1580,1070),ctx=c.getContext('2d',{willReadFrequently:true})
    ctx.drawImage(src,-151*box.x/box.sx,150-151*box.y/box.sy,151*src.width/box.sx,151*src.height/box.sy)
    return c
  }

  // The stripe gives the rarity. The artwork colour represents the combat attribute.
  function quality(face){
    const data=pixels(face),counts=[0,0,0,0,0];
    let white=0;
    for(let y=3;y<130;y+=2)for(let x=4;x<130;x+=2){
      const i=(y*134+x)*4,r=data[i],g=data[i+1],b=data[i+2];
      if(y<100&&Math.min(r,g,b)>215)white++;
      if(y<103)continue;
      if(g>r+40&&g>b+34&&g>135)counts[1]++;
      else if(b>g+19&&g>r+20&&b>165)counts[2]++;
      else if(b>r+23&&r>g+10&&b>160)counts[3]++;
      else if(r>188&&r-g>16&&g>b+30&&g>87)counts[4]++;
    }
    const peak=Math.max(...counts);
    if(white<725)return null;
    return peak>=105?counts.indexOf(peak):white>1430?0:null
  }

  // Normalize the transparent artwork once. Compare shapes at several scales and
  // offsets, excluding the attribute badge, special-cell corner and bottom caption.
  const points=[];
  for(let y=6;y<=98;y+=4)for(let x=6;x<=126;x+=4){
    if(x+y<47||x>86&&y<46)continue;
    points.push([x,y])
  }
  let ready;
  async function buildTemplates(cards,decode){
    return (await Promise.all(cards.filter(d=>d.art).map(async d=>{
      try{
        const image=await decode(d.art),shape=canvas(44,44),ctx=shape.getContext('2d');
        const s=44/Math.max(image.width,image.height),w=image.width*s,h=image.height*s;
        ctx.imageSmoothingQuality='high';ctx.drawImage(image,(44-w)/2,(44-h)/2,w,h);
        const mask=pixels(shape),variants=[];
        for(const size of [60,72,82,92,102,114,128])for(const cy of [49,55,62]){
          const value=new Float32Array(points.length);
          let sum=0,sq=0;
          for(let j=0;j<points.length;j++){
            const [x,y]=points[j],u=Math.floor((x-67)*44/size+22),v=Math.floor((y-cy)*44/size+22);
            const z=u>=0&&v>=0&&u<44&&v<44?mask[(u+v*44)*4+3]/255:0;
            value[j]=z;sum+=z;sq+=z*z
          }
          const avg=sum/value.length,norm=Math.sqrt(sq-avg*sum)||1;
          for(let j=0;j<value.length;j++)value[j]=(value[j]-avg)/norm;
          variants.push(value)
        }
        return {d,variants}
      }catch{return null}
    }))).filter(Boolean)
  }
  function templates(cards){
    return ready??=buildTemplates(cards,async url=>{
      const img=new Image();img.src=url;await img.decode();return img
    })
  }
  function shapeMatch(face,samples,rarity){
    const p=pixels(face),ink=new Float32Array(points.length);
    let sum=0,sq=0;
    for(let j=0;j<points.length;j++){
      const [x,y]=points[j];let n=0;
      for(let dy=-2;dy<2;dy++)for(let dx=-2;dx<2;dx++){
        const i=((y+dy)*134+x+dx)*4,r=p[i],g=p[i+1],b=p[i+2];
        n+=Math.min(1,Math.max(0,(Math.max(r,g,b)-Math.min(r,g,b)-12)/110,(212-Math.min(r,g,b))/165))
      }
      ink[j]=n/16;sum+=ink[j];sq+=ink[j]**2
    }
    const norm=Math.sqrt(Math.max(0,sq-sum*sum/ink.length));
    if(norm<2.3)return {};
    for(let j=0;j<ink.length;j++)ink[j]/=norm;
    const hits=[];
    for(const {d,variants} of samples){
      let best=0;
      for(const v of variants){
        let corr=0;
        for(let j=0;j<v.length;j++)corr+=ink[j]*v[j];
        if(corr>best)best=corr
      }
      hits.push({d,score:best-(rarity&&d.rarity!==rarity ? .065 : 0)})
    }
    hits.sort((a,b)=>b.score-a.score);
    return hits.length>1?{...hits[0],gap:hits[0].score-hits[1].score}:{}
  }
  function identify(hit,names,samples,learned){
    const {face,side,rarity}=hit;
    hit.code=icon(face);
    const match=(d,origin)=>Object.assign(hit,{id:d.id,origin});
    const saved=learned.map(([id,code])=>({d:card(id),loss:diff(code,hit.code)}))
      .filter(a=>a.d&&(!rarity||a.d.rarity===rarity)&&a.loss<.105).sort((a,b)=>a.loss-b.loss);
    if(saved.length&&!saved.some(a=>a.d!==saved[0].d&&a.loss<saved[0].loss+.024))return match(saved[0].d,'已记住');
    const pic=shapeMatch(face,samples,rarity);
    const strong=pic.score>.72&&pic.gap>.055;
    const plausible=pic.score>.57&&pic.gap>.035;
    if(side){
      const mask=glyph(crop(face,7,103,120,26),(r,g,b)=>r<133&&g<159&&b<183);
      const text=readText(mask,names,['24px "Microsoft YaHei"','24px SimHei','24px SimSun','bold 24px "Microsoft YaHei"'],64);
      const byName=DB.cards.find(d=>d.name===text.name);
      if(byName&&text.loss<.37&&text.gap>.018&&pic.d===byName&&plausible)return match(byName,'图标和卡名');
      if(byName&&(text.loss<.275&&text.gap>.038||text.loss<.32&&text.gap>.075&&byName.rarity===rarity)){
        if(strong&&pic.d!==byName){hit.origin='图文不符';return}
        return match(byName,'卡名匹配')
      }
    }
    if(strong||plausible&&pic.score>.65&&(!rarity||rarity===pic.d.rarity))return match(pic.d,'图标匹配');
    hit.origin='待选卡名'
  }
  function fullPage(src,box){
    const page=alignBoard(src,box),hits=[];
    for(let place=0;place<36;place++){
      const face=crop(page,9+151*(place%6),159+151*Math.floor(place/6),134,134),rarity=quality(face);
      if(rarity!==null)hits.push({face,rarity,side:false,place})
    }
    // The list scrolls independently. Find the tops of white card faces in each
    // lane and cluster their measured heights, so a clipped prefix cannot shift slots.
    for(let col=0;col<3;col++){
      const x=Math.round(1065+157.6*col),a=pixels(crop(page,x,202,134,771));
      let start=-1,miss=0;
      for(let y=0;y<778;y++){
        let white=0;
        if(y<771)for(let k=0;k<134;k++){
          const i=4*(134*y+k);
          if(Math.min(a[i],a[i+1],a[i+2])>215)white++
        }
        if(white>=24){if(start<0)start=y;miss=0}
        else if(start>=0&&++miss>5){
          if(y-start>=94&&start+130<=771){
            const face=crop(page,x,202+start,134,134),rarity=quality(face);
            if(rarity!==null)hits.push({face,rarity,side:true,col,y:start})
          }
          start=-1
        }
      }
    }
    return hits
  }

  // A tightly cropped card list has no star count. Look for rectangular white
  // regions with a coloured caption below. Avoid mistaking generic UI for cards.
  function croppedList(src){
    const s=Math.min(1,1800/Math.max(src.width,src.height));
    const w=Math.round(src.width*s),h=Math.round(src.height*s);
    if(w<35||h<35)return [];
    const page=canvas(w,h);page.getContext('2d').drawImage(src,0,0,w,h);
    const a=pixels(page),mask=new Uint8Array(w*h),queue=new Int32Array(w*h),found=[];
    for(let i=0;i<mask.length;i++)mask[i]=Math.min(a[4*i],a[4*i+1],a[4*i+2])>215;
    for(let i=0;i<mask.length;i++){
      if(!mask[i])continue;
      let l=w,r=0,t=h,b=0,n=1;
      queue[0]=i;mask[i]=0;
      for(let j=0;j<n;j++){
        const p=queue[j],x=p%w,y=Math.floor(p/w);
        l=Math.min(x,l);r=Math.max(x,r);t=Math.min(t,y);b=Math.max(b,y);
        if(x&&mask[p-1]){mask[p-1]=0;queue[n++]=p-1}
        if(x<w-1&&mask[p+1]){mask[p+1]=0;queue[n++]=p+1}
        if(mask[p-w]){mask[p-w]=0;queue[n++]=p-w}
        if(mask[p+w]){mask[p+w]=0;queue[n++]=p+w}
      }
      const width=r-l+1,height=b-t+1;
      if(width<35||height<width*.64||height>width*1.05||n<width*width*.17||t+width>h+3)continue;
      const face=canvas(134,134);
      face.getContext('2d').drawImage(src,l/s,t/s,width/s,width/s,0,0,134,134);
      const rarity=quality(face);
      if(rarity)found.push({face,rarity,x:l,y:t,width,side:true});
      if(found.length>60)return []
    }
    if(!found.length)return [];
    const size=found.map(a=>a.width).sort((a,b)=>a-b)[found.length>>1];
    const hits=found.filter(a=>Math.abs(a.width-size)<size*.13),left=Math.min(...hits.map(a=>a.x));
    for(const hit of hits){
      hit.col=Math.round((hit.x-left)/(size*1.175));
      hit.y=hit.y*134/size
    }
    return hits
  }
  function analyze(src,samples,learned=[]){
    let box;
    try{box=locate(src)}catch{}
    let hits=box?fullPage(src,box):croppedList(src);
    hits.sort((a,b)=>a.side-b.side||(!a.side?a.place-b.place:a.y-b.y));
    let y=-100,row=-1;
    for(const h of hits)if(h.side){
      if(h.y-y>40){row++;y=h.y}
      h.slot=row*3+h.col
    }
    const names=DB.cards.map(d=>d.name);
    for(const h of hits)identify(h,names,samples,learned);
    hits=hits.filter(h=>h.id||h.rarity);
    for(const h of hits)if(!h.id){
      const similar=hits.filter(a=>a.id&&a.rarity===h.rarity&&a.origin!=='相同图标'&&diff(a.code,h.code)<.082);
      if(new Set(similar.map(a=>a.id)).size===1){h.id=similar[0].id;h.origin='相同图标'}
    }
    for(const h of hits)h.detected=h.id;
    hits.sort((a,b)=>a.side-b.side||(a.side?a.slot-b.slot:a.place-b.place));
    return {hits,cropped:!box}
  }
  return {templates,buildTemplates,analyze,diff}
})();

