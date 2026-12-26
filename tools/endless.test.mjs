import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {Run} from "../src/sim/game.js";
import {level,verifiedLength,endlessDifficulty,guaranteed} from "../src/sim/levels.js";
import {bannerController} from "../src/banner.js";
import {readFileSync} from "node:fs";
const hash=l=>createHash("sha256").update(JSON.stringify({...l,grid:[...l.grid]})).digest("hex");
test("original first thirty warehouses are unchanged",()=>{
 const hashes=JSON.parse(readFileSync(new URL("./original-level-hashes.json",import.meta.url)));
 assert.equal(hashes.length,30);for(let i=0;i<30;i++)assert.equal(hash(level(i)),hashes[i],"warehouse "+(i+1));
});
function solve(i){let r=new Run(i);assert(r.level.solution.length<=r.level.limit);assert.equal(verifiedLength(r.level),r.level.solution.length);assert(r.collected<r.level.goal);
 for(const [x,z]of r.level.solution){if(r.status==="won")break;while(!r.ready&&r.status==="play")r.step(1/60,{});assert(r.move(x,z),"legal push "+i)}
 assert.equal(r.status,"won");assert.equal(r.p.hearts,3);assert.equal(r.power,2);return r}
test("endless deterministic levels are solvable within allowance without ads or spinach",()=>{
 const ids=[...Array.from({length:125},(_,j)=>30+j),299,499,999,9999,999999,Number.MAX_SAFE_INTEGER-1],seen=new Set();
 for(const i of ids){const r=solve(i),signature=JSON.stringify([r.level.w,r.level.h,[...r.level.grid],r.level.start,r.level.goals,r.level.crates]);assert(!seen.has(signature),"duplicate warehouse "+i);seen.add(signature)}
 let first=hash(level(30));for(let i=100;i<136;i++)level(i);assert.equal(hash(level(30)),first,"regenerating an evicted board changes it");
});
test("difficulty gradually increases while phone board size stays bounded",()=>{
 let p=endlessDifficulty(30);
 for(const i of [40,60,100,200,500,1000,100000]){
  let q=endlessDifficulty(i);assert(q.w>=p.w&&q.h>=p.h&&q.count>=p.count&&q.obstacles>=p.obstacles&&q.steps>=p.steps&&q.slack<=p.slack);assert(q.w<=12&&q.h<=15&&q.count<=10&&q.slack>=1.14);p=q;
 }
});
test("guaranteed emergency generator always gives a legal solvable layout",()=>{
 for(let j=0;j<100;j++){let i=30+j*31,p=endlessDifficulty(i),l=guaranteed(i,p,j);assert(verifiedLength(l)>0,"fallback seed "+j)}
});
test("consent, unlock and persistent top banner use a single native request",async()=>{
 let shows=0,removes=0,layouts=[],callbacks=[];
 const b=bannerController({native:true,show:()=>{shows++},remove:()=>{removes++},layout:(...x)=>layouts.push(x),setTimer:f=>{callbacks.push(f);return callbacks.length-1},clearTimer:()=>{}});
 b.ready(true);await Promise.resolve();assert.equal(shows,0);
 b.enable();await Promise.resolve();assert.equal(shows,1);b.enable();b.size({height:65});b.loaded();await Promise.resolve();
 assert.equal(shows,1);assert.deepEqual(layouts.at(-1),[65,false]);
 b.failed();assert.equal(callbacks.length,1);b.enable();assert.equal(shows,1);callbacks[0]();await Promise.resolve();assert.equal(shows,2);
 b.ready(false);await Promise.resolve();assert.equal(removes,1);assert.deepEqual(layouts.at(-1),[0,false]);
 const web=bannerController({native:false,show:()=>{throw Error("web must not request real ads")},remove:()=>{},layout:(...x)=>layouts.push(x)});
 web.enable();assert.deepEqual(layouts.at(-1),[50,true]);
});
test("legacy save that finished level thirty advances to thirty-one; stage five unlock persists",async()=>{
 const old=globalThis.localStorage;let stored=JSON.stringify({open:29,stars:{29:3},score:{29:1500},coins:70});
 Object.defineProperty(globalThis,"localStorage",{configurable:true,value:{getItem:()=>stored,setItem:(_k,v)=>{stored=v}}});
 try{
  const oldSave=await import("../src/save.js?old-complete");assert.equal(oldSave.SAVE.open,30);assert.equal(oldSave.SAVE.stars[29],3);assert.equal(oldSave.SAVE.coins,70);assert.equal(oldSave.SAVE.bannerUnlocked,true);
  stored=JSON.stringify({open:4,stars:{0:3}});
  const newSave=await import("../src/save.js?level-five");assert.equal(newSave.SAVE.bannerUnlocked,false);
  newSave.win(4,400,3,10);assert.equal(newSave.SAVE.open,5);assert.equal(JSON.parse(stored).bannerUnlocked,true);
  newSave.win(30,1000,2,20);assert.equal(newSave.SAVE.open,31);
 }finally{if(old===undefined)delete globalThis.localStorage;else Object.defineProperty(globalThis,"localStorage",{configurable:true,value:old})}
});
