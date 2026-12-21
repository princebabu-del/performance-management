/* ===== Admin dashboard: 12-col grid: my reviews (8) + needs attention (4), then cycles with Live / Closed toggle (12) (no "how it works") ===== */
const ADMIN_ME="Rachel Kim";
ROLE_OK.admin.push("write");
function myAdminReviews(){return D.packets.filter(p=>p.mgr.by===ADMIN_ME&&p.mgr.st!=="Submitted"&&p.exc!=="Removed"&&["Active","Paused"].includes(C(p.cid).status))}
function cycDue(c){const sc=stageCounts(c),cur=sc.find(s=>s.st==="cur")||sc[sc.length-1];return cur}
/* "Oct 9, 2026" → 10/09/2026 */
function mdy(str){const t=Date.parse(str);if(isNaN(t))return str||"—";const d=new Date(t);return `${String(d.getMonth()+1).padStart(2,"0")}/${String(d.getDate()).padStart(2,"0")}/${d.getFullYear()}`}
/* Header split button: New Review Cycle, with Add Questionnaire in the dropdown */
function newCycleSplit(){return `<span class="kebab"><span class="splitbtn"><button class="btn p" onclick="startCycle()">${ic("plus")} New Review Cycle</button><button class="btn p" aria-label="More create options" aria-haspopup="menu" aria-expanded="${S.menu==="homeAdd"}" onclick="toggleMenu('homeAdd',event)">▾</button></span>${S.menu==="homeAdd"?`<div class="action-menu split-menu" role="menu" style="top:46px"><button type="button" role="menuitem" class="action-menu__item" onclick="S.menu=null;newTemplate()">${ic("tpl","action-menu__icon")}Add Questionnaire</button></div>`:""}</span>`}
const CHEV=`<svg class="ph hrow-chev" width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M7.5 15L12.5 10L7.5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* Metadata separator: one small light-gray dot everywhere in subtext */
const SEP=`<span class="sep" aria-hidden="true">·</span>`,sepd=t=>t.replace(/ [·•] /g,SEP);
/* Card empty state: optional icon above, 16px medium heading, 14px gray description, optional action */
const emptyState=(h,d,act,icon)=>`<div class="es">${icon?`<span class="es-i" aria-hidden="true">${icon}</span>`:""}<div class="es-h">${h}</div><div class="es-d">${d}</div>${act?`<div class="es-a">${act}</div>`:""}</div>`;
/* Phosphor check-square (fill), for the "all caught up" state */
const ES_CHECK=`<svg width="48" height="48" viewBox="0 0 256 256" fill="currentColor"><path d="M208,32H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm-34.34,77.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z"/></svg>`;
/* Gray illustration for the empty My Tasks card: checklist on a soft circle, every row ticked, check badge */
const ES_TASKS_DONE=`<svg class="es-illustration" width="152" height="120" viewBox="0 0 152 120" fill="none"><circle cx="76" cy="60" r="56" fill="#F2F4F7"/><rect x="44" y="22" width="64" height="80" rx="8" fill="#FFF" stroke="#D0D5DD" stroke-width="1.5"/><rect x="62" y="16" width="28" height="12" rx="4" fill="#EAECF0" stroke="#D0D5DD" stroke-width="1.5"/>${[46,62,78].map(y=>`<circle cx="57" cy="${y}" r="5" fill="#D0D5DD"/><path d="M54.5 ${y}l1.8 1.8 3.2-3.4" stroke="#FFF" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><rect x="67" y="${y-2}" width="30" height="4" rx="2" fill="#EAECF0"/>`).join("")}<circle cx="106" cy="92" r="14" fill="#98A2B3" stroke="#FFF" stroke-width="3"/><path d="M100 92l4 4 8-8" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* Gray tertiary "View All ›" button used in card headers */
const viewAll=go=>`<button type="button" class="btn s tert" onclick="${go}">View All${CHEV}</button>`;
/* Summary cards across the top of the HR Admin overview */
function adminStats(live,att){
 const pad=n=>String(n).padStart(2,"0"),cyc=D.cycles.filter(c=>c.status!=="Archived"),by=st=>cyc.filter(c=>c.status===st).length;
 const tpl=D.templates.filter(t=>!["Archived","Starter"].includes(t.status)),tplDraft=tpl.filter(t=>t.status==="Draft").length;
 const lp=D.packets.filter(p=>live.some(c=>c.id===p.cid)&&p.exc!=="Removed"),subm=lp.filter(p=>p.mgr&&p.mgr.st==="Submitted").length,od=lp.filter(p=>p.exc==="Overdue").length;
 const chev=`<svg class="ph stat-chev" width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M7.5 15L12.5 10L7.5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 /* go = click handler; cards without one render as plain, non-interactive blocks */
 const card=(l,v,d,go,tone)=>`<${go?`button type="button" onclick="${go}"`:"div"} class="stat${go?"":" static"}${tone?" "+tone:""}"><span class="stat-l"><span class="stat-lt">${l}</span>${go?chev:""}</span><span class="stat-v tab-num">${v}${d?`<span class="stat-d">${d}</span>`:""}</span></${go?"button":"div"}>`;
 return `<div class="g12 statrow">${[
  card("Active Cycles",`${pad(live.length)}<span class="stat-of">/${pad(cyc.length)}</span>`,"",`nav('cycles',{cycTab:'Active'})`),
  card("Scheduled Cycles",pad(by("Scheduled")),"",`nav('cycles',{cycTab:'Scheduled'})`),
  card("Draft Cycles",pad(by("Draft")),"",`nav('cycles',{cycTab:'Drafts'})`),
  card("Closed Cycles",pad(by("Closed")),"",`nav('cycles',{cycTab:listpageV2()?'Archive':'Closed'})`),
  card("Questionnaires",pad(tpl.length),"",`nav('templates')`),
  card("Review Completion Rate",`${pct(subm,lp.length)}%`,`${subm} of ${lp.length}${SEP}${od} overdue`,"",od?"warn":"")
 ].join("")}</div>`}
/* ---- My Tasks data (prototype "today" = 10/14/2026) ----
   Rachel Kim owes: 1 peer review (Priya Shah) + manager reviews for her 4 direct reports in 2026 Annual Review — Office.
   Laura Bennett's manager review is in progress; a second Q4 worker has no phone or email on file. */
function myTasksSeed(){
 if(S.newCo)return;
 const c3=D.packets.filter(p=>p.cid==="c3"),by=n=>c3.find(p=>E(p.eid).name===n);
 const priya=by("Priya Shah");if(priya&&!(priya.peers||[]).some(x=>x.by===ADMIN_ME))priya.peers=[{by:ADMIN_ME,st:"Not started"},...(priya.peers||[]).slice(1)];
 const laura=by("Laura Bennett");if(laura&&laura.mgr.by===ADMIN_ME)laura.mgr.st="In progress";
 const q4=D.packets.filter(p=>p.cid==="c1"&&p.exc!=="Removed"),unreach=q4.filter(p=>{const e=E(p.eid);return !e.phone&&!e.email});
 if(unreach.length<2){const e=q4.map(p=>E(p.eid)).find(e=>e.phone&&!e.email&&e.title!=="Foreman");if(e)e.phone=false}
}
const _initMT=init;init=function(...a){_initMT(...a);myTasksSeed()};
myTasksSeed();
/* phase end date of a cycle as MM/DD/YYYY ("Share results" → 10/24/2026) */
const phaseEnd=(cid,re)=>{const c=C(cid),ph=c&&(c.phases||[]).find(x=>re.test(x.n));return ph?(typeof cdMDY==="function"?cdMDY(ph.e,c):ph.e):""};   // cdMDY lives in layer 17; earlier layers render at load, before it exists
/* Needs attention for the HR admin: [severity, heading, subtext, button, action], red → amber */
attention=function(){
 if(S.newCo)return[];const P=D.packets,it=[];
 const nr=P.filter(p=>p.noReviewer&&p.exc!=="Removed");
 if(nr.length)it.push(["r",`${nr.length} worker${nr.length>1?"s have":" has"} no manager reviewer`,`${C(nr[0].cid).name} · Their manager left on 10/09/2026`,"Assign reviewer","nr_fix()"]);
 const od=P.filter(p=>p.exc==="Overdue");
 if(od.length)it.push(["a",`${od.length} Self Review${od.length>1?"s are":" is"} overdue`,`${C(od[0].cid).name} · Closed ${phaseEnd(od[0].cid,/self/i)}, late submissions still accepted`,"Remind all",`actRemind([${od.map(p=>p.id)}])`]);
 const nc=P.filter(p=>p.cid==="c1"&&p.exc!=="Removed"&&!E(p.eid).phone&&!E(p.eid).email);
 if(nc.length)it.push(["a",`${nc.length} worker${nc.length>1?"s":""} can't be reached`,`${C("c1").name} · No phone or email on file`,"Update contact",`actContact(${nc[0].id})`]);
 if(D.reopenReqs.length){const r=D.reopenReqs[0],p=PK(r.pid);if(p)it.push(["a",`${r.by} asked to reopen a review`,`${E(p.eid).name} · Q2 2026 · “${r.reason}”`,"Review request","openReopenReq(0)"])}
 return it;
};
/* Reviews the admin owes, as {p, kind:'peer'|'mgr', due ISO-ish sort key}: peer reviews first (earlier due) */
function myAdminTasks(){
 const act=p=>p.exc!=="Removed"&&["Active","Paused"].includes((C(p.cid)||{}).status);
 const peer=D.packets.filter(p=>act(p)&&(p.peers||[]).some(x=>x.by===ADMIN_ME&&x.st!=="Submitted"&&!(typeof cdPeerPending==="function"&&cdPeerPending(csRx(C(p.cid)),x)))).map(p=>({p,kind:"peer",st:p.peers.find(x=>x.by===ADMIN_ME).st,due:phaseEnd(p.cid,/peer|self/i)}));
 const mgr=myAdminReviews().map(p=>({p,kind:"mgr",st:p.mgr.st,due:phaseEnd(p.cid,/manager/i)}));
 const key=d=>d?d.slice(6)+d.slice(0,2)+d.slice(3,5):"9";
 return [...peer,...mgr].sort((a,b)=>key(a.due).localeCompare(key(b.due)));
}
/* ---- My Tasks: one flat list, every task on its own row (no bulk rows, no sub-sections). Four kinds, most urgent first:
   remind (overdue reviews, one bulk row per cycle) · assign (a reviewee in an active or upcoming cycle missing a reviewer role) ·
   nominee (a peer nomination waiting for approval) · review (a review the admin owes). Grouped under a subheader per kind; each row: icon tile · label · subtext · action(s). ---- */
