/* ===== Payroll admin: view-only access to review cycles — cycle status and results, nothing else.
   Nav: Review Cycles only. List: no create / select / row actions, no Drafts tab, adds a Results column.
   Detail: Overview + Participants tabs only, no header actions or Edit buttons; the Employees tab is a flat
   read-only table (reviewee · reviewers · status · final result) with an Export button. Edit controls the shared markup still
   renders are hidden with body.ro-payroll (see 20-payroll-viewer.css): header Assign / ⋮ More / Resume / Reopen and the cards' Edit buttons.
   V2 (default): Performance sits in the HR menu, the Review Cycles page uses the admin's V2 layout without header tabs
   (cyclesPayrollV2 in 34-listing-v2.js), and Review Details gets the admin's V2 header + Participants toolbar. ===== */
ROLE_NAV.payroll=[["cycles","Review Cycles"]];
ROLE_HOME.payroll="cycles";
ROLE_OK.payroll=["cycles","cycle"];
const PR=()=>S&&S.role==="payroll";
/* the payroll admin is also a reviewer: Priya Shah gives peer reviews in 2026 Annual Review — Office (V2 My Tasks, layers/34-listing-v2.js › prTasks) */
const PR_ME="Priya Shah";
function prTasksSeed(){if(!D||!D.packets)return;
 const c3=D.packets.filter(p=>p.cid==="c3"&&p.exc!=="Removed");
 [["David Chen","In progress"],["Megan Ross","Not started"],["Ben Turner","Not started"]].forEach(([n,st])=>{const p=c3.find(x=>E(x.eid).name===n);
  if(p&&!(p.peers||[]).some(x=>x.by===PR_ME))p.peers=[...(p.peers||[]),{by:PR_ME,st}]})}
const _initPR=init;init=function(...a){_initPR(...a);prTasksSeed()};
prTasksSeed();
const PR_TABS=["overview","participants"];

/* final result for one review: the (calibrated) rating once the review is approved or later */
const prFinal=p=>DONE.includes(p.st)||["Disputed","Recalled"].includes(p.st);
const prRating=p=>prFinal(p)?(p.adj||p.rating):null;
function prResult(p){const r=prRating(p);
 if(!r)return `<span class="dim">${prFinal(p)?"No rating":"Pending"}</span>`;
 return `<span class="pr-res"><b class="tab-num">${r}</b> ${esc(D.settings.levels[r-1]||"")}${p.adj&&p.adj!==p.rating?`<span class="pr-cal" title="Calibrated from ${p.rating}">Calibrated</span>`:""}</span>`}
/* Participants table: reviewers assigned to the review (self excluded; missing / pending-approval slots don't count),
   and a 3-step status — Completed once the result is final, Not Started while no review has been started, else In Progress */
const PR_STATUSES=["Not Started","In Progress","Completed"];
const prRevs=(c,p)=>cdRevs(c,p).filter(r=>r.role!=="Reviewee"&&!r.missing&&!r.pending);
function prStatus(c,p){if(prFinal(p))return "Completed";
 const all=cdRevs(c,p).filter(r=>!r.missing&&!r.pending);
 return all.length&&all.every(r=>!r.st||r.st==="Not started")?"Not Started":"In Progress"}
function prReviewers(c,p){const rv=prRevs(c,p);if(!rv.length)return '<span class="dim">0</span>';
 return `<span class="tab-num" data-tip="${esc(rv.map(r=>r.by).join(", "))}">${rv.length}</span>`}
const prLive=c=>D.packets.filter(p=>p.cid===c.id&&p.exc!=="Removed");

/* role switch: same as setRole, plus the payroll toast */
const _setRolePR=setRole;
setRole=function(r){if(r!=="payroll")return _setRolePR(r);
 S.role=r;S.pmOpen=false;closeLayer();if(S.newCo)init(false);nav(ROLE_HOME[r]);toast("Viewing as Priya Shah, payroll admin (view only).")};

