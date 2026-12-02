/* ===== Employee profile panel (Resources → employee), per Figma "Employee info" (Desktop-UX 39133:21561)
   Header (photo · name · employee code • role · history · status) · left nav · section cards · Cancel / Save.
   "Performance" is the new nav item: it carries the profile's rating, reviews and badges. ===== */
const EP_TABS=["Employee Info","Projects","Cost Codes","Paystubs","Pay Rates","Benefits","Deductions","Reimbursements","Assignments","Credentials","Documents","Performance","Roles & Permissions","Attendance Exceptions","Awards"];
const EP_PAY=["Paystubs","Pay Rates","Benefits","Deductions","Reimbursements"];
const EP_ALIAS={"Performance & Skills":"Performance","Manager & Reports":"Employee Info"};

/* "Mar 2021" / "2018" → ISO for dateField */
function epISO(s){if(!s)return"";const m=String(s).match(/^([A-Z][a-z]{2}) (\d{4})$/);if(m)return `${m[2]}-${String("JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[1])/3+1).padStart(2,"0")}-01`;return /^\d{4}$/.test(s)?`${s}-01-01`:""}

function epSection(title,inner){return `<section class="ep-card"><h3 class="ep-sec">${esc(title)}</h3>${inner}</section>`}
function epRow(label,ctl,cls=""){return `<div class="ep-row ${cls}"><label class="ep-lab">${label}</label><div class="ep-ctl">${ctl}</div></div>`}
function epInp(v,ph,aria){return `<input class="ep-inp" value="${esc(v||"")}" placeholder="${esc(ph)}" aria-label="${esc(aria)}">`}
function epSel(v,ph,opts,aria){return `<select class="ep-inp ep-sel ${v?"":"empty"}" aria-label="${esc(aria)}" onchange="this.classList.toggle('empty',!this.value)"><option value="">${esc(ph)}</option>${opts.map(o=>`<option ${o===v?"selected":""}>${esc(o)}</option>`).join("")}</select>`}
function epDate(v,aria){return dateField({value:v,cls:"ep-date",aria,onchange:"epDirty()"})}

function epRole(e){return e.isMgr?"Foreman":e.type==="Office"?"Office":"Worker"}
function epInfo(e){const [first,...rest]=e.name.split(" "),role=epRole(e);
 const pair=(l1,c1,l2,c2)=>`<div class="ep-row ep-pair"><label class="ep-lab">${l1}</label><div class="ep-ctl">${c1}</div><label class="ep-lab">${l2}</label><div class="ep-ctl">${c2}</div></div>`;
 const g=["Male","Female","Non-Binary","Prefer not to disclose"].map(x=>`<label class="ep-radio"><input type="radio" name="ep-g"> ${x}</label>`).join("");
 return epSection("General Information",
  pair("First Name*",epInp(first,"Enter First Name","First Name"),"Middle Name",epInp("","Enter Middle Name","Middle Name"))
  +pair("Last Name*",epInp(rest.join(" "),"Enter Last Name","Last Name"),"Preferred Name",epInp("","Enter Preferred Name","Preferred Name"))
  +epRow("Gender",`<div class="ep-radios" role="radiogroup" aria-label="Gender">${g}</div>`,"ep-gap")
  +epRow("Date of Birth*",epDate("","Date of Birth"))
  +epRow("Birth Place",epInp("","Enter Birth Place","Birth Place"))
  +epRow("Ethnicity",`<label class="ep-check"><input type="checkbox"> Hispanic or Latino</label>`)
  +epRow("Minority (Race)",epSel("","Select",["American Indian or Alaska Native","Asian","Black or African American","Native Hawaiian or Other Pacific Islander","White","Two or More Races"],"Minority (Race)"))
  +epRow("Marital Status",epSel("","Select",["Single","Married","Divorced","Widowed"],"Marital Status"))
  +`<hr class="ep-hr">`
  +epRow("Job Title*",epInp(e.title,"Enter Job Title","Job Title"))
  +epRow("Hire Date*",epDate(epISO(e.hire),"Hire Date"))
  +epRow("Start Date*",epDate(epISO(e.hire),"Start Date"))
  +epRow("Effective Tenure Date",epDate("","Effective Tenure Date"))
  +epRow("Termination Date",epDate("","Termination Date"))
  +epRow("Termination Reason",epInp("","Reason for Termination","Termination Reason"))
  +epRow("Role*",epSel(role,"Select",["Worker","Foreman","Office","Admin"],"Role"))
  +epRow("Employment Type",epSel(e.type==="Office"?"Salaried":"Hourly","Select",["Hourly","Salaried","Contractor"],"Employment Type"),"ep-gap-b")
  +epRow("Employee Code",epInp(e.code,"Enter Employee Code","Employee Code"))
  +epRow("Secondary Employee ID",epInp("","Enter Secondary Employee ID","Secondary Employee ID")))}

