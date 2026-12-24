/* ================= the full game: one-time purchase, Chapter 1 paywall, restore ================= */
// Chapter 1 is free. Finishing it plays its closing scene and then offers "Full game" (one non-consumable product,
// id full_game, on Google Play and the App Store). Players who decline keep their base, the valley and the town of Ashfield,
// but chapters 2 to 7, Bramwell, Cedar Falls and the bigger bases stay locked until they buy or restore.
const IAP={id:'full_game',price:'$6.99',ready:false,busy:false,store:null};
const FULL_KEY='ashfield-full';
function fullGame(){return KV.get(FULL_KEY)==='1'}
function storyGated(){return S&&S.chapter>=1&&!fullGame()}
function unlockFull(how){if(fullGame())return;KV.set(FULL_KEY,'1');log('Unlocked the full game.');save();
  toast('The full game is unlocked. Thank you!');hap('heavy');
  // carry on with the story right away: chapter 2 begins
  if(S&&S.chapter>=1&&S.chapter<STORY.length&&!$('#base').hidden){startChapter(S.chapter);const N=STORY[S.chapter];setTimeout(()=>modal({cut:'in'+S.chapter,t:`Chapter ${S.chapter+1}: ${N.t}`,h:N.intro}),how==='restore'?400:200)}
  if(typeof render==='function')render()}
function iapInit(){
  const C=window.CdvPurchase;if(!C||!NATIVE)return;const {store,ProductType,Platform}=C;IAP.store=store;
  const plat=PLATFORM==='ios'?Platform.APPLE_APPSTORE:Platform.GOOGLE_PLAY;
  store.register([{id:IAP.id,type:ProductType.NON_CONSUMABLE,platform:plat}]);
  store.when().productUpdated(p=>{if(p.id===IAP.id){const o=p.pricing;if(o&&o.price)IAP.price=o.price;if(p.owned)unlockFull('restore')}})
    .approved(t=>t.finish()).finished(t=>{if(t.products&&t.products.some(x=>x.id===IAP.id))unlockFull('buy');IAP.busy=false;closeModalNow()});
  store.error(e=>{IAP.busy=false;if(e&&e.code!==C.ErrorCode.PAYMENT_CANCELLED)toast('The store could not finish that. Please try again.')});
  store.initialize([plat]).then(()=>{IAP.ready=true;if(store.owned(IAP.id))unlockFull('restore')}).catch(()=>{});
}
document.addEventListener('deviceready',iapInit,false);
function iapBuy(){
  if(fullGame())return;
  if(!NATIVE){// browser and test builds: no store, so a test unlock
    modal({t:'Test build',h:'<p>There is no app store here, so this unlocks the full game for testing.</p>',btns:[{t:'Unlock for testing',cls:'pri',fn:()=>{setTimeout(()=>unlockFull('buy'),0)}},{t:'Cancel',cls:'ghost'}]});return}
  const st=IAP.store;if(!st||!IAP.ready){toast('The store is not ready yet. Check your connection and try again.');return}
  const p=st.get(IAP.id),o=p&&p.getOffer();if(!o){toast('The full game is not available in the store yet.');return}
  IAP.busy=true;st.order(o).then(r=>{if(r&&r.isError)IAP.busy=false})}
function iapRestore(){
  if(fullGame()){toast('The full game is already unlocked.');return}
  if(!NATIVE){toast('Nothing to restore in this test build.');return}
  const st=IAP.store;if(!st){toast('The store is not ready yet.');return}
  toast('Checking your purchases…');st.restorePurchases().then(()=>{setTimeout(()=>{if(st.owned(IAP.id))unlockFull('restore');else toast('No purchase found for this account.')},1200)})}
