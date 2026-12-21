/* ===== Performance page, version 2: Overview (view "home"), Review Cycles (view "cycles") and Questionnaires (view "templates").
   One switch for the whole Performance page: Scenarios › Performance page (V1 = the current pages, unchanged).
   V2 changes live only here, in src/styles/30-listing-v2.css (scoped to body.listpage-v2 / body.perf-head) and in
   topnav.js (V2: Performance moves out of the top bar into the HR menu, as a plain link — no dropdown, the page has tabs).
   V2: one "Performance" header with Overview · Review Cycles · Questionnaires tabs. Each listing tab has a toolbar above
   the table card: segmented status control on the left; Search · Filters · Columns · Add on the right.
   The choice is kept in localStorage so a refresh stays on the same version. HR admin and payroll admin (payroll: Review Cycles
   + Review Details view only, plus My Tasks for the reviews they give — header tabs My Tasks · Review Cycles, see prHome /
   cyclesPayrollV2 below and layers/24-payroll-viewer.js). */
window.PAGE_VER=window.PAGE_VER||(()=>{try{return JSON.parse(localStorage.getItem("pmPageVer"))||{}}catch(e){return {}}})();
/* cycles and templates always share one version. V2 is the default: only a saved V1 choice (Scenarios › version) keeps V1,
   and older saved choices that differ (either on V2) → both V2 */
(()=>{const v1=[PAGE_VER.cycles,PAGE_VER.templates].includes("v1")&&![PAGE_VER.cycles,PAGE_VER.templates].includes("v2");PAGE_VER.cycles=PAGE_VER.templates=v1?"v1":"v2"})();
function setPageVer(v){PAGE_VER.cycles=PAGE_VER.templates=v;try{localStorage.setItem("pmPageVer",JSON.stringify(PAGE_VER))}catch(e){}render()}
const perfAdmin=()=>(S.role||"admin")==="admin";
const perfPayroll=()=>S.role==="payroll";
/* Performance page on V2 (HR admin, payroll admin): the Overview gets the V2 header and the top bar lists Performance under HR */
const perfV2=()=>(perfAdmin()||perfPayroll())&&PAGE_VER.cycles==="v2";
/* New Review Cycle page on V2 (Scenarios › New Review Cycle page): "white" (default) = white page, sections split by dividers;
   "cards" = the grey canvas with one card per section. Styles: src/styles/30-listing-v2.css (body.editor-white) */
function editorWhite(){return perfV2()&&PAGE_VER.editor!=="cards"}
function setEditorVer(v){PAGE_VER.editor=v;try{localStorage.setItem("pmPageVer",JSON.stringify(PAGE_VER))}catch(e){}render()}
/* Review Form editor › Edit and Preview › Web on V2 (Scenarios › Review Form editor): "cards" (default) = one card per module, module actions outside the card on hover;
   "sheet" = the single white sheet (layers/33-questionnaire-editor.js › qeCards) */
function formCards(){return perfV2()&&PAGE_VER.form!=="sheet"}
function setFormVer(v){PAGE_VER.form=v;try{localStorage.setItem("pmPageVer",JSON.stringify(PAGE_VER))}catch(e){}render()}
/* Overview tab on V2 (Scenarios › Overview tab): "tasks" (default) = the tab is named My Tasks and shows only the My Tasks card;
   "full" = the current Overview (stats, My Tasks, Cycles, Recent Questionnaires) */
function overviewTasksOnly(){return perfV2()&&PAGE_VER.overview!=="full"}
function setOverviewVer(v){PAGE_VER.overview=v;try{localStorage.setItem("pmPageVer",JSON.stringify(PAGE_VER))}catch(e){}render()}
const listpageV2=()=>(perfAdmin()&&["cycles","templates"].includes(S.view)||perfPayroll()&&S.view==="cycles")&&PAGE_VER[S.view]==="v2";

/* ---------- Header: "Performance" + page tabs ---------- */
const PERF_TABS=[["home","Overview"],["cycles","Review Cycles"],["templates","Questionnaires"]];
/* payroll admin (V2): My Tasks (reviews they give) · Review Cycles (view only). On V1 they keep Review Cycles only. */
const PERF_TABS_PR=[["home","My Tasks"],["cycles","Review Cycles"]];
/* managers (superintendent, foreman; V2): My Tasks · their existing pages as tabs under one "Performance" header, Performance sits in the HR menu.
   Superintendent: My Tasks · Overview · Crews · Outlier Check. Foreman: My Tasks · Overview · Crew Review · All My Reviews.
   On V1 the same views are the items of the Performance dropdown. */
var PERF_TABS_SUPER=[["stasks","My Tasks"],["shome","Overview"],["crews","Crews"],["outliers","Outlier Check"]];
var PERF_TABS_FM=[["ftasks","My Tasks"],["fhome","Overview"],["crew","Crew Review"],["myreviews","All My Reviews"]];
ROLE_NAV.super.unshift(["stasks","My Tasks"]);ROLE_HOME.super="stasks";ROLE_OK.super.push("stasks");
ROLE_NAV.foreman.unshift(["ftasks","My Tasks"]);ROLE_HOME.foreman="ftasks";ROLE_OK.foreman.push("ftasks");
function perfMgr(){return S.role==="super"||S.role==="foreman"}
function perfMgrV2(){return perfMgr()&&PAGE_VER.cycles==="v2"}
function perfTabList(){return perfPayroll()?PERF_TABS_PR:S.role==="super"?PERF_TABS_SUPER:S.role==="foreman"?PERF_TABS_FM:PERF_TABS}
ROLE_OK.payroll.push("home","write");
Object.defineProperty(ROLE_HOME,"payroll",{get(){return PAGE_VER.cycles==="v2"?"home":"cycles"},configurable:true,enumerable:true});
/* tab count badges: My Tasks = open tasks (neutral gray, like the other tabs), Review Cycles = every cycle
   across the Active · Scheduled · Drafts · Archive tabs, Questionnaires = every questionnaire across its status tabs */
function perfTabCount(id){
 if(perfMgr()){if(id==="stasks"||id==="ftasks")return {count:mgrTasks().length};if(id==="outliers")return {count:outliers().filter(o=>!o.done).length};if(id==="crew")return {count:crewTodo().length};return {}}
 if(id==="home"){const n=perfPayroll()?prTasks().length:typeof myTaskCount==="function"?myTaskCount():0;return {count:n}}
 if(id==="cycles"&&perfPayroll())return {count:D.cycles.filter(c=>CYC_PR_TABS.some(t=>t.f(c))).length};
 if(id==="cycles")return {count:D.cycles.filter(c=>CYC_V2_TABS.some(t=>t.f(c))).length};
 if(id==="templates")return {count:D.templates.filter(t=>tplV2Tabs().some(x=>x.f(t))).length};
 return {}}
