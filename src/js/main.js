/* © 2026 Philipp Seewer · Alle Rechte vorbehalten · siehe LICENSE */
/* Notara · Globale Ereignisse und Start */
'use strict';
/* ============ Globale Ereignisse ============ */
const ACTIONS={lock:()=>lockNow(),rescueDoc:()=>rescueDocOrphans(),newBook:()=>createBook(),newSpace:()=>createSpace(''),newFolder:()=>createFolder(''),addMenu:a=>{const[x,y]=menuAt(a);addMenu(x,y,'')},view:a=>setView(a.dataset.v),create:()=>createNote(sp().id),menu:()=>$('.app').classList.toggle('menu-open'),
  clearF:()=>{ui.filters=blankF();renderFbar();renderContent()},addCol:()=>addCol(),palette:()=>openPalette(),help:()=>showHelp(),
  checkUpdate:()=>checkUpdate(true),installUpdate:()=>installUpdate(),
  backupNow:()=>backupAll(),syncNow:()=>syncNow(true),daily:()=>openDaily(today()),openNote:a=>openNote(a.dataset.nsid,a.dataset.nid),
  openRun:()=>{const r=runningTimer();if(r)openNote(r.s.id,r.n.id)},stopRun:()=>{const r=runningTimer();if(r)stopTimer(r.s,r.n)}};
document.addEventListener('click',e=>{if(e.target.closest('dialog'))return;
  const tl=e.target.closest('[data-fadd],[data-fmenu],[data-smenu]');
  if(tl){e.stopPropagation();const[x,y]=menuAt(tl);if(tl.dataset.fadd)addMenu(x,y,tl.dataset.fadd);else if(tl.dataset.fmenu)folderMenu(folderById(tl.dataset.fmenu),x,y);else spaceMenu(spaceById(tl.dataset.smenu),x,y);return}
  const bkm=e.target.closest('[data-bkmenu]');if(bkm){e.stopPropagation();const[x,y]=menuAt(bkm);const b=bookById(bkm.dataset.bkmenu);if(b)bookMenuDoc(b,x,y);return}
  const bk=e.target.closest('[data-book]');if(bk){openBook(bk.dataset.book);$('.app').classList.remove('menu-open');return}
  const wbr=e.target.closest('[data-wb]');if(wbr){openWB(wbr.dataset.wb);return}
  const fo=e.target.closest('[data-folder]');if(fo){toggleFolder(fo.dataset.folder);return}
  const sb=e.target.closest('[data-space]');if(sb){goSpace(sb.dataset.space);return}
  const a=e.target.closest('[data-act]');if(a&&ACTIONS[a.dataset.act])ACTIONS[a.dataset.act](a,e)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&$('#ctx')){e.preventDefault();closeMenu();return}
  if((e.ctrlKey||e.metaKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();if(!$('#pal').open&&!$('#dlg2').open){if($('#dlg').open)$('#dlg').close();openPalette()}return}
  if($('#dlg').open||$('#dlg2').open||$('#pal').open||$('#lightbox').open)return;
  if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.target.isContentEditable||e.ctrlKey||e.metaKey||e.altKey||(e.target.closest&&e.target.closest('#notePane')))return;
  const v=DB.ui.view,k=e.key.toLowerCase();
  if(k==='n'||k==='c'){e.preventDefault();createNote(sp().id)}
  else if(e.key==='/'){const q=$('#q');if(q){e.preventDefault();q.focus()}else{e.preventDefault();openPalette()}}
  else if(e.key==='?'){e.preventDefault();showHelp()}
  else if(k==='d'){e.preventDefault();openDaily(today())}
  else if(k==='h')setView('today');else if(k==='z')setView('time');
  else if(k==='t'){const r=runningTimer();if(r)stopTimer(r.s,r.n)}
  else if(['1','2','3','4'].includes(e.key))setView(SPACE_VIEWS[+e.key-1])});
/* ============ Start ============ */
{const u=loadUi();DB=normDB({ui:u.ui,active:u.active})}
/* Version 2.9: Listen-Ansicht wird einmalig zur Standardansicht (das Board bleibt als Tab erhalten) */
try{if(!localStorage.getItem('kanban-notizen-list-v1')){localStorage.setItem('kanban-notizen-list-v1','1');if(DB.ui.view==='board')DB.ui.view='list'}}catch(e){}
applyTheme();render();lockBoot();setStatus('Lade Notizen …');if(WEB)document.documentElement.classList.add('web');if(STANDALONE)document.documentElement.classList.add('standalone');
tauriInit().then(async()=>{await syncStart();await deskLoad();remindStart()});
