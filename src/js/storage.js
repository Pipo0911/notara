/* © 2026 Philipp Seewer · Alle Rechte vorbehalten · siehe LICENSE */
/* Notara · Speichern in die Datendatei, Desktop-Verhalten, Updates */
'use strict';
/* ============ Speichern (Desktop-App) ============ */
/* Desktop-App: Die Notizen liegen als JSON-Datei auf der Festplatte (Rust-Seite: src-tauri/src/lib.rs).
   Web-App (iPhone, Browser): Die Notizen liegen im Speicher des Geräts (localStorage). */
const TAURI=window.__TAURI__&&window.__TAURI__.core?window.__TAURI__:null;
const DEV=!TAURI,WEB=!TAURI;
const WEBKEY='kanban-notizen-web-v5';
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const tv={on:!DEV,path:'',mtime:0,dirty:false,writing:false,timer:0,isDefault:true,loaded:false};
const UIKEY='kanban-notizen-ui';
const tInvoke=(c,a)=>TAURI.core.invoke(c,a);
function loadUi(){try{return JSON.parse(localStorage.getItem(UIKEY)||'{}')}catch(e){return{}}}
function saveUi(){try{localStorage.setItem(UIKEY,JSON.stringify({ui:DB.ui,active:DB.active}))}catch(e){}}
function fileFields(d){return{books:d.books,dpages:d.dpages,files:d.files,boards:d.boards,folders:d.folders,spaces:d.spaces,settings:d.settings,trash:d.trash,history:d.history}}
function applyFileData(d){DB=normDB(Object.assign(fileFields(d),{active:DB.active,ui:DB.ui}));applyTheme();render()}
async function tauriInfo(){const i=await tInvoke('data_info');tv.path=i.path;tv.isDefault=i.is_default;return i}
async function tauriLoad(){const i=await tauriInfo();const txt=await tInvoke('load_data');
  if(txt&&txt.trim()){const d=JSON.parse(txt);if(!Array.isArray(d.spaces))throw new Error('Die Datei enthält keine Notara-Daten');applyFileData(d);tv.mtime=i.mtime;return true}return false}
/* Einmalige Übernahme aus Version 1.0 (damals lagen die Notizen im Speicher des Fensters) */
function legacyLocal(){try{const r=localStorage.getItem('kanban-notizen-office-v1');return r?JSON.parse(r):null}catch(e){return null}}
async function tauriInit(){
  if(WEB)return webInit();
  try{upd.current=await TAURI.app.getVersion()}catch(e){}
  setTimeout(()=>checkUpdate(false),4000);setInterval(()=>checkUpdate(false),6*3600e3);
  try{
    if(await tauriLoad())setStatus('Geladen · '+hhmm());
    else{const old=legacyLocal();if(old&&Array.isArray(old.spaces))applyFileData(old);tv.loaded=true;await tauriWrite();toast('Deine Notizen werden hier gespeichert: '+tv.path)}
    tv.loaded=true;purgeTrash()}
  catch(e){console.warn(e);setStatus('Datei konnte nicht gelesen werden: '+e,true)}
  render()}
/* Speichern als JSON: Die Anhänge (gross, ändern sich nie) werden nur neu umgewandelt, wenn welche dazukommen oder wegfallen */
let filesJ={key:null,json:'{}'};
function payloadJSON(){const p=payload(),f=p.files||{};const key=Object.keys(f).map(k=>k+':'+String(f[k].data||'').length).join('|');
  if(key!==filesJ.key)filesJ={key,json:JSON.stringify(f)};p.files=0;const j=JSON.stringify(p),i=j.indexOf('"files":0');
  return i<0?JSON.stringify(payload()):j.slice(0,i)+'"files":'+filesJ.json+j.slice(i+9)}
function tauriSchedule(){tv.dirty=true;clearTimeout(tv.timer);tv.timer=setTimeout(tauriWrite,400)}
async function tauriWrite(){if(DEV||!tv.loaded)return;if(tv.writing){tauriSchedule();return}tv.writing=true;
  try{tv.mtime=await tInvoke('save_data',{json:payloadJSON(),day:today()});tv.dirty=false;setStatus('Gespeichert · '+hhmm())}
  catch(e){setStatus('Speichern fehlgeschlagen: '+e,true)}finally{tv.writing=false}}