function mtCycOpen(c){return !!c&&["Active","Paused","Scheduled"].includes(c.status)}
/* a reviewer role still needs filling while the cycle's manager-review phase isn't done */
function mtCycNeedsReviewers(c){return mtCycOpen(c)&&!(c.phases||[]).some(ph=>/manager/i.test(ph.n)&&ph.st==="done")}
/* employee name as a link button: opens the employee profile (Performance tab, filtered to the cycle); blue + underlined on hover */
function mtName(e,c){return `<button type="button" class="task-row__name" title="View employee profile" onclick="openProfile(${e.id},'Performance & Skills','${c.id}')">${esc(e.name)}</button>`}
function mtJs(v){return esc(JSON.stringify(v))}
function mtDue(d){return mdy(/\d{4}/.test(d||"")?d:(d||"")+", 2026")}   // review due dates are stored as "Oct 12" (prototype year 2026)
function mtTasks(){
 if(S.newCo)return[];
 const P=D.packets.filter(p=>p.exc!=="Removed"),out=[];
 /* 1 · overdue reviews → one bulk row per cycle: remind everyone who owes one */
 const od=P.filter(p=>p.exc==="Overdue"&&mtCycOpen(C(p.cid)));
 [...new Set(od.map(p=>p.cid))].forEach(cid=>{const ps=od.filter(p=>p.cid===cid);out.push({kind:"remind",p:ps[0],ps})});
 /* 2 · missing reviewer roles */
 P.filter(p=>mtCycNeedsReviewers(C(p.cid))).forEach(p=>{const c=C(p.cid);
  const miss=typeof cdRevs==="function"?cdRevs(c,p).filter(r=>r.missing):(p.noReviewer?[{role:"Manager",mgr:true}]:[]);   // cdRevs lives in layer 17 (load-time renders run before it)
  miss.forEach(r=>out.push({kind:"assign",p,role:r.role}))});
 /* 3 · peer nominations waiting for approval */
 if(typeof cdPeerPending==="function")P.filter(p=>mtCycOpen(C(p.cid))).forEach(p=>{const x=csRx(C(p.cid));
  (p.peers||[]).filter(r=>cdPeerPending(x,r)).forEach(r=>out.push({kind:"nominee",p,peer:r.by||r.name}))});
 /* 4 · reviews assigned to the admin */
 myAdminTasks().forEach(t=>out.push({...t,kind:"review",k:t.kind}));
 return out}
