/* © 2026 Philipp Seewer · Alle Rechte vorbehalten · siehe LICENSE */
/* Notara · Listen-Ansicht: links die Notizen nach Termin gruppiert, rechts die offene Notiz zum direkten Bearbeiten.
   Auf schmalen Bildschirmen (iPhone) nur die Liste; eine Notiz öffnet sich dann wie bisher im Dialog. */
'use strict';
const LIST_WIDE=()=>matchMedia('(min-width: 768px)').matches;
const listSel=()=>DB.ui.listSel||(DB.ui.listSel={});
/* Der Bearbeitungsbereich verhält sich für den Editor wie ein Dialog (open, showModal, close, onclose) */
function notePane(){const el=$('#notePane');if(!el||el._shim)return el;el._shim=true;el.open=false;
  el.showModal=()=>{el.open=true;el.classList.add('has-note')};
  el.close=()=>{if(!el.open)return;el.open=false;const f=el.onclose;el.onclose=null;if(f)f();el._n=null;el.classList.remove('has-note','page-mode');el.innerHTML=paneEmptyHTML();
    const s=sp();if(s)delete listSel()[s.id];markListSel()};
  return el}
const usePane=()=>DB.ui.view==='list'&&LIST_WIDE()&&!!$('#notePane');
function paneEmptyHTML(){return`<div class="lv-empty"><div class="lv-empty-ic">${SVG.listView||'☰'}</div><p>Wähle links eine Notiz aus<br>oder lege eine neue an.</p><button class="btn primary" data-act="create">+ Neue Notiz</button><small>Taste <kbd>N</kbd></small></div>`}

/* ---------- Gruppen ---------- */
const PRIO_RANK={highest:0,high:1,medium:2,low:3,lowest:4};
function listGroups(s,notes){const t=today(),tm=addDays(t,1),wk=addDays(t,7),G={pin:[],late:[],today:[],tomorrow:[],week:[],later:[],none:[],done:[]};
  for(const n of notes){if(isDone(s,n)){G.done.push(n);continue}if(n.pinned){G.pin.push(n);continue}
    if(!n.due)G.none.push(n);else if(n.due<t)G.late.push(n);else if(n.due===t)G.today.push(n);else if(n.due===tm)G.tomorrow.push(n);else if(n.due<=wk)G.week.push(n);else G.later.push(n)}
  const byDue=(a,b)=>(a.due||'').localeCompare(b.due||'')||(a.dueTime||'99').localeCompare(b.dueTime||'99')||((PRIO_RANK[a.prio]??9)-(PRIO_RANK[b.prio]??9))||b.updated.localeCompare(a.updated);
  const byPrio=(a,b)=>((PRIO_RANK[a.prio]??9)-(PRIO_RANK[b.prio]??9))||b.updated.localeCompare(a.updated);
  ['late','today','tomorrow','week','later'].forEach(k=>G[k].sort(byDue));G.pin.sort(byPrio);G.none.sort(byPrio);G.done.sort((a,b)=>b.updated.localeCompare(a.updated));
  return[['pin','Angeheftet'],['late','Überfällig'],['today','Heute'],['tomorrow','Morgen'],['week','Nächste 7 Tage'],['later','Später'],['none','Ohne Termin'],['done','Erledigt']].map(([k,l])=>({k,l,items:G[k]})).filter(g=>g.items.length)}