function save(quiet){saveUi();syncSchedule();if(WEB){webWrite();return}if(!tv.loaded)return;tauriSchedule()}
/* Änderungen von einem anderen PC (z. B. über OneDrive) übernehmen, sobald das Fenster aktiv wird */
let pendingExternal=false;
async function checkFileChanged(){if(DEV||!tv.loaded||tv.dirty||tv.writing)return;
  try{const i=await tInvoke('data_info');if(i.mtime&&i.mtime>tv.mtime+1){if(busy()){pendingExternal=true;return}await tauriLoad();toast('Neuere Version aus der Datei geladen')}}catch(e){}}
function applyExternal(){if(!pendingExternal||busy())return;pendingExternal=false;checkFileChanged()}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkFileChanged()});
window.addEventListener('focus',checkFileChanged);
window.addEventListener('beforeunload',()=>{if(tv.dirty)tauriWrite()});
/* Fenster wird versteckt (Schliessen-Knopf) → sofort speichern statt erst nach 400 ms */
document.addEventListener('visibilitychange',()=>{if(tv.on&&document.visibilityState==='hidden'&&tv.dirty){clearTimeout(tv.timer);tauriWrite()}});
/* „Beenden“ im Infobereich: erst fertig speichern, dann beenden (Rust beendet spätestens nach 4 s trotzdem) */
async function tauriFlush(){clearTimeout(tv.timer);for(let i=0;i<60&&tv.writing;i++)await new Promise(r=>setTimeout(r,50));if(tv.dirty)await tauriWrite()}
if(TAURI&&TAURI.event)TAURI.event.listen('kn-quit',async()=>{try{await tauriFlush()}catch(e){}try{await tInvoke('exit_app')}catch(e){}});
function setStatus(t,err){statusMsg=t;statusErr=!!err;const el=$('#status');if(el){el.textContent=t;el.className='status'+(statusErr?' err':'')}}
/* Beschäftigt = gerade wird etwas bearbeitet; dann keine fremden Änderungen übernehmen */
const busy=()=>$('#dlg').open||$('#dlg2').open||!!$('.inline-form')||!!drag||Date.now()-(window.__pgTouch||0)<4000||!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#bkMain,#docMain,.wb-it.editing,#notePane'));
const jsonFilter=[{name:'Notara',extensions:['json']}];
async function tauriNewFile(){const p=await TAURI.dialog.save({defaultPath:'kanban-notizen.json',filters:jsonFilter});if(!p)return;
  await tInvoke('set_data_path',{path:p});await tauriInfo();await tauriWrite();render();toast('Notizen werden jetzt hier gespeichert: '+tv.path)}
async function tauriOpenFile(){const p=await TAURI.dialog.open({multiple:false,directory:false,filters:jsonFilter});if(!p)return;
  const r=await ask({title:'Datei öffnen?',text:'Die Notizen aus dieser Datei ersetzen die aktuell angezeigten. Die bisherige Datei bleibt unverändert.',ok:'Öffnen'});if(!r)return;
  const old=tv.path;await tInvoke('set_data_path',{path:Array.isArray(p)?p[0]:p});
  try{if(!(await tauriLoad()))await tauriWrite();render();toast('Geöffnet: '+tv.path)}catch(e){await tInvoke('set_data_path',{path:tv.isDefault?null:old});await tauriInfo();toast('Öffnen fehlgeschlagen: '+e.message)}}
async function tauriResetPath(){const r=await ask({title:'Standard-Speicherort verwenden?',text:'Die App speichert danach wieder unter <b>Dokumente\\Kanban Notizen</b>. Liegt dort schon eine Datei, wird sie geladen.',ok:'Zurücksetzen'});if(!r)return;
  await tInvoke('set_data_path',{path:null});if(!(await tauriLoad()))await tauriWrite();render();toast('Standard-Speicherort aktiv')}