/* one source for the My Tasks count: used by the card header and the Overview badge in the top nav */
function myTaskCount(){return mtTasks().length}
/* tile icons (Figma 1141:28028): users-01 for peer nominations, bell-ringing-02 for overdue reminders; tinted by the tile through a mask */
const MT_TILE={nominee:"/assets/users-01-20.svg",remind:"/assets/bell-ringing-02-20.svg"};
/* the cycle's reviewee role (Worker, Project Manager…), not the person's job title; clReviewee lives in layer 12 (load-time renders run before it) */
function mtRole(c){const r=typeof clReviewee==="function"?clReviewee(c):"";return r&&r!=="—"?esc(r):""}
/* in-progress review: how much of the form is answered. Real answers when the draft has any, else a stable made-up 20–80% per review (the seed data has no answers) */
function mtPct(t){const p=t.p;
 try{if(typeof answered==="function"&&(p.ans||{})[t.k]){const a=answered(p,t.k);if(a.tot&&a.done)return Math.min(90,Math.round(a.done/a.tot*100))}   /* still In progress, so never a full ring */}catch(err){}
 let h=(typeof p.id==="number"?p.id:String(p.id).length)*31;for(const ch of String(t.k||"")+String(p.eid||""))h=(h*7+ch.charCodeAt(0))%997;return 20+(h%7)*10}