/* manager and foreman (V2): every Performance tab except My Tasks (the first) is locked for now. Remove the lock here when a tab opens up. */
const perfTabLocked=id=>perfMgrV2()&&id!==perfTabList()[0][0];
const perfTabs=()=>tabBar(perfTabList().map(([id,label])=>({id,label:id==="home"&&overviewTasksOnly()?"My Tasks":label,disabled:perfTabLocked(id),...perfTabCount(id)})),{active:S.view,label:"Performance",cls:"perf-tabs",onSelect:id=>`nav('${id}')`});
const perfHead=()=>`<div class="ph"><div><h1>Performance</h1></div></div>${perfTabs()}`;

/* ---------- My Tasks tab (V2, Overview option "tasks"): only the My Tasks card, full width (06-admin-dashboard.js › adminTasksCard) ---------- */
const _vHomeV2=V.home;
V.home=()=>{if(perfPayroll()){if(!perfV2()){S.view="cycles";return V.cycles()}return prHome()}
 if(!(perfAdmin()&&overviewTasksOnly()))return _vHomeV2();
 return `<div class="ph"><div><h1>Performance</h1></div></div>
 <div class="dgrid ov"><div class="dcol g12 my-tasks">${adminTasksCard()}</div></div>`};

/* ---------- My Tasks for managers (superintendent, foreman): peer nominations to approve + the reviews they owe, on the admin's My Tasks card
   (06-admin-dashboard.js › adminTasksCard, with the chips per task kind). Start Review / Continue opens the review writer.
   Foreman also gets one "crew reviews to give" row that opens Crew Review. ---------- */
MT_FILTERS.unshift(["crew","Crew reviews"]);MT_GROUPS.unshift(["crew","Crew reviews"]);
function mgrTasks(){
 const fm=S.role==="foreman",who=fm?ME:SUPER_ME,key=d=>d?d.slice(6)+d.slice(0,2)+d.slice(3,5):"9",out=[];
 const mine=D.packets.filter(p=>p.exc!=="Removed"&&mtCycOpen(C(p.cid)));
 /* peer nominations waiting for approval on the people they manage */
 if(typeof cdPeerPending==="function")mine.filter(p=>p.mgr.by===who).forEach(p=>{const x=csRx(C(p.cid));
  (p.peers||[]).filter(r=>cdPeerPending(x,r)).forEach(r=>out.push({kind:"nominee",p,peer:r.by||r.name}))});
 /* foreman: the crew batch review (Crew Review page) */
 if(fm){const open=crewRows().filter(r=>r.st!=="Submitted");if(open.length)out.push({kind:"crew",n:open.length,cid:"c1",due:phaseEnd("c1",/manager/i)})}
 /* reviews they owe (foreman: the ones outside the crew batch, plus borrowed-worker notes) */
 const rv=fm?myTodos().filter(i=>i.p.cid!=="c1").map(i=>({p:i.p,kind:"review",k:i.kind,st:i.st,due:phaseEnd(i.p.cid,/manager/i)}))
  :mine.filter(p=>p.mgr.by===who&&p.mgr.st!=="Submitted"&&["Active","Paused"].includes(C(p.cid).status)).map(p=>({p,kind:"review",k:"mgr",st:p.mgr.st,due:phaseEnd(p.cid,/manager/i)}));
 rv.sort((a,b)=>key(a.due).localeCompare(key(b.due))||E(a.p.eid).name.localeCompare(E(b.p.eid).name)).forEach(t=>out.push(t));
 return out}
const _mtRowMgr=mtRow;
mtRow=function(t){if(t.kind!=="crew")return _mtRowMgr(t);
 const c=C(t.cid);
 return `<div class="task-row"><span class="task-row__tile task-row__tile--review" aria-hidden="true"><span class="task-row__icon icon-mask" style="--lb-icon:url(/assets/users-01-20.svg)"></span></span>
  <div class="task-row__text"><div class="task-row__label">${t.n} crew review${t.n>1?"s":""} to give</div><div class="task-row__meta">${[esc(c.name),t.due?`Due ${t.due}`:""].filter(Boolean).join(SEP)}</div></div>
  <div class="task-row__actions"><button type="button" class="lb-btn lb-btn--secondary lb-btn--xs" onclick="nav('crew')"><span class="lb-btn__label">Rate Crew</span></button></div></div>`};
V.stasks=V.ftasks=()=>`<div class="ph"><div><h1>Performance</h1></div></div>
 <div class="dgrid ov"><div class="dcol g12 my-tasks">${adminTasksCard(null,mgrTasks())}</div></div>`;
/* manager tabs on V2: same header as the admin's Overview (page tabs under one "Performance" title). A page's own title and subtitle drop out
   (the tab names it); its actions (Table / One at a Time, Start Next Review) stay on the right, and a page's own tab row (To do / Submitted)
   goes back into the page body instead of the header. */
const _renderMgrV2=render;
render=function(...a){
 if(perfMgrV2()&&perfTabList().some(([v])=>v===S.view)&&perfTabLocked(S.view))S.view=perfTabList()[0][0];   /* a locked tab reached any other way (Rate Crew, refresh, old link) lands on My Tasks */
 _renderMgrV2(...a);
 const on=perfMgrV2()&&perfTabList().some(([v])=>v===S.view);
 if(!on)return;
 document.body.classList.add("perf-head");
 const h=document.querySelector("#main>.pagehead");
 if(h){const ph=h.querySelector(".ph");
  if(ph){const t=ph.firstElementChild;if(t&&!t.matches(".row,.btn,button"))t.innerHTML="<h1>Performance</h1>";
   [...ph.children].forEach(x=>{if(x.matches("button.btn")&&/outlier check/i.test(x.textContent))x.remove()})}   /* the Outlier Check tab replaces this shortcut */
  [...h.children].filter(x=>x.matches(".lb-tabs,.ptabs")).forEach(x=>h.after(x));
  if(!h.querySelector(".perf-tabs"))h.insertAdjacentHTML("beforeend",perfTabs())}
 document.querySelectorAll("#main .lb-bgrp:not(.lb-bgrp--segmented)").forEach(g=>g.classList.add("lb-bgrp--segmented"))};