/* Desktop-Verhalten: kein Browser-Kontextmenü, kein Neuladen/Zoomen, keine gezogenen Bilder/Links */
if(tv.on){document.documentElement.classList.add('desktop');
  const editable=t=>t&&t.closest&&t.closest('input,textarea,select,[contenteditable="true"]');
  document.addEventListener('contextmenu',e=>{if(editable(e.target))return;const sel=String(window.getSelection()||'');if(sel.trim())return;e.preventDefault()});
  document.addEventListener('keydown',e=>{const k=e.key.toLowerCase(),c=e.ctrlKey||e.metaKey;
    if(e.key==='F5'||(c&&k==='r')||(c&&['+','-','=','0'].includes(e.key))||(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))||e.key==='BrowserBack'||e.key==='BrowserForward'){e.preventDefault()}},true);
  window.addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
  document.addEventListener('dragstart',e=>{const t=e.target;if(t&&(t.tagName==='IMG'||t.tagName==='A'))e.preventDefault()});
  document.addEventListener('auxclick',e=>{if(e.button===1&&e.target.closest('a'))e.preventDefault()})}
/* Updates (nur Desktop-App): prüft beim Start und alle 6 Stunden */
window.addEventListener('focus',()=>{if(tv.on&&upd.state!=='available'&&Date.now()-(upd.lastCheck||0)>36e5)checkUpdate(false)});
const upd={lastCheck:0,state:'',version:'',current:'',update:null,progress:0,dismissed:false,notes:''};
async function checkUpdate(manual){
  upd.lastCheck=Date.now();
  if(DEV||!TAURI.updater){if(manual)toast('Updates gibt es nur in der installierten App.');return}
  if(upd.state==='downloading'||upd.state==='installing')return;
  upd.state='checking';refreshUpdateUI();
  try{const u=await TAURI.updater.check();
    if(u){const isNew=upd.version!==u.version;upd.update=u;upd.version=u.version;upd.notes=u.body||'';upd.state='available';if(manual)upd.dismissed=false;
      if(isNew){toast(`Neue Version ${u.version} ist verfügbar`,{open:installUpdate,openLabel:'Jetzt installieren'});
        notify('Notara '+u.version+' ist verfügbar','Klicke in der App auf „Jetzt aktualisieren“.','kn-update')}}
    else{upd.state='none';upd.update=null;if(manual)toast(`Du hast die neueste Version (${upd.current||'?'}).`)}}
  catch(e){console.warn(e);upd.state='error';if(manual)toast('Update-Prüfung fehlgeschlagen. Bist du online?')}
  refreshUpdateUI()}
async function installUpdate(){const u=upd.update;if(!u)return;
  await tauriFlush();
  upd.state='downloading';upd.progress=0;refreshUpdateUI();let total=0,got=0;
  try{await u.downloadAndInstall(ev=>{if(ev.event==='Started')total=(ev.data&&ev.data.contentLength)||0;
      else if(ev.event==='Progress'){got+=(ev.data&&ev.data.chunkLength)||0;upd.progress=total?Math.min(100,Math.round(got/total*100)):0;const el=$('#updProg');if(el)el.textContent=upd.progress+' %';const sl=$('.upd-go .sp-n');if(sl&&upd.state==='downloading')sl.textContent=`Lade Update … ${upd.progress} %`}
      else if(ev.event==='Finished'){upd.state='installing';refreshUpdateUI()}});
    await TAURI.process.relaunch()}
  catch(e){console.warn(e);upd.state='available';refreshUpdateUI();toast('Update fehlgeschlagen: '+e)}}
function refreshUpdateUI(){renderBanner();renderSide();if(DB.ui.view==='settings'&&ui.gtab==='general'&&!busy())renderContent()}
function updateLine(){const v=upd.current?`Version ${esc(upd.current)}`:'Version unbekannt';
  const st={checking:'Suche nach Updates …',none:'Neueste Version installiert',error:'Prüfung fehlgeschlagen',available:`Version ${esc(upd.version)} verfügbar`,downloading:'Lade Update …',installing:'Installiere …'}[upd.state]||'';
  return`<div class="panel"><h3>Updates</h3><div class="row-btns"><span><b>${v}</b>${st?` · <span class="muted">${st}</span>`:''}</span><span class="spacer"></span>${upd.state==='available'?'<button class="btn primary" id="uInstall">Jetzt aktualisieren</button>':''}<button class="btn" id="uCheck"${upd.state==='checking'||upd.state==='downloading'?' disabled':''}>Nach Updates suchen</button></div><small>Die App sucht beim Start und alle 6 Stunden automatisch nach neuen Versionen. Deine Notizen bleiben beim Update erhalten.</small></div>`}