/* 20×20 donut (gray track, green arc from 12 o'clock) + "N%" label, left of Continue */
function mtProgress(pct){const r=8,C=2*Math.PI*r;
 return `<span class="task-row__progress" role="img" aria-label="${pct}% complete"><svg class="task-row__donut" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><circle class="task-row__donut-track" cx="10" cy="10" r="${r}"/><circle class="task-row__donut-arc" cx="10" cy="10" r="${r}" stroke-dasharray="${(C*pct/100).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 10 10)"/></svg><span class="task-row__percent" aria-hidden="true">${pct}%</span></span>`}
function mtRow(t){const p=t.p,e=E(p.eid),c=C(p.cid),pid=typeof p.id==="number"?p.id:"'"+p.id+"'";
 let label,meta,acts,prog="";
 if(t.kind==="review"){const ip=t.st==="In progress";
  label=mtName(e,c);meta=[mtRole(c),esc(c.name),t.due?`Due ${t.due}`:""];
  acts=[[ip?"Continue":"Start Review",`openWrite(${pid},'${t.k}')`]];if(ip)prog=mtProgress(mtPct(t))}
 else if(t.kind==="remind"){const ps=t.ps,n=ps.length,sent=ps.every(x=>x.remindedAt),due=[...new Set(ps.map(x=>mtDue(x.due)))];
  label=`${n} Self Review${n>1?"s are":" is"} overdue`;meta=[esc(c.name),mtRole(c),due.length===1?`Due ${due[0]}`:"Multiple due dates",sent?"Reminded today":""];
  acts=[[sent?"Remind Again":n>1?"Remind All":"Remind",`mtRemindDlg('${c.id}')`]]}
 else if(t.kind==="assign"){
  const due=phaseEnd(p.cid,/manager/i)||(p.due?mtDue(p.due):"");
  label=`Missing ${esc(t.role||"Reviewer")} for ${mtName(e,c)}`;meta=[esc(c.name),due?`Due ${due}`:""];
  acts=[["Assign Reviewer",`mtAssignDlg(${pid},${mtJs(t.role)})`]]}
 else{const u=D.emps.find(x=>x.name===t.peer);
  label=`Approve ${u?mtName(u,c):esc(t.peer)} as a peer reviewer`;meta=[`Nominated by ${mtName(e,c)}`,esc(c.name)];
  acts=[["Reject",`cdPeerReject(${pid},${mtJs(t.peer)})`,"lb-btn lb-btn--tertiary lb-btn--xs task-row__reject"],["Approve",`cdPeerApprove(${pid},${mtJs(t.peer)})`]]}
 /* people tasks (missing reviewer, review to give) lead with the reviewee's gray avatar; the rest keep their icon tile */
 const lead=t.kind==="assign"||t.kind==="review"?av(e.name,40).replace('class="avatar"','class="avatar task-row__avatar" aria-hidden="true"'):`<span class="task-row__tile task-row__tile--${t.kind}" aria-hidden="true"><span class="task-row__icon icon-mask" style="--lb-icon:url(${MT_TILE[t.kind]})"></span></span>`;
 return `<div class="task-row">${lead}
  <div class="task-row__text"><div class="task-row__label">${label}</div><div class="task-row__meta">${meta.filter(Boolean).join(SEP)}</div></div>
  <div class="task-row__actions">${prog}${acts.map(a=>`<button type="button" class="${a[2]||"lb-btn lb-btn--secondary lb-btn--xs"}" onclick="${a[1]}"><span class="lb-btn__label">${a[0]}</span></button>`).join("")}</div></div>`}