/* ---------- My Tasks for the payroll admin (V2): the reviews they've been asked to give (peer or manager) in active cycles,
   as review rows (no subheader — it's their only task kind) on the shared My Tasks card (06-admin-dashboard.js › mtRow / mtGroup). Start Review / Continue opens
   the review writer (layers/36-review-write-editor.js). Names are plain text: the payroll admin has no employee profiles. ---------- */
function prTasks(){if(S.newCo)return[];const out=[];
 D.packets.filter(p=>p.exc!=="Removed"&&["Active","Paused"].includes((C(p.cid)||{}).status)).forEach(p=>{
  if(p.mgr&&p.mgr.by===PR_ME&&p.mgr.st!=="Submitted")out.push({p,kind:"review",k:"mgr",st:p.mgr.st,due:phaseEnd(p.cid,/manager/i)});
  const x=(p.peers||[]).find(r=>r.by===PR_ME&&r.st!=="Submitted"&&!(typeof cdPeerPending==="function"&&cdPeerPending(csRx(C(p.cid)),r)));
  if(x)out.push({p,kind:"review",k:"peer",st:x.st,due:phaseEnd(p.cid,/peer|self/i)})});
 const key=d=>d?d.slice(6)+d.slice(0,2)+d.slice(3,5):"9";
 return out.sort((a,b)=>key(a.due).localeCompare(key(b.due))||E(a.p.eid).name.localeCompare(E(b.p.eid).name))}
function prHome(){const T=prTasks();
 return `<div class="ph"><div><h1>Performance</h1></div></div>
 <div class="dgrid ov"><div class="dcol g12 my-tasks"><div class="card tasks-card"><div class="tasks-card__header"><h3>My Tasks</h3></div>
  ${T.length?`<div class="tasks-card__list">${mtGroup(T,"review","")}</div>`:emptyState("You're all caught up","Reviews you're asked to give show up here.","",ES_TASKS_DONE)}</div></div></div>`}
const _mtNamePR=mtName;
mtName=function(e,c){return perfPayroll()?esc(e.name):_mtNamePR(e,c)};

/* ---------- Toolbar: [segmented status control][bulk bar] ……… [Search][Filters][Columns][Add] ---------- */
const lsV2Js=s=>s.replace(/\\/g,"\\\\").replace(/'/g,"\\'").replace(/"/g,"&quot;");
function lsV2Tools({seg,bulk="",id,label,ph="Search",add,empty}){const n=fCount();
 return `<div class="tools listing-toolbar"><div class="listing-toolbar__start">${seg}${bulk}</div>
 <div class="row listing-toolbar__end">${empty?"":`<div class="srch" role="search"><svg class="ph srch__icon" width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><input id="${id}" type="search" class="srch__input" placeholder="${ph}" aria-label="${label}" value="${esc(S.q)}" oninput="S.q=this.value;render();const i=$('#${id}');i.focus();i.setSelectionRange(i.value.length,i.value.length)" onkeydown="if(event.key==='Escape'&&this.value){event.preventDefault();lfdClearSearch()}">${S.q?`<button type="button" class="srch__clear" aria-label="Clear search" data-tip="Clear search" onclick="lfdClearSearch()"><span class="clearable__icon" aria-hidden="true"></span></button>`:""}</div>
  <button type="button" class="lb-btn lb-btn--secondary" aria-label="Filters${n?`, ${n} applied`:""}" onclick="openFilters()"><img src="/assets/icons/filter-funnel-02.svg" width="20" height="20" alt=""><span class="lb-btn__label">Filters</span>${n?`<span class="listing-toolbar__count">${n}</span>`:""}</button>
  <button type="button" class="lb-btn lb-btn--secondary" onclick="colMenu(event)"><img src="/assets/icons/columns-02.svg" width="20" height="20" alt=""><span class="lb-btn__label">Columns</span></button>`}
  ${add}</div></div>`}
/* search "x" / Escape: clear the text and keep the cursor in the search (SearchBar spec: public/components/search-bar/SearchBar.tsx) */
function lfdClearSearch(){S.q="";render();const i=document.querySelector("#main .listing-toolbar .srch input");if(i)i.focus()}
const lsV2Seg=(tabs,active,label,go)=>btnGroup(tabs.map(t=>({id:t.id,label:t.label,count:t.n})),{active,label,variant:"segmented",onSelect:go});
/* empty table on V2: shown on the page itself, not inside a bordered card. A tab with nothing in it (search, Filters and
   Columns are hidden) gets the tab's own message; a search or filter with no hits gets its own. */
/* search with nothing found: illustration · "No results found" · Clear Search link button (Review Cycles + Review Forms) */
const LS_NO_RESULTS_IMG=`<svg class="es-illustration es-illustration--search" width="168" height="88" viewBox="0 0 336 176" fill="none" aria-hidden="true"><rect x="110" y="0" width="224" height="28" rx="14" fill="#D0D5DD"/><rect x="30" y="28" width="224" height="28" rx="14" fill="#D0D5DD"/><rect x="0" y="84" width="120" height="28" rx="14" fill="#D0D5DD"/><rect x="78" y="112" width="194" height="28" rx="14" fill="#D0D5DD"/><rect x="238" y="56" width="62" height="28" rx="14" fill="#D0D5DD"/><circle cx="320" cy="70" r="14" fill="#D0D5DD"/><path d="M8 96h12M28 96h36M56 114h18M232 54h28M268 54h6M236 68h18" stroke="#98A2B3" stroke-width="4" stroke-linecap="round"/><g transform="rotate(-45 230 151)"><rect x="207" y="140" width="46" height="22" rx="11" fill="#98A2B3" stroke="#475467" stroke-width="4"/></g><path d="M200 120l12 14" stroke="#475467" stroke-width="4" stroke-linecap="round"/><circle cx="147" cy="68" r="68" fill="#D0D5DD" stroke="#475467" stroke-width="4"/><circle cx="147" cy="68" r="52" fill="#FFF" stroke="#475467" stroke-width="4"/><circle cx="150" cy="70" r="42" fill="#98A2B3"/><circle cx="164" cy="58" r="30" fill="#FFF"/></svg>`;
const lsNoResults=(clear="lfdClearSearch()")=>`<div class="es es--search">${LS_NO_RESULTS_IMG}<div class="es-h">No results found</div><div class="es-d">No entries match your current search. Try a different search term.</div><div class="es-a"><button type="button" class="lb-btn lb-btn--link-blue" onclick="${clear}"><span class="lb-btn__label">Clear Search</span></button></div></div>`;
const lsV2Empty=(what,tab,base,tabEmpty)=>`<div class="listing-empty">${tabEmpty?emptyState(...base)
 :S.q?lsNoResults()
 :fltOn(S.view)?emptyState(`No ${what} match your filters`,`Try changing or resetting the filters to see more in ${esc(tab)}.`)
 :emptyState(...base)}</div>`;