/* Review Cycles list (view only) */
const _vCyclesPR=V.cycles;
V.cycles=()=>{if(!PR())return _vCyclesPR();
 const tabs=[["Active",c=>["Active","Paused"].includes(c.status)],["Scheduled",c=>c.status==="Scheduled"],["Closed",c=>c.status==="Closed"]];
 if(!tabs.some(t=>t[0]===S.cycTab))S.cycTab="Active";
 D.cycles.forEach(clStamp);
 let rows=D.cycles.filter(tabs.find(t=>t[0]===S.cycTab)[1]).filter(c=>!S.q||c.name.toLowerCase().includes(S.q.toLowerCase()));
 if(typeof lsFilterRows==="function")rows=lsFilterRows("cycles",rows);
 const list=lsSorted("cycles",rows,clSortVal),cols=clColsOn();
 const res=c=>{const ps=prLive(c),f=ps.filter(prFinal).length;return ps.length?`<span class="tab-num">${f} of ${ps.length}</span>${f===ps.length?' <span class="dim sm">final</span>':""}`:'<span class="dim">—</span>'};
 return `<div class="ph"><div><h1>Review Cycles</h1><div class="sub">View only · cycle status and results</div></div></div>
 ${tabBar(tabs.map(t=>({id:t[0],label:t[0],count:D.cycles.filter(t[1]).length})),{active:S.cycTab,label:"Review cycle status",onSelect:id=>`nav('cycles',{cycTab:'${id}'})`})}
 <div class="card">${list.length||S.q||fltOn("cycles")?toolbar(`<div class="cl-tools-l"><label class="srch">${ic("search")}<input id="cq" placeholder="Search cycle" value="${esc(S.q)}" oninput="S.q=this.value;render();const i=$('#cq');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></label></div>`):""}
 ${list.length?`<div class="tw"><table class="tbl cyctbl pr-tbl"><thead><tr>${cols.map(x=>lsTh("cycles",x.k,x.l,x.num?"num":"")).join("")}<th>Results</th></tr></thead><tbody>${pgRows(list,"pr-cycles-"+S.cycTab).map(c=>{const n=prLive(c).length;
  return `<tr class="click" tabindex="0" onclick="nav('cycle',{cid:'${c.id}',tab:'overview'})" onkeydown="if(event.key==='Enter')this.click()">${cols.map(x=>x.td(c,n,false)).join("")}<td>${res(c)}</td></tr>`}).join("")}</tbody></table></div>${pgFoot(list.length,"pr-cycles-"+S.cycTab)}`:clEmpty()}</div>`};

/* cycle detail: only the Overview and Participants tabs */
const _tabBarPR=tabBar;
tabBar=function(items,opts={}){if(PR()&&opts.cls==="cd-tabs")items=items.filter(t=>PR_TABS.includes(t.id));return _tabBarPR(items,opts)};
const _vCyclePR=V.cycle;
V.cycle=()=>{if(PR()){const c=C(S.cid);if(!c||c.status==="Draft"){S.view="cycles";return V.cycles()}if(!PR_TABS.includes(CD_TAB_ALIAS[S.tab]||S.tab))S.tab="overview"}return _vCyclePR()};

/* Employees tab (view only): employee · status · result */
const _cycPeoplePR=cycPeople;
cycPeople=function(c,ps,attn){if(!PR())return _cycPeoplePR(c,ps,attn);
 const live=ps.filter(p=>p.exc!=="Removed"),Q=[["All",()=>true],...PR_STATUSES.map(st=>[st,p=>prStatus(c,p)===st])];
 if(!Q.some(q=>q[0]===S.quick))S.quick="All";
 const q=(S.q||"").toLowerCase(),f=Q.find(x=>x[0]===S.quick)[1];
 const rows=live.filter(f).filter(p=>!q||E(p.eid).name.toLowerCase().includes(q)).sort((a,b)=>E(a.eid).name.localeCompare(E(b.eid).name)),pk="pr-emp-"+c.id+"-"+S.quick;
 return `<div class="cd-card">
  <div class="cd-tools"><div class="cd-tools-l">${btnGroup(Q.map(([id])=>({id,label:id,count:live.filter(Q.find(x=>x[0]===id)[1]).length})),{active:S.quick,label:"Show employees",variant:"segmented",onSelect:id=>`S.quick='${id}';render()`})}</div>
   <div class="cd-tools-r"><label class="cd-srch">${ic("search")}<input id="rq" placeholder="Search participants" aria-label="Search participants" value="${esc(S.q)}" oninput="S.q=this.value;render();const i=$('#rq');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></label>
   <button type="button" class="cd-btn" onclick="toast('Results exported for ${esc(c.name).replace(/'/g,"\\'")}.')">${ic("down","s")} Export</button></div></div>
  ${rows.length?`<div class="tw"><table class="tbl cd-tbl pr-emp"><thead><tr><th>Reviewee</th><th>Reviewers</th><th>Status</th><th>Final Result</th></tr></thead><tbody>
  ${pgRows(rows,pk).map(p=>{const e=E(p.eid);return `<tr><td><div class="cd-who">${cdAv(e.name)}<div style="min-width:0"><div class="cd-n">${esc(e.name)}</div><div class="cd-s">${esc([e.title,crewName(e.crew)].filter(x=>x&&x!=="—").join(" · "))}</div></div></div></td>
   <td>${prReviewers(c,p)}</td><td>${cdPill(prStatus(c,p).replace("In Progress","In progress"))}</td><td>${prResult(p)}</td></tr>`}).join("")}
  </tbody></table></div>${pgFoot(rows.length,pk)}`:`<div class="listing-empty">${S.q?emptyState(`No participants match “${esc(S.q)}”`,"Try a different name, or check the other tabs."):emptyState("No participants here","Try the other tabs to see more participants.")}</div>`}
 </div>`};

/* flag the page so shared markup can hide its edit controls */
const _renderPR=render;
render=function(...a){document.body.classList.toggle("ro-payroll",PR());return _renderPR(...a)};
render();