function tauriStoreHTML(){return updateLine()+`<div class="panel"><h3>Speicherort</h3>
    <div class="store-state"><span class="dotst ok"></span><div><b>${tv.isDefault?'Standard-Speicherort':'Eigener Speicherort'}</b><div class="muted sm" style="word-break:break-all">${esc(tv.path)}</div></div></div>
    <p>Die Desktop-App speichert jede Änderung sofort in diese Datei und legt im Unterordner <b>Backups</b> jeden Tag automatisch eine Sicherung an (die letzten 30 Tage). Liegt die Datei in <b>OneDrive</b>, hast du auf einem zweiten PC mit derselben Datei dieselben Notizen.</p>
    <div class="row-btns"><button class="btn" id="tReveal">Ordner öffnen</button><button class="btn" id="tNew">Neuen Speicherort wählen …</button><button class="btn" id="tOpen">Bestehende Datei öffnen …</button>${tv.isDefault?'':'<button class="btn ghost" id="tReset">Standard verwenden</button>'}</div></div>`}

/* ============ Web-App (iPhone / Browser) ============ */
/* Gespeichert wird in IndexedDB (Platz für Hunderte MB). Anhänge liegen einzeln im Speicher „files“ und werden nur
   geschrieben, wenn sie neu sind – so muss nicht bei jeder Änderung alles neu gespeichert werden.
   localStorage (nur ca. 5 MB) dient nur noch als Ausweichlösung, falls IndexedDB fehlt. */
const idb={db:null,files:new Set(),ok:false,failed:false};
function idbOpen(){return new Promise((res,rej)=>{if(!window.indexedDB){rej(new Error('IndexedDB fehlt'));return}
  const r=indexedDB.open('notara',1);r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('files'))d.createObjectStore('files')};
  r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);r.onblocked=()=>rej(new Error('IndexedDB blockiert'))})}
const idbReq=r=>new Promise((res,rej)=>{r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});
async function idbLoad(){const t=idb.db.transaction(['kv','files']),fs=t.objectStore('files');
  const [d,keys,vals]=await Promise.all([idbReq(t.objectStore('kv').get('db')),idbReq(fs.getAllKeys()),idbReq(fs.getAll())]);
  if(!d)return null;const files={};keys.forEach((k,i)=>{files[k]=vals[i];idb.files.add(k)});return Object.assign({},d,{files})}
/* Speichert den Datenstand ohne Anhänge + neue/gelöschte Anhänge in einer Transaktion */
function idbSave(){return new Promise((res,rej)=>{const p=payload(),files=p.files||{};delete p.files;
  const t=idb.db.transaction(['kv','files'],'readwrite'),fs=t.objectStore('files'),added=[],gone=[];
  t.objectStore('kv').put(p,'db');
  for(const k of Object.keys(files))if(!idb.files.has(k)){fs.put(files[k],k);added.push(k)}
  for(const k of idb.files)if(!files[k]){fs.delete(k);gone.push(k)}
  t.oncomplete=()=>{added.forEach(k=>idb.files.add(k));gone.forEach(k=>idb.files.delete(k));res()};
  t.onerror=t.onabort=()=>rej(t.error||new Error('Speichern abgebrochen'))})}
function legacyWeb(){try{const r=localStorage.getItem(WEBKEY)||localStorage.getItem('kanban-notizen-html-v5')||localStorage.getItem('kanban-notizen-office-v1');
  if(r){const d=JSON.parse(r);if(Array.isArray(d.spaces))return d}}catch(e){console.warn(e)}return null}