/* ---------- Review Cycles ---------- */
const CYC_V2_TABS=[
 {id:"Active",label:"Active",f:c=>["Active","Paused"].includes(c.status)&&!c.reopened},
 {id:"Scheduled",label:"Scheduled",f:c=>c.status==="Scheduled"},
 {id:"Reopened",label:"Reopened",f:c=>["Active","Paused"].includes(c.status)&&!!c.reopened},   // cycles reopened from the Archive; they leave Active while reopened
 {id:"Drafts",label:"Drafts",f:c=>c.status==="Draft"},
 {id:"Archive",label:"Archive",f:c=>c.status==="Closed"}];   // Closed + Cancelled (cycCancelled, layer 15)
const _vCyclesV2=V.cycles;
V.cycles=()=>{if(!listpageV2())return _vCyclesV2();
 if(perfPayroll())return cyclesPayrollV2();
 if(S.cycTab==="Closed")S.cycTab="Archive";
 if(!CYC_V2_TABS.some(t=>t.id===S.cycTab))S.cycTab="Active";
 const tab=CYC_V2_TABS.find(t=>t.id===S.cycTab);
 D.cycles.forEach(clStamp);
 let rows=D.cycles.filter(tab.f).filter(c=>!S.q||c.name.toLowerCase().includes(S.q.toLowerCase()));
 if(typeof lsFilterRows==="function")rows=lsFilterRows("cycles",rows);
 const list=lsSorted("cycles",rows,clSortVal).slice(),cols=clColsOn();
 {const k=list.findIndex(c=>c.id===S.cycFlash);if(k>0)list.unshift(...list.splice(k,1))}   // just-reopened cycle shows first
 const sel=[...S.sel].filter(id=>list.some(c=>c.id===id)),all=list.length&&sel.length===list.length,some=sel.length&&!all;
 const seg=lsV2Seg(CYC_V2_TABS.map(t=>({...t,n:D.cycles.filter(t.f).length})),S.cycTab,"Review cycle status",id=>`nav('cycles',{cycTab:'${id}'})`);
 const pk="cycles-"+S.cycTab,tabEmpty=!D.cycles.some(tab.f);
 return `${perfHead()}
 ${lsV2Tools({seg,empty:tabEmpty,bulk:sel.length?bulkBar(sel.length,clBulkActs(S.cycTab,sel)):"",id:"cq",label:"Search review cycles",ph:"Search cycle",add:S.cycTab==="Archive"?"":`<button type="button" class="lb-btn lb-btn--primary" onclick="startCycle()"><span class="lb-btn__icon lb-btn__icon--plus" aria-hidden="true"></span><span class="lb-btn__label">Add Cycle</span></button>`})}
 ${list.length?`<div class="card"><div class="tw"><table class="tbl cyctbl${clDotOn()?" has-dot":""}"><thead><tr><th class="cbx"><input type="checkbox" aria-label="Select all cycles" ${all?"checked":""} ${some?'data-indet="1" aria-checked="mixed"':""} onchange="S.sel=new Set(this.checked&&!this.hasAttribute('data-indet')?[${list.map(c=>`'${c.id}'`)}]:[]);S.menu=null;render()"></th>${clDotTh()}${cols.map(x=>lsTh("cycles",x.k,x.l,x.num?"num":"")).join("")}<th class="act"></th></tr></thead><tbody>${pgRows(list,pk).map(c=>{const n=D.packets.filter(p=>p.cid===c.id&&p.exc!=="Removed").length,draft=c.status==="Draft";
  const main=draft?`<button type="button" class="lb-btn lb-btn--tertiary-blue" onclick="editDraft('${c.id}')">Continue Setup</button>`
   :c.status==="Closed"||c.reopened?""
   :`<button class="lb-icon-btn lb-icon-btn--tertiary" aria-label="Assign review cycle" data-tip="Assign Review Cycle" onclick="assignCycle('${c.id}')">${ic("userplus")}</button>`;
  const on=S.sel.has(c.id);
  return `<tr class="click ${S.hl===c.id?"hl":""} ${on?"sel":""} ${S.cycFlash===c.id?"is-flash":""}" onclick="${draft?`editDraft('${c.id}')`:`nav('cycle',{cid:'${c.id}',tab:'overview'})`}"><td class="cbx" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Select ${esc(c.name)}" ${on?"checked":""} onchange="this.checked?S.sel.add('${c.id}'):S.sel.delete('${c.id}');S.menu=null;render()"></td>${clDotCell(c)}${cols.map(x=>x.td(c,n,draft)).join("")}
  <td class="act" onclick="event.stopPropagation()"><div class="cyc-act">${main}${cycleMenu(c,false)}</div></td></tr>`}).join("")}</tbody>${clSizer(cols)}</table></div>${pgFoot(list.length,pk)}</div>`
  :lsV2Empty("review cycles",tab.label,CL_V2_EMPTY[S.cycTab]||CL_V2_EMPTY.Active,tabEmpty)}`};
/* empty tab copy (V2): what lands in the tab and when */
const CL_V2_EMPTY={Reopened:["No reopened review cycles","Cycles you reopen from the Archive show up here until they are closed again."],
 Active:["No active review cycles","Cycles in progress show up here, so you can track completion and nudge reviewers. Add a cycle to get started."],
 Scheduled:["No scheduled review cycles","Cycles with a future start date wait here, then move to Active on the day they start."],
 Drafts:["No draft review cycles","Cycles you save before launching show up here, so you can pick up setup where you left off."],
 Archive:["No archived review cycles","Closed and cancelled cycles move here with their results and ratings, ready to look back on."]};

/* Review Cycles for the payroll admin (V2, view only): same toolbar and table card as the HR admin, minus what they can't do —
   no Drafts tab, no Add Cycle, no checkboxes / bulk bar, no row actions; a Results column (final results of all) at the end.
   The table has no checkbox column, so the name column pins as the first column (.pr-tbl, 20-payroll-viewer.css). */
const CYC_PR_TABS=CYC_V2_TABS.filter(t=>!["Drafts","Reopened"].includes(t.id)).map(t=>t.id==="Active"?{...t,f:c=>["Active","Paused"].includes(c.status)}:t);
const CL_PR_EMPTY={Active:["No active review cycles","Cycles in progress show up here, so you can follow their status and results."],
 Scheduled:["No scheduled review cycles","Cycles with a future start date wait here, then move to Active on the day they start."],
 Archive:["No archived review cycles","Closed and cancelled cycles move here with their final results and ratings."]};
