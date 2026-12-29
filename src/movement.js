/* A move does not commit unlocks. Build the placement on a copy, then find
   four-way paths from the player's actual open cells to all occupied cells. */
function movePlacement(E,c,b,from,to){
 const error=message=>({error:message});
 if(!Number.isInteger(to)||to<0||to>=36)return error('请拖到棋盘内');
 if(from===to)return {same:true};
 const slots=b.slots.slice(),roles=b.roles.slice(),actor=roles.indexOf(from);
 const footprint=q=>E.blocks[q],at=q=>roles.findIndex(p=>footprint(p).includes(q));
 if(actor<0){
   if(!(slots[from]>=0))return error('请从已放置的心得卡开始拖动');
   if(at(to)>=0)return error('机体占用 2×2 格，请拖动机体腾出卡位');
   [slots[from],slots[to]]=[slots[to],slots[from]];
 }else{
   if(to%6===5||to>=30)return error('机体需要棋盘内完整的 2×2 格');
   const other=roles.indexOf(to);
   if(other>=0)[roles[actor],roles[other]]=[roles[other],roles[actor]];
   else{
     const next=footprint(to),old=footprint(from);
     if(next.some(q=>at(q)>=0&&at(q)!==actor))return error('机体不能部分重叠，对齐另一台可互换');
     // For overlapping source and destination, follow the translation back
     // through the shared area until each displaced card has a distinct vacancy.
     for(const q of next)if(!old.includes(q)){
       let vacancy=q;
       do{vacancy+=from-to}while(next.includes(vacancy));
       slots[vacancy]=slots[q];slots[q]=-1;
     }
     roles[actor]=to;
   }
 }
 const required=new Set(roles.flatMap(footprint));
 for(let q=0;q<36;q++)if(slots[q]>=0)required.add(q);
 const moved={...b,slots,roles,manual:true};
 delete moved.reflow;
 const tooFar=()=>error(`拥有开格数为 ${c.k}，当前路径所需格数超出可用次数`);
 if([...required].filter(q=>!c.open.includes(q)).length>c.k)return tooFar();
 let open=b.open.slice(),route=b.route.slice();
 if(![...required].every(q=>open.includes(q))){
   const reached=new Set(c.open);
   while([...required].some(q=>!reached.has(q))){
     const queue=[...reached],parent=new Map(queue.map(q=>[q,-1]));
     let end;
     for(let i=0;i<queue.length&&end===undefined;i++){
       for(const v of E.adj[queue[i]])if(!parent.has(v)){
         parent.set(v,queue[i]);
         if(required.has(v)){end=v;break}
         queue.push(v)
       }
     }
     if(end===undefined)return error('无法从已开格连接到这个位置');
     const path=[];
     for(let q=end;!reached.has(q);q=parent.get(q))path.push(q);
     path.reverse().forEach(q=>reached.add(q));
   }
   open=[...reached];route=E.route(E.mk(c),{...moved,open});
 }
 const {recommended}=E.explain(c,{...moved,open,route},true);
 if(recommended.length>c.k)return tooFar();
 if(![...required].every(q=>c.open.includes(q)||recommended.includes(q)))return error('开格路径不连续');
 return scorePlacement(E,c,{...moved,open:[...c.open,...recommended],route:recommended});
}
function scorePlacement(E,c,b){
 const candidate=E.manual(c,b);
 if(!candidate.valid)return {error:'该摆法不满足机体技能或必激活特性要求'};
 if(candidate.gap)return {error:'该摆法低于「更多设置」中的分项最低分'};
 return {plan:candidate};
}
// Slots identify individual backpack copies, even when card and level match.
// Only the occupant changes, so all unlocks and the entire route remain valid.
function replacePlacement(E,c,b,incoming,to){
 if(!b||c.goal==='space'||!c.bag?.length)return {error:'请先选择已摆放心得卡的方案'};
 if(!Number.isInteger(incoming)||incoming<0||!c.bag[incoming]||b.slots.includes(incoming))
   return {error:'请从「未放入」中重新选择心得卡'};
 if(!Number.isInteger(to)||to<0||to>=36||!b.open.includes(to)||!c.bag[b.slots[to]]||b.roles.some(q=>E.blocks[q].includes(to)))
   return {error:'请选择要替换的上阵心得卡'};
 const slots=b.slots.slice();
 slots[to]=incoming;
 return scorePlacement(E,c,{...b,slots});
}
if(typeof module!=='undefined')module.exports={movePlacement,replacePlacement};