async function webInit(){
  let d=null;
  try{idb.db=await idbOpen();d=await idbLoad();idb.ok=true}catch(e){console.warn('IndexedDB nicht verfügbar, nutze localStorage',e);idb.failed=true}
  let migrated=false;if(!d){d=legacyWeb();migrated=!!d&&idb.ok}
  if(d)try{applyFileData(d)}catch(e){console.warn(e)}
  tv.loaded=true;purgeTrash();
  if(idb.ok){try{await idbSave();if(migrated)['kanban-notizen-html-v5','kanban-notizen-office-v1',WEBKEY].forEach(k=>localStorage.removeItem(k))}catch(e){console.warn(e)}}else webWrite();
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
  setStatus('Auf diesem Gerät gespeichert');render();webSW()}
let webT=0;
let webBusy=false,webAgain=false;
function webWrite(){clearTimeout(webT);webT=setTimeout(webWriteNow,250)}
async function webWriteNow(){if(!tv.loaded)return;if(webBusy){webAgain=true;return}webBusy=true;
  try{if(idb.ok)await idbSave();else localStorage.setItem(WEBKEY,JSON.stringify(payload()));setStatus('Gespeichert · '+hhmm())}
  catch(e){console.warn(e);setStatus('Speichern fehlgeschlagen – bitte Backup speichern',true);toast('Speichern auf diesem Gerät fehlgeschlagen ('+(e&&e.name||e)+'). Bitte ein Backup speichern.')}
  finally{webBusy=false;if(webAgain){webAgain=false;webWrite()}}}
window.addEventListener('pagehide',()=>webFlush());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')webFlush()});
/* Offline-Fähigkeit und Updates über den Service Worker.
   Ablauf: Beim Start, beim Zurückholen der App und stündlich wird sw.js neu geprüft. Hat es sich geändert,
   lädt der Service Worker die neue Version im Hintergrund. Danach erscheint „Jetzt aktualisieren“. */
const wu={reg:null,state:'',latest:null,lastCheck:0};
const verLabel=(v,iso)=>`${esc(v||'?')}${iso?` <span class="muted sm">· Stand ${esc(fmtTime(iso))}</span>`:''}`;
const newLabel=()=>wu.latest&&wu.latest.built&&wu.latest.built!==APP_BUILT?`${esc(wu.latest.version)} vom ${esc(fmtTime(wu.latest.built))}`:'';
let webUpdate=false;
function webFlush(){if(WEB&&tv.loaded){clearTimeout(webT);if(idb.ok){if(!webBusy)webWriteNow();else webAgain=true}else try{localStorage.setItem(WEBKEY,JSON.stringify(payload()))}catch(e){}}}
const SECURE=location.protocol==='https:'||location.hostname==='localhost';
function webSW(){if(!('serviceWorker' in navigator)||!SECURE)return;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{wu.reg=reg;
    /* Liegt ein Update bereit, während die App gesperrt ist, wird es sofort übernommen (es wird ja nichts bearbeitet) */
    const ready=()=>{webUpdate=true;wu.state='ready';fetchLatest();renderBanner();refreshWebUpd();if(typeof isLocked==='function'&&isLocked())setTimeout(webApplyUpdate,300)};
    const watch=w=>w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)ready()});
    if(reg.waiting&&navigator.serviceWorker.controller)ready();
    watch(reg.installing);reg.addEventListener('updatefound',()=>{wu.state='downloading';refreshWebUpd();watch(reg.installing)});
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-wu.lastCheck>6e4)webCheckUpdate(false)});
    setInterval(()=>webCheckUpdate(false),36e5)}).catch(e=>console.warn(e));
  /* Neu laden nur bei einem Update – nicht beim allerersten Start, wenn der Service Worker die Seite erstmals übernimmt */
  const hadCtl=!!navigator.serviceWorker.controller;let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloaded||!hadCtl)return;reloaded=true;webFlush();location.reload()});
  fetchLatest()}