function cyclesPayrollV2(){
 if(S.cycTab==="Closed")S.cycTab="Archive";
 if(!CYC_PR_TABS.some(t=>t.id===S.cycTab))S.cycTab="Active";
 const tab=CYC_PR_TABS.find(t=>t.id===S.cycTab);
 D.cycles.forEach(clStamp);
 let rows=D.cycles.filter(tab.f).filter(c=>!S.q||c.name.toLowerCase().includes(S.q.toLowerCase()));
 if(typeof lsFilterRows==="function")rows=lsFilterRows("cycles",rows);
 const list=lsSorted("cycles",rows,clSortVal),cols=clColsOn();
 const seg=lsV2Seg(CYC_PR_TABS.map(t=>({...t,n:D.cycles.filter(t.f).length})),S.cycTab,"Review cycle status",id=>`nav('cycles',{cycTab:'${id}'})`);
 const pk="pr-cycles-"+S.cycTab,tabEmpty=!D.cycles.some(tab.f);
 const res=c=>{const ps=prLive(c),f=ps.filter(prFinal).length;return ps.length?`<span class="cl-t"><span class="tab-num">${f} of ${ps.length}</span>${f===ps.length?" final":""}</span>`:"—"};
 return `${perfHead()}
 ${lsV2Tools({seg,empty:tabEmpty,id:"cq",label:"Search review cycles",ph:"Search cycle",add:""})}
 ${list.length?`<div class="card"><div class="tw"><table class="tbl cyctbl pr-tbl"><thead><tr>${cols.map(x=>lsTh("cycles",x.k,x.l,x.num?"num":"")).join("")}<th>Results</th></tr></thead><tbody>${pgRows(list,pk).map(c=>{const n=prLive(c).length;
  return `<tr class="click" tabindex="0" onclick="nav('cycle',{cid:'${c.id}',tab:'overview'})" onkeydown="if(event.key==='Enter')this.click()">${cols.map(x=>x.td(c,n,false)).join("")}<td>${res(c)}</td></tr>`}).join("")}</tbody></table></div>${pgFoot(list.length,pk)}</div>`
  :lsV2Empty("review cycles",tab.label,CL_PR_EMPTY[S.cycTab],tabEmpty)}`}

/* Cycle Period cell (V2): a secondary line when a date is close (prototype today = TODAY, app.js):
   Scheduled → "Starts in N days" when the start is within the next 15 days; Active / Paused → "Ends in N days" when the end is.
   0 days reads "Starts today" / "Ends today"; 1 reads "1 day". Only cycles with a calendar period (General Review). */
const CL_SOON_DAYS=15;
const clDaysTo=iso=>Math.round((Date.parse(iso)-Date.parse(toISO(TODAY)))/864e5);
function clSoon(c){const [s,e]=cycDates(c);
 const one=(verb,iso)=>{if(!iso)return"";const n=clDaysTo(iso);if(isNaN(n)||n<0||n>CL_SOON_DAYS)return"";return n?`${verb} in ${n} day${n===1?"":"s"}`:`${verb} today`};
 return c.status==="Scheduled"?one("Starts",s):["Active","Paused"].includes(c.status)?one("Ends",e):""}
(()=>{const col=CL_COLS.find(x=>x.k==="period"),td1=col.td;
 col.td=(c,...a)=>{if(!listpageV2()||clType(c)!=="General Review")return td1(c,...a);const soon=clSoon(c);if(!soon)return td1(c,...a);
  const t=esc(clPeriod(c));return `<td><span class="cl-t" title="${t}">${t}</span><span class="cl-sub">${esc(soon)}</span></td>`}})();
/* Repeats cell (V2): a recurring cycle on its final run (c.lastOcc) reads "Last occurrence" under the repeat rule */
(()=>{const col=CL_COLS.find(x=>x.k==="repeats"),td1=col.td;
 col.td=(c,...a)=>{if(!listpageV2()||!c.lastOcc||clRepeats(c)==="—")return td1(c,...a);
  const t=esc(clRepeats(c));return `<td><span class="cl-t" title="${t}">${t}</span><span class="cl-sub">Last occurrence</span></td>`}})();

/* ---------- Questionnaires ---------- */
const TPL_V2_MAP={Active:"Active",Starter:"Starter",Drafts:"Draft",Archive:"Archived"};
const tplV2Tabs=()=>[S.newCo&&D.templates.some(t=>t.status==="Starter")?"Starter":"Active","Favorites","Drafts","Archive"].map(id=>({id,label:id==="Favorites"?"Favourites":id==="Active"?"Published":id,
 f:id==="Favorites"?t=>t.fav&&t.status!=="Draft":t=>t.status===TPL_V2_MAP[id]}));
/* empty tab copy (V2: "Review Form" naming) */
const TPL_V2_EMPTY={Active:["No published review forms","Published forms show up here, ready to pick when you set up a review cycle."],
 Starter:["No starter review forms","Lumber's ready-made forms for crews and office teams show up here."],
 Favorites:["No favourites yet","Star the forms you use most and they'll show up here for quick access."],
 Drafts:["No draft review forms","Forms you save before publishing show up here, so you can finish them later."],
 Archive:["No archived review forms","Forms you archive move here. Past reviews stay intact, and you can enable a form again anytime."]};
/* Review Forms: bulk selection. Same bulk bar as Review Cycles; actions depend on the tab.
   Active: Add to favourites · Archive | Favourites: Remove from favourites · Archive | Drafts: Delete | Archive: Republish */
function tplBulkActs(tab,sel){const ids=sel.map(id=>`'${id}'`).join(","),ts=sel.map(T);
 if(tab==="Drafts")return [["trash","Delete",`tplBulkDelete([${ids}])`,1]];
 if(tab==="Archive")return [["checkcircle","Republish",`tplBulkRepublish([${ids}])`]];
 const A=[tab==="Favorites"?["star","Remove from favourites",`tplBulkFav([${ids}],false)`]:["star","Add to favourites",`tplBulkFav([${ids}],true)`]];
 if(ts.every(t=>t.status==="Active"))A.push(["archive","Archive",`tplBulkArchive([${ids}])`]);
 return A}
const tplN=n=>`${n} review form${n===1?"":"s"}`;
function tplBulkFav(ids,on){const ts=ids.map(T),was=ts.map(t=>!!t.fav);ts.forEach(t=>t.fav=on);S.sel=new Set();S.menu=null;render();
 toast(`${tplN(ts.length)} ${on?"added to":"removed from"} favourites.`,()=>{ts.forEach((t,i)=>t.fav=was[i]);render()})}
