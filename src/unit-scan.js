// Adapted from UtsumiEr1c3/VCircle_optimizer static/scan.js (MIT; see optimizer-LICENSE.txt).
const unitScan=(()=>{
  function canvas(w,h) {
    const c=document.createElement('canvas')
    c.width=w;c.height=h
    c.getContext('2d',{willReadFrequently:true})
    return c
  }

  // 心得卡与机体识别共用的画布工具。
  function crop(src,x,y,w,h){
    const c=canvas(w,h)
    c.getContext('2d').drawImage(src,-Math.round(x),-Math.round(y))
    return c
  }
  function pixels(c){
    return c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data
  }

  // 忽略左上特殊格角标、右上属性图标和底部文字。灰度分块允许少量缩放和动画高光。
  function icon(c){
    const a=pixels(c)
    let code=''
    for(let y=6;y<102;y+=6)for(let x=7;x<127;x+=6){
      if((x<43&&y<42-x*.75)||(x>=85&&y<48))continue
      let n=0
      for(let i=0;i<6;i++)for(let j=0;j<6;j++){
        const p=4*((y+j)*c.width+x+i)
        n+=Math.min(1,Math.max(0,(233-Math.min(a[p],a[p+1],a[p+2]))/164))
      }
      code+=Math.round(n*15/36).toString(16)
    }
    return code
  }

  function diff(a,b){
    if(a.length!==b.length)return 1
    let e=0
    for(let i=0;i<a.length;i++)e+=Math.abs(parseInt(a[i],16)-parseInt(b[i],16))
    return e/(a.length*15)
  }

  function glyph(c,test,width=64,height=20){
    const a=pixels(c),ctx=c.getContext('2d')
    let l=c.width,r=-1,t=c.height,b=-1
    const mask=ctx.createImageData(c.width,c.height)
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      const p=4*(y*c.width+x)
      if(!test(a[p],a[p+1],a[p+2]))continue
      mask.data[p+3]=255
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
    }
    if(r-l<2||b-t<4)return null
    ctx.putImageData(mask,0,0)
    const out=canvas(width,height),dst=out.getContext('2d')
    dst.imageSmoothingQuality='high'
    dst.drawImage(c,l,t,r-l+1,b-t+1,0,0,width,height)
    return pixels(out).filter((_,i)=>i%4===3)
  }
  const fonts=new Map()
  function printed(text,font,width){
    const k=width+':'+text+':'+font
    if(!fonts.has(k)){
      const c=canvas(190,50),ctx=c.getContext('2d')
      ctx.fillRect(0,0,c.width,c.height)
      ctx.fillStyle='white';ctx.font=font;ctx.fillText(text,3,38)
      fonts.set(k,glyph(c,r=>r>115,width))
    }
    return fonts.get(k)
  }
  function readText(mask,options,styles,width){
    if(!mask)return {}
    const scores=options.map(name=>{
      const loss=Math.min(...styles.map(font=>{
        const other=printed(name,font,width)
        if(!other)return 1
        let e=0,u=0,v=0
        for(let i=0;i<mask.length;i++){
          e+=mask[i]*other[i];u+=mask[i]**2;v+=other[i]**2
        }
        return 1-e/Math.sqrt(u*v||1)
      }))
      return {name,loss}
    }).sort((a,b)=>a.loss-b.loss)
    return {...scores[0],gap:(scores[1]?.loss??1)-scores[0].loss}
  }
  function locateStats(a,w,h){
    const purple=i=>Math.abs(a[i]-179)<45&&Math.abs(a[i+1]-161)<42&&a[i+2]>164&&a[i+2]-a[i+1]>24
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(!purple(4*(y*w+x)))continue
      const left=x
      while(x<w&&purple(4*(y*w+x)))x++
      const width=x-left,cx=(x+left)/2
      if(width<8||width>100)continue
      // 缩放后盾牌上沿可能只有一小段，不能以单个中心像素排除下一条完整横线。
      if(purple(4*((y-1)*w+left+1))&&purple(4*((y-1)*w+x-2)))continue
      let pink=0,top,bottom
      for(let j=Math.max(0,y-7*width);j<y-3*width;j++){
        for(let k=left;k<x;k++){
          const i=4*(j*w+k)
          if(a[i]>158&&a[i+1]<136&&a[i]-a[i+1]>48&&a[i+2]>82&&a[i+2]<186){
            top??=j;bottom=j;pink++
          }
        }
      }
      if(pink<width*width*.12)continue
      const cy=(top+bottom+1)/2,s=(y-cy)/124
      if(Math.abs(width/s-26)>7||cy<455*s||cy+154*s>h||cx+194*s>w)continue
      let blue=0,yellow=0
      for(let j=Math.round(cy+30*s);j<cy+108*s;j++)for(let k=left;k<x;k++){
        const i=4*(j*w+k)
        if(j<cy+64*s&&a[i]<155&&a[i+1]>134&&a[i+2]>174&&a[i+2]-a[i]>43)blue++
        if(j>cy+73*s&&a[i]>175&&a[i+1]>175&&a[i+2]<155&&a[i+1]-a[i+2]>52)yellow++
      }
      if(blue>75*s*s&&yellow>70*s*s)return {cx,cy,s}
    }
    return null
  }

  // 只取绿色选框内头像的颜色分布，避开下方战力数字。
  function selectedFace(src,a,w,h,s){
    const green=(x,y)=>{
      const i=4*(y*w+x)
      return Math.abs(a[i]-160)<46&&a[i+1]>218&&Math.abs(a[i+2]-127)<49
    }
    const inset=Math.max(1,Math.round(2*s))
    for(let y=0;y<h-275*s;y+=Math.max(1,Math.floor(3*s)))for(let x=0;x<w;x++){
      if(!green(x,y))continue
      const left=x
      while(x<w&&green(x,y))x++
      const size=x-left
      if(Math.abs(size/s-297)>15||!green(left+inset,Math.round(y+size*.7))||!green(x-1-inset,Math.round(y+size*.7)))continue
      const face=canvas(150,150),ctx=face.getContext('2d')
      ctx.drawImage(src,left+size*.04,y+size*.03,size*.92,size*.92,0,0,150,150)
      const thumb=canvas(12,12),dst=thumb.getContext('2d')
      dst.imageSmoothingQuality='high'
      dst.drawImage(face,0,0,150,112,0,0,12,12)
      const code=Array.from(pixels(thumb).filter((_,i)=>i%4!==3),n=>(n>>4).toString(16)).join('')
      return {face,code}
    }
    return {}
  }

  // 统一到固定行高后分离主值、养成括号和绿色 (+N)。文字残缺时留空让玩家核对。
  const whiteInk=(r,g,b)=>Math.min(r,g,b)>135&&Math.max(r,g,b)-Math.min(r,g,b)<45
  const goldInk=(r,g,b)=>r>148&&g>148&&r-b>20&&g-b>20
  const greenInk=(r,g,b)=>g>120&&g-r>17&&g-b>5&&b>r-6
  const numberFonts=['30px Arial','30px "Microsoft YaHei"','30px sans-serif']
  const scoreFonts=[...numberFonts,'bold 30px Consolas','bold 30px Bahnschrift','bold 30px Arial']
  // 战力使用窄体点阵数字。用独立的 0–9 点阵字模补充系统字体，避免不同系统字体回退造成误判。
  const scorePatterns=[
    ['011110','110011','110011','110011','110011','110011','110011','110011','011110'],
    ['0011','0111','1111','0011','0011','0011','0011','0011','0011'],
    ['011110','110011','000011','000011','000110','001100','011000','110000','111111'],
    ['011110','110011','000011','000011','001110','000011','000011','110011','011110'],
    ['0110000','0110000','0110110','0110110','0110110','1100110','1111111','0000110','0000110'],
    ['111111','110000','110000','110000','111110','000011','000011','110011','011110'],
    ['011110','110011','110000','110000','111110','110011','110011','110011','011110'],
    ['111111','000011','000011','000110','000110','001100','001100','011000','011000'],
    ['011110','110011','110011','111011','011110','110111','110011','110011','011110'],
    ['011110','110011','110011','110011','011111','000011','000011','110011','011110']
  ].map(rows=>{
    const pixels=new Float32Array(16*20)
    for(let y=0;y<80;y++)for(let x=0;x<64;x++){
      const row=rows[Math.floor(y*rows.length/80)]
      if(row[Math.floor(x*row.length/64)]==='1')pixels[(y>>2)*16+(x>>2)]+=1/16
    }
    return pixels
  })
  function dotDigit(mask){
    if(!mask)return null
    const scores=scorePatterns.map((ref,name)=>{
      let a=0,b=0,c=0
      for(let i=0;i<ref.length;i++){
        a+=ref[i]*mask[i];b+=ref[i]**2;c+=mask[i]**2
      }
      return {name,loss:1-a/Math.sqrt(b*c||1)}
    }).sort((a,b)=>a.loss-b.loss)
    const [best,next]=scores
    return best.loss<.122&&next.loss-best.loss>.022?String(best.name):null
  }
  function statNumber(line,mode){
    const a=pixels(line),columns=new Uint8Array(line.width)
    const gain=mode==='gain',training=mode==='training',score=mode==='score'
    const ink=gain?greenInk:mode==='main'?goldInk:whiteInk
    for(let y=0;y<line.height;y++)for(let x=0;x<line.width;x++){
      const i=4*(y*line.width+x)
      if(ink(a[i],a[i+1],a[i+2]))columns[x]++
    }
    const parts=[]
    for(let x=0;x<columns.length;x++){
      if(!columns[x])continue
      const start=x
      while(columns[x])x++
      if(x-start>=3){
        let top=line.height,bottom=-1
        for(let j=start;j<x;j++)for(let y=0;y<line.height;y++){
          const i=4*(y*line.width+j)
          if(ink(a[i],a[i+1],a[i+2])){top=Math.min(top,y);bottom=Math.max(bottom,y)}
        }
        parts.push({x:start,w:x-start,h:bottom-top+1})
      }
    }
    if(training||gain){
      const left=parts.shift(),right=parts.pop()
      if(!left||!right||left.w>10||right.w>10||left.h<17||right.h<17)return null
      if(gain){
        const plus=parts.shift()
        if(!plus||plus.w<6||plus.w>20||plus.h<6||plus.h>18)return null
      }
    }
    if(!parts.length||parts.length>(score?6:4))return null
    if(score&&Math.abs(parts.at(-1).x+parts.at(-1).w-line.width)>38)return null
    if(!gain&&!training&&!score&&parts[0].x>22)return null
    let value=''
    for(const {x,w,h} of parts){
      if(score?w<6||w>30||h<22||h>42:w<5||w>19||h<14||h>29)return null
      const mask=glyph(crop(line,x,0,w,line.height),ink,16)
      const dot=score&&dotDigit(mask)
      if(dot){value+=dot;continue}
      const hit=readText(mask,[...'0123456789'],score?scoreFonts:numberFonts,16)
      if(!(hit.loss<(score ? .24 : .29)&&hit.gap>(score ? .026 : .012)))return null
      value+=hit.name
    }
    return gain&&!Number(value)?null:Number(value)
  }

  function unit(src){
    const w=src.width,h=src.height,c=canvas(w,h)
    c.getContext('2d').drawImage(src,0,0)
    const a=pixels(c),pos=locateStats(a,w,h)
    if(!pos)return null
    const {cx,cy,s}=pos
    // 保留原有九行的顺序。协同、积极在黄色攻防值下面，综合战力靠面板右下角。
    const rows=[-421,-383,-345,-231,-193,-1,45,91,137,-157,-119,230].map((dy,i)=>{
      const score=i===11,training=i<3,combat=i>=5&&i<9
      const line=canvas(score?450:310,score?50:36)
      const x=cx-24*s,y=cy+(dy-line.height/2)*s
      line.getContext('2d').drawImage(src,x,y,line.width*s,line.height*s,0,0,line.width,line.height)
      const start=score?180:training?128:combat?137:94
      const mode=score?'score':training?'training':'main'
      const width=score?line.width-start:training?145:108
      const digits=crop(line,start,0,width,line.height)
      let value=score&&(x+427*s>w||y+45*s>h)?null:statNumber(digits,mode)
      // 无加成的主值可能是白色。不要把白色标题或绿色加成误读为主值。
      if(mode==='main'&&value===null)value=statNumber(digits,'plain')
      const gain=training||score?null:statNumber(crop(line,start,0,line.width-start,line.height),'gain')
      return {line,value,gain}
    })
    return {rows,...selectedFace(src,a,w,h,s)}
  }

  function unitStats([will,logic,sense,attack,pressure,critical,dodge,breakthrough,block]){
    return {will,logic,sense,attack,pressure,base:[breakthrough,block,critical,dodge]}
  }
  function matchFace(code,faces){
    if(!code)return ''
    const hits=faces.map(([name,saved])=>({name,d:diff(code,saved)})).sort((a,b)=>a.d-b.d)
    if(!hits.length||hits[0].d>.065||hits[1]&&hits[1].d-hits[0].d<.025)return ''
    return hits[0].name
  }
  return {unit,unitStats,matchFace,tools:{canvas,crop,pixels,glyph,readText,icon,diff}};
})();
