/* ================= platform layer: storage, haptics, app info ================= */
// Saves live in native device storage (Capacitor Preferences) inside the app. localStorage is only a fast
// synchronous copy for the game code: every write goes to both, and at start-up the native copy wins, so a save survives
// the WebView's storage being cleared, app updates, and moving from the old build (its localStorage save is copied over once).
const APP_VERSION='1.1';
const APP_INFO={developer:'Viktor Vasyliev',support:'support@ashfieldvalley.com',site:''}; // site stays empty until ashfieldvalley.com is live
const NATIVE=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
const PLATFORM=NATIVE?Capacitor.getPlatform():'web';
const NPrefs=NATIVE&&Capacitor.Plugins?Capacitor.Plugins.Preferences:null;
const KV={
  get(k){try{return localStorage.getItem(k)}catch(e){return null}},
  set(k,v){try{localStorage.setItem(k,v)}catch(e){}if(NPrefs)NPrefs.set({key:k,value:v}).catch(()=>{})},
  del(k){try{localStorage.removeItem(k)}catch(e){}if(NPrefs)NPrefs.remove({key:k}).catch(()=>{})},
  // pull the native copies into the fast copy; returns the keys that changed
  async sync(keys){const changed=[];if(!NPrefs)return changed;
    for(const k of keys){try{const r=await NPrefs.get({key:k}),nv=r&&r.value,lv=KV.get(k);
      if(nv!=null&&nv!==lv){try{localStorage.setItem(k,nv)}catch(e){}changed.push(k)}
      else if(nv==null&&lv!=null)await NPrefs.set({key:k,value:lv})}catch(e){}}
    return changed}
};
/* haptics: a short buzz on hits; native haptics in the app, vibration in a browser that allows it */
const NHap=NATIVE&&Capacitor.Plugins?Capacitor.Plugins.Haptics:null;let hapT=0;
function hap(k){if(typeof PREFS!=='undefined'&&PREFS.haptics===false)return;const now=performance.now();if(k==='light'&&now-hapT<70)return;hapT=now;
  try{if(NHap)NHap.impact({style:k==='heavy'?'HEAVY':k==='medium'?'MEDIUM':'LIGHT'});else if(navigator.vibrate)navigator.vibrate(k==='heavy'?40:k==='medium'?22:10)}catch(e){}}
/* no browser behaviour: long-press menus, pinch zoom, double-tap zoom, text selection, scroll bounce */
document.addEventListener('contextmenu',e=>e.preventDefault());
for(const ev of ['gesturestart','gesturechange','gestureend'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
document.addEventListener('selectstart',e=>e.preventDefault());
document.addEventListener('dragstart',e=>e.preventDefault());
/* a crash shows a calm message instead of a blank page */
window.addEventListener('error',e=>{try{if(typeof toast==='function')toast('Something went wrong. Your progress is saved.')}catch(x){}});