/* My Tasks card: one list of every open task. Own function so the V2 "My Tasks" tab (layers/34-listing-v2.js) can render it on its own. */
/* filter (small segmented control) under the heading: All + one chip per task kind that has tasks (S.mtFilter; a filter with nothing left falls back to All) */
const MT_FILTERS=[["remind","Overdue"],["assign","Missing reviewer"],["nominee","Peer nominations"],["review","My reviews"]];
/* subheader over each category in the list (all categories, or the one picked by a chip) */
const MT_GROUPS=[["remind","Overdue reviews"],["assign","Missing reviewers"],["nominee","Peer nominations to approve"],["review","Reviews to give"]];
function mtFilterSet(k){S.mtFilter=k;render(true)}
/* each section shows its first MT_PAGE tasks; Show More / Show Less toggles the rest (S.mtMore = {kind:true}) */
const MT_PAGE=5;
function mtMoreToggle(k){S.mtMore={...(S.mtMore||{}),[k]:!(S.mtMore||{})[k]};render(true)}
/* l = subheader label; pass "" to drop the subheader (payroll admin: one task kind only) */
function mtGroup(T,k,l){const rows=T.filter(t=>t.kind===k),open=!!(S.mtMore||{})[k],extra=rows.length>MT_PAGE;
 const more=extra?`<button type="button" class="link-button tasks-card__more${open?" tasks-card__more--less":""}" aria-expanded="${open}" onclick="mtMoreToggle('${k}')">${open?"Show Less":`Show ${rows.length-MT_PAGE} More`}${ic(open?"caretup":"caretdown")}</button>`:"";
 return `<div class="tasks-card__group">${l?`<div class="tasks-card__subheader">${l}<span class="tasks-card__subcount">${rows.length}</span></div>`:""}${(open?rows:rows.slice(0,MT_PAGE)).map(mtRow).join("")}${more}</div>`}
function adminTasksCard(_legacy,T){
 T=T||mtTasks();const n=k=>T.filter(t=>t.kind===k).length;
 if(S.mtFilter&&S.mtFilter!=="all"&&!n(S.mtFilter))S.mtFilter="all";
 const f=S.mtFilter||"all";
 const shown=MT_GROUPS.filter(([k])=>(f==="all"||f===k)&&n(k)).map(([k,l])=>mtGroup(T,k,l));
 /* small segmented control (public/components/button-group, variant segmented · size sm) */
 const chips=T.length?`<div class="task-filter">${btnGroup([{id:"all",label:"All",count:T.length},...MT_FILTERS.filter(([k])=>n(k)).map(([k,l])=>({id:k,label:l,count:n(k)}))],{active:f,label:"Filter tasks",variant:"segmented",size:"sm",onSelect:k=>`mtFilterSet('${k}')`})}</div>`:"";
 return `<div class="card tasks-card"><div class="tasks-card__header"><h3>My Tasks</h3>${chips}</div>
  ${T.length?`<div class="tasks-card__list">${shown.join("")}</div>`:emptyState("You're all caught up","Reviews you owe and issues that need you will show up here.","",ES_TASKS_DONE)}</div>`}

/* ---- Dialogs (shared .dialog component: public/js/layers/36-review-write-editor.js exit dialog) ---- */
function mtDialog(id,icon,title,desc,body,actions,w=520){
 const ex=document.querySelector("#layer .mbg");if(ex)ex.remove();
 $("#layer").insertAdjacentHTML("beforeend",`<div class="mbg" onclick="if(event.target===this)closeModal()" onkeydown="if(event.key==='Escape')closeModal()"><div class="dialog task-dialog" style="width:${w}px" role="dialog" aria-modal="true" aria-labelledby="${id}T" aria-describedby="${id}D">
  <div class="dialog__backdrop" aria-hidden="true"><img src="/assets/dlg-pattern.svg" width="336" height="336" alt=""></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary dialog__close" aria-label="Close" onclick="closeModal()"><span class="lb-icon-btn__icon lb-icon-btn__icon--close" aria-hidden="true"></span></button>
  <div class="dialog__header"><span class="dialog__icon task-dialog__icon" aria-hidden="true">${ic(icon)}</span>
   <div class="dialog__title"><h2 id="${id}T">${title}</h2><p id="${id}D">${desc}</p></div></div>
  <div class="task-dialog__body">${body}</div>
  <div class="dialog__actions">${actions}</div></div></div>`)}