/* Performance: the overall rating card, then a toolbar — segmented control (As Reviewee · As Reviewer) and status dropdown button
   (All cycles · Active · Scheduled · Past) on the left, search (280px) on the right — then the selected role's cycles:
   - As Reviewee: one section per cycle where they're reviewed (their self-evaluation lives here), same as the cycle's employee drawer minus its
     Next step box. Live cycle first, then past cycles newest first.
   - As Reviewer: one section per cycle where they review someone else (manager, contributor, peer…), one row per person they review.
   The status dropdown and the search apply to the selected role; opening the profile from a cycle
   (openProfile(eid,tab,cid)) pre-fills the search with that cycle. */
const EP_CYC_GRP={active:["Active"],scheduled:["Scheduled"],closed:["Closed","Archived"]};
function epCycStart(c){return cycDates(c)[0]||""}
function epCycPs(e){return D.packets.filter(x=>x.eid===e.id&&cycOf(x)).sort((a,b)=>epCycStart(cycOf(b)).localeCompare(epCycStart(cycOf(a))))}
/* cycles where e reviews others: [{c, rows:[{x,rv}]}], newest first; the reviewee's own self-evaluation never counts */
function epRevCycs(e){const by=new Map();
 D.packets.forEach(x=>{const c=cycOf(x);if(!c||x.eid===e.id||x.exc==="Removed")return;
  cdRevs(c,x).filter(rv=>rv.role!=="Reviewee"&&rv.by===e.name).forEach(rv=>{if(!by.has(c.id))by.set(c.id,{c,rows:[]});by.get(c.id).rows.push({x,rv})})});
 return [...by.values()].sort((a,b)=>epCycStart(b.c).localeCompare(epCycStart(a.c)))}
/* groups follow the card's badge (cdProfCycStatus): an Active cycle past its end date reads Closed, so it filters as Closed, not Active. "past" = the old key */
function epCycOk(c,f){if(f==="past")f="closed";if(f==="all")return true;if(!EP_CYC_GRP[f])return String(c.id)===f;
 const st=typeof cdProfCycStatus==="function"?cdProfCycStatus(c):c.status;return EP_CYC_GRP[f].includes(st==="In progress"?"Active":st)}
function epQ(q,...v){return !q||v.some(t=>String(t||"").toLowerCase().includes(q))}
/* cycle status badge: Active reads "In progress"; otherwise the cycle's own status (Closed, Archived) */
function epCycPill(c){return pill(c.status==="Active"?"In progress":c.status)}
function epRevSection(g,q){const c=g.c;
 const rows=g.rows.filter(({x})=>epQ(q,c.name,c.period,c.status,E(x.eid).name));
 return `<section class="pk-cyc"><div class="pk-cyc-hd"><div class="pk-cyc-hd__main">${cdTypeTile(c)}<div style="min-width:0"><h3>${esc(c.name)}</h3><div class="dim sm">${cdDots(cdCycSub(c))}</div></div></div>${epCycPill(c)}</div>
  <div class="pk-steps">${rows.map(({x,rv})=>{const done=CD_REV_DONE.has(rv.st),t=rv.tpl&&typeof T==="function"?T(rv.tpl):null,due=done?"":cdRevDue(c,x,rv);
   const sub=[rv.role,t&&t.name,due&&`Due ${due}`].filter(Boolean).join(" · ");
   /* a nominated peer waiting for the admin: Approve · Reject icon buttons (participants table style) instead of the Pending approval badge (open cycles only) */
   const by=esc(rv.by||"").replace(/'/g,"\\'"),ap=rv.pending&&!cdProfCycDone(c)?[["Approve",`epPeerApprove(${x.id},'${by}')`],["Reject",`epPeerReject(${x.id},'${by}')`]].map(cdIconAct).join(""):"";
   const apGroup=ap?`<div class="peer-approval">${ap}</div>`:"";
   return `<div class="tk ${done?"done":""}">${cdDotHTML(done,cdRevTip(x,rv),cdRevProg(x,rv))}<div class="grow"><div class="b" style="font-weight:500">${esc(E(x.eid).name)}</div><div class="dim sm">${cdDots(sub)}</div></div>${apGroup||(done||rv.st==="Not started"||/progress/i.test(rv.st||"")?"":cdPill(rv.st))}</div>`}).join(`<hr class="pk-steps__divider">`)}</div></section>`}
