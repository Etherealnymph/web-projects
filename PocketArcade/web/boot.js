'use strict';
(() => {
  let mode='auto';
  try{mode=JSON.parse(localStorage.getItem('PocketArcade.v1')||'{}').theme||mode;}catch{}
  const system=window.androidIsDark??window.ArcadeStyle?.dark()??window.windowsIsDark??matchMedia('(prefers-color-scheme:dark)').matches;
  const dark=mode==='dark'||(mode==='auto'&&system);
  document.documentElement.dataset.theme=dark?'dark':'light';
  document.documentElement.style.colorScheme=dark?'dark':'light';
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#121422':'#f5f6fb';
})();