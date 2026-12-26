let t;try{t=localStorage.getItem('inkrun-web-theme')}catch{}
document.documentElement.dataset.theme=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light';