/* Infos zur neuesten Version (Nummer, Datum, Neuerungen) */
async function fetchLatest(){try{const r=await fetch('version.json?t='+Date.now(),{cache:'no-store'});if(r.ok){wu.latest=await r.json();refreshWebUpd()}}catch(e){}}
async function webCheckUpdate(manual){wu.lastCheck=Date.now();
  if(!wu.reg){if(manual)toast(SECURE?'Updates werden gerade eingerichtet – bitte gleich nochmals versuchen.':'Updates gibt es nur in der installierten Web-App.');return}
  if(webUpdate){if(manual)webApplyUpdate();return}
  if(manual){wu.state='checking';refreshWebUpd()}
  try{await wu.reg.update();await fetchLatest()}catch(e){if(manual){wu.state='error';refreshWebUpd();toast('Keine Verbindung – Update-Prüfung nicht möglich');return}}
  if(manual)setTimeout(()=>{if(!webUpdate&&wu.state!=='downloading'){wu.state='none';refreshWebUpd();toast('Du hast die neueste Version.')}},1500)}
function webApplyUpdate(){webFlush();const r=wu.reg;if(r&&r.waiting){wu.state='installing';refreshWebUpd();r.waiting.postMessage('skipWaiting')}else location.reload()}
function refreshWebUpd(){if(DB.ui.view==='settings'&&ui.gtab==='general'&&!busy())renderContent();renderSide()}
function webUpdHTML(){const L=wu.latest,st={checking:'Suche nach Updates …',downloading:'Lade neue Version …',ready:'Neue Version bereit',installing:'Aktualisiere …',none:'Neueste Version installiert',error:'Prüfung fehlgeschlagen'}[webUpdate?'ready':wu.state]||'';
  const notes=L&&Array.isArray(L.notes)&&L.notes.length?`<details class="upd-notes"${webUpdate?' open':''}><summary>Was ist neu</summary><ul>${L.notes.slice(0,12).map(x=>`<li>${inl(x)}</li>`).join('')}</ul></details>`:'';
  return`<div class="panel"><h3>Updates</h3><div class="row-btns"><span><b>Version ${verLabel(APP_VERSION,APP_BUILT)}</b>${st?`<br><span class="muted">${st}${webUpdate&&newLabel()?': '+newLabel():''}</span>`:''}</span><span class="spacer"></span>
    ${webUpdate?'<button class="btn primary" id="wuGo">Jetzt aktualisieren</button>':`<button class="btn" id="wuCheck"${wu.state==='checking'||wu.state==='downloading'?' disabled':''}>Nach Updates suchen</button>`}</div>
    <small>Die App sucht beim Öffnen und stündlich nach neuen Versionen und lädt sie im Hintergrund. Deine Notizen bleiben beim Aktualisieren erhalten.</small>${notes}</div>`}
function storeUseText(){const e=storeEst;return e&&e.usage!=null?` · ${fmtMB(e.usage)} belegt${e.quota?' von '+fmtMB(e.quota):''}`:''}
function webStoreHTML(){return webUpdHTML()+webStoreOnly()}
const fmtMB=b=>b>=1073741824?(b/1073741824).toFixed(1).replace('.0','')+' GB':b>=1048576?(b/1048576).toFixed(1)+' MB':Math.max(1,Math.round(b/1024))+' KB';
let storeEst=null;
function webStoreOnly(){if(!storeEst&&navigator.storage&&navigator.storage.estimate){storeEst={};navigator.storage.estimate().then(e=>{storeEst=e;const el=$('#storeUse');if(el)el.textContent=storeUseText()}).catch(()=>{})}
  return`<div class="panel"><h3>Speicherort</h3>
    <div class="store-state"><span class="dotst ok"></span><div><b>Auf diesem Gerät</b><div class="muted sm">${STANDALONE?'Als App vom Home-Bildschirm':'Im Browser'}<span id="storeUse">${storeUseText()}</span></div></div></div>
    <p>Die Notizen werden auf diesem Gerät gespeichert${idb.ok?'':' (eingeschränkter Speicher, ca. 5 MB)'}. Mit der <b>Synchronisation</b> (hier unter „Allgemein“) sind sie automatisch auch auf deinen anderen Geräten. Zusätzlich kannst du unter „Backup &amp; Import“ jederzeit ein Backup speichern.</p>
    ${IOS&&!STANDALONE?'<p class="warn-box"><b>Tipp:</b> Tippe in Safari auf <b>Teilen</b> und dann auf <b>Zum Home-Bildschirm</b>. So läuft Notara wie eine App, auch offline, und iOS löscht die Notizen nicht nach längerer Pause.</p>':''}</div>`}
