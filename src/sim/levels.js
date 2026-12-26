export const WORLDS=[
{en:"Oak Wharf",tr:"Meşe Rıhtımı",base:0x5d6b73,floor:0xa78b6a,wall:0x8c6750,crate:0xbe8144,trim:0x5cd8c9,sky:0x233c4b},
{en:"Copper Warehouse",tr:"Bakır Ambar",base:0x66534f,floor:0xb29076,wall:0x98664f,crate:0xd09a5a,trim:0xffcf70,sky:0x3d2c2d},
{en:"Ice Depot",tr:"Buz Deposu",base:0x557e91,floor:0xa5c4cc,wall:0x7eabc0,crate:0xd4b68a,trim:0x64e0ff,sky:0x254455},
{en:"Jungle Outpost",tr:"Orman Deposu",base:0x556d4c,floor:0x91a16a,wall:0x668153,crate:0xc39a58,trim:0xaff099,sky:0x223c2b},
{en:"Steel Shipyard",tr:"Çelik Tersane",base:0x556276,floor:0x8796a8,wall:0x68788f,crate:0xc38454,trim:0xaed9ff,sky:0x293044},
{en:"Golden Cargo Hall",tr:"Altın Kargo Salonu",base:0x746455,floor:0xc5a57b,wall:0x927a5b,crate:0xe0b06a,trim:0xffe08c,sky:0x3c3328}];
export const TOTAL=30,DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296;
function gen(i,seed){let world=Math.floor(i/5),stage=i%5,theme=WORLDS[world],boss=stage===4,w=8+Math.floor(world/2)+(stage>=2?1:0),h=10+Math.floor(world/2)+(stage>=3?1:0),count=Math.min(7,2+Math.floor(world/2)+Math.floor(stage/2)+(boss?1:0)),R=rnd(seed),idx=(x,z)=>z*w+x,grid=new Uint8Array(w*h);
 for(let z=0;z<h;z++)for(let x=0;x<w;x++)if(x===0||z===0||x===w-1||z===h-1)grid[idx(x,z)]=1;
 // Piers and aisle walls, but always leave wide circulation lanes.
 for(let n=0;n<Math.min(6,Math.floor(i/5)+stage);n++){let x=2+Math.floor(R()*(w-4)),z=2+Math.floor(R()*(h-4));if((x+z)%3!==0)grid[idx(x,z)]=1}
 const free=(x,z)=>x>0&&z>0&&x<w-1&&z<h-1&&!grid[idx(x,z)],goals=[],used=new Set();
 let p={x:1,z:1};
 for(let n=0;n<count;n++){let tries=0,x,z;do{x=2+Math.floor(R()*(w-4));z=2+Math.floor(R()*(h-4));if(tries++>500)return null}while(!free(x,z)||used.has(idx(x,z))||DIRS.filter(([dx,dz])=>free(x+dx,z+dz)).length<3);used.add(idx(x,z));goals.push({x,z,id:n})}
 let crates=goals.map(g=>({...g})),rev=[],pulls=0;const at=(x,z)=>crates.find(c=>c.x===x&&c.z===z);
 // Work backward from a completely solved board. Every reverse pull has a legal forward push.
 for(let k=0;k<10+stage*5+world*6;k++){let start=idx(p.x,p.z),Q=[start],parent=new Map([[start,null]]);for(let j=0;j<Q.length;j++){let q=Q[j],x=q%w,z=Math.floor(q/w);for(let [dx,dz]of DIRS){let a=x+dx,b=z+dz,n=idx(a,b);if(free(a,b)&&!at(a,b)&&!parent.has(n)){parent.set(n,q);Q.push(n)}}}
 let opts=[];for(const c of crates)for(const [dx,dz]of DIRS){let x=c.x-dx,z=c.z-dz,xx=x-dx,zz=z-dz;if(!parent.has(idx(x,z))||!free(xx,zz)||at(xx,zz))continue;let goal=goals[c.id],dist=Math.abs(c.x-goal.x)+Math.abs(c.z-goal.z),newDist=Math.abs(x-goal.x)+Math.abs(z-goal.z);let isGoal=goals.some(t=>t.x===x&&t.z===z);let weight=(newDist-dist)*1.25+(dist===0?1.4:0)+(isGoal?-1.5:0)+R()*2.8+Math.min(2.4,dist*.3);opts.push({c,dx,dz,x,z,xx,zz,weight})}
 if(!opts.length)break;opts.sort((a,b)=>b.weight-a.weight);let a=opts[0],route=[];for(let t=idx(a.x,a.z);parent.get(t)!==null;t=parent.get(t))route.unshift(t);for(const t of route){let x=t%w,z=Math.floor(t/w);rev.push([x-p.x,z-p.z]);p={x,z};}
 rev.push([-a.dx,-a.dz]);a.c.x=a.x;a.c.z=a.z;p={x:a.xx,z:a.zz};pulls++;}
 const misplaced=crates.filter(c=>!goals.some(g=>g.x===c.x&&g.z===c.z)).length;if(misplaced<1||pulls<3)return null;
 let solution=rev.reverse().map(([x,z])=>[-x,-z]);return {i,world,stage,theme,boss,w,h,grid,goals,crates:crates.map(c=>({...c})),start:p,solution,goal:count,limit:Math.max(42,Math.ceil(solution.length*1.65)+20),pulls,misplaced};
}
const cache=new Map();
export function level(i){if(!Number.isInteger(i)||i<0||i>=TOTAL)throw RangeError("stage");if(cache.has(i))return cache.get(i);
 let best=null;for(let n=0;n<18;n++){let q=gen(i,9107+i*919+n*577);if(q&&(!best||q.misplaced*150+q.pulls*2+q.solution.length>best.misplaced*150+best.pulls*2+best.solution.length))best=q;if(q&&q.misplaced===q.goal&&q.pulls>=8+Math.floor(i/3))break}
 if(!best)throw Error("layout generation failed");cache.set(i,best);return best}