/* Assign reviewer: search people → pick from the dropdown → picks show as removable chips (one person for a manager role, any number otherwise) */
function mtAssignDlg(id,role){const p=PK(id),c=C(p.cid),e=E(p.eid);
 const r=(typeof cdRevs==="function"?cdRevs(c,p).find(x=>x.role===role):null)||{mgr:/manager/i.test(role)},one=!!r.mgr;
 const sug=(D.crews.find(x=>x.id===e.crew)||{}).fm,people=D.emps.filter(u=>u.id!==e.id).sort((a,b)=>(b.name===sug)-(a.name===sug)||(!!b.isMgr-!!a.isMgr)||a.name.localeCompare(b.name));
 window._asg={people,one,sel:[]};
 const body=`<div class="field assign-picker"><label class="field__label" for="mtAsgQ">${esc(role)}</label>
  <div class="assign-picker__box"><input class="input" id="mtAsgQ" type="search" placeholder="Search people" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="mtAsgMenu" oninput="mtAsgMenu()" onblur="mtAsgHide()">
   <div class="dropdown__menu dropdown__menu--two-line assign-menu" id="mtAsgMenu" hidden></div></div></div>
  <div class="assign-chips" id="mtAsgChips" aria-label="Selected reviewers"></div>`;
 cycleActionDialog({title:"Assign Reviewer",desc:`Pick the reviewers who will review <b>${esc(e.name)}</b> in ${esc(c.name)}. They're notified right away.`,body,confirm:"Assign",
  onOk:()=>mtAssign(id,role)});
 const ok=document.getElementById("cdlgOk");if(ok){ok.id="mtAsgOk";ok.disabled=true}
 const q=document.getElementById("mtAsgQ");if(q)q.focus()}
function mtAsgHide(){const m=document.getElementById("mtAsgMenu"),q=document.getElementById("mtAsgQ");if(m)m.hidden=true;if(q)q.setAttribute("aria-expanded","false")}
function mtAsgMenu(){const A=window._asg,m=document.getElementById("mtAsgMenu"),q=document.getElementById("mtAsgQ");if(!A||!m||!q)return;
 const t=q.value.trim().toLowerCase();if(!t){mtAsgHide();return}
 const list=A.people.filter(u=>!A.sel.includes(u.name)&&u.name.toLowerCase().startsWith(t));
 m.innerHTML=`<div class="dropdown__list" role="listbox">${list.length?list.map(u=>`<button type="button" class="dropdown__option" role="option" onmousedown="event.preventDefault()" onclick="mtAsgPick(${A.people.indexOf(u)})">${cdAv(u.name)}<span class="dropdown__text"><span class="dropdown__primary">${esc(u.name)}</span><span class="dropdown__secondary">${[u.code,u.title].filter(Boolean).map(esc).join(`<i class="am-dot"></i>`)}</span></span></button>`).join(""):`<div class="dropdown__empty">No people found</div>`}</div>`;
 m.hidden=false;q.setAttribute("aria-expanded","true");
 /* lives on the overlay, not inside the dialog, and is position:fixed: nothing in the dialog can clip or sit over it */
 const bg=document.querySelector("#layer .mbg");if(bg&&m.parentElement!==bg)bg.appendChild(m);
 mtAsgPlace()}
/* (re)positions the open dropdown under the search field. Runs on every search, whenever chips change the dialog's height
   (it is centred, so the field moves) and on resize; opens upward when there is more room above than below */
function mtAsgPlace(){const m=document.getElementById("mtAsgMenu"),q=document.getElementById("mtAsgQ");if(!m||!q||m.hidden)return;
 const l=m.firstElementChild,r=q.getBoundingClientRect(),want=Math.min(7*58+8,l?l.scrollHeight+8:96),below=innerHeight-r.bottom-6-16,above=r.top-6-16,up=below<want&&above>below,room=Math.max(96,up?above:below);
 m.style.cssText=`position:fixed;left:${r.left}px;width:${r.width}px;max-width:none;${up?`bottom:${innerHeight-r.top+6}px;top:auto`:`top:${r.bottom+6}px;bottom:auto`}`;
 if(l)l.style.maxHeight=Math.min(7*58+8,room)+"px"}
addEventListener("resize",()=>mtAsgPlace());
function mtAsgPick(i){const A=window._asg,u=A.people[i];if(!u)return;
 A.sel=A.one?[u.name]:[...A.sel,u.name];const q=document.getElementById("mtAsgQ");q.value="";mtAsgChips();
 mtAsgHide();q.focus()}
function mtAsgRemove(i){const A=window._asg;A.sel.splice(i,1);mtAsgChips();const m=document.getElementById("mtAsgMenu");if(m&&!m.hidden)mtAsgMenu()}
function mtAsgChips(){const A=window._asg,box=document.getElementById("mtAsgChips"),ok=document.getElementById("mtAsgOk");
 box.innerHTML=A.sel.map((n,i)=>`<span class="chip"><span class="chip__label">${esc(n)}</span><button type="button" class="chip__remove" aria-label="Remove ${esc(n)}" onclick="mtAsgRemove(${i})"><img src="/assets/icons/x-close-badge.svg" width="20" height="20" alt=""></button></span>`).join("");
 if(ok)ok.disabled=!A.sel.length;mtAsgPlace()}