function epRoleOf(){return S.prRole==="reviewer"?"reviewer":"reviewee"}
/* → {count, list}: the "Showing N cycles" line and the cycle cards, rendered into separate elements (#ep-cyc-count, #ep-cyc-list) */
function epCycListHTML(e){const f=S.prCyc||"all",q=(S.prQ||"").trim().toLowerCase(),first=esc(e.name.split(" ")[0]);
 const empty=(b,t)=>`<div class="card"><div class="empty"><b>${b}</b>${t}</div></div>`;
 /* "Showing N cycles" above the list: what the status + search leave visible (left out when the role has no cycles at all) */
 const count=k=>`Showing ${k} cycle${k===1?"":"s"}`;
 if(epRoleOf()==="reviewer"){const rg=epRevCycs(e);
  if(!rg.length)return {count:"",list:empty(`${first} isn't reviewing anyone`,`Cycles where ${first} reviews other people show here.`)};
  const revs=rg.filter(g=>epCycOk(g.c,f)&&g.rows.some(({x})=>epQ(q,g.c.name,g.c.period,g.c.status,E(x.eid).name)));
  return {count:count(revs.length),list:revs.length?`<div class="pk-stack">${revs.map(g=>epRevSection(g,q)).join("")}</div>`:empty("No cycles match","Try a different search or filter.")}}
 const ps=epCycPs(e),cur=ps.find(x=>cycOf(x).status==="Active");
 if(!ps.length)return {count:"",list:empty(`${first} isn't in any review cycle`,`Cycles where ${first} is reviewed, including their self-evaluation, show here.`)};
 const mine=ps.filter(x=>{const c=cycOf(x);return epCycOk(c,f)&&epQ(q,c.name,c.period,c.status,empStatus(x))});
 return {count:count(mine.length),list:mine.length?`<div class="pk-stack">${mine.map(x=>cdPkSection(x,x===cur,true)).join("")}</div>`:empty("No cycles match","Try a different search or filter.")}}
/* toolbar. Role counts = that role's cycles; status counts = the selected role's cycles. All is selected by default; opened from a cycle,
   the search is pre-filled with that cycle's name so only it shows. */
function epRoleCycs(e,role){return role==="reviewer"?epRevCycs(e).map(g=>g.c):epCycPs(e).map(cycOf)}
function epRoleSeg(e){return btnGroup([{id:"reviewee",label:"As Reviewee",count:epRoleCycs(e,"reviewee").length},{id:"reviewer",label:"As Reviewer",count:epRoleCycs(e,"reviewer").length}],
  {active:epRoleOf(),label:"Review role",variant:"segmented",onSelect:r=>`epRoleSet(${e.id},'${r}')`})}
/* status filter: a secondary dropdown button (label + 20px chevron) opening the shared dropdown menu (28-dropdown-menu.css): one option per
   status, a blue check on the chosen one. Opens / closes in place (no re-render), outside click and Escape close it. */
function epCycOpts(){return [["all","All cycles"],["active","Active"],["scheduled","Scheduled"],["closed","Closed"]]}
function epCycDD(e){const f=S.prCyc==="past"?"closed":(S.prCyc||"all");
 const cur=(epCycOpts().find(o=>o[0]===f)||epCycOpts()[0])[1];
 return `<button type="button" class="lb-btn lb-btn--secondary ep-cyc-dd__btn" aria-haspopup="listbox" aria-expanded="false" aria-label="Filter cycles: ${cur}" onclick="epDDToggle(event)"><span class="lb-btn__label">${cur}</span><img class="ep-cyc-dd__chev" src="/assets/chevron-down.svg" width="20" height="20" alt=""></button>
  <div class="dropdown__menu select__menu ep-cyc-dd__menu" hidden><div class="dropdown__list" role="listbox" aria-label="Filter cycles">${epCycOpts().map(([k,l])=>{const on=k===f;
   return `<button type="button" role="option" class="dropdown__option select__option ${on?"on":""}" aria-selected="${on}" onclick="epCycSet(${e.id},'${k}')"><span class="ep-cyc-dd__opt">${l}</span>${on?`<img class="select__check" src="/assets/check-blue-16.svg" width="16" height="16" alt="">`:""}</button>`}).join("")}</div></div>`}
