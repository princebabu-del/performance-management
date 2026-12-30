/* ================= Prototype scenarios: floating button (bottom-left) + menu =================
   Replaces the old yellow prototype bar. Shortcut: ⌘/Ctrl + / toggles the menu; Esc closes it. */
(function(){
const USERS=[
 ["admin","Admin","Rachel Kim · HR admin"],
 ["super","Manager","Dana Whitfield · superintendent over 4 crews"],
 ["foreman","Foreman","Luis Delgado · Roofing Crew A"],
 ["worker","Worker","Miguel Torres · on his phone"],
 ["payroll","Payroll admin","Priya Shah · view-only cycle status and results"]
];
const STATES=[[true,"Empty","Brand-new company, no review cycles yet"],[false,"Filled","Company with running review cycles"]];
/* feature switches for things that are built but hidden for now. Off by default; Cmd+R keeps them, Cmd+Shift+R turns them off again (layers/28-refresh-keeps-page.js) */
window.FEATURES=window.FEATURES||{outlier:false,audit:false,starters:false,pause:false,project:false,sigUpload:false,stars:false,rejectReason:false,extendPhase:false};
if(FEATURES.sigUpload===undefined)FEATURES.sigUpload=false;
if(FEATURES.rejectReason===undefined)FEATURES.rejectReason=false;
if(FEATURES.extendPhase===undefined)FEATURES.extendPhase=false;
if(FEATURES.stars===undefined)FEATURES.stars=false;   /* a saved state from before this flag existed: off */
const FLAGS=[["outlier","Outlier check","Review Details page › Outlier check tab (cycles with calibration)"],["audit","Audit Log","Review Details page › Audit Log tab"],["starters","Questionnaire starters","Create Questionnaire › pick a starter first (off: opens a blank questionnaire)"],["pause","Pause cycle","Review cycle kebab and bulk actions › Pause cycle (active cycles)"],["project","Project Completion Review","New Review Cycle › Review Type option and the Review Type filter"],["sigUpload","Signature upload","E-signature answer › Upload tab (PNG or JPG, max 2MB). Off and locked"],["stars","Stars rating","Rating System: Stars (1–5) in the Rating System filter, the cycle Rating format and the Rating Scale in Settings. Off and locked"],["extendPhase","Extend a phase","Review cycle kebab › Extend a Phase (active General Review cycles). Off and locked"],["rejectReason","Reject reason","Rejecting a peer nomination asks for a reason first. Off and locked: rejected nominations aren't kept, so there is no reason to record"]];
/* page versions (layers/34-listing-v2.js): V1 = current page, V2 = the redesign in progress. Kept across refreshes. */
const VER_PAGES=[["cycles","Performance page"]];   // one switch: Overview, Review Cycles and Questionnaires together
const VERS=[["v1","V1","Current page"],["v2","V2","Performance header tabs, status control + toolbar above the table"]];
/* New Review Cycle page on V2 (layers/34-listing-v2.js): White (default) or Cards. Shown only while the Performance page is on V2 */
const ED_VERS=[["white","White","White page, sections split by dividers"],["cards","Cards","Grey page, one card per section"]];
/* Review Form editor › Edit and Preview › Web on V2 (layers/34-listing-v2.js › formCards): Cards (default) or Sheet. Shown only while the Performance page is on V2 */
const FORM_VERS=[["cards","Cards","One card per module, actions outside on hover"],["sheet","Sheet","One white sheet, modules split by dividers"]];
/* Overview tab on V2 (layers/34-listing-v2.js): My Tasks (default, tasks only) or the current Overview. Shown only while the Performance page is on V2 */
const OV_VERS=[["tasks","My Tasks","Tab named My Tasks, only the Tasks section"],["full","Overview","Current Overview: stats, My Tasks, Cycles, Recent Questionnaires"]];
/* review-taking screen (layers/36-review-write-editor.js): the reviewee's Self Review as Empty · Submitted, hidden · Submitted.
   Shown only while that screen is open; S.rwSelf (unset = what the seed data says) */
const SELF_STATES=[["empty","Empty","Not submitted yet"],["hidden","Submitted, hidden","Submitted, opens after the review is submitted"],["submitted","Submitted","Submitted and ready to view"]];
/* Locked options (user request): only Admin, Payroll admin, Worker, V2, Empty, Filled, White, Cards (Review Form editor) and My Tasks can be picked.
   Every other option shows disabled with a lock until the lock is removed here. Matched against each option's data-act. */
const LOCKED=new Set(["ver:cycles:v1","edver:cards","formver:sheet","ovver:full",...FLAGS.map(f=>"flag:"+f[0])]);
/* worker app › Review Submitted: on = a rated review (score hero), off = an unrated review (check mark). Not locked, unlike the flags above. */
if(FEATURES.ratedSuccess===undefined)FEATURES.ratedSuccess=true;
/* worker app › About me › a received review: off (default) = the new screen (rating card + read-only review form), on = the earlier stars + area list, kept for history */
FEATURES.oldReceived=false;   /* locked off, even if a saved state had it on */
FLAGS.push(["oldReceived","Old received review screen","Worker app › About me › open a review: on shows the earlier stars + area list, off shows the rating card with the review form"]);
LOCKED.add("flag:oldReceived");   /* off and locked: nobody can switch the old screen on */
FEATURES.workerAck=false;   /* locked off, even if a saved state had it on */
FLAGS.push(["workerAck","Worker acknowledge","Worker app › received review: on shows the Acknowledge footer and the Acknowledged badge, off hides both"]);
LOCKED.add("flag:workerAck");   /* off and locked until the lock is removed here */
/* company has a probation period configured: off (default) = New Review Cycle › New Hire Review warns under Review schedule. Not locked. */
if(FEATURES.probation===undefined)FEATURES.probation=false;
FLAGS.push(["probation","Probation period configured","New Review Cycle › New Hire Review: off shows a warning under Review schedule that the company has no probation period yet"]);
FLAGS.push(["ratedSuccess","Rated review success","Worker app › Review Submitted: on shows the rating hero, off shows the check mark (unrated review)"]);
const LOCK_ICON=`<svg class="scn-lock" viewBox="0 0 256 256" width="16" height="16" aria-hidden="true"><path transform="scale(12.8)" d="M5 6.66602C5 3.90459 7.23858 1.66602 10 1.66602C12.7614 1.66602 15 3.90459 15 6.66602V7.62462C15.2355 7.67623 15.4615 7.75137 15.68 7.86266C16.3072 8.18224 16.8171 8.69217 17.1367 9.31938C17.3428 9.72383 17.4249 10.1544 17.4632 10.6228C17.5 11.0738 17.5 11.6274 17.5 12.2982V13.5338C17.5 14.2046 17.5 14.7582 17.4632 15.2092C17.4249 15.6776 17.3428 16.1082 17.1367 16.5127C16.8171 17.1399 16.3072 17.6498 15.68 17.9694C15.2755 18.1754 14.8449 18.2576 14.3765 18.2959C13.9255 18.3327 13.3719 18.3327 12.7011 18.3327H7.29894C6.62812 18.3327 6.07448 18.3327 5.62348 18.2959C5.15507 18.2576 4.72448 18.1754 4.32003 17.9694C3.69283 17.6498 3.18289 17.1399 2.86331 16.5127C2.65724 16.1082 2.5751 15.6776 2.53683 15.2092C2.49998 14.7582 2.49999 14.2046 2.5 13.5338V12.2983C2.49999 11.6275 2.49998 11.0738 2.53683 10.6228C2.5751 10.1544 2.65724 9.72383 2.86331 9.31938C3.18289 8.69217 3.69283 8.18224 4.32003 7.86266C4.53845 7.75137 4.76449 7.67623 5 7.62462V6.66602ZM13.3333 6.66602V7.5007H6.66667V6.66602C6.66667 4.82507 8.15905 3.33268 10 3.33268C11.8409 3.33268 13.3333 4.82507 13.3333 6.66602ZM10.8333 12.0827C10.8333 11.6224 10.4602 11.2493 10 11.2493C9.53976 11.2493 9.16667 11.6224 9.16667 12.0827V13.7493C9.16667 14.2096 9.53976 14.5827 10 14.5827C10.4602 14.5827 10.8333 14.2096 10.8333 13.7493V12.0827Z" fill-rule="evenodd" clip-rule="evenodd"/></svg>`;
const isMac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
const KEY=(isMac?"⌘":"Ctrl")+" /";
let open=false;

/* the black bar fixed to the bottom of the screen; dev-notes.js adds its button to it too */
let bar=document.getElementById("protoBar");
if(!bar){bar=document.createElement("div");bar.className="proto-bar";bar.id="protoBar";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Prototype tools");document.body.appendChild(bar)}
const root=document.createElement("div");
root.className="proto-bar__item scn";
root.innerHTML=`<aside class="scn-panel proto-dd settings-panel" id="scnPanel" role="dialog" aria-modal="false" aria-labelledby="scnTitle" hidden></aside>
<button type="button" class="proto-bar__btn scn-fab" id="scnFab" aria-haspopup="dialog" aria-expanded="false" aria-controls="scnPanel" title="Prototype scenarios (${KEY})">
 <svg viewBox="0 0 256 256" aria-hidden="true"><path d="M40,88H73a32,32,0,0,0,62,0h81a8,8,0,0,0,0-16H135a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16Zm64-24A16,16,0,1,1,88,80,16,16,0,0,1,104,64ZM216,168H199a32,32,0,0,0-62,0H40a8,8,0,0,0,0,16h97a32,32,0,0,0,62,0h17a8,8,0,0,0,0-16Zm-48,24a16,16,0,1,1,16-16A16,16,0,0,1,168,192Z"/></svg>
 <span class="proto-bar__label">Scenarios</span>
</button>`;
bar.insertBefore(root,bar.firstChild);
const fab=root.querySelector("#scnFab"),panel=root.querySelector("#scnPanel");

/* single-choice groups use the single-select option (public/components/single-select): #F2F4F7 fill + 16px blue check on the chosen row */
function opt(on,label,sub,act,disabled){
 const lk=LOCKED.has(act);disabled=disabled||lk;
 return `<button type="button" class="dropdown__option select__option${on?" on":""}" role="radio" aria-checked="${on}" ${disabled?`disabled aria-disabled="true"`:""} data-act="${act}">
  <span class="dropdown__primary">${esc(label)}</span>${on?`<img class="select__check" src="/assets/check-blue-16.svg" width="16" height="16" alt="">`:""}${lk?LOCK_ICON:""}</button>`;
}
function chk(on,label,sub,act){
 const lk=LOCKED.has(act);
 return `<button type="button" class="scn-opt${on?" on":""}" role="checkbox" aria-checked="${on}" ${lk?`disabled aria-disabled="true"`:""} data-act="${act}">
  <span class="scn-check" aria-hidden="true"></span><span class="dropdown__primary">${esc(label)}</span>${lk?LOCK_ICON:""}</button>`;
}
function draw(){
 const R=(S&&S.role)||"admin",adm=R==="admin";
 panel.innerHTML=`<header class="settings-panel__header"><div class="side-drawer__heading"><h2 class="settings-panel__title" id="scnTitle">Prototype scenarios</h2><div class="side-drawer__hint">Toggle with <kbd>${KEY}</kbd></div></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary lb-icon-btn--sm" aria-label="Close scenarios" data-tip="Close" data-act="close"><span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(/assets/x-close-header-20.svg)" aria-hidden="true"></span></button></header>
 <div class="scn-body side-drawer__body">
  <section><h3 id="scnU">User</h3><div role="radiogroup" aria-labelledby="scnU">${USERS.map(([r,l,s])=>opt(R===r,l,s,"role:"+r)).join("")}</div></section>
  <section><h3 id="scnS">State</h3><div role="radiogroup" aria-labelledby="scnS">${STATES.map(([n,l,s])=>opt(!!S.newCo===n,l,s,"state:"+n,n&&!adm)).join("")}</div>
   ${adm?"":`<p class="scn-note">The empty state is only available for Admin.</p>`}</section>
  ${VER_PAGES.map(([p,l])=>`<section><h3 id="scnV-${p}">${l}</h3><div role="radiogroup" aria-labelledby="scnV-${p}">${VERS.map(([v,vl,s])=>opt(PAGE_VER[p]===v,vl,s,`ver:${p}:${v}`)).join("")}</div></section>`).join("")}
  ${PAGE_VER.cycles==="v2"?`<section><h3 id="scnE">New Review Cycle page</h3><div role="radiogroup" aria-labelledby="scnE">${ED_VERS.map(([v,vl,s])=>opt((PAGE_VER.editor||"white")===v,vl,s,`edver:${v}`)).join("")}</div></section>`:""}
  ${PAGE_VER.cycles==="v2"?`<section><h3 id="scnRF">Review Form editor</h3><div role="radiogroup" aria-labelledby="scnRF">${FORM_VERS.map(([v,vl,s])=>opt((PAGE_VER.form||"cards")===v,vl,s,`formver:${v}`)).join("")}</div></section>`:""}
  ${PAGE_VER.cycles==="v2"?`<section><h3 id="scnO">Overview tab</h3><div role="radiogroup" aria-labelledby="scnO">${OV_VERS.map(([v,vl,s])=>opt((PAGE_VER.overview||"tasks")===v,vl,s,`ovver:${v}`)).join("")}</div></section>`:""}
  ${typeof rwOn==="function"&&rwOn()?`<section><h3 id="scnSE">Self Review</h3><div role="radiogroup" aria-labelledby="scnSE">${SELF_STATES.map(([v,vl,sb])=>opt(rwSelfState()===v,vl,sb,"self:"+v)).join("")}</div></section>`:""}
  <section><h3 id="scnF">Features</h3><div role="group" aria-labelledby="scnF">${FLAGS.map(([k,l,s])=>chk(!!FEATURES[k],l,s,"flag:"+k)).join("")}</div></section>
 </div>
 <div class="scn-ft"><button type="button" class="btn scn-reset" data-act="reset">Reset Demo</button></div>`;
}
function setOpen(v,focusFab){
 open=v;panel.hidden=!v;fab.setAttribute("aria-expanded",String(v));
 if(v){draw();const f=panel.querySelector(".select__option.on,.scn-opt.on")||panel.querySelector("button");f&&f.focus()}
 else if(focusFab)fab.focus();
}
fab.addEventListener("click",e=>{e.stopPropagation();setOpen(!open)});
panel.addEventListener("click",e=>{
 e.stopPropagation();
 const b=e.target.closest("[data-act]");if(!b||b.disabled)return;
 const [a,v,v2]=b.dataset.act.split(":");
 if(a==="close")return setOpen(false,true);
 if(a==="role"){if(v!==S.role)setRole(v)}
 else if(a==="state"){const n=v==="true";if(n!==!!S.newCo){setMode(n);toast(n?"Showing the empty state.":"Showing the filled state.")}}
 else if(a==="flag"){FEATURES[v]=!FEATURES[v];render();toast(`${(FLAGS.find(f=>f[0]===v)||[,v])[1]} ${FEATURES[v]?"shown":"hidden"}.`)}
 else if(a==="ver"){if(v2!==PAGE_VER[v]){setPageVer(v2);toast(`${VER_PAGES.find(p=>p[0]===v)[1]}: ${v2.toUpperCase()}.`)}}
 else if(a==="ovver"){if(v!==(PAGE_VER.overview||"tasks")){setOverviewVer(v);toast(`Overview tab: ${OV_VERS.find(o=>o[0]===v)[1]}.`)}}
 else if(a==="edver"){if(v!==(PAGE_VER.editor||"white")){setEditorVer(v);toast(`New Review Cycle page: ${ED_VERS.find(o=>o[0]===v)[1]}.`)}}
 else if(a==="formver"){if(v!==(PAGE_VER.form||"cards")){setFormVer(v);toast(`Review Form editor: ${FORM_VERS.find(o=>o[0]===v)[1]}.`)}}
 else if(a==="self"){if(v!==rwSelfState()){S.rwSelf=v;render();toast(`Self Review: ${SELF_STATES.find(x=>x[0]===v)[1]}.`)}}
 else if(a==="reset")resetDemo();
 if(open)draw();
});
document.addEventListener("click",e=>{if(open&&!root.contains(e.target))setOpen(false)});
document.addEventListener("keydown",e=>{
 if((e.metaKey||e.ctrlKey)&&!e.altKey&&(e.key==="/"||e.code==="Slash")){e.preventDefault();setOpen(!open,open);return}
 if(e.key==="Escape"&&open){e.stopImmediatePropagation();setOpen(false,true)}
},true);

/* keep the panel in sync when the role/state changes elsewhere (e.g. "Try it as Miguel") */
const _rn=renderNav;
renderNav=function(){_rn();if(open)draw()};
})();