function mtAssign(id,role){const names=[...(window._asg?window._asg.sel:[])];if(!names.length)return;
 const p=PK(id),c=C(p.cid),r=(typeof cdRevs==="function"?cdRevs(c,p).find(x=>x.role===role):null)||{mgr:/manager/i.test(role)};
 if(r.mgr){p.mgr={...(p.mgr||{}),by:names[0],st:"Not started"};p.noReviewer=false}
 else if(r.con)p.contrib=[...(p.contrib||[]),...names.map(n=>({by:n,st:"Not started"}))];
 else{p.extra=p.extra||{};p.extra[role]=[...(p.extra[role]||[]),...names.map(n=>({by:n,st:"Not started"}))]}
 log(p,`${role} assigned: ${names.join(", ")}`,"g");cycAuditLog(c,"revassigned",`${names.join(", ")} as ${role} reviewer for ${E(p.eid).name}`);closeModal();if(S.empOpen)S.empOpen.add(id);render(true);if(typeof cdRemRefreshProfile==="function")cdRemRefreshProfile();toast(`${names.join(", ")} assigned as ${role} reviewer for ${E(p.eid).name}.`)}

/* Remind (bulk, per cycle): one editable message for everyone with an overdue Self Review in the cycle.
   {First name} and {Due date} are filled in for each person when it's sent; SMS and/or email depending on what's on file */
function mtRemindPs(cid){return D.packets.filter(p=>p.cid===cid&&p.exc==="Overdue")}
function mtRemindText(cid){return `Hi {First name},\n\nYour Self Review for ${C(cid).name} was due on {Due date}. It only takes a few minutes and your manager is waiting on it to finish your review.\n\nOpen it from the link in this message or from the Lumber app.\n\nThanks,\n${ADMIN_ME}`}
function mtRemindDlg(cid){const ps=mtRemindPs(cid),n=ps.length;if(!n)return;
 const body=`<div class="field"><span class="field__label">Recipients (${n})</span><div class="remind-chips">${ps.map(p=>{const nm=E(p.eid).name;return `<span class="chip"><span class="chip__label">${esc(nm)}</span></span>`}).join("")}</div></div>
  <div class="field"><div class="field__label-row"><label class="field__label" for="mtRemMsg">Message</label><button type="button" class="link-button" onclick="const t=document.getElementById('mtRemMsg');t.value=mtRemindText('${cid}');t.focus();mtRemOk()">Reset</button></div>
  <textarea class="input input--textarea confirm-dialog__message" id="mtRemMsg" rows="9" oninput="mtRemOk()">${esc(mtRemindText(cid))}</textarea>
  <p class="field__hint">{First name} and {Due date} are filled in for each person. Edits apply to this reminder only.</p></div>`;
 cycleActionDialog({title:"Send Reminders",desc:`Their Self Reviews in ${esc(C(cid).name)} are overdue.`,body,confirm:`Send Reminder${n>1?"s":""}`,onOk:()=>mtRemind(cid)});
 const ok=document.getElementById("cdlgOk");if(ok)ok.id="mtRemOk";
 const t=document.getElementById("mtRemMsg");if(t){t.focus();t.setSelectionRange(0,0);t.scrollTop=0}}
function mtRemOk(){const b=document.getElementById("mtRemOk"),t=document.getElementById("mtRemMsg");if(b&&t)b.disabled=!t.value.trim()}
function mtRemind(cid){const t=document.getElementById("mtRemMsg");if(!t||!t.value.trim())return;const ps=mtRemindPs(cid),msg=t.value.trim();
 ps.forEach(p=>{const e=E(p.eid);p.remindedAt="today";log(p,"Reminder sent: “"+msg.replace(/\{First name\}/g,e.name.split(" ")[0]).replace(/\{Due date\}/g,mtDue(p.due)).split("\n")[0]+"…”")});
 closeModal();render(true);toast(`Reminder sent to ${nm(ps)}.`)}