function tplBulkArchive(ids){const ts=ids.map(T),one=ts.length===1,live=ts.some(t=>t.used.map(C).some(c=>c&&["Active","Paused","Scheduled"].includes(c.status)));
 confirmDialog({icon:"archive",tone:"primary",title:"Are you sure you want to archive?",
  desc:`Once archived, ${one?"the form":"these forms"} can't be used in new review cycles.${live?" Cycles already using "+(one?"it":"them")+" aren't affected.":""}`,
  note:`You can still view ${one?"it":"them"} in the <b>Archive</b> tab of <b>Review Forms</b> and publish ${one?"it":"them"} again at any time.`,
  confirm:"Archive",onOk:()=>{ts.forEach(t=>t.status="Archived");S.sel=new Set();S.menu=null;closeModal();render();toast(`${tplN(ts.length)} archived. Cycles using ${one?"it":"them"} keep working.`,()=>{ts.forEach(t=>t.status="Active");render()})}})}
function tplBulkDelete(ids){const ts=ids.map(T);
 reasonModal({title:`Delete ${ts.length===1?"draft":ts.length+" drafts"}?`,desc:`${ts.length===1?esc(ts[0].name)+" will":"These drafts will"} be permanently deleted.`,confirm:ts.length===1?"Delete Draft":"Delete Drafts",danger:true,needReason:false,
  onOk:()=>{const at=ts.map(t=>D.templates.indexOf(t));D.templates=D.templates.filter(t=>!ts.includes(t));S.sel=new Set();S.menu=null;closeModal();render();
   toast(`${ts.length===1?"Draft":ts.length+" drafts"} deleted.`,()=>{ts.forEach((t,i)=>D.templates.splice(at[i],0,t));render()})}})}
function tplBulkRepublish(ids){const ts=ids.map(T);ts.forEach(t=>t.status="Active");S.sel=new Set();S.menu=null;render();
 toast(`${tplN(ts.length)} republished.`,()=>{ts.forEach(t=>t.status="Archived");render()})}
const _vTemplatesV2=V.templates;
V.templates=()=>{if(!listpageV2())return _vTemplatesV2();
 const tabs=tplV2Tabs();if(!tabs.some(t=>t.id===S.tplTab))S.tplTab=tabs[0].id;
 const tab=tabs.find(t=>t.id===S.tplTab);
 let list=D.templates.filter(tab.f);
 if(typeof lsFilterRows==="function")list=lsFilterRows("templates",list);
 if(S.q)list=list.filter(t=>t.name.toLowerCase().includes(S.q.toLowerCase()));
 list=lsSorted("templates",list,tplSortVal);
 const sel=[...S.sel].filter(id=>list.some(t=>t.id===id)),all=list.length&&sel.length===list.length,some=sel.length&&!all;
 const seg=lsV2Seg(tabs.map(t=>({...t,n:D.templates.filter(t.f).length})),S.tplTab,"Questionnaire status",id=>`S.tplTab='${id}';S.sel=new Set();S.menu=null;render()`);
 const tabEmpty=!D.templates.some(tab.f);
 return `${perfHead()}
 ${lsV2Tools({seg,empty:tabEmpty,bulk:sel.length?bulkBar(sel.length,tplBulkActs(S.tplTab,sel)):"",id:"tq",label:"Search questionnaires",ph:"Search form",add:S.tplTab==="Archive"?"":`<button type="button" class="lb-btn lb-btn--primary" onclick="newTemplate()"><span class="lb-btn__icon lb-btn__icon--plus" aria-hidden="true"></span><span class="lb-btn__label">Add Form</span></button>`})}
 ${list.length?`<div class="card"><div class="tw"><table class="tbl cyctbl tpltbl"><thead><tr><th class="cbx"><input type="checkbox" aria-label="Select all review forms" ${all?"checked":""} ${some?'data-indet="1" aria-checked="mixed"':""} onchange="S.sel=new Set(this.checked&&!this.hasAttribute('data-indet')?[${list.map(t=>`'${t.id}'`)}]:[]);S.menu=null;render()"></th>${tplColsOn().map(x=>lsTh("templates",x.k,x.l,x.num?"num":"")).join("")}<th class="act"></th></tr></thead><tbody>${list.map(t=>
  `<tr class="click${S.sel.has(t.id)?" sel":""}" onclick="openBuilder('${t.id}')"><td class="cbx" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Select ${esc(t.name)}" ${S.sel.has(t.id)?"checked":""} onchange="this.checked?S.sel.add('${t.id}'):S.sel.delete('${t.id}');S.menu=null;render()"></td>${tplColsOn().map(x=>x.td(t)).join("")}
  <td class="act" onclick="event.stopPropagation()"><div class="tpl-act">${t.status==="Draft"?`<button type="button" class="lb-btn lb-btn--tertiary-blue" onclick="openBuilder('${t.id}')">Continue Setup</button>`:t.status==="Archived"?"":`<button class="lb-icon-btn lb-icon-btn--tertiary ${t.fav?"fav":""}" aria-label="${t.fav?"Remove from favourites":"Add to favourites"}" data-tip="${t.fav?"Remove from Favourites":"Add to Favourites"}" aria-pressed="${!!t.fav}" onclick="T('${t.id}').fav=!T('${t.id}').fav;render()">${ic("star")}</button>`}${tplMenu(t)}</div></td></tr>`).join("")}</tbody>${tplSizer(tplColsOn())}</table></div>${pgFoot(list.length)}</div>`
  :lsV2Empty("review forms",tab.label,TPL_V2_EMPTY[S.tplTab]||TPL_V2_EMPTY.Active,tabEmpty)}`};

