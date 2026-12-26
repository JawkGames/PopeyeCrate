import {level,DIRS} from "./levels.js";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export class Run{
 constructor(index,{hearts=3}={}){this.index=index;this.level=level(index);this.w=this.level.w;this.h=this.level.h;this.grid=this.level.grid.slice();let p=this.level.start;this.p={x:p.x,z:p.z,rx:p.x,rz:p.z,hearts,maxHearts:hearts,inv:0,golden:0,hurt:0,yaw:0,dir:1,state:"idle"};this.crates=this.level.crates.map(c=>({...c,rx:c.x,rz:c.z}));this.goals=this.level.goals.map(c=>({...c}));this.time=0;this.remaining=this.level.limit;this.moves=0;this.pushes=0;this.power=2;this.pullLeft=0;this.score=0;this.coins=0;this.continues=0;this.status="play";this.events=[];this.moveTimer=0;this.history=[];this.initial=this.collected;}
 idx(x,z){return z*this.w+x}valid(x,z){return x>=0&&x<this.w&&z>=0&&z<this.h}
 wall(x,z){return !this.valid(x,z)||!!this.grid[this.idx(x,z)]}
 crateAt(x,z){return this.crates.find(c=>c.x===x&&c.z===z)}
 goalAt(x,z){return this.goals.some(c=>c.x===x&&c.z===z)}
 get collected(){return this.crates.filter(c=>this.goalAt(c.x,c.z)).length}
 get progress(){return this.collected/this.level.goal}get ready(){return this.moveTimer<=0&&this.status==="play"}
 emit(name,meta={}){this.events.push({name,...meta})}
 snapshot(){return {x:this.p.x,z:this.p.z,crates:this.crates.map(c=>({x:c.x,z:c.z})),remaining:this.remaining,moves:this.moves,pushes:this.pushes,score:this.score}}
 undo(){if(this.status!=="play"||!this.history.length)return false;let s=this.history.pop();Object.assign(this.p,{x:s.x,z:s.z,rx:s.x,rz:s.z,state:"idle"});this.crates.forEach((c,i)=>{Object.assign(c,s.crates[i],{rx:s.crates[i].x,rz:s.crates[i].z})});this.remaining=Math.max(this.remaining+1,s.remaining);this.moves=s.moves;this.pushes=s.pushes;this.score=s.score;this.emit("undo");this.moveTimer=.12;return true}
 boost(){if(this.status!=="play")return false;if(this.pullLeft){this.pullLeft=0;return true}if(!this.power)return false;this.power--;this.pullLeft=4;this.emit("power");return true}
 move(dx,dz){if(!this.ready||Math.abs(dx)+Math.abs(dz)!==1)return false;let p=this.p,x=p.x+dx,z=p.z+dz;if(this.wall(x,z))return false;let crate=this.crateAt(x,z),behind=this.pullLeft?this.crateAt(p.x-dx,p.z-dz):null;if(crate&&(this.wall(x+dx,z+dz)||this.crateAt(x+dx,z+dz)))return false;
 this.history.push(this.snapshot());if(this.history.length>900)this.history.shift();let old=this.collected;
 if(crate){crate.x+=dx;crate.z+=dz;this.pushes++;this.emit("push");}
 else if(behind){behind.x=p.x;behind.z=p.z;this.pullLeft--;this.pushes++;this.emit("pull");}
 p.x=x;p.z=z;p.yaw=Math.atan2(dx,dz);p.state=crate||behind?"punch":"run";this.moveTimer=crate||behind?.18:.105;this.moves++;this.remaining--;
 if(this.collected>old){this.emit("slot");this.score+=150;}else if(this.collected<old)this.score=Math.max(0,this.score-150);
 if(this.collected===this.level.goal){this.status="won";this.score+=Math.max(0,this.remaining)*7+this.level.goal*250;this.coins+=12+this.collected*4;this.emit("win");return true}
 if(this.remaining<=0){p.hearts--;if(p.hearts<=0){this.status="lost";this.emit("lost")}else{this.remaining=12;this.emit("extra")}}
 return true}
 step(dt,input={}){this.events=[];if(this.status!=="play")return;dt=clamp(dt,0,.05);this.time+=dt;this.moveTimer=Math.max(0,this.moveTimer-dt);let p=this.p;p.golden=this.pullLeft?1:0;if(this.ready){let x=Math.sign(input.x||0),z=Math.sign(input.z||0);if(x)this.move(x,0);else if(z)this.move(0,z);else p.state="idle"}p.rx+=(p.x-p.rx)*Math.min(1,dt*16);p.rz+=(p.z-p.rz)*Math.min(1,dt*16);for(const c of this.crates){c.rx+=(c.x-c.rx)*Math.min(1,dt*13);c.rz+=(c.z-c.rz)*Math.min(1,dt*13)}}
 continueRun(){if(this.status!=="lost"||this.continues>=2)return false;this.continues++;this.status="play";this.p.hearts=this.p.maxHearts;this.remaining=Math.max(30,this.level.limit*.4);this.power=Math.max(1,this.power);return true}
 stars(){return this.continues?1:this.moves<=this.level.solution.length&&this.power===2?3:this.moves<=this.level.limit?2:1}
}
