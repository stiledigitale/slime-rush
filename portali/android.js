// Versione Android (Capacitor): AdMob per la pubblicità, Google Play Games per classifiche e obiettivi
const PortalImpl=(()=>{
  const CFG=window.SR_ANDROID||{},CP=()=>(window.Capacitor&&window.Capacitor.Plugins)||{};
  const P=n=>CP()[n];
  let adsReady=false,rewardLoaded=false,interLoaded=false,pgOk=false,pgName='';
  const AD=CFG.admob||{},PG=CFG.playGames||{};
  async function prepInter(){try{if(!adsReady||interLoaded)return;await P('AdMob').prepareInterstitial({adId:AD.interstitial,isTesting:!!AD.test});interLoaded=true}catch(e){interLoaded=false}}
  async function prepReward(){try{if(!adsReady||rewardLoaded)return;await P('AdMob').prepareRewardVideoAd({adId:AD.reward,isTesting:!!AD.test});rewardLoaded=true}catch(e){rewardLoaded=false}}
  return {name:'android',
    async init(){
      try{P('StatusBar')&&await P('StatusBar').hide()}catch(e){}
      try{P('KeepAwake')&&await P('KeepAwake').keepAwake()}catch(e){}
      // tasto indietro di Android: prima chiude pannelli e mette in pausa, poi esce dall'app
      try{P('App').addListener('backButton',()=>{if(typeof handleBack==='function'&&handleBack())return;P('App').minimizeApp?P('App').minimizeApp():P('App').exitApp()})}catch(e){}
      try{P('App').addListener('pause',()=>{if(!adBusy)sysPause(true)});P('App').addListener('resume',()=>{if(!adBusy)sysPause(false)})}catch(e){}
      // Google Play Games: accesso automatico (v2)
      try{const g=P('PlayGames');if(g){const r=await g.signIn({interactive:false});pgOk=!!(r&&r.ok);pgName=(r&&r.name)||''}}catch(e){}
      // AdMob con consenso privacy (UE)
      try{const A=P('AdMob');if(A&&AD.interstitial){await A.initialize({initializeForTesting:!!AD.test});
        try{const ci=await A.requestConsentInfo();if(ci&&ci.isConsentFormAvailable&&ci.status==='REQUIRED')await A.showConsentForm()}catch(e){}
        adsReady=true;prepInter();prepReward()}}catch(e){}
    },
    async loaded(){try{P('SplashScreen')&&P('SplashScreen').hide()}catch(e){}},
    async interstitial(){if(!adsReady)return;await adSession(async()=>{if(!interLoaded)await prepInter();if(interLoaded){interLoaded=false;await P('AdMob').showInterstitial()}});prepInter()},
    canReward(){return adsReady&&!!AD.reward},
    async reward(){if(!adsReady)return false;let ok=false;
      await adSession(async()=>{if(!rewardLoaded)await prepReward();if(!rewardLoaded)return;rewardLoaded=false;const r=await P('AdMob').showRewardVideoAd();ok=!!r});prepReward();return ok},
    score(track,ms){const id=PG.boards&&PG.boards[track];if(pgOk&&id)P('PlayGames').submitScore({leaderboardId:id,score:ms}).catch(()=>{})},
    trophy(i){const id=PG.achievements&&PG.achievements[i];if(pgOk&&id)P('PlayGames').unlock({achievementId:id}).catch(()=>{})},
    hasBoards(){return !!P('PlayGames')&&!!(PG.boards&&Object.values(PG.boards).some(Boolean))},
    async showBoards(track){const g=P('PlayGames');if(!g)return;if(!pgOk){try{const r=await g.signIn({interactive:true});pgOk=!!(r&&r.ok)}catch(e){}}if(pgOk)g.showLeaderboard({leaderboardId:(PG.boards||{})[track]||''}).catch(()=>{})},
    async showTrophies(){const g=P('PlayGames');if(!g)return;if(!pgOk){try{const r=await g.signIn({interactive:true});pgOk=!!(r&&r.ok)}catch(e){}}if(pgOk)g.showAchievements().catch(()=>{})},
    playerName(){return pgName},
    async share(text,url){const s=P('Share');if(!s)return false;try{await s.share({text,url:url||undefined,dialogTitle:'Jelly Slime Rush'})}catch(e){}return true},
    shareURL(){return CFG.storeURL||''}};
})();