/* ---------- body classes + the Overview header tabs ---------- */
const _renderListpageV2=render;
render=function(...a){
 /* set the V2 class before the page renders: earlier layers measure the table during render (e.g. clPinSync measures the
    checkbox column for the pinned name column). Set after, the first render from another page measured V1's 68px
    checkbox column, so the pinned name column sat 16px too far right and left a gap. */
 document.body.classList.toggle("listpage-v2",listpageV2());
 document.body.classList.toggle("perf-v2",perfV2());   // any V2 Performance screen (editor, listings, details): V2-only shared styles hang off this
 _renderListpageV2(...a);
 document.body.classList.toggle("perf-v2",perfV2());
 document.body.classList.toggle("listpage-v2",listpageV2());
 document.body.classList.toggle("editor-white",S.view==="wizard"&&editorWhite());   // New Review Cycle V2: White (default) vs Cards
 const home=S.view==="home"&&(perfAdmin()||perfPayroll())&&perfV2();document.body.classList.toggle("perf-head",home||(perfMgrV2()&&perfTabList().some(([v])=>v===S.view)));   /* the manager's tab pages use the same header / tab / My Tasks styles */
 /* Overview on V2: same header as the other tabs — title + tabs only (no New Review Cycle split button) */
 if(home){const h=document.querySelector("#main>.pagehead");if(h){const k=h.querySelector(".ph>.kebab");if(k)k.remove();
  if(!h.querySelector(".perf-tabs"))h.insertAdjacentHTML("beforeend",perfTabs())}
  /* Cycles card Active / Closed toggle: the segmented control (Figma 9768:54864), like the listing tabs */
  document.querySelectorAll("#main .lb-bgrp:not(.lb-bgrp--segmented)").forEach(g=>g.classList.add("lb-bgrp--segmented"))}
 if(listpageV2())colSync()};

/* V2 display names for filter categories (the S.flt keys stay the same, so V1 and V2 share applied filters) */
const LFD_LBL={"Rating System":"Rating"};
const lfdLbl=k=>LFD_LBL[k]||k;
/* Filters drawer on a V2 page: show the V2 category names (left list + the category's Reset label) */
const _openFiltersV2=openFilters;
openFilters=function(...a){_openFiltersV2(...a);if(!listpageV2())return;
 document.querySelectorAll("#layer .fpane .fcat button").forEach(b=>{const t=b.firstChild;if(t&&t.nodeType===3&&LFD_LBL[t.nodeValue])t.nodeValue=LFD_LBL[t.nodeValue]});
 const r=document.querySelector("#layer .lf-reset");if(r)r.setAttribute("aria-label","Reset "+lfdLbl(S.fCat))};

/* Columns dropdown on V2: Columns sits near the right end of the toolbar, so the menu lines up with the button's
   right edge (V1 lines up with its left edge). */
const _colSyncV2=colSync;
colSync=function(...a){_colSyncV2(...a);if(!listpageV2())return;const p=document.getElementById("colPop"),b=colBtn();if(!p||!b)return;
 const r=b.getBoundingClientRect();p.style.left=Math.max(8,Math.min(r.right-p.offsetWidth,innerWidth-p.offsetWidth-8))+"px"};


/* ---------- Review Details page (view "cycle") on V2 ----------
   Header: 16px from the title row to the tabs (V1 is 24px) — body.cd-v2.
   Participants tab — body.cd-people-v2, same body as the Review Cycles tab: white page, toolbar above the table card, not inside it
   (segmented control + bulk bar left; Search · Filters right), "Search participants" placeholder with a clear "x",
   Filters with the funnel icon + count badge, 12px card, 16px cell padding, 36px row actions. The toolbar is built inside the
   card (#cdEmp) by cycPeople (layer 17), so it's moved out after render. */
const cdV2=()=>S.view==="cycle"&&perfV2();
const cdPeopleV2=()=>cdV2()&&["participants","linked"].includes(CD_TAB_ALIAS[S.tab]||S.tab);   // Linked Cycles (recurring cycles) shares the Participants body: white page, toolbar above the table card
/* (the old "You have N review tasks" note is gone: the admin's own review tasks count as Needs attention — cdNeedsAttn, layer 17) */
function cdClearSearch(){S.q="";render();const i=document.getElementById("rq");if(i)i.focus()}
const _renderCdV2=render;
render=function(...a){
 // classes go on before the page renders, so the table / bulk bar are measured with the V2 sizes
 const cls=()=>{document.body.classList.toggle("cd-v2",cdV2());document.body.classList.toggle("cd-people-v2",cdPeopleV2())};
 cls();_renderCdV2(...a);cls();
 if(!cdPeopleV2())return;
 const card=document.getElementById("cdEmp"),tools=card&&card.querySelector(":scope>.cd-tools");if(!tools)return;
 card.before(tools);
 const srch=tools.querySelector(".cd-srch"),inp=srch&&srch.querySelector("input");
 if(inp){inp.placeholder="Search participants";if(S.q)srch.insertAdjacentHTML("beforeend",`<button type="button" class="srch__clear" aria-label="Clear search" onclick="cdClearSearch()"><span class="clearable__icon" aria-hidden="true"></span></button>`)}
 const f=tools.querySelector('.cd-tools-r button[onclick^="openFilters"]');
 if(f){const n=fCount();f.setAttribute("aria-label",`Filters${n?`, ${n} applied`:""}`);
  f.innerHTML=`<img src="/assets/icons/filter-funnel-02.svg" width="20" height="20" alt=""> Filters${n?`<span class="listing-toolbar__count">${n}</span>`:""}`}
 // the toolbar and table changed size: re-run what measured them inside the card
 if(typeof cdBulkFit==="function")cdBulkFit();
 if(typeof actColFit==="function")actColFit();
 if(typeof cdKbPlace==="function")cdKbPlace();
 cdRzAdd()};

/* Employees table: resizable columns, like the Review Cycles table (.ls-rz handle on the right edge of each sortable header).
   The table is fixed-layout with a <colgroup>, so widths go on the <col>s. The first drag freezes every data column at its
   current width; only the dragged one changes after that (min 80px). If the columns don't fill the card, the last data
   column (Status) takes the spare room. Checkbox / chevron / actions keep their widths. Kept per session in S.colW.emp. */
const CD_RZ_COL={Employee:"c-emp",Reviewer:"c-rev",Questionnaire:"c-tpl",Due:"c-due",Rating:"c-rate",Status:"c-st"};
const cdRzTable=()=>document.querySelector("#main .cd-card .cd-tbl-fixed");
function cdRzAdd(){const t=cdRzTable();if(!t)return;
 t.querySelectorAll("thead th.ls-th").forEach(th=>{const k=th.querySelector(".ls-sort")?.dataset.k;if(!k||!CD_RZ_COL[k]||th.querySelector(".ls-rz"))return;
  th.insertAdjacentHTML("beforeend",`<span class="ls-rz" role="separator" aria-orientation="vertical" aria-label="Resize ${esc(th.textContent.trim())} column" onmousedown="cdRzStart(event,'${k}')"></span>`)});
 cdColApply()}
