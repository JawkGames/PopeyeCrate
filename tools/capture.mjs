import {openBrowser,wait} from "./browser.mjs";const b=await openBrowser(3),{page,errors}=b;
try{await page.goto(b.url);await wait(page,()=>window.__QA?.state==="home");
for(const [n,i] of [0,6,12,18,24,25,29].entries()){
 await page.evaluate(i=>{window.__QA.freeze(false);window.__QA.start(i)},i);await wait(page,()=>window.__QA.run.time>.05);
 const result=await page.evaluate(n=>{const q=window.__QA,r=q.run;q.freeze(true);let moves=0,start=r.collected,goal=Math.min(r.level.goal-1,start+1+n%2);
 for(let [x,z] of r.level.solution){if(r.status!=="play"||moves>=r.level.solution.length-2)break;while(!r.ready&&r.status==="play")r.step(1/60,{});if(!r.move(x,z))throw Error("invalid move");moves++;if(moves>6&&r.collected>=goal&&r.collected<r.level.goal)break;}for(let j=0;j<16;j++)r.step(1/60,{});q.freeze(false);return{status:r.status,c:r.collected,g:r.level.goal,moves:r.moves};},n);
 if(result.status!=="play"||result.moves<1)throw Error(JSON.stringify(result));
 await wait(page,()=>{let r=window.__QA.run;return document.getElementById("score").textContent===r.score.toLocaleString("en-US")&&document.getElementById("paint-count").textContent==="◆ "+r.collected+"/"+r.level.goal&&document.getElementById("timer").textContent==="↔ "+Math.ceil(r.remaining)});
 await page.evaluate(()=>{const q=window.__QA;q.freeze(true);q.view.render(1/60,q.run);document.getElementById("toast").classList.remove("on")});await page.screenshot({timeout:90000,path:"store/gameplay-"+String(n+1).padStart(2,"0")+".jpg",type:"jpeg",quality:91});console.log(i,result);
}
if(errors.length)throw Error(errors.join("\n"));}finally{await b.close()}