function epDDToggle(ev){ev&&ev.stopPropagation();const w=$("#ep-cyc-dd");if(!w)return;const m=w.querySelector(".ep-cyc-dd__menu"),b=w.querySelector(".ep-cyc-dd__btn"),open=m.hidden;
 m.hidden=!open;b.setAttribute("aria-expanded",String(open));b.classList.toggle("is-open",open);
 if(open){const o=m.querySelector(".select__option.on")||m.querySelector(".select__option");if(o)o.focus({preventScroll:true})}}
function epDDClose(focus){const w=$("#ep-cyc-dd");if(!w)return;const m=w.querySelector(".ep-cyc-dd__menu");if(!m||m.hidden)return;
 m.hidden=true;const b=w.querySelector(".ep-cyc-dd__btn");b.setAttribute("aria-expanded","false");b.classList.remove("is-open");if(focus)b.focus({preventScroll:true})}
document.addEventListener("click",ev=>{if(!ev.target.closest||!ev.target.closest("#ep-cyc-dd"))epDDClose()});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&ev.target.closest&&ev.target.closest("#ep-cyc-dd")){const m=$("#ep-cyc-dd .ep-cyc-dd__menu");if(m&&!m.hidden){ev.preventDefault();ev.stopPropagation();epDDClose(true)}}},true);
function epCycles(e){
 return `<div class="ep-cyc-tools"><div class="ep-cyc-tools__l"><div id="ep-role-seg">${epRoleSeg(e)}</div><div class="dropdown ep-cyc-dd" id="ep-cyc-dd">${epCycDD(e)}</div></div>
  <div role="search" class="srch ep-cyc-q ${S.prQ?"has-v":""}"><svg class="srch__icon" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m17.5 17.5-2.917-2.917m2.084-5a7.083 7.083 0 1 1-14.167 0 7.083 7.083 0 0 1 14.167 0Z"/></svg><input id="ep-cyc-q" class="srch__input" type="search" placeholder="${epRoleOf()==="reviewer"?"Search cycles or people":"Search cycles"}" aria-label="Search cycles" value="${esc(S.prQ||"")}" oninput="S.prQ=this.value;this.parentElement.classList.toggle('has-v',!!this.value);epCycRefresh(${e.id})" onkeydown="if(event.key==='Escape'&&this.value){event.preventDefault();event.stopPropagation();epCycClear(${e.id})}"><button type="button" class="srch__clear" aria-label="Clear search" data-tip="Clear search" onmousedown="event.preventDefault()" onclick="epCycClear(${e.id})"><img src="/assets/x-close-20-tertiary.svg" width="20" height="20" alt=""></button></div></div>
  <p class="ep-cyc-hint">${epRoleHint(e)}</p>
  ${(v=>`<p id="ep-cyc-count" class="ep-cyc-count" aria-live="polite"${v.count?"":" hidden"}>${v.count}</p><div id="ep-cyc-list" class="ep-cyc-list">${v.list}</div>`)(epCycListHTML(e))}`}
/* one line under the toolbar saying what the selected role lists — the self-evaluation always counts as As Reviewee, never As Reviewer */
function epRoleHint(e){const f=esc(e.name.split(" ")[0]);
 return epRoleOf()==="reviewer"?`Reviews ${f} writes about other people. ${f}'s own self-evaluations are under As Reviewee.`
  :`Cycles where ${f} is reviewed, including ${f}'s own self-evaluations.`}
