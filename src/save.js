import { TOTAL,validStage } from "./sim/levels.js";
const base=()=>({open:0,stars:{},score:{},coins:0,skin:"sailor",owned:["sailor"],hearts:0,audio:0,language:"en",daily:"",bannerUnlocked:false});
let s=base();try{const x=JSON.parse(localStorage.getItem("popeye-crate-save-v1")||"null");if(x&&typeof x==="object")s={...s,...x}}catch{}
// Existing completed stage 30 saves used an open-index cap of 29.
if(!validStage(s.open))s.open=0;
if(s.stars?.[TOTAL-1]>0)s.open=Math.max(s.open,TOTAL);
s.bannerUnlocked=Boolean(s.bannerUnlocked||s.open>=5||s.stars?.[4]>0);
export const SAVE=s;
export function save(){try{localStorage.setItem("popeye-crate-save-v1",JSON.stringify(SAVE))}catch{}}
export function win(idx,score,stars,cargo){SAVE.stars[idx]=Math.max(SAVE.stars[idx]||0,stars);SAVE.score[idx]=Math.max(SAVE.score[idx]||0,score);SAVE.open=Math.min(Number.MAX_SAFE_INTEGER-1,Math.max(SAVE.open,idx+1));if(idx>=4)SAVE.bannerUnlocked=true;SAVE.coins+=cargo;save()}
