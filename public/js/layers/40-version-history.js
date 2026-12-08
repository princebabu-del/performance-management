/* ===== Review Form › Version History (V2 editor). Header clock button opens a 480px side panel (no modal, the page stays usable): a timeline of
   versions, newest first. Clicking one shows that version, read-only, in the form on the left; the Review Form Settings panel is replaced while it's open.
   View-only for now: no restore / compare / rename actions on a version. Styles: src/styles/39-version-history.css
   S.bld.vh = {sel: index in the list (0 = current)} while open, null / absent when closed.
   Prototype data: there's no stored history, so earlier versions are derived from the live form (vhSnap drops a question per step back, then a module). */
var VH_PEOPLE=["Prince Babu","Maria Gonzalez","Daniel Brooks","Priya Nair","Tom Becker"];
function vhOn(){return typeof qeV2==="function"&&qeV2()&&!!S.bld&&!!S.bld.vh}
function vhOpen(){if(!S.bld)return;S.bld.vh={sel:0};S.bld.preview=false;S.bld.sel=null;S.bld.mod=null;render()}
function vhClose(){if(!S.bld)return;S.bld.vh=null;render()}
function vhToggle(){vhOn()?vhClose():vhOpen()}
function vhPick(i){if(!S.bld||!S.bld.vh||S.bld.vh.sel===i)return;S.bld.vh.sel=i;render()}
function vhDate(daysAgo,hh,mm){const d=new Date();d.setDate(d.getDate()-daysAgo);const p=n=>String(n).padStart(2,"0");
 return `${p(d.getMonth()+1)}/${p(d.getDate())}/${d.getFullYear()} · ${hh%12||12}:${p(mm)} ${hh<12?"AM":"PM"}`}
/* newest first; the first row is always the live form (current version). A form that was never saved has just that one. */
function vhList(t){const live=t.status==="Active",n=t.isNew&&!t.saved?1:live?5:3,seed=[...String(t.id)].reduce((a,c)=>a+c.charCodeAt(0),0),
 days=[0,2,6,13,27],hrs=[15,10,16,9,14],mins=[42,18,5,37,50],out=[];
 for(let i=0;i<n;i++)out.push({i,no:n-i,by:VH_PEOPLE[(seed+i)%VH_PEOPLE.length],at:vhDate(days[i],hrs[i],mins[i]),
  kind:i===0?"current":live&&i<n-1?"published":"draft",label:i===0?"Current version":`Version ${n-i}`,
  note:i===n-1&&n>1?"Created the form":i===0?(live?"Latest changes":"Unsaved draft"):live?"Published changes":"Saved draft"});
 return out}
/* the form as it was `back` versions ago: each step drops the last question of the next module that has more than one; from the 3rd step back,
   the last module goes too (when more than one is left) */
function vhSnap(t,back){const sections=JSON.parse(JSON.stringify(t.sections));
 for(let k=0;k<back;k++){const cand=sections.filter(s=>s.qs.length>1);if(cand.length)cand[k%cand.length].qs.pop();else if(sections.length>1)sections.pop();
  if(k===2&&sections.length>1)sections.pop()}
 return sections}
function vhRow(v,sel){return `<li class="version-history__item${v.i===sel?" is-selected":""}"><button type="button" class="version-item" aria-current="${v.i===sel}" onclick="vhPick(${v.i})">
  <span class="version-item__rail" aria-hidden="true"><span class="version-item__dot"></span></span>
  <span class="version-item__body">
   <span class="version-item__head"><span class="version-item__title">${v.label}</span>${v.kind==="current"?'<span class="version-item__badge">Live</span>':v.kind==="draft"&&v.i?'<span class="version-item__badge version-item__badge--gray">Draft</span>':""}</span>
   <span class="version-item__meta">${v.at}</span>
   <span class="version-item__note">${v.note}</span>
   <span class="version-item__by">${av(v.by,24)}<span>${esc(v.by)}</span></span>
  </span></button></li>`}
function vhPanel(t){const sel=S.bld.vh.sel,list=vhList(t);if(sel>=list.length)S.bld.vh.sel=0;
 return `<aside class="settings-panel version-history" aria-label="Version History">
  <header class="settings-panel__header"><h2 class="settings-panel__title">Version History</h2>
   <button type="button" class="lb-icon-btn lb-icon-btn--tertiary lb-icon-btn--sm" aria-label="Close Version History" data-tip="Close" onclick="vhClose()"><span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(/assets/x-close-header-20.svg)" aria-hidden="true"></span></button></header>
  <div class="settings-panel__body"><ol class="version-history__list">${list.map(v=>vhRow(v,S.bld.vh.sel)).join("")}</ol></div></aside>`}
/* the selected version in the form: the editor's own read-only Web preview over a copy of the form's content, inert so nothing can be answered or changed */
function vhCanvas(t){const sel=S.bld.vh.sel,keep={sections:t.sections,pv:S.bld.preview};t.sections=vhSnap(t,sel);S.bld.preview=true;
 try{return `${vhBanner(t)}<div class="version-view" inert>${qeWebPreview(t)}</div>`}finally{t.sections=keep.sections;S.bld.preview=keep.pv}}
function vhBanner(t){const v=vhList(t)[S.bld.vh.sel];return `<div class="version-history__viewing" role="status">${v.i?`Viewing <b>${v.label}</b> · ${v.at}. This version is read-only.`:`Viewing the <b>current version</b>. Pick an earlier one to see how the form looked.`}</div>`}