V.home=()=>{
 const live=D.cycles.filter(c=>["Active","Paused"].includes(c.status)),done=D.cycles.filter(c=>c.status==="Closed"),att=attention();
 const myCard=adminTasksCard(att);
 /* Cycle row: type tile · name · type • period • reviewee role · progress (or acknowledged %) · chevron */
 const cycMeta=c=>{if(typeof clReviewee!=="function")return esc(c.period||"");   // layer 12 helpers aren't loaded yet during the load-time renders
 const rr=clReviewee(c);return [clType(c),clPeriod(c)!=="—"?clPeriod(c):/^Rolling/i.test(c.period||"")?"Rolling":"",rr!=="—"?rr:""].filter(x=>x&&x!=="—").map(esc).join(SEP)};
 const cycRow=(c,right)=>`<button type="button" class="hrow" onclick="nav('cycle',{cid:'${c.id}',tab:'overview'})">${(typeof cdTypeTile==="function"?cdTypeTile(c):"").replace('class="cd-tile ','class="cd-tile sm ')}<div class="grow"><div class="hrow-t">${esc(c.name)}${c.status==="Paused"?' <span class="pill a">Paused</span>':""}</div><div class="dim sm hrow-m">${cycMeta(c)}</div></div><div class="hrow-r">${right}${CHEV}</div></button>`;
 const bar=(v,l)=>`<div class="row" style="flex-wrap:nowrap;gap:8px" title="${l}"><div class="bar b" style="width:64px"><span style="width:${v}%"></span></div><span class="sm tab-num">${v}%</span></div>`;
 const liveTbl=live.length?`<div class="hlist">${live.map(c=>{const cur=cycDue(c);return cycRow(c,bar(cur?pct(cur.d,cur.t):0,"Current stage progress"))}).join("")}</div>`
  :emptyState("No active cycles","Launch a review cycle to start collecting reviews from your crews and office.",`<button type="button" class="btn s" onclick="startCycle()">${ic("plus")} New Review Cycle</button>`);
 const doneTbl=done.length?`<div class="hlist">${done.map(c=>{const ps=D.packets.filter(p=>p.cid===c.id&&p.exc!=="Removed"),ack=ps.filter(p=>/Acknowledged|Closed/.test(p.st)).length;return cycRow(c,bar(pct(ack,ps.length),"Acknowledged"))}).join("")}</div>`
  :emptyState("No closed cycles yet","Results appear here after a cycle closes.");
 const cv=S.homeCyc==="Closed"?"Closed":"Active";
 const cycCard=`<div class="card"><div class="hd"><div class="row" style="gap:24px;flex-wrap:nowrap"><h3>Cycles</h3>
  ${btnGroup([{id:"Active",label:"Active",count:live.length},{id:"Closed",label:"Closed",count:done.length}],{active:cv,label:"Show cycles",onSelect:k=>`S.homeCyc='${k}';render()`})}</div>
  ${(cv==="Active"?live:done).length?viewAll(`nav('cycles',{cycTab:'${cv==="Closed"&&listpageV2()?"Archive":cv}'})`):""}</div>
  ${cv==="Active"?liveTbl:doneTbl}</div>`;
 /* last used = latest start date among the cycles that use the questionnaire */
 const lastUsed=t=>(t.used||[]).map(id=>C(id)).filter(Boolean).map(c=>cycDates(c)[0]).filter(Boolean).sort().pop()||"";
 const tpls=D.templates.filter(t=>!["Archived","Starter"].includes(t.status)).sort((x,y)=>lastUsed(y).localeCompare(lastUsed(x))||(Date.parse(y.upd)||0)-(Date.parse(x.upd)||0)).slice(0,5);
 const tplCard=`<div class="card"><div class="hd"><h3>Recent Questionnaires</h3>${tpls.length?viewAll("nav('templates')"):""}</div>
  ${tpls.length?`<div class="hlist">${tpls.map(t=>{const lu=lastUsed(t);return `<button type="button" class="hrow" onclick="openBuilder('${t.id}','')"><div class="grow"><div class="hrow-t">${esc(t.name)}</div><div class="dim sm hrow-m">${esc(t.type)}${SEP}${t.q} question${t.q===1?"":"s"}${SEP}${lu?`Last used ${isoMDY(lu)}`:"Not used yet"}</div></div><div class="hrow-r">${CHEV}</div></button>`}).join("")}</div>`
  :emptyState("No questionnaires yet","Create a questionnaire to use in your review cycles.",`<button type="button" class="btn s" onclick="newTemplate()">${ic("tpl")} Add Questionnaire</button>`)}</div>`;
 return `<div class="ph"><div><h1>Performance</h1></div>${newCycleSplit()}</div>
 <div class="dgrid ov">${adminStats(live,att)}<div class="dcol g7">${myCard}</div><div class="dcol g5">${cycCard}${tplCard}</div></div>`};
const _vw17=V.write;V.write=()=>{const h=_vw17();return S.role==='admin'?h.replace(`<a onclick="nav('myreviews')">My Reviews</a>`,`<a onclick="nav('home')">Performance</a>`):h};
render();