function cdColApply(){const t=cdRzTable(),W=(S.colW||{}).emp;if(!t||!W)return;
 const ks=Object.keys(CD_RZ_COL),col=k=>t.querySelector("col."+CD_RZ_COL[k]);
 ks.forEach(k=>{const c=col(k);if(c&&W[k])c.style.width=W[k]+"px"});
 const fixed=[...t.querySelectorAll("thead th")].filter(th=>!th.classList.contains("ls-th")).reduce((a,th)=>a+th.getBoundingClientRect().width,0);
 const sum=fixed+ks.reduce((a,k)=>a+(W[k]||0),0),avail=t.parentElement.clientWidth;
 const last=col(ks[ks.length-1]);if(last&&sum<avail)last.style.width=(W[ks[ks.length-1]]+avail-sum)+"px";
 t.style.minWidth="0";t.style.width=Math.max(sum,avail)+"px"}
function cdRzStart(e,k){e.preventDefault();e.stopPropagation();
 const t=cdRzTable();if(!t)return;const rz=e.currentTarget,th=rz.closest("th"),L=S.colW||(S.colW={});
 if(!L.emp){L.emp={};t.querySelectorAll("thead th.ls-th").forEach(h=>{const hk=h.querySelector(".ls-sort")?.dataset.k;if(CD_RZ_COL[hk])L.emp[hk]=Math.round(h.getBoundingClientRect().width)})}
 cdColApply();
 const x0=e.clientX,w0=L.emp[k];
 rz.classList.add("is-drag");document.body.classList.add("ls-resizing");
 const move=ev=>{L.emp[k]=Math.max(LS_COL_MIN,Math.round(w0+ev.clientX-x0));cdColApply()};
 const up=()=>{removeEventListener("mousemove",move);removeEventListener("mouseup",up);rz.classList.remove("is-drag");document.body.classList.remove("ls-resizing");
  if(typeof cdBulkFit==="function")cdBulkFit()};
 addEventListener("mousemove",move);addEventListener("mouseup",up)}
addEventListener("resize",()=>{if(cdPeopleV2())cdColApply()});

/* ---- Peer nominations (V2): seed a few nominations still waiting for approval in 2026 Annual Review — Office (c3),
   so the Employees tab shows Approve / Reject. Only read in V2 (cdPeerPending in 17-cycle-detail-layout.js). ---- */
function peerNomSeed(){if(S.newCo)return;
 const office=D.emps.filter(e=>e.type==="Office"&&e.name!==ADMIN_ME);
 D.packets.filter(p=>p.cid==="c3").forEach((p,i)=>{const r=(p.peers||[]).find(x=>x.by==="Peer reviewer 3");if(r&&i%3===0&&r.st==="Not started"){r.ap="pending";
  /* a real coworker's name, so My Tasks reads "Approve Laura Bennett as a peer reviewer" */
  const pick=office.filter(e=>e.id!==p.eid&&!(p.peers||[]).some(x=>x.by===e.name));if(pick.length)r.by=pick[i%pick.length].name}})}
const _initPN=init;init=function(...a){_initPN(...a);peerNomSeed()};
peerNomSeed();
/* Scenarios › Empty on V2: a brand-new company has no review forms yet (V1 keeps Lumber's starter questionnaires),
   so Review Forms opens on its empty state. The V2 cycle editor starts every form picker empty, so nothing needs one. */
const _initNoForms=init;init=function(newCo,...a){_initNoForms(newCo,...a);if(newCo&&perfV2())D.templates=[]};

/* ---------- Created By + Drafts' Last Modified By + Archived By (Review Cycles + Questionnaires) on V2: 32px avatar before the name ---------- */
function lsPerson(n){return `<span class="person-cell">${av(n,32)}<span class="person-cell__name">${esc(n)}</span></span>`}
/* Review Cycles / Review Forms tables: a cell's text that is cut with "…" shows in full in the shared tooltip (pointer bottom center).
   Capture phase, so data-tip is set before tooltip.js's own hover handler looks for it. */
document.addEventListener("mouseover",e=>{const el=e.target.closest&&e.target.closest(".cyctbl td .cl-t,.tpltbl td .cl-t,.cyctbl td .person-cell__name,.tpltbl td .person-cell__name");if(!el)return;
 if(el.scrollWidth>el.clientWidth+1){el.dataset.tip=el.textContent.trim()}else delete el.dataset.tip},true);
(function(){
 const cyc=CL_COLS.find(x=>x.k==="createdBy"),tpl=TPL_COLS.find(x=>x.k==="by");
 /* Rating System column is just "Rating" on V2 (header, Columns dropdown; the Filters drawer uses LFD_LBL) */
 const rt=CL_COLS.find(x=>x.k==="rating");if(rt){const l=rt.l;Object.defineProperty(rt,"l",{get:()=>perfV2()?"Rating":l,configurable:true})}
 if(cyc){const td=cyc.td;cyc.td=(c,...r)=>perfV2()?`<td>${lsPerson(clStamp(c).createdBy)}</td>`:td(c,...r)}
 if(tpl){const td=tpl.td;tpl.td=(t,...r)=>perfV2()?`<td>${lsPerson(tplBy(t))}</td>`:td(t,...r)}
 /* Drafts › Last Modified By gets the same avatar */
 const cm=CL_DRAFT_COLS.find(x=>x.k==="modBy"),tm=TPL_DRAFT_COLS.find(x=>x.k==="modBy");
 if(cm){const td=cm.td;cm.td=(c,...r)=>perfV2()?`<td>${lsPerson(clMod(c).by)}</td>`:td(c,...r)}
 const ca=CL_COLS.find(x=>x.k==="archBy"),ta=TPL_COLS.find(x=>x.k==="archBy");
 if(ca){const td=ca.td;ca.td=(c,...r)=>perfV2()?`<td>${clArch(c).by==="—"?"—":lsPerson(clArch(c).by)}</td>`:td(c,...r)}
 if(ta){const td=ta.td;ta.td=(t,...r)=>perfV2()?`<td>${lsPerson(tplArch(t).by)}</td>`:td(t,...r)}
 if(tm){const td=tm.td;tm.td=(t,...r)=>perfV2()?`<td>${lsPerson(tplMod(t).by)}</td>`:td(t,...r)}
})();

/* ---------- Review form (V2, HR admin from My Tasks): the context cards (At a glance · Certifications · Self Review ·
   Additional notes, see app.js › V.write and 18-cycle-description.js) become one right panel, sections split by dividers.
   Always open, not collapsible. Styles: src/styles/30-listing-v2.css (.review-panel) ---------- */
const _vWriteV2=V.write;
V.write=(...a)=>{const h=_vWriteV2(...a);
 return perfV2()?h.replace(`<aside class="stack ctxp">`,`<aside class="stack ctxp review-panel" aria-label="Review details">`):h};
