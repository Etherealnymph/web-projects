'use strict';
(() => {
  let loading;
  function dockRenderer(){
    if(window.THREE||loading)return;
    const link=document.createElement('script');
    loading=link;link.src='extra/simquest/vendor/three.min.js';
    link.onerror=()=>{loading=null};
    document.head.appendChild(link);
  }
  for(const [id,info] of Object.entries(Frontiers.schemas)){
    register(id,info.help,api=>{
      if(id==='mistport')dockRenderer();
      const match=new Frontiers.Match(api,id,'extra/');
      api.lifecycle({
        pause:on=>match.pause(on),
        duel:()=>match.s?.duel,
        invite:({code,goal})=>match.invite(code,goal),
        mix:()=>match.mix.enable(api.effects(),api.music()),
        destroy:()=>match.destroy()
      });
    });
  }
})();
