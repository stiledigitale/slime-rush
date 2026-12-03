const PortalImpl={name:'gamepix',
  async init(){const G=window.GamePix;if(!G)return;
    // GamePix chiama queste funzioni durante le pubblicità
    G.soundOff=()=>{if(AC)AC.suspend().catch(()=>{})};G.soundOn=()=>{if(AC&&!sysPaused)AC.resume().catch(()=>{})};
    G.pause=()=>sysPause(true);G.resume=()=>sysPause(false);
    try{G.events.on('pause',()=>sysPause(true));G.events.on('resume',()=>sysPause(false));G.events.on('soundOff',()=>{if(AC)AC.suspend().catch(()=>{})});G.events.on('soundOn',()=>{if(AC&&!sysPaused)AC.resume().catch(()=>{})})}catch(e){}},
  loading(p){try{window.GamePix.lifecycle.loading(Math.round(p))}catch(e){}},
  async loaded(){try{await window.GamePix.lifecycle.loaded()}catch(e){}},
  gameStart(){try{window.GamePix.lifecycle.gameStart()}catch(e){}},
  gameStop(){try{window.GamePix.gameStop?window.GamePix.gameStop():window.GamePix.lifecycle.gameStop()}catch(e){}},
  happy(){try{window.GamePix.happyMoment&&window.GamePix.happyMoment('win')}catch(e){}},
  async interstitial(){const G=window.GamePix;if(!G||!G.ads)return;await adSession(()=>G.ads.interstitial())},
  canReward(){return !!(window.GamePix&&window.GamePix.ads)},
  async reward(){const G=window.GamePix;if(!G||!G.ads)return false;let ok=false;await adSession(async()=>{const r=await G.ads.reward();ok=!!(r&&r.success)});return ok}};
