/* ===== Review Form › Version History (V2 editor). Header clock button opens a 480px side panel (no modal, the page stays usable): a timeline of
   versions, newest first. Clicking one shows that version, read-only, in the form on the left; the Review Form Settings panel is replaced while it's open.
   View-only for now: no restore / compare / rename actions on a version. Styles: src/styles/39-version-history.css
   S.bld.vh = {sel: index in the list (0 = current)} while open, null / absent when closed.
   Prototype data: there's no stored history, so earlier versions are derived from the live form (vhSnap drops a question per step back, then a module). */
var VH_PEOPLE=["Prince Babu","Maria Gonzalez","Daniel Brooks","Priya Nair","Tom Becker"];
/* employee codes shown after the name on each version ("Name・Code") */
var VH_CODES={"Prince Babu":"1007","Maria Gonzalez":"1042","Daniel Brooks":"1063","Priya Nair":"1085","Tom Becker":"1091"};
/* prototype: only a published form has earlier versions (a new form or a draft has just the current one) */
function vhCount(t){return t.status==="Active"&&!(t.isNew&&!t.saved)?5:1}
/* the button and panel exist only when the form has more than one version */
function vhAvail(t){return typeof qeV2==="function"&&qeV2()&&!!t&&vhCount(t)>1}
function vhOn(){return !!S.bld&&!!S.bld.vh&&vhAvail(bT())}
/* Edit ↔ Preview motion: runs through the editor's own mode switch (qeModeGo, 33-questionnaire-editor.js), so the form moves like Edit → Preview.
   The side panel itself doesn't animate: the settings panel and the version panel swap instantly (VH_SWAP tells qeModeGo to leave the panel alone). */
/* header: while the panel is open, Edit / Preview / Publish are pushed off the right edge of the screen and with the Version History button
   itself (the panel's × closes it); closing brings them back in. */
function vhHead(){const l=sel=>{const el=document.querySelector(".editor__header "+sel);return el?el.getBoundingClientRect().left:null};return {push:l(".editor__push"),btn:l(".editor__history")}}
function vhHeadAnim(before,opening){if(typeof qeAnimOk!=="function"||!qeAnimOk())return;
 const push=document.querySelector(".editor__header .editor__push"),o={duration:QE_MODE_MS,easing:QE_EASE},off=window.innerWidth;
 if(push&&before.push!=null){const nl=push.getBoundingClientRect().left,here=opening?before.push-nl:0,away=off-nl;
  push.animate(opening?[{transform:`translateX(${here}px)`,opacity:1,visibility:"visible"},{transform:`translateX(${away}px)`,opacity:0,visibility:"visible"}]
   :[{transform:`translateX(${away}px)`,opacity:0,visibility:"visible"},{transform:"none",opacity:1,visibility:"visible"}],o)}}
/* With the settings panel open the two panels swap instantly. With it closed, the version panel pushes in from the right and pushes back out on close. */
function vhPanelEl(){return document.querySelector(".editor--questionnaire .version-history")}
function vhSlideIn(){const el=vhPanelEl();if(!el||typeof qeAnimOk!=="function"||!qeAnimOk())return;
 const later=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
 el.style.transition="none";el.style.transform="translateX(100%)";el.style.opacity="0";
 later(()=>{el.style.transition=`transform ${QE_MODE_MS}ms ${QE_EASE},opacity ${QE_MODE_MS}ms ${QE_EASE}`;el.style.transform="";el.style.opacity=""});setTimeout(()=>{el.style.transition=""},QE_MODE_MS+60)}
function vhGhost(old){if(!old||typeof qeAnimOk!=="function"||!qeAnimOk())return null;const r=old.getBoundingClientRect(),g=old.cloneNode(true);
 g.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));g.classList.add("settings-panel--ghost");
 Object.assign(g.style,{top:r.top+"px",left:r.left+"px",width:r.width+"px",height:r.height+"px"});g.scrollTop=old.scrollTop;return g}
function vhOpen(){if(!S.bld||S.bld.vh)return;const hd=vhHead(),had=!!document.querySelector(".editor--questionnaire .settings-panel");
 S.bld.vh={sel:0};S.bld.sel=null;S.bld.mod=null;S.bld.preview=false;
 window.VH_SWAP=true;try{qeModeGo(true)}finally{window.VH_SWAP=false}if(!had)vhSlideIn();vhHeadAnim(hd,true)}
function vhClose(){if(!S.bld||!S.bld.vh)return;const hd=vhHead(),ghost=S.bld.panel===false?vhGhost(vhPanelEl()):null;S.bld.vh=null;
 window.VH_SWAP=true;try{qeModeGo(false)}finally{window.VH_SWAP=false}
 if(ghost){document.body.appendChild(ghost);requestAnimationFrame(()=>requestAnimationFrame(()=>{ghost.style.transition=`transform ${QE_MODE_MS}ms ${QE_EASE},opacity ${QE_MODE_MS}ms ${QE_EASE}`;ghost.style.transform="translateX(100%)";ghost.style.opacity="0"}));setTimeout(()=>ghost.remove(),QE_MODE_MS+60)}
 vhHeadAnim(hd,false)}