function paywall(after){
  if(fullGame())return;
  modal({t:'Keep going: the full game',tapOut:false,h:`<div class="pw"><p class="pw-lead">Dr. Okoro is waiting on the radio. The rest of her story is in the full game.</p>
    <ul class="pw-list"><li>${ic('flag')}<span><b>6 more chapters</b> of the story, to the source of the rot</span></li><li>${ic('map')}<span><b>Bramwell and Cedar Falls</b>, two bigger, deadlier towns</span></li><li>${ic('base')}<span><b>The grain warehouse and Pine Ridge Motel</b>, bases with up to 8 plots</span></li><li>${ic('star')}<span>About <b>18 more hours</b> of play</span></li></ul>
    <p class="muted pw-note">One purchase, no ads, no subscriptions. Your community and progress carry on.</p></div>`,
    btns:[{t:`Unlock the full game · ${IAP.price}`,cls:'pri',fn:()=>{setTimeout(iapBuy,0)}},{t:'Restore purchase',fn:()=>{setTimeout(iapRestore,0)}},{t:'Not now: keep playing Ashfield',cls:'ghost',fn:()=>{toast('Your base, the valley and Ashfield stay open.')}}]});
}
function lockedCard(){return `<div class="card lead pwcard"><div class="eyebrow">Chapter 2 of 7 · The voice on the radio</div><div class="c-t">The story continues in the full game</div>
  <p>Chapter 1 is done. Your base, the valley and Ashfield stay open, so keep scavenging and building. Bramwell, Cedar Falls and chapters 2 to 7 unlock with the full game.</p>
  <div class="row"><button class="btn pri" data-a="paywall">${ic('star')}Unlock · ${esc(IAP.price)}</button><button class="btn sm" data-a="restore">Restore purchase</button></div></div>`}
ACT.paywall=()=>paywall();
ACT.restore=()=>iapRestore();
function creditsModal(){
  const sup=APP_INFO.support?`<a href="mailto:${esc(APP_INFO.support)}">${esc(APP_INFO.support)}</a>`:'<i>coming soon</i>';
  modal({t:'Credits and support',tapOut:true,h:`<p><b>Ashfield Holdout</b> · version ${APP_VERSION}${fullGame()?' · full game':''}</p>
  ${APP_INFO.developer?`<p>Made by ${esc(APP_INFO.developer)}.</p>`:""}<p>Support: ${sup}${APP_INFO.site?` · <a href="${esc(APP_INFO.site)}">${esc(APP_INFO.site)}</a>`:''}</p>
  <p class="muted">No ads, no tracking. Your saves stay on this device.</p>
  <p class="muted" style="font-size:12.5px">Built with three.js (MIT licence). Fonts: Fredoka and Nunito (SIL Open Font License).</p>`,
  btns:[{t:'Close',cls:'pri'},...(fullGame()?[]:[{t:'Restore purchase',fn:()=>{setTimeout(iapRestore,0)}}])]})}
ACT.credits=()=>creditsModal();

/* the in-game Menu (base header): the store review notes point here for Unlock and Restore */
function menuModal(){
  modal({t:'Menu',tapOut:true,h:fullGame()?'<p class="muted">Full game unlocked. Thank you for supporting Ashfield Holdout.</p>':'<p class="muted">Chapter 1 is free. The full game unlocks chapters 2 to 7, Bramwell and Cedar Falls.</p>',
    btns:[{t:'Back to the game',cls:'pri'},...(fullGame()?[]:[{t:`Unlock full game · ${IAP.price}`,cls:'grn',fn:()=>{setTimeout(paywall,0)}},{t:'Restore purchase',fn:()=>{setTimeout(iapRestore,0)}}]),
      {t:'How to play',fn:()=>{setTimeout(()=>modal({t:'How to play',h:HOWTO}),0)}},
      {t:`Achievements · ${ACHS.filter(a=>ACH[a[0]]).length}/${ACHS.length}`,fn:()=>{setTimeout(achModal,0)}},
      {t:`Difficulty: ${dif().n}`,fn:()=>{setTimeout(ACT.difficulty,0)}},
      {t:`Sound: ${PREFS.sound?'on':'off'}`,fn:()=>{PREFS.sound=!PREFS.sound;savePrefs();setTimeout(menuModal,0)}},
      {t:`Vibration: ${PREFS.haptics!==false?'on':'off'}`,fn:()=>{PREFS.haptics=PREFS.haptics===false;savePrefs();setTimeout(menuModal,0)}},
      {t:'Credits and support',fn:()=>{setTimeout(creditsModal,0)}},
      {t:'Back to title',cls:'red',fn:()=>{setTimeout(()=>ACT.quit(),0)}}]})}
ACT.menu=()=>menuModal();
