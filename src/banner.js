// One persistent top banner after stage five, never interrupting puzzle input.
// SDK events report native dp; the UI reserves that space. Tests can inject a driver.
export function bannerController({native,show,remove,layout,setTimer=setTimeout,clearTimer=clearTimeout}){
 let wanted=false,allowed=false,phase="idle",timer=null,delay=60000;
 const cancel=()=>{if(timer!==null){clearTimer(timer);timer=null}};
 function retry(){if(timer!==null||!wanted||!allowed)return;timer=setTimer(()=>{timer=null;request()},delay);delay=Math.min(300000,delay*2)}
 function failed(){if(!native)return;phase="idle";if(wanted&&allowed){layout(50,false);retry()}else layout(0,false)}
 function request(){
  if(!wanted)return;
  if(!native){layout(50,true);return}
  if(!allowed||phase!=="idle"||timer!==null)return;
  phase="loading";layout(50,false);
  Promise.resolve().then(()=>{if(wanted&&allowed&&phase==="loading")return show()}).catch(failed);
 }
 return {
  enable(){wanted=true;request()},
  ready(ok){allowed=!!ok;if(allowed){request();return}cancel();phase="idle";layout(native?0:(wanted?50:0),!native&&wanted);if(native)Promise.resolve().then(remove).catch(()=>{})},
  size(info){if(wanted&&allowed&&info?.height>0)layout(Math.ceil(info.height),false)},
  loaded(){if(wanted&&allowed){phase="loaded";delay=60000;cancel()}else if(native)Promise.resolve().then(remove).catch(()=>{})},
  failed,
 };
}
