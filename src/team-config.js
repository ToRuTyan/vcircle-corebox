const combat=['破招','格挡','会心','闪避'],partNames=['最高三项','最弱项','攻击','抗压','特性'];
function makeUnit(u={},i=0){
 const safe=(v,min=0,max=9999)=>Math.min(max,Math.max(min,Math.trunc(Number(v)||0)));
 const out={name:String(u.name||'机体'+(i+1)).slice(0,18),w:safe(u.w),l:safe(u.l),p:safe(u.p),attack:safe(u.attack??40),pressure:safe(u.pressure??400),base:combat.map((_,j)=>safe(u.base?.[j])),highest:combat.includes(u.highest)?u.highest:'',must:u.must===true};
 for(const k of ['synergy','positive','panelScore']){
  const v=u[k];if(v!=null&&String(v).trim()!==''&&Number.isFinite(+v)&&+v>=0)out[k]=safe(v,0,k==='panelScore'?999999999:9999)
 }
 return out
}
const candidateLimit=p=>p.mode==='pve'?4:3;
const candidateSense=units=>units.reduce((sum,u)=>sum+u.p,0);
// Keep the fourth league candidate when switching to a three-candidate mode.
function syncRoster(s,p){
 if(candidateLimit(p)===3&&s.units.length===4)s.leagueReserve=s.units.pop();
 if(candidateLimit(p)===4&&s.leagueReserve&&s.units.length<4){
  s.units.push(s.leagueReserve);delete s.leagueReserve
 }
 if(!s.teamManual)s.team=candidateSense(s.units)
}
function rosterInput(s,p,find,depth=0,baseline=null){
 const bag=s.deck.map(([id,lv])=>{const d=find(id),v=d.values[lv-1];return {id,name:d.name,tag:d.tag,rarity:d.rarity,star:d.baseStars[lv-1],cap:d.cap,feature:d.feature,atk:Math.round((v.攻击||0)*10),hp:Math.round((v.抗压||0)*10)}});
 const units=s.units.map(makeUnit);
 return {...s,units,team:s.teamManual===false||s.team==null?candidateSense(units):s.team,
   senseMode:s.senseMode==='active'?'active':'team',kind:p.kind,maxRoles:Math.min(3,p.max),goal:!bag.length?'space':s.goal,baseline,bag,depth}
}

 // Keep saved arrangements recognizable without shipping their original filenames.
 function presetRef(value){
   const str=String(value);
   if(/^p-[0-9a-z]+$/.test(str))return str;
   let code=0;
   for(const c of str)code=(Math.imul(code,31)+c.charCodeAt(0))>>>0;
   return 'p-'+code.toString(36)
 }

 // The previous release automatically saved the untouched ten-card preview.
 // Compare its complete inputs except the auto-selected number of players.
 function previewSignature(s){
   if(!s.example||s.source||!s.chooseCount)return '';
   const keys=Object.keys(s).filter(k=>k!=='count'&&k!=='teamManual').sort();
   return presetRef(JSON.stringify(keys.map(k=>[k,s[k]])))
 }
if(typeof module!=='undefined')module.exports={rosterInput,makeUnit,presetRef,previewSignature,candidateLimit,candidateSense,syncRoster};