function listItemHTML(s,n,on){const done=isDone(s,n),st=dueState(s,n),tot=n.checklist.length,dn=n.checklist.filter(c=>c.done).length;
  const first=n.kind==='page'?(n.pageText||''):n.body;
  const snip=(n.title.trim()?first:first.split('\n').slice(1).join(' ')).replace(/[#>*_`\[\]]+/g,' ').replace(/\s+/g,' ').trim().slice(0,140);
  const stripe=n.color&&n.color!=='default'?colHex(n.color):'';
  return`<div class="li-it${on?' on':''}${done?' done':''}" data-nid="${n.id}" role="option" aria-selected="${on}" tabindex="${on?0:-1}"${stripe?` style="--li-c:${stripe}"`:''}>
    <button class="li-ck${done?' on':''}" data-done="${n.id}" aria-label="${done?'Als offen markieren':'Als erledigt markieren'}" title="${done?'Wieder öffnen':'Erledigt'}">${done?'<svg width="12" height="12" viewBox="0 0 12 12"><path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</button>
    <div class="li-main"><div class="li-t">${n.prio?`<span class="li-p">${prioIcon(n.prio,13)}</span>`:''}${n.kind==='page'?'📄 ':''}<span class="li-tt">${esc(noteLabel(n))}</span>${n.fav?`<span class="li-fav">${SVG.starOn}</span>`:''}</div>
      ${snip?`<div class="li-s">${esc(snip)}</div>`:''}
      ${n.due||tot||n.tags.length||n.repeat||n.timerStart?`<div class="li-m">${n.due?`<span class="chip ${st}">${SVG.cal}${fmtShort(n.due)}${n.dueTime?' '+n.dueTime:''}</span>`:''}${n.repeat?`<span class="chip" title="${REPEAT[n.repeat]}">${SVG.rep}</span>`:''}${tot?`<span class="chip${dn===tot?' ok':''}" title="Checkliste">${dn}/${tot}</span>`:''}${n.timerStart?`<span class="chip run">${SVG.clock}</span>`:''}${n.tags.slice(0,3).map(t=>`<span class="li-tag"><i style="background:${labelColor(t)}"></i>${esc(t)}</span>`).join('')}</div>`:''}
    </div></div>`}

function renderList(el){const s=sp(),pane=$('#notePane');
  /* Ist schon eine Notiz offen, nur die Liste neu zeichnen – der Editor rechts bleibt, wie er ist */
  const keep=pane&&pane.open&&$('.lv',el)&&$('.lv',el).dataset.sid===s.id;
  if(pane&&pane.open&&!keep)pane.close();
  const notes=live(s).filter(n=>matches(s,n)),all=live(s).length,cur=keep&&pane._n?pane._n.id:(listSel()[s.id]||'');
  const showDone=!!DB.ui.listDone,groups=listGroups(s,notes);
  const listHTML=`${groups.map(g=>g.k==='done'?`<div class="lv-g"><button class="lv-gh lv-done-t" data-ldone aria-expanded="${showDone}"><span class="lv-car">${showDone?'▾':'▸'}</span>${g.l}<span class="lv-gc">${g.items.length}</span></button>${showDone?g.items.map(n=>listItemHTML(s,n,n.id===cur)).join(''):''}</div>`
      :`<div class="lv-g"><div class="lv-gh${g.k==='late'?' late':''}">${g.l}<span class="lv-gc">${g.items.length}</span></div>${g.items.map(n=>listItemHTML(s,n,n.id===cur)).join('')}</div>`).join('')
    ||`<div class="lv-none">${all?'Keine Treffer für diesen Filter.':'Noch keine Notizen in diesem Space.'}</div>`}`;
  if(keep){$('#lvList',el).innerHTML=listHTML;bindList(el,s);
    /* Wurden die Daten ersetzt (Abgleich, Datei neu geladen), die offene Notiz frisch aus den neuen Daten öffnen */
    const n0=pane._n;if(n0&&byId(s,n0.id)!==n0)setTimeout(()=>{const p2=$('#notePane');if(!p2||!p2.open||p2._n!==n0)return;if(byId(s,n0.id))openNote(s.id,n0.id);else p2.close()},0);
    return}
  el.innerHTML=`<div class="lv" data-sid="${s.id}"><div class="lv-side"><div class="scroll lv-scroll" id="bw"><div id="lvList" role="listbox" aria-label="Notizen">${listHTML}</div></div>
      <button class="lv-add" data-act="create">+ Neue Notiz</button></div>
    <section class="lv-pane" id="notePane" aria-label="Notiz">${paneEmptyHTML()}</section></div>`;
  notePane();bindList(el,s);
  /* zuletzt gewählte Notiz wieder öffnen (nur breite Bildschirme) */
  if(LIST_WIDE()&&cur&&byId(s,cur))setTimeout(()=>{if(usePane()&&!$('#notePane').open)openNote(s.id,cur,{quiet:true})},0)}

function bindList(el,s){
  $$('.li-it',el).forEach(it=>{it.addEventListener('click',e=>{if(e.target.closest('[data-done]'))return;openNote(s.id,it.dataset.nid)})});
  $$('[data-done]',el).forEach(b=>b.onclick=e=>{e.stopPropagation();const n=byId(s,b.dataset.done);if(n)toggleDone(s,n)});
  const dt=$('[data-ldone]',el);if(dt)dt.onclick=()=>{DB.ui.listDone=!DB.ui.listDone;saveUi();renderContent()};
  const lb=$('#lvList',el);if(lb)lb.onkeydown=e=>{if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;e.preventDefault();
    const items=$$('.li-it',el),i=items.indexOf(document.activeElement.closest('.li-it')),nx=items[Math.max(0,Math.min(items.length-1,(i<0?0:i+(e.key==='ArrowDown'?1:-1))))];
    if(nx){openNote(s.id,nx.dataset.nid);setTimeout(()=>{const x=$(`.li-it[data-nid="${nx.dataset.nid}"]`);if(x)x.focus()},0)}}}
function markListSel(){const pane=$('#notePane'),id=pane&&pane._n?pane._n.id:'';
  $$('.li-it').forEach(x=>{const on=x.dataset.nid===id;x.classList.toggle('on',on);x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1})}

/* Erledigt ↔ offen: in die erste Erledigt-Spalte bzw. zurück in die erste offene Spalte */
function toggleDone(s,n){const wasDone=isDone(s,n),dc=s.columns.find(c=>c.done);
  if(wasDone){if(n.archived)n.archived=false;if(isDoneCol(s,n.colId))n.colId=firstOpenCol(s).id}
  else if(dc)n.colId=dc.id;else{n.archived=true;toast('Archiviert (dieser Space hat keine Erledigt-Spalte)')}
  n.order=maxOrder(s,n.colId)+1;n.updated=now();afterDone(s,n,wasDone);save();render()}