/* As Reviewee / As Reviewer: re-render the panel (keeps search + status), focus stays on the chosen segment */
function epRoleSet(eid,r){S.prRole=r;openProfile(eid,"Performance");const t=$("#ep-role-seg .is-selected");if(t)t.focus({preventScroll:true})}
function epCycSet(eid,k){S.prCyc=k;const w=$("#ep-cyc-dd");if(w){w.innerHTML=epCycDD(E(eid));const b=w.querySelector(".ep-cyc-dd__btn");if(b)b.focus({preventScroll:true})}epCycRefresh(eid)}
/* re-render just the list so the search box keeps focus while typing */
function epCycRefresh(eid){const v=epCycListHTML(E(eid)),l=$("#ep-cyc-list"),c=$("#ep-cyc-count");if(l)l.innerHTML=v.list;if(c){c.textContent=v.count;c.hidden=!v.count}}
/* clear button (shown while the search has text): empties it, keeps focus in the field */
function epCycClear(eid){S.prQ="";const q=$("#ep-cyc-q");if(q){q.value="";q.parentElement.classList.remove("has-v");q.focus()}epCycRefresh(eid)}
function epPerf(e,inScope,F){const mine=F?crewRows().filter(r=>r.eid===e.id):[];
 if(!inScope)return `<div class="card"><div class="empty"><b>Performance details are private</b>Only ${esc(e.name.split(" ")[0])}'s reviewers, superintendent and HR can see them.</div></div>`;
 return epRating(e)
  +(F&&mine.length?`<div class="card"><div class="bd row" style="justify-content:space-between"><div><b>Your Q4 review of ${esc(e.name.split(" ")[0])}</b><div class="dim sm">${mine[0].st==="Submitted"?"Sent":"Not sent yet"} · Crew Review</div></div><button class="btn p" onclick="closeLayer();nav('crew')">${mine[0].st==="Submitted"?"View in crew review":"Rate in crew review"}</button></div></div>`:"")
  +epCycles(e)}
/* rating card: label, level and how many shared cycles it averages on the left; on the right end, the average in a rating badge with
   rays behind it, same as the Review Submitted dialog's hero (tone by rounded level: 1 red · 2 orange · 3 blue · 4 cyan · 5 green).
   No shared rating yet: text only, no badge / rays. */
function epRating(e){const rp=ratedPackets(e);
 if(!rp.length)return `<section class="ep-card ep-rate ep-rate--none"><div class="ep-rate__txt"><h3 class="ep-rate__title">Overall Rating</h3>
   <span class="ep-rate__level">No rating yet</span><span class="ep-rate__desc">Shows here once a review cycle's results are shared</span></div></section>`;
 const avg=rp.reduce((a,p)=>a+(p.adj||p.rating),0)/rp.length,lv=Math.min(5,Math.max(1,Math.round(avg))),n=avg.toFixed(1);
 return `<section class="ep-card ep-rate ep-rate--r${lv}"><div class="ep-rate__txt"><h3 class="ep-rate__title">Overall Rating</h3>
   <span class="ep-rate__level"><span class="sr-only">${n} out of 5 · </span>${esc(D.settings.levels[lv-1]||"")}</span>
   <span class="ep-rate__desc">Average across ${rp.length} shared review cycle${rp.length>1?"s":""}</span></div>
  <div class="ep-rate__hero" aria-hidden="true"><span class="ep-rate__rays"></span><span class="ep-rate__badge">${n}</span></div></section>`}

/* Performance tab: once the Overall Rating card has scrolled under the top of the panel, a small sticky bar shows the same rating:
   level-colored rating badge (average, one decimal) · level name • "Average across N shared review cycles" (same line as the card). Hidden (and out of the tab order) until then.
   No shared rating yet → no bar. */
function epRateSticky(e){const rp=ratedPackets(e);if(!rp.length)return "";
 const avg=rp.reduce((a,p)=>a+(p.adj||p.rating),0)/rp.length,lv=Math.min(5,Math.max(1,Math.round(avg))),n=avg.toFixed(1),lvl=D.settings.levels[lv-1]||"";
 return `<div class="ep-rate-sticky" aria-hidden="true"><span class="rating-badge n${lv} ep-rate-sticky__badge">${n}</span><span class="ep-rate-sticky__level">${esc(lvl)}</span><span class="ep-sub__dot" aria-hidden="true">•</span><span class="ep-rate-sticky__desc">Average across ${rp.length} shared review cycle${rp.length>1?"s":""}</span></div>`}
function epRateScroll(m){const card=m.querySelector(".ep-rate"),bar=m.querySelector(".ep-rate-sticky");if(!card||!bar)return;
 const on=card.getBoundingClientRect().bottom<m.getBoundingClientRect().top+bar.offsetHeight;
 if(m.classList.contains("is-stuck")!==on){m.classList.toggle("is-stuck",on);bar.setAttribute("aria-hidden",String(!on))}}
