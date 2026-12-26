import assert from "node:assert/strict";import {openBrowser,wait} from "./browser.mjs";
const b=await openBrowser(),{page}=b;
try{
 await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
 await page.evaluate(()=>{const q=window.__QA;q.start(4);q.freeze(true);let r=q.run;for(const [x,z]of r.level.solution){if(r.status==="won")break;while(!r.ready&&r.status==="play")r.step(1/60,{});if(!r.move(x,z))throw Error("invalid move")}q.freeze(false)});
 await wait(page,()=>window.__QA.state==="won");
 for(const [w,h] of [[320,568],[375,667],[390,844],[430,932]]){
  await page.setViewportSize({width:w,height:h});await page.evaluate(()=>window.__QA.start(999));
  await wait(page,()=>window.__QA.state==="playing"&&window.__QA.run.time>.1);
  await page.waitForTimeout(150);
  const layout=await page.evaluate(()=>{const b=id=>document.getElementById(id).getBoundingClientRect(),pad=b("pad"),a=b("action-buttons"),world=b("world"),hud=b("hud"),banner=b("banner-slot"),v=window.__QA.view;return {pad:pad.width,control:document.querySelector("#pad .up").getBoundingClientRect().width,right:a.left,left:pad.right,remaining:world.height,top:world.top,banner:banner.bottom,bottom:world.bottom,hud:hud.top,hudBottom:hud.bottom,padTop:pad.top,render:v.renderer.info.render.calls,width:v.canvas.width,height:v.canvas.height}});
  assert(layout.control>=43&&layout.right>=layout.left&&layout.remaining>160&&layout.top>=layout.banner-1&&layout.bottom<=layout.hud+1&&layout.hudBottom<layout.padTop&&layout.render>0,JSON.stringify(layout));
  console.log(w,h,layout);
  if(w===390&&process.env.CRATE_QA_IMAGE)await page.screenshot({path:process.env.CRATE_QA_IMAGE});
 }
}finally{await b.close()}