function vhToggle(){vhOn()?vhClose():vhOpen()}
function vhPick(i){if(!S.bld||!S.bld.vh||S.bld.vh.sel===i)return;S.bld.vh.sel=i;render()}
function vhDate(daysAgo,hh,mm){const d=new Date();d.setDate(d.getDate()-daysAgo);const p=n=>String(n).padStart(2,"0");
 return `${p(d.getMonth()+1)}/${p(d.getDate())}/${d.getFullYear()} · ${hh%12||12}:${p(mm)} ${hh<12?"AM":"PM"}`}
/* newest first; the first row is always the live form (current version). A form that was never saved has just that one. */
/* card label: "Mon 08, 03:42 PM" (month and year are in the subheader) */
function vhLabel(daysAgo,hh,mm){const d=new Date();d.setDate(d.getDate()-daysAgo);const p=n=>String(n).padStart(2,"0");
 return `${["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()]} ${p(d.getDate())}, ${p(hh%12||12)}:${p(mm)} ${hh<12?"AM":"PM"}`}
function vhList(t){const live=t.status==="Active",n=vhCount(t),seed=[...String(t.id)].reduce((a,c)=>a+c.charCodeAt(0),0),
 days=[0,2,2,6,13],hrs=[15,16,10,9,14],mins=[42,5,18,37,50],out=[];
 for(let i=0;i<n;i++)out.push({i,no:n-i,by:VH_PEOPLE[(seed+i)%VH_PEOPLE.length],at:vhDate(days[i],hrs[i],mins[i]),date:vhDate(days[i],hrs[i],mins[i]).split(" · ")[0],stamp:vhLabel(days[i],hrs[i],mins[i]),time:vhDate(days[i],hrs[i],mins[i]).split(" · ")[1],
  kind:i===0?"current":live&&i<n-1?"published":"draft",label:i===0?"Current version":`Version ${n-i}`,
  note:i===n-1&&n>1?"Created the form":i===0?(live?"Latest changes":"Unsaved draft"):live?"Published changes":"Saved draft"});
 return out}
/* the form as it was `back` versions ago: each step drops the last question of the next module that has more than one; from the 3rd step back,
   the last module goes too (when more than one is left) */
function vhSnap(t,back){const sections=JSON.parse(JSON.stringify(t.sections));
 for(let k=0;k<back;k++){const cand=sections.filter(s=>s.qs.length>1);if(cand.length)cand[k%cand.length].qs.pop();else if(sections.length>1)sections.pop();
  if(k===2&&sections.length>1)sections.pop()}
 return sections}
/* versions grouped by month, newest first: each day is a subheader with its own timeline under it */
function vhMonth(v){const[m,,y]=v.date.split("/");return `${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+m-1]} ${y}`}
function vhGroups(list){const g=[];list.forEach(v=>{const k=vhMonth(v),l=g[g.length-1];if(l&&l.month===k)l.items.push(v);else g.push({month:k,items:[v]})});return g}
function vhRow(v,sel){return `<li class="version-history__item${v.i===sel?" is-selected":""}"><button type="button" class="version-item" aria-current="${v.i===sel}" onclick="vhPick(${v.i})">
  <span class="version-item__rail" aria-hidden="true"></span>
  <span class="version-item__body">
   <span class="version-item__title">${v.stamp}</span>
   <span class="version-item__by">${av(v.by,24)}<span>${esc(v.by)}${VH_CODES[v.by]?`・${esc(VH_CODES[v.by])}`:""}</span></span>
  </span></button></li>`}
function vhPanel(t){const sel=S.bld.vh.sel,list=vhList(t);if(sel>=list.length)S.bld.vh.sel=0;
 return `<aside class="settings-panel version-history" aria-label="Version History">
  <header class="settings-panel__header"><h2 class="settings-panel__title">Version History</h2>
   <button type="button" class="lb-icon-btn lb-icon-btn--tertiary" aria-label="Close Version History" data-tip="Close" onclick="vhClose()"><span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(/assets/x-close-header-20.svg)" aria-hidden="true"></span></button></header>
  <div class="settings-panel__body"><div class="version-history__sections">${vhGroups(list).map(g=>`<section class="version-history__group"><h3 class="version-history__date">${g.month}</h3><ol class="version-history__list">${g.items.map(v=>vhRow(v,S.bld.vh.sel)).join("")}</ol></section>`).join("")}</div></div></aside>`}
/* the selected version in the form: exactly the editor's Preview tab (toolbar with language + Web / Mobile App, then the Web preview or phone) over a copy
   of the form's content. The toolbar stays usable; the form itself is inert so nothing in the old version can be changed */
function vhCanvas(t){const sel=S.bld.vh.sel,keep={sections:t.sections,pv:S.bld.preview};t.sections=vhSnap(t,sel);S.bld.preview=true;
 try{return `${qeToolbar(t,true,false)}<div class="version-view" inert>${S.bld.device==="mobile"?qePhone(t):qeWebPreview(t)}</div>`}finally{t.sections=keep.sections;S.bld.preview=keep.pv}}