function epBody(e,tab,inScope,F){
 if(tab==="Employee Info")return epInfo(e);
 if(tab==="Performance")return epPerf(e,inScope,F);
 if(tab==="Projects")return epSection("Projects",hoursBySite(e).map(h=>`<div class="ep-line"><b>${esc(h[0])}</b><span class="dim">${h[1]} hrs · ${esc(h[2])}</span></div>`).join("")||`<div class="ep-empty">No projects on file.</div>`);
 if(tab==="Credentials")return epSection("Credentials",e.certs.map(x=>`<div class="ep-line"><b>${esc(x.n)}</b><span class="pill ${x.s==="active"?"g":x.s==="expired"?"r":"a"}">${x.s==="active"?"Valid":x.s==="expired"?"Expired":"Expiring"} · ${x.d}</span></div>`).join("")||`<div class="ep-empty">No credentials on file.</div>`);
 if(tab==="Assignments")return epSection("Assignments",`<div class="ep-empty"><b>No open assignments</b>Onboarding and form tasks show here.</div>`);
 return epSection(tab,`<div class="ep-empty">No ${esc(tab.toLowerCase())} on file.</div>`)}

function openProfile(eid,tab,cid){const e=E(eid);tab=EP_ALIAS[tab]||tab;
 /* cycle filter: scoped to the cycle it was opened from; reset when opening a different employee, kept while switching sections */
 if(cid!==undefined){const c=C(cid);S.prCyc="all";S.prQ=c?c.name:"";S.prRole="reviewee"}else if(S.prE!==eid){S.prCyc="all";S.prQ="";S.prRole="reviewee"}
 const R=S.role||"admin",F=R==="foreman",inScope=!F||crewRows().some(r=>r.eid===eid)||e.mgr===ME||e.name===ME;
 const tabs=EP_TABS.filter(t=>R==="admin"||!EP_PAY.includes(t));
 S.prTab=tabs.includes(tab)?tab:"Employee Info";S.prE=eid;
 S.pkOpen=null;
 const enter=!$("#layer .ep");/* animate only on first open, not when switching sections */
 $("#layer").innerHTML=`<div class="dbg${enter?" ep-enter":""}" onclick="if(event.target===this)closeLayer()"><div class="ep" role="dialog" aria-modal="true" aria-labelledby="ep-name">
  <header class="ep-hd"><div class="ep-who"><img class="ep-photo" src="/assets/profile/profile-photo.svg" width="48" height="48" alt=""><div class="ep-who__txt"><h2 id="ep-name" class="ep-name">${esc(e.name)}</h2><div class="ep-sub">${[e.code&&esc(e.code),epRole(e)].filter(Boolean).join(' <span class="ep-sub__dot" aria-hidden="true">•</span> ')}</div></div></div>
   <div class="ep-hd-acts"><button type="button" class="lb-icon-btn lb-icon-btn--secondary" aria-label="Audit log" data-tip="Audit log" onclick="toast('Profile audit log opens here.')">${ic("history","ep-hist__icon")}</button>
    <label class="ep-status"><span class="ep-dot" aria-hidden="true"></span><select aria-label="Employee status" onchange="this.parentElement.classList.toggle('off',this.value==='Disabled')"><option>Enabled</option><option>Disabled</option></select><img class="ep-car" src="/assets/chevron-down.svg" width="20" height="20" alt=""></label></div></header>
  <div class="ep-wrap"><nav class="ep-nav" aria-label="Employee sections">${tabs.map(t=>`<button type="button" class="ep-nav-i ${S.prTab===t?"on":""}" ${S.prTab===t?'aria-current="page"':""} onclick="epGo(${eid},'${t}')">${esc(t)}</button>`).join("")}</nav>
   <div class="ep-main"${S.prTab==="Performance"?` onscroll="epRateScroll(this)"`:""}>${S.prTab==="Performance"&&inScope?epRateSticky(e):""}<div class="ep-stack">${epBody(e,S.prTab,inScope,F)}</div></div></div>
  <footer class="ep-ft" hidden><button type="button" class="ep-btn" onclick="closeLayer()">Cancel</button><button type="button" class="ep-btn p" onclick="closeLayer();toast('Saved.')">Save</button></footer></div></div>`;
 document.body.style.overflow="hidden";
 /* Cancel / Save only appear once something is edited (the cycle search and filter don't count) */
 const ep=$("#layer .ep"),edit=ev=>{if(!ev.target.closest(".ep-cyc-tools"))epDirty()};
 ep.addEventListener("input",edit);ep.addEventListener("change",edit);
}
function epDirty(){const f=$("#layer .ep-ft");if(f)f.hidden=false}
/* switching sections re-renders the panel; keep keyboard focus on the chosen nav item */
function epGo(eid,t){openProfile(eid,t);const on=$("#layer .ep-nav-i.on");if(on)on.focus({preventScroll:true})}
