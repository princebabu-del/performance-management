/* ===== Review cycle detail page, laid out like the LMS course detail (Figma LMS 1:17316).
   Sub header (← Review Cycles) · header (name, metadata strip, kebab + Assign) · tabs (Overview · Participants · Outlier check · Audit Log)
   · Overview tab: Reviewer Summary + Rating Summary cards, then the cycle's settings cards — Cycle Details, Participants,
     Evaluation & Scoring, Review Guidance (cycSettings, 15-cycle-settings-kv.js).
   · Participants tab: the Employees card (heading + toolbar, sortable table, pagination) on a white page.
   Same data as before, only rearranged. ===== */
/* "Oct 1" / "Nov 15, 2026" → MM/DD/YYYY; dates without a year take the cycle's start year (or the next year when they fall before the start month) */
function cdMDY(str,c){if(!str)return"";if(/^\d{2}\/\d{2}\/\d{4}$/.test(str))return str;const s=(cycDates(c)[0]||"2026-01-01"),y0=+s.slice(0,4),m0=+s.slice(5,7);
 let t=Date.parse(/\d{4}/.test(str)?str:`${str}, ${y0}`);if(isNaN(t))return str;let d=new Date(t);
 if(!/\d{4}/.test(str)&&d.getMonth()+1<m0)d=new Date(Date.parse(`${str}, ${y0+1}`));
 return `${String(d.getMonth()+1).padStart(2,"0")}/${String(d.getDate()).padStart(2,"0")}/${d.getFullYear()}`}
/* V2: a gray link button (← Back to Review Cycles, secondary text color) at the top of the header instead of the V1 "Back to Review Cycles" bar.
   perfV2 lives in layer 34 (loaded later), so check it exists — a refresh can render this page before that layer loads */
function cdBackV2(){return typeof perfV2==="function"&&perfV2()}
const cdKV=(k,v)=>`<div class="cd-m"><span class="cd-mk">${k}</span><span class="cd-mv">${v}</span></div>`;
const cdStrip=items=>`<div class="cd-meta">${items.join('<span class="cd-div" aria-hidden="true"></span>')}</div>`;
/* ISO → "Sep 15, 2026" */
const cdMMM=iso=>iso?new Date(iso+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"2-digit",year:"numeric"}):"";
/* review-type icon tile (56×56) before the cycle name — Phosphor icons (regular), one color per type;
   line:true = 24px stroked icon (New Hire keeps its original user-check) */
const CD_TYPE_TILE={
 "General Review":{k:"general",svg:'<path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Zm-38.34-85.66a8,8,0,0,1,0,11.32l-48,48a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L116,164.69l42.34-42.35A8,8,0,0,1,169.66,122.34Z"/>'},
 "New Hire Review":{k:"probation",line:true,svg:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>'},
 "Project Completion Review":{k:"project",svg:'<path d="M216,56H176V48a24,24,0,0,0-24-24H104A24,24,0,0,0,80,48v8H40A16,16,0,0,0,24,72V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V72A16,16,0,0,0,216,56ZM96,48a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96ZM216,72v41.61A184,184,0,0,1,128,136a184.07,184.07,0,0,1-88-22.38V72Zm0,128H40V131.64A200.19,200.19,0,0,0,128,152a200.25,200.25,0,0,0,88-20.37V200ZM104,112a8,8,0,0,1,8-8h32a8,8,0,0,1,0,16H112A8,8,0,0,1,104,112Z"/>'},};
const cdTypeTile=c=>{const t=clType(c),d=CD_TYPE_TILE[t]||CD_TYPE_TILE["General Review"];
 return `<span class="cd-tile cd-tile--${d.k}" role="img" aria-label="${esc(t)}" title="${esc(t)}">${d.line?`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">`:`<svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="currentColor" aria-hidden="true">`}${d.svg}</svg></span>`};
const cdAv=n=>`<span class="cd-av" aria-hidden="true">${avInner(n)}</span>`;
/* header kebab: the existing More menu behind a 44px icon button */
/* Reopen lives in the ⋮ menu (cycMenuItems), not as a header button */
/* aria-expanded marks the open menu, so the button keeps its focus ring while the menu is showing */
const cycKebab=c=>cycleMenu(c,true).replace('class="btn "',`class="cd-iconbtn " aria-haspopup="menu" aria-expanded="${S.menu==="cm"+c.id+"b"}"`).replace(/>More (<svg[\s\S]*?<\/svg>)<\/button>/,`>${ic("kebab")}</button>`);
/* old tab keys still used by links elsewhere: settings → overview, employee-list shortcuts → people */
/* Overview = summary cards + settings cards; Participants = the Employees table. Old keys: settings / about → overview, employee-list shortcuts → participants */
const CD_TAB_ALIAS={settings:"overview",about:"overview",people:"participants",reviewees:"participants",reviewers:"participants"};
V.cycle=()=>{
 const c=C(S.cid);if(!c)return V.cycles();clStamp(c);
 S.tab=CD_TAB_ALIAS[S.tab]||S.tab;
 const ps=D.packets.filter(p=>p.cid===c.id),live=ps.filter(p=>p.exc!=="Removed");
 const calN=ps.filter(p=>p.st==="In calibration"||p.st==="Manager submitted").length;
 const tabs=[["overview","Overview"],["participants","Participants",live.length]];   // Participants badge = employees in the cycle (removed ones not counted)if(c.calib&&typeof FEATURES!=="undefined"&&FEATURES.outlier)tabs.push(["calibration","Outlier check",calN||""]);   // hidden for now: Scenarios › Features › Outlier check (off by default)if(typeof FEATURES!=="undefined"&&FEATURES.audit)tabs.push(["audit","Audit Log"]);   // hidden for now: Scenarios › Features › Audit Log (off by default)
 const series=cycSeries(c);if(series.length)tabs.push(["linked","Linked Cycles",series.length]);   // recurring cycles only: every occurrence of this cycle, past and upcoming
 if(!tabs.some(t=>t[0]===S.tab))S.tab="overview";
 const attn=live.filter(needsAttn),per=clPeriod(c);
 const rep=clRepeats(c);
 /* header: name + status badge, then one secondary line (reviewee • cycle type • period / schedule • created by and on) */
 const rv=clReviewee(c),sub=[rv==="—"?"":rv,clType(c),clType(c)!=="General Review"?clProbSched(c):per==="—"?c.period:per,`Created by ${c.createdBy} on ${isoMDY(c.createdISO)}`].filter(Boolean);
 const canAssign=!["Closed","Archived","Draft"].includes(c.status)&&!c.reopened;
 const body=S.tab==="participants"?cdParticipants(c,ps,attn):S.tab==="calibration"?cycCalibration(c,ps):S.tab==="audit"?cycAudit(c):S.tab==="linked"?cdLinked(c,series):cdOverview(c,ps,attn);
 const acts=`${c.status==="Paused"?`<button type="button" class="cd-btn" onclick="cycResume('${c.id}')">Resume</button>`:""}${cycKebab(c)}${canAssign?`<button type="button" class="cd-btn p" onclick="assignCycle('${c.id}')">${ic("useradd")} Assign</button>`:""}`;
 return `<div class="cd">
${cdBackV2()?"":`<div class="cd-sub"><button type="button" class="cd-back" onclick="nav('cycles')"><img src="/assets/arrow-left-24.svg" width="24" height="24" alt="">Back</button></div>`}
 <div class="cd-head">
  ${cdBackV2()?`<button type="button" class="lb-btn lb-btn--link-gray lb-btn--sm cd-head__back" aria-label="Back to Review Cycles" onclick="nav('cycles')"><span class="lb-btn__icon lb-btn__icon--arrow-left" aria-hidden="true"></span><span class="lb-btn__label">Back</span></button>`:""}
  <div class="cd-top">
   <div class="cd-info cd-info--tile">${cdTypeTile(c)}<div class="cd-title"><div class="cd-name"><h1>${esc(c.name)}</h1>${c.status==="Paused"?pill("Paused"):cycPill(c)}</div>
    <p class="cd-desc">${sub.map(esc).join('<span class="cd-dot" aria-hidden="true"> · </span>')}</p></div></div>
   <div class="cd-acts">${acts}</div>
  </div>
  <div class="cd-tabwrap">
  <div class="cd-stuck"><button type="button" class="lb-icon-btn lb-icon-btn--tertiary" aria-label="Back to Review Cycles" onclick="nav('cycles')"><span class="lb-icon-btn__icon lb-icon-btn__icon--arrow-left" aria-hidden="true"></span></button><span class="cd-stuck__name">${esc(c.name)}</span>${cycPill(c)}</div>
  ${tabBar(tabs.map(t=>({id:t[0],label:t[1],count:t[2]===""?undefined:t[2]})),{active:S.tab,label:"Cycle sections",cls:"cd-tabs",onSelect:id=>`nav('cycle',{cid:'${c.id}',tab:'${id}',quick:'All'})`})}</div>
 </div>
 <div class="cd-body">${body}</div></div>`};
/* stage progress as stat cards */
const cdStats=c=>`<div class="cd-stats">${stageCounts(c).map(s=>`<div class="cd-stat ${s.st||""}"><div class="cd-stat-k">${s.st==="done"?"✓ ":""}${esc(s.n)}${s.st==="cur"?'<span class="cd-now">Current</span>':""}</div>
 <div class="cd-stat-v">${s.t?`${s.d}<span>/${s.t}</span>`:"—"}</div><div class="cd-stat-d">${cdMDY(s.s,c)} – ${cdMDY(s.e,c)}</div></div>`).join("")}</div>`;
/* sortable header, same markup as the Review Cycles table (lsTh in app.js): the whole cell is the button, and the arrow
   (down = A–Z, up = Z–A) only shows once this column is sorted */
/* Questionnaire sorts by the number shown in the group row: distinct questionnaires across that employee's reviewers (none → last) */
EMP_SORT.Questionnaire=p=>{const c=C(p.cid),n=c?new Set(cdRevs(c,p).map(r=>r.tpl).filter(Boolean)).size:0;return n||null};
function cdSortTh(k,label){const s=S.empSort,on=s&&s.k===k,dir=on?(s.dir>0?"ascending":"descending"):"none";
 return `<th class="ls-th" aria-sort="${dir}"><button type="button" class="th-sort ls-sort" data-k="${k}" onclick="empSort('${k}')">${label}${on?`<svg class="ls-sort-i ph" viewBox="0 0 256 256" aria-hidden="true">${LS_ARROW[s.dir>0?"1":"-1"]}</svg>`:""}</button></th>`}
/* Employees table: one collapsible group per reviewee. The group row is the reviewee (chevron · attention dot · avatar · name)
   with the review's overall due date, status and next step; expanding it shows one row per reviewer, in the cycle's reviewer order
   (Settings › Reviewers): role · reviewer · due · that reviewer's status · remind. Needs-attention states are yellow. */
const CD_ATTN=new Set(["Pending approval","No reviewer","Disputed","Recalled","Reopened","Abandoned"]);
const CD_REV_DONE=new Set(["Submitted","Approved","Shared","Acknowledged","Closed","Manager submitted"]);
/* Submitted is green here (done for that reviewer), like Completed */
/* status badge: label title-cased ("In Progress", "Not Started", "Pending Approval"); the color still comes from the stored status */
const cdPill=s=>`<span class="pill ${CD_ATTN.has(s)?"a":s==="Completed"||s==="Submitted"?"g":PILL[s]||"n"}"><i></i>${esc(String(s==="No reviewer"?"Missing reviewer":s||"").replace(/\b\w/g,m=>m.toUpperCase()))}</span>`;
S.empOpen=S.empOpen||new Set();
/* Reminder cooldown: once a reviewer is reminded about a review, they can't be reminded about it again for 10 days.
   p.rem = {reviewer key: ISO date reminded}; the key is the reviewer's name, or "__self" for the reviewee's Self Review.
   While it runs, Remind is disabled with a tooltip saying when it opens again. */
function CD_REM_DAYS(){return 10}
function cdISOAdd(iso,n){const d=new Date(iso+"T00:00:00");d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`}
function cdRemMark(p,key){if(!p||!key)return;(p.rem=p.rem||{})[key]=toISO(TODAY)}
/* → ISO date the cooldown ends, or "" when Remind is available */
function cdRemUntil(p,key){const at=p&&p.rem&&p.rem[key];if(!at)return"";const end=cdISOAdd(at,CD_REM_DAYS());return toISO(TODAY)<end?end:""}
function cdRemTip(p,key){const end=cdRemUntil(p,key);return end?`Reminded on ${isoMDY(p.rem[key])}. You can remind again on ${isoMDY(end)}.`:""}
function cdRemind(id,name){const p=D.packets.find(x=>x.id===id);if(p&&cdRemUntil(p,name)){toast(cdRemTip(p,name));return}
 if(p){log(p,"Reminder sent to "+name);cdRemMark(p,name)}toast(`Reminder sent to ${name}.`);render(true);cdRemRefreshProfile()}
/* Self Review / manager reminders go through actRemind (app.js): mark the cooldown, and skip anyone still cooling down */
if(!window._cdActRemind){window._cdActRemind=actRemind;
 actRemind=function(ids,who="self"){const key=p=>who==="mgr"?p.mgr.by:who==="self"?"__self":"";
  const ps=ids2p(ids),ok=ps.filter(p=>!key(p)||!cdRemUntil(p,key(p)));
  if(!ok.length){toast(ps.length===1?cdRemTip(ps[0],key(ps[0])):"Everyone selected was reminded in the last 10 days.");return}
  ok.forEach(p=>cdRemMark(p,key(p)));window._cdActRemind(ok.map(p=>p.id),who);cdRemRefreshProfile()}}
/* the employee profile panel lives in #layer (render() doesn't redraw it): redraw it so its Remind button shows the cooldown */
function cdRemRefreshProfile(){if(typeof openProfile==="function"&&document.querySelector("#layer .ep")&&S.prE!=null){const m=document.querySelector("#layer .ep-main"),y=m?m.scrollTop:0;openProfile(S.prE,S.prTab);const m2=document.querySelector("#layer .ep-main");if(m2)m2.scrollTop=y}}
function cdEmpToggle(id){S.empOpen.has(id)?S.empOpen.delete(id):S.empOpen.add(id);render()}
function cdRevs(c,p){const x=csRx(c),rev=x.revs||[],mgrRole=rev.find(r=>/Manager/.test(r))||"Manager",conRole=rev.find(r=>r!==mgrRole)||"Contributor",out=[],skip=p.skip||[];
 rxKeys(x).forEach(k=>{
  const tpl=(rxRow(x,k)||{}).tpl||"",n=out.length,miss=()=>{if(!skip.includes(k))out.push({role:k,by:"",st:"No reviewer",missing:true})};
  if(k==="Self"){if(p.self)out.push({role:"Reviewee",by:E(p.eid).name,st:p.self.st})}
  else if(k==="Peers")(p.peers||[]).forEach(r=>out.push(cdPeerPending(x,r)?{role:"Peer",by:r.by||r.name,st:"Pending approval",pending:true}:{role:"Peer",by:r.by||r.name,st:r.st||"Not started"}));
  else if(k===mgrRole){if(p.noReviewer||!(p.mgr&&p.mgr.by))miss();else out.push({role:k,by:p.mgr.by,st:p.mgr.st})}
  else{const L=k===conRole?(p.contrib||[]):((p.extra||{})[k]||[]);L.forEach(r=>out.push({role:k,by:r.by,st:r.st}));if(!L.length)miss()}
  out.slice(n).forEach(r=>{r.tpl=tpl;r.mgr=k===mgrRole;r.con=k===conRole})});
 out.forEach(r=>{const d=(p.revDue||{})[r.role+"|"+r.by];if(d)r.due=d});   /* a reopened review has its own due date */
 /* the reviewee's own (self) review is always the first row */
 return [...out.filter(r=>r.role==="Reviewee"),...out.filter(r=>r.role!=="Reviewee")]}
/* V2 peer nominations: a nominated peer waits for approval (unless the cycle auto-approves nominations); only approved peers can review.
   Approve → the peer gets the review (Not started). Reject → the nomination is dropped (undo from the toast). */
const cdPeerPending=(x,r)=>typeof perfV2==="function"&&perfV2()&&!x.peerAuto&&r.ap==="pending";
function cdPeerEntry(p,name){return (p.peers||[]).find(x=>(x.by||x.name)===name)}
function cdPeerApprove(id,name){const p=PK(id),r=cdPeerEntry(p,name);if(!r)return;delete r.ap;r.st="Not started";log(p,`${name} approved as peer reviewer`,"g");render(true);toast(`${name} approved. They can now review ${E(p.eid).name}.`)}
/* Reject drops the nomination right away (rejected nominations aren't kept, so no reason is recorded). Scenarios › Features › Reject reason (off, locked)
   turns on the shared confirm dialog with a required Reason first */
function cdPeerReject(id,name,after){const p=PK(id);if(!p||!cdPeerEntry(p,name))return;
 const run=r=>{const i=(p.peers||[]).findIndex(x=>(x.by||x.name)===name);if(i<0)return;
  const n=p.peers[i];p.peers.splice(i,1);log(p,`${name}'s nomination rejected${r?` · Reason: ${r}`:""}`,"r");render(true);if(after)after();
  toast(`${name}'s nomination rejected.`,()=>{p.peers.splice(i,0,n);log(p,"Nomination rejection undone","g");render(true);if(after)after()})};
 if(!(window.FEATURES&&FEATURES.rejectReason))return run("");
 cycleActionDialog({title:"Reject Nomination?",desc:`<b>${esc(name)}</b> was nominated to review <b>${esc(E(p.eid).name)}</b>. Rejecting drops the nomination.`,
  danger:true,confirm:"Reject",reason:true,onOk:r=>{closeModal();run(r)}})}
function cdKebab(id,label,items){return `<div class="kebab"><button type="button" class="lb-icon-btn lb-icon-btn--tertiary" aria-label="${esc(label)}" aria-haspopup="menu" aria-expanded="${S.menu===id}" onclick="toggleMenu('${id}',event)">${ic("kebab")}</button>${S.menu===id?`<div class="action-menu cd-kb-menu" role="menu">${items.map(i=>i[4]?`<button type="button" role="menuitem" class="action-menu__item action-menu__item--disabled" aria-disabled="true" data-tip="${esc(i[4])}" data-tip-pos="top" onclick="event.stopPropagation()">${ic(i[0],"action-menu__icon")}${esc(i[1])}</button>`:`<button type="button" role="menuitem" class="action-menu__item${i[3]?" action-menu__item--danger":""}" onclick="S.menu=null;${i[2].replace(/"/g,"&quot;")}">${ic(i[0],"action-menu__icon")}${esc(i[1])}</button>`).join("")}</div>`:""}</div>`}
/* reviewers still owing a review (have a person, not done) */
const cdOpenRevs=(c,p)=>cdRevs(c,p).filter(r=>r.by&&!CD_REV_DONE.has(r.st));
/* cooldown key of a reviewer (see p.rem above) · who can be reminded now: open reviews, not in cooldown, never in a closed / cancelled cycle */
function cdRevKey(r){return r.role==="Reviewee"?"__self":r.by}
function cdNoRemind(c){return c.status==="Closed"||c.status==="Scheduled"}   // closed / cancelled cycles are over, scheduled ones have not started: nothing to remind
/* kebab "Send Reminder" items: shown for every open review; while cooling down it is disabled and its tooltip explains the limit (item[4]) */
function cdRemCoolTip(end){return `Reminders can be sent once every ${CD_REM_DAYS()} days so reviewers aren't flooded. You can remind again on ${isoMDY(end)}.`}
function cdRemAllItem(c,p){if(cdNoRemind(c))return[];const open=cdOpenRevs(c,p);if(!open.length)return[];
 if(cdRemindable(c,p).length)return[["bell","Send Reminder for All",`cdRemindAll('${c.id}',${p.id})`]];
 const end=open.map(r=>cdRemUntil(p,cdRevKey(r))).filter(Boolean).sort()[0];return[["bell","Send Reminder for All","",0,cdRemCoolTip(end)]]}
function cdRemindable(c,p){return cdNoRemind(c)?[]:cdOpenRevs(c,p).filter(r=>!cdRemUntil(p,cdRevKey(r)))}
function cdRemMarkCycle(cid){const c=C(cid);D.packets.filter(p=>p.cid===cid&&p.exc!=="Removed").forEach(p=>cdOpenRevs(c,p).forEach(r=>cdRemMark(p,cdRevKey(r))))}   // cycle-wide "Send Reminders" starts the cooldown for everyone it reached
function cdRemindAll(cid,id){const p=PK(id),c=C(cid),R=cdRemindable(c,p);if(!R.length){toast(cdOpenRevs(c,p).length?"Everyone was reminded in the last 10 days.":"Everyone has already submitted.");return}
 R.forEach(r=>cdRemMark(p,cdRevKey(r)));log(p,"Reminder sent to "+R.map(r=>r.by).join(", "));toast(`Reminder sent to ${R.length} reviewer${R.length>1?"s":""}.`);render(true)}
/* remove one reviewer from a reviewee's review: their weight is shared by the others; undo from the toast */
function cdRevRemove(id,role,name){const p=PK(id),self=role==="Reviewee";
 reasonModal({title:`Remove ${name} as ${role==="Reviewee"?"self-evaluator":role}`,desc:`${E(p.eid).name}'s review continues without this reviewer. Feedback already submitted is kept.`,confirm:"Remove",danger:true,
  onOk:r=>{const snap=JSON.stringify({self:p.self,mgr:p.mgr,contrib:p.contrib,peers:p.peers,noReviewer:p.noReviewer,extra:p.extra||{},removedRevs:p.removedRevs||[]}),tpl=(cdRevs(C(p.cid),p).find(x=>x.role===role&&x.by===name)||{}).tpl||"";let kind,entry;
   if(self){kind="self";entry=p.self;p.self=null}
   else if(p.mgr&&p.mgr.by===name){kind="mgr";entry=p.mgr;p.mgr={...p.mgr,by:""};p.noReviewer=true}
   else{const pick=(L,f)=>(L||[]).find(f);
    entry=pick(p.contrib,x=>x.by===name);if(entry)kind="contrib";else{entry=pick(p.peers,x=>(x.by||x.name)===name);if(entry)kind="peers";else if(p.extra&&p.extra[role]){entry=pick(p.extra[role],x=>x.by===name);kind="extra"}}
    p.contrib=(p.contrib||[]).filter(x=>x.by!==name);p.peers=(p.peers||[]).filter(x=>(x.by||x.name)!==name);if(p.extra&&p.extra[role])p.extra[role]=p.extra[role].filter(x=>x.by!==name)}
   p.removedRevs=[...(p.removedRevs||[]),{role,by:name,tpl,kind,entry,nr:false}];
   log(p,`${name} removed as reviewer · Reason: ${r}`,"r");render(true);
   toast(`${name} removed from ${E(p.eid).name}'s review.`,()=>{Object.assign(p,JSON.parse(snap));log(p,"Reviewer removal undone","g");render(true)})}})}
/* Reopened cycle: reopen submitted reviews per reviewee (all their submitted reviews) or per reviewer. The reviewer's row goes back to "Reopened" (open for editing again) and they're notified. */
const cdReopenedCyc=c=>!!c&&!!c.reopened&&c.status==="Active";
function cdRevEntry(p,role,name){if(role==="Reviewee")return p.self;if(p.mgr&&p.mgr.by===name&&role!=="Peer")return p.mgr;
 const f=L=>(L||[]).find(x=>(x.by||x.name)===name);return f(p.contrib)||f(p.peers)||f(p.extra&&p.extra[role])||null}
/* View Review: opens the read-only form drawer (37-cycle-form-preview.js) for one submitted review; function declaration so it is hoisted */
/* Reopened review: until the new one is submitted, clicking the row shows the last submitted review (its saved answers); once resubmitted it shows the new one */
function cdReopenedView(r){return r.st==="Reopened"&&!!r.by&&!r.missing&&!r.pending}
function cdViewJs(p,r){const q=v=>esc(v||"").replace(/'/g,"\\'");return `wzPvView(${p.id},'${r.role==="Reviewee"?"self":r.mgr?"mgr":"c"}','${q(r.by)}','${q(r.tpl)}','${q(r.role)}')`}
/* Rating column (Participants): only for rated cycles. Reviewee row = the final rating once every review is submitted, else "—" (not final yet); each review row = that review's rating */
function cdRated(c){return clRating(c)!=="No rating"}
function cdRateTh(c){return cdRated(c)?cdSortTh("Rating","Rating"):""}   /* sortable ls-th, like the other headers (divider + resize handle) */
EMP_SORT.Rating=p=>{const c=C(p.cid);return c&&cdRated(c)?cdRateAll(c,p)||null:null};
function cdRateAll(c,p){const R=cdRevs(c,p);if(!R.length||!R.every(r=>r.by&&!r.missing&&!r.pending&&CD_REV_DONE.has(r.st)))return 0;return csPkScore(c,p)}
function cdRateTd(c,p,r){if(!cdRated(c))return "";if(c.status==="Scheduled")return '<td class="cd-rate-c"></td>';   /* not started yet: empty cell */const v=r?(r.by&&CD_REV_DONE.has(r.st)&&!r.missing&&!r.pending?(wzPvScore(p,r.role==="Reviewee"?"self":r.mgr?"mgr":"c",r.by,r.tpl)||{}).r:0):cdRateAll(c,p);
 return `<td class="cd-rate-c">${v>=1?cdScoreText(v):'<span class="dim">—</span>'}</td>`}
/* "Submitted" date shown after the badge: the review's own subOn (MM/DD/YYYY) if it has one, else a stable demo date 1–4 days before its due date, never after today */
function cdSubDate(c,p,r){if(r.subOn)return cdMDY(r.subOn,c);
 const due=cdMDYiso(cdRevDue(c,p,r)),base=due||cycDates(c)[0]||toISO(TODAY),h=[...String(r.by||"")+r.role].reduce((n,ch)=>n+ch.charCodeAt(0),p.id);
 const d=new Date(base+"T00:00:00");d.setDate(d.getDate()-1-h%4);let iso=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;const t=toISO(TODAY);if(iso>t)iso=t;
 return `${iso.slice(5,7)}/${iso.slice(8)}/${iso.slice(0,4)}`}
function cdDoneRevs(c,p){return cdRevs(c,p).filter(r=>r.by&&!r.missing&&!r.pending&&CD_REV_DONE.has(r.st))}
/* due date for a reopened review: only "N days after assignment" applies here (assignment = the reopen). Default = the reviewer's setting from the cycle (when it counts from assignment), else 7. */
function cdReopenN(c,r){const x=csRx(c),k=r.role==="Reviewee"?"Self":r.role==="Peer"?"Peers":r.role,o=(x.rows||{})[k]||{};return o.dueRef==="assign"&&+o.dueN>=1?+o.dueN:7}
function cdReopenISO(n){const d=new Date(toISO(TODAY)+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
/* Reopen dialog "Due date" block: one row per reviewer role in the reopened reviews, each "N days after assignment" (the only rule that applies: the cycle's start / end rules can't, the cycle is already underway) */
const cdReopenRoleLbl=role=>role==="Reviewee"?"Self":role;
function cdReopenRoles(list){return [...new Set(list.map(([p,r])=>r.role))]}
function cdReopenDuePv(el){const pv=el.closest(".rvdue__row").querySelector(".rvdue__pv");let v=parseInt(el.value,10);if(!isNaN(v)&&v<1){v=1;el.value="1"}pv.textContent=isNaN(v)?"Enter the number of days.":isoMDY(cdReopenISO(v))}
function cdReopenDueRows(list){return `<div class="rvdue"><div class="fl">Due date</div>${cdReopenRoles(list).map(role=>{const n0=cdReopenN(C(list[0][0].cid),list.find(x=>x[1].role===role)[1]);
  return `<div class="rvdue__row" data-role="${esc(role)}"><span class="rvdue__role">${esc(cdReopenRoleLbl(role))}</span><div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap">${fcNumIn("rvDue"+cdReopenRoles(list).indexOf(role),n0,false,esc(cdReopenRoleLbl(role))+" due in days","cdReopenDuePv(this)",365)}<span>days after assignment</span></div><span class="dim sm rvdue__pv">${isoMDY(cdReopenISO(n0))}</span></div>`}).join("")}</div>`}
function cdReopenGo(list,reason,ns){const snap=list.map(([p,r,e])=>[p,r,e,e.st,(p.revDue||{})[r.role+"|"+r.by]]);
 list.forEach(([p,r,e])=>{const days=(ns||{})[r.role]||cdReopenN(C(p.cid),r);e.st="Reopened";cdRemMark(p,cdRevKey(r));(p.revDue=p.revDue||{})[r.role+"|"+r.by]=isoMDY(cdReopenISO(days));log(p,`${r.by} (${r.role}) review reopened, due ${isoMDY(cdReopenISO(days))} · Reason: ${reason}`,"a")});render(true);
 return snap}
function cdReopenAsk(list,title,desc){if(!list.length){toast("No submitted reviews to reopen.");return}
 reasonModal({title,desc,placeholder:"Enter reason",after:cdReopenDueRows(list),confirm:"Reopen Review",onOk:r=>{const ns={};
  for(const row of document.querySelectorAll(".rvdue__row")){const el=row.querySelector("input[type=number]"),n=parseInt(el.value,10);if(isNaN(n)||n<1){cdReopenDuePv(el);el.focus();return}ns[row.dataset.role]=n}
  const snap=cdReopenGo(list,r,ns);closeModal();
  snackbar({title:list.length===1?"Review reopened":"Reviews reopened",text:list.length===1?`${list[0][1].by}'s review reopened. They were notified.`:`${list.length} reviews reopened. Reviewers were notified.`})}})}
function cdReopenRev(id,role,name){const p=PK(id),c=C(p.cid),r=cdRevs(c,p).find(x=>x.role===role&&x.by===name),e=cdRevEntry(p,role,name);if(!r||!e)return;
 cdReopenAsk([[p,r,e]],`Reopen ${name}'s review`,`${name} can edit and resubmit their ${role==="Reviewee"?"Self Review":"review"} of ${E(p.eid).name}. They're notified when it's reopened.`)}
function cdReopenMany(ids){const list=[];ids2p(ids).forEach(p=>{if(p.exc==="Removed")return;cdDoneRevs(C(p.cid),p).forEach(r=>{const e=cdRevEntry(p,r.role,r.by);if(e)list.push([p,r,e])})});
 cdReopenAsk(list,ids.length===1?`Reopen ${E(PK(ids[0]).eid).name}'s reviews`:`Reopen reviews for ${ids.length} reviewees`,`All submitted reviews for ${ids.length===1?"this reviewee":"the selected reviewees"} will be reopened. Participants will be notified and they can resubmit.`)}
/* Removed tab: put a removed reviewer back in the review (the reviewee-level one is actRestore) */
function cdRevRestore(id,j){const p=PK(id),x=(p.removedRevs||[])[j];if(!x)return;
 const snap=JSON.stringify({self:p.self,mgr:p.mgr,contrib:p.contrib,peers:p.peers,noReviewer:p.noReviewer,extra:p.extra||{},removedRevs:p.removedRevs});
 p.removedRevs=p.removedRevs.filter((_,i)=>i!==j);
 if(x.kind==="self")p.self=x.entry;else if(x.kind==="mgr"){p.mgr=x.entry;p.noReviewer=false}
 else if(x.kind==="contrib")(p.contrib=p.contrib||[]).push(x.entry);else if(x.kind==="peers")(p.peers=p.peers||[]).push(x.entry);
 else if(x.kind==="extra"){p.extra=p.extra||{};(p.extra[x.role]=p.extra[x.role]||[]).push(x.entry)}
 log(p,`${x.by} added back as reviewer`,"g");render(true);
 toast(`${x.by} added back to ${E(p.eid).name}'s review.`,()=>{Object.assign(p,JSON.parse(snap));log(p,"Reviewer add-back undone","g");render(true)})}
function cdRestoreMany(ids){const ps=ids2p(ids).filter(p=>p.exc==="Removed");ps.forEach(p=>{p.exc=null;p.st=p.prev||p.st;log(p,"Restored to cycle","g")});S.sel=new Set();render(true);toast(ps.length===1?`${E(ps[0].eid).name} added back to the cycle.`:`${ps.length} employees added back to the cycle.`,()=>{ps.forEach(p=>{p.prev=p.st;p.exc="Removed";log(p,"Add-back undone","r")});render(true)})}
/* questionnaire cell: questionnaire name + eye (opens it in the side drawer, "View Questionnaire" tooltip) */
function cdTplCell(id,prev){const t=id&&T(id);if(!t)return '<span class="dim">—</span>';
 /* prev (review not submitted yet): 20px eye 4px after the form name, opens the form preview with language + device controls; submitted reviews have none (their row opens the review) */
 return `<div class="cd-tpl"><span class="cd-n cd-tpl-n">${esc(t.name)}</span>${prev?`<span class="cs-q-tip" onclick="event.stopPropagation()"><button type="button" class="cs-rv-eye" aria-label="Preview Form" data-tip="Preview Form" onclick="wzPvOpen('${t.id}')">${ic("eye")}</button></span>`:""}</div>`}
/* a role nobody fills: Remove drops it from this reviewee's review (undo from the toast) */
function cdRoleSkip(id,role){const p=PK(id);p.skip=[...(p.skip||[]),role];if(/Manager/.test(role))p.noReviewer=false;log(p,`${role} not required for this review`,"a");render(true);
 toast(`${role} removed from ${E(p.eid).name}'s review.`,()=>{p.skip=p.skip.filter(r=>r!==role);if(/Manager/.test(role)&&!(p.mgr&&p.mgr.by))p.noReviewer=true;log(p,"Role removal undone","g");render(true)})}
/* Assign: dialog to pick people for a missing role — one person for the manager role, any number otherwise */
/* one Assign Reviewer dialog (mtAssignDlg, 06-admin-dashboard.js) for every entry point: My Tasks and the cycle detail rows */
function cdAssignDlg(cid,id,role){mtAssignDlg(id,role)}
/* a reviewer's due date (their own, else the review's); parent row rolls them up: one shared date → that date,
   none at all → "No due date", anything else (different dates, or some with and some without) → "Multiple" */
function cdRevDue(c,p,r){return cdMDY(r.due!==undefined?r.due:p.due,c)}
/* due soon: today = "(Last day)", then "(1 day)", "(2 days)", "(3 days)" in warning yellow after the date; nothing once it is further out or past */
/* past due dates are only shown for overdue reviews; otherwise they read as an em dash */
function cdDuePast(d){const iso=cdMDYiso(d);return !!iso&&iso<toISO(TODAY)}
function cdDueSoon(d){const iso=cdMDYiso(d),t=toISO(TODAY);if(!iso||!t)return"";const n=Math.round((Date.parse(iso)-Date.parse(t))/864e5);
 return n>=0&&n<=3?` <span class="cd-due-soon">(${n===0?"Last day":n===1?"1 day":n+" days"})</span>`:""}
function cdDueSum(c,p,R){if(!R.length)return'<span class="dim">No due date</span>';const d=new Set(R.map(r=>cdRevDue(c,p,r)));
 if(d.size>1)return"Multiple";const v=[...d][0];if(v&&cdDuePast(v)&&!R.some(r=>cdLate(c,p,r)))return'<span class="dim">—</span>';return v?v+(R.every(r=>CD_REV_DONE.has(r.st)||r.pending||r.missing)?"":cdDueSoon(v)):'<span class="dim">No due date</span>'}
/* in-progress reviewer row: how much of the form is answered (same % as the employee profile ring, cdRevPct), drawn with the My Tasks progress donut */
/* Overdue (red): a reviewer who hasn't submitted and is past their due date, or a packet HR flagged overdue */
function cdLate(c,p,r){if(cycCancelled(c))return false;if(!r.by||r.pending||r.missing||CD_REV_DONE.has(r.st))return false;if(r.st==="Overdue"||p.exc==="Overdue")return true;const d=cdMDYiso(cdRevDue(c,p,r));return !!d&&d<toISO(TODAY)}
function cdRowProg(p,r){const n=r.by&&!r.missing&&!r.pending?cdRevProg(p,r):null;return n==null?"":mtProgress(n)}   /* My Tasks donut + % (mtProgress, 06-admin-dashboard.js) */
/* one review row: a sub-row under its reviewee (grouped tabs) or a flat row that names the reviewee first (Needs attention / Overdue / Not started / In progress / Removed tabs) */
function cdRevRow(c,p,r,i,R,gid,flat){const inRem=flat&&S.quick==="Removed",nest=!flat&&S.quick==="Removed"&&p.exc==="Removed",e=E(p.eid),q=s=>esc(s).replace(/'/g,"\\'");const items=[];
   if(!cdNoRemind(c)&&r.by&&!r.pending&&!CD_REV_DONE.has(r.st)){const end=cdRemUntil(p,cdRevKey(r));
    items.push(end?["bell","Send Reminder","",0,cdRemCoolTip(end)]:["bell","Send Reminder",r.role==="Reviewee"?`actRemind([${p.id}])`:`cdRemind(${p.id},'${q(r.by)}')`])}
   if(CD_REV_DONE.has(r.st))items.push(["eye","View Review",cdViewJs(p,r)]);
   else if(cdReopenedView(r))items.push(["eye","View Last Review",cdViewJs(p,r)]);
   if(cdReopenedCyc(c)&&r.by&&!r.missing&&!r.pending&&CD_REV_DONE.has(r.st))items.push(["undo","Reopen",`cdReopenRev(${p.id},'${q(r.role)}','${q(r.by)}')`]);
   if(c.status!=="Closed")items.push(["trash","Remove",r.missing?`cdRoleSkip(${p.id},'${q(r.role)}')`:`cdRevRemove(${p.id},'${q(r.role)}','${q(r.by)}')`,1]);
  const sub=!inRem&&r.by&&!r.missing&&!r.pending&&CD_REV_DONE.has(r.st),rowJs=sub||(!inRem&&cdReopenedView(r))?cdViewJs(p,r):"";   /* click the row: only a submitted review opens (read-only review); the form preview opens only from the eye next to the form name */
  return `<tr class="cd-sub-row${rowJs?" click":""}${flat?" cd-flat-row":""}${r.missing?" is-missing":""}${!flat&&i===R.length-1?" last":""}" ${!flat&&!i?`id="${gid}"`:""} ${rowJs?`onclick="${rowJs.replace(/"/g,"&quot;")}" tabindex="0" onkeydown="if(event.key==='Enter')this.click()"`:""}>${flat?cdFlatLead(c,p,e):'<td class="cbx"></td>'+cdChevTd()+cdDotTd()+'<td></td>'}
  <td>${r.by?`<div class="cd-who">${cdAv(r.by)}<div style="min-width:0"><div class="cd-n">${esc(r.by)}</div><div class="cd-s">${esc(r.role)}</div></div></div>`:`<div class="cd-who"><span class="cd-av cd-av-empty" aria-hidden="true">${ic("user")}</span><div style="min-width:0"><div class="cd-miss">Not assigned</div><div class="cd-s">${esc(r.role)}</div></div></div>`}</td>
  <td>${cdTplCell(r.tpl,!sub&&!inRem&&!cdReopenedView(r))}</td>
  <td class="tab-num">${inRem||CD_REV_DONE.has(r.st)||r.pending?'<span class="dim">—</span>':(cdRevDue(c,p,r)?(cdDuePast(cdRevDue(c,p,r))&&!cdLate(c,p,r)?'<span class="dim">—</span>':cdRevDue(c,p,r)+cdDueSoon(cdRevDue(c,p,r))):'<span class="dim">No due date</span>')}</td>
  ${cdRateTd(c,p,r)}
  <td><div class="cd-st">${cdPill(inRem?"Removed":cycCancelled(c)&&!CD_REV_DONE.has(r.st)&&!r.missing?"Cancelled":c.status==="Scheduled"?"Not started":cdLate(c,p,r)?"Overdue":r.st)}${sub?`<span class="cd-sub-on">On ${cdSubDate(c,p,r)}</span>`:""}${inRem||c.status==="Scheduled"||cycCancelled(c)?"":cdRowProg(p,r)}</div></td>
  <td class="cd-act" onclick="event.stopPropagation()"><div class="cd-acts-c">${nest?"":inRem?cdKebab(`er-${p.id}-${r.removedIdx!=null?r.removedIdx:"x"+r.role+r.by}`,`Actions for ${r.by||r.role}`,[["undo","Add Back",r.removedIdx!=null?`cdRevRestore(${p.id},${r.removedIdx})`:`cdRestoreMany([${p.id}])`]]):r.pending?`<button type="button" class="lb-icon-btn lb-icon-btn--primary" aria-label="Approve ${esc(r.by)}" data-tip="Approve" onclick="cdPeerApprove(${p.id},'${q(r.by)}')">${ic("check")}</button><button type="button" class="lb-icon-btn lb-icon-btn--tertiary peer-approval__reject" aria-label="Reject ${esc(r.by)}" data-tip="Reject" onclick="cdPeerReject(${p.id},'${q(r.by)}')">${ic("x")}</button>`:r.missing?`<button type="button" class="lb-btn lb-btn--tertiary-blue" onclick="cdAssignDlg('${c.id}',${p.id},'${q(r.role)}')">Assign</button>`:""}${nest||inRem||r.pending||!items.length?"":cdKebab(`er-${p.id}-${i}`,`Actions for ${r.by||r.role}`,items)}</div></td></tr>`}
/* flat row lead cells: checkbox (selects the reviewee) · empty chevron slot · attention dot · reviewee name + code */
function cdFlatLead(c,p,e){const at=cdNeedsAttn(c,p);
 return `<td class="cbx"><input type="checkbox" aria-label="Select ${esc(e.name)}" ${S.sel.has(p.id)?"checked":""} onchange="this.checked?S.sel.add(${p.id}):S.sel.delete(${p.id});render()"></td>${cdChevTd()}
  ${cdDotTd(at?`<span class="${cdAttnDot(c,[p])}" role="img" aria-label="Needs attention" ${cdAttnTip(c,[p],true)}></span>`:"")}
  <td class="cd-emp-c"><div class="cd-who">${cdAv(e.name)}<div style="min-width:0"><button type="button" class="cd-n cd-n-link" title="View employee profile" onclick="event.stopPropagation();openProfile(${e.id},'Performance & Skills','${c.id}')"><span class="cd-n-link__name">${esc(e.name)}</span><span class="cd-n-link__icon" aria-hidden="true"></span></button><div class="cd-s">${e.code?esc(e.code):"—"}</div></div></div></td>`}
/* which of the two narrow leading columns the table has: the chevron only where rows expand (grouped tabs), the blocker dot only when someone in the list is flagged (set by cycPeople before it draws) */
function cdCols(){return window.__cdc||(window.__cdc={chev:true,dot:true})}
const cdChevTd=h=>cdCols().chev?`<td class="cd-chev-c">${h||""}</td>`:"",cdDotTd=h=>cdCols().dot?`<td class="cd-dot-c">${h||""}</td>`:"";
/* tabs without groups, and the reviews each one lists (Needs attention lists the blocking reviews: nomination awaiting approval, no reviewer, overdue) */
const CD_FLAT={"Overdue":(r,c,p)=>cdLate(c,p,r),"Needs attention":(r,c,p)=>S.blk&&S.blkCid===c.id?(S.blk==="pend"?!!r.pending:S.blk==="nr"?!!r.missing:cdLate(c,p,r)):!!r.pending||!!r.missing||cdLate(c,p,r),"Not started":r=>r.by&&!r.pending&&r.st==="Not started","In progress":r=>r.by&&!r.pending&&/progress/i.test(r.st||""),"Removed":r=>!!r.by};
function cdFlatRows(c,ps,q){if(q==="Removed")return ps.flatMap(p=>p.exc==="Removed"?[{p,group:true}]:(p.removedRevs||[]).map((x,j)=>({p,r:{role:x.role,by:x.by,st:"Removed",tpl:x.tpl,removedIdx:j}})));
 return ps.flatMap(p=>cdRevs(c,p).filter(r=>CD_FLAT[q](r,c,p)).map((r,i,R)=>({p,r})))}
function cdEmpGroup(c,p){const e=E(p.eid),at=cdNeedsAttn(c,p),open=S.empOpen.has(p.id),R=cdRevs(c,p),gid="eg"+p.id;
 const allDone=R.length&&R.every(r=>r.by&&CD_REV_DONE.has(r.st)),q=s=>esc(s).replace(/'/g,"\\'");
 const head=`<tr class="click cd-grp ${S.sel.has(p.id)?"sel":""}" onclick="cdEmpToggle(${p.id})"><td class="cbx" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Select ${esc(e.name)}" ${S.sel.has(p.id)?"checked":""} onchange="this.checked?S.sel.add(${p.id}):S.sel.delete(${p.id});render()"></td>
  ${cdChevTd(`<button type="button" class="cd-chev ${open?"open":""}" aria-expanded="${open}" aria-controls="${gid}" aria-label="${open?"Hide":"Show"} reviewers for ${esc(e.name)}" onclick="event.stopPropagation();cdEmpToggle(${p.id})"><svg class="ph" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M7.5 15L12.5 10L7.5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`)}
  ${cdDotTd(at?`<span class="${cdAttnDot(c,[p])}" role="img" aria-label="Needs attention" ${cdAttnTip(c,[p],true)}></span>`:"")}
  <td class="cd-emp-c"><div class="cd-who">${cdAv(e.name)}<div style="min-width:0"><button type="button" class="cd-n cd-n-link" title="View employee profile" onclick="event.stopPropagation();openProfile(${e.id},'Performance & Skills','${c.id}')"><span class="cd-n-link__name">${esc(e.name)}</span><span class="cd-n-link__icon" aria-hidden="true"></span></button><div class="cd-s">${e.code?esc(e.code):"—"}</div></div></div></td>
  <td><span class="cd-n tab-num" title="${R.length} reviewer${R.length===1?"":"s"}">${R.length}</span></td>
  <td>${(n=>`<span class="cd-n tab-num" title="${n} questionnaire${n===1?"":"s"}">${n}</span>`)(new Set(R.map(r=>r.tpl).filter(Boolean)).size)}</td>
  <td class="tab-num">${cdDueSum(c,p,R)}</td>
  ${p.exc==="Removed"?(cdRated(c)?`<td class="cd-rate-c">${c.status==="Scheduled"?"":'<span class="dim">—</span>'}</td>`:""):cdRateTd(c,p)}
  <td>${cdPill(p.exc==="Removed"?"Removed":c.status==="Scheduled"?"Not started":cycCancelled(c)&&!allDone?"Cancelled":allDone?"Completed":"In progress")}</td>
  <td class="cd-act" onclick="event.stopPropagation()">${cdKebab("eg-"+p.id,`Actions for ${e.name}`,p.exc==="Removed"?[["undo","Add Back",`cdRestoreMany([${p.id}])`]]:[["user","View Employee Profile",`openProfile(${e.id},'Performance & Skills','${c.id}')`],...cdRemAllItem(c,p),...(cdDoneRevs(c,p).length===1?[["eye","View Review",cdViewJs(p,cdDoneRevs(c,p)[0])]]:[]),...(cdReopenedCyc(c)&&cdDoneRevs(c,p).length?[["undo","Reopen",`cdReopenMany([${p.id}])`]]:[]),...(c.status==="Closed"?[]:[["trash","Remove",`actRemove([${p.id}])`,1]])])}</td></tr>`;
 if(!open)return head;
 return head+cdOccRow(c,p)+R.map((r,i)=>cdRevRow(c,p,r,i,R,gid)).join("")}
/* New Hire Review "At regular intervals": each employee is reviewed every N months from their start date, so an expanded employee's
   reviewers sit under a 32px subheader naming the review they belong to: "MM/DD/YYYY • 1st cycle" (12px caps, tertiary).
   The one-time "At the end of probation" schedule has a single review, so no subheader. Today's review = the first one on or after today. */
function cdOccRow(c,p){const g=k=>c[k]!=null?c[k]:(c.wz||{})[k],n=+g("probEvery");
 if(typeof clType!=="function"||clType(c)!=="New Hire Review"||g("probSched")!=="interval"||!(n>=1))return "";
 const occ=cdOccurrence(E(p.eid),n,g("probTill")==="period"?+g("probTillN"):0);if(!occ)return "";
 const span=7+(cdCols().chev?1:0)+(cdCols().dot?1:0)+(cdRated(c)?1:0);   /* one cell across the whole row (re-measured from the header after render: cdOccFit) */
 return `<tr class="cd-occ-row"><td colspan="${span}"><span class="cd-occ-row__label">${fcOrd(occ.n)} on ${occ.long}</span></td></tr>`}
/* the subheader cell spans every header column, whatever columns are shown */
function cdOccFit(){document.querySelectorAll(".cd-tbl tr.cd-occ-row>td").forEach(td=>{const h=td.closest("table").querySelector("thead tr");if(!h)return;
 const n=[...h.cells].reduce((a,c)=>a+c.colSpan,0);if(n&&td.colSpan!==n)td.colSpan=n})}
const _renderOcc=render;render=function(...a){const r=_renderOcc(...a);cdOccFit();return r};
/* start date from the profile ("Aug 5, 2026", "Feb 2026" or "2019"; no day = the 1st), then every N months; till = max months after the start (0 = no cap) */
function cdOccurrence(e,every,till){const m=String((e&&e.hire)||"").match(/^(?:([A-Za-z]{3})[a-z]*\s+(?:(\d{1,2}),\s*)?)?(\d{4})$/);if(!m)return null;
 const mon=m[1]?"JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[1].slice(0,1).toUpperCase()+m[1].slice(1).toLowerCase())/3:0;if(mon<0)return null;
 const start=new Date(+m[3],mon,+(m[2]||1)),today=new Date(TODAY),at=k=>{const d=new Date(start.getFullYear(),start.getMonth()+k*every,1);d.setDate(Math.min(start.getDate(),new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));return d};
 let k=1;while(at(k)<today)k++;
 if(till>=every)k=Math.min(k,Math.floor(till/every));
 const d=at(k),z=v=>String(v).padStart(2,"0");return {n:k,date:`${z(d.getMonth()+1)}/${z(d.getDate())}/${d.getFullYear()}`,long:`${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`}}
/* Bulk action bar (Figma: Bulk Action Panel): "N selected" · actions · ✕, 12px after the segmented control.
   Actions that don't fit move, from the end, into a "More" dropdown — cdBulkFit() measures after every render and on resize. */
function cdBulkBar(sel,selP){if(S.quick==="Removed")return bulkBar(sel.length,[["undo","Add Back",`cdRestoreMany([${sel}])`]]);
 const ap=selP.filter(p=>p.st==="Approved").map(p=>p.id);
 const closed=selP.length&&cycOf(selP[0]).status==="Closed",A=selP.length&&cdNoRemind(cycOf(selP[0]))?[]:[["bell","Send Reminder",`actRemind([${sel}])`]];
 if(ap.length)A.push(["check","Share Results",`actShare([${ap}])`]);
 if(selP.some(p=>cdReopenedCyc(cycOf(p))&&cdDoneRevs(cycOf(p),p).length))A.push(["undo","Reopen",`cdReopenMany([${sel}])`]);
 if(!closed)A.push(["trash","Remove",`actRemove([${sel}])`,1]);
 return bulkBar(sel.length,A)}
/* shared bar markup (also used by the Review Cycles table): A = [[icon, label, js, danger?], …] */
function bulkBar(n,A){
 const js=a=>a[2].replace(/"/g,"&quot;"),open=S.menu==="bulkMore",sel={length:n};
 return `<div class="cd-bulk-wrap"><div class="cd-bulk" role="toolbar" aria-label="Bulk actions">
  <div class="cd-bulk-n" aria-live="polite">${sel.length} selected</div>
  <div class="cd-bulk-acts">${A.map((a,i)=>`<button type="button" class="cd-bulk-a${a[3]?" d":""}" data-i="${i}" onclick="${js(a)}">${ic(a[0])}<span>${a[1]}</span></button>`).join("")}
   <button type="button" class="cd-bulk-a cd-bulk-more" hidden aria-haspopup="menu" aria-expanded="${open}" onclick="toggleMenu('bulkMore',event)"><span>More</span><svg class="cd-bulk-car ph" viewBox="0 0 256 256" aria-hidden="true">${open?'<path transform="scale(12.8)" d="M15 12.5L10 7.5L5 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>':'<path transform="scale(12.8)" d="M5 7.5L10 12.5L15 7.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'}</svg></button></div>
  <button type="button" class="cd-bulk-x" aria-label="Clear selection" onclick="S.sel=new Set();S.menu=null;render()">${ic("x")}</button></div>
  ${open?`<div class="action-menu cd-bulk-menu" role="menu">${A.map((a,i)=>`<button type="button" role="menuitem" class="action-menu__item${a[3]?" action-menu__item--danger":""}" data-i="${i}" onclick="S.menu=null;${js(a)}">${ic(a[0],"action-menu__icon")}${a[1]}</button>`).join("")}</div>`:""}</div>`}
function cdBulkFit(){const wrap=document.querySelector(".cd-bulk-wrap");if(!wrap)return;
 const bar=wrap.querySelector(".cd-bulk"),acts=[...bar.querySelectorAll(".cd-bulk-a:not(.cd-bulk-more)")],more=bar.querySelector(".cd-bulk-more");
 acts.forEach(a=>a.hidden=false);more.hidden=true;
 const fixed=bar.querySelector(".cd-bulk-n").offsetWidth+bar.querySelector(".cd-bulk-x").offsetWidth+4,avail=wrap.clientWidth-fixed;
 let used=acts.reduce((t,a)=>t+a.offsetWidth,0);
 if(used>avail){more.hidden=false;const mw=more.offsetWidth;for(let i=acts.length-1;i>=0&&used+mw>avail;i--){used-=acts[i].offsetWidth;acts[i].hidden=true}}
 const hid=new Set(acts.filter(a=>a.hidden).map(a=>a.dataset.i)),menu=wrap.querySelector(".cd-bulk-menu");
 if(!hid.size&&S.menu==="bulkMore")S.menu=null;
 if(menu){menu.querySelectorAll("[data-i]").forEach(b=>b.hidden=!hid.has(b.dataset.i));menu.style.left=(bar.offsetLeft+more.offsetLeft)+"px"}}
/* row kebab menus float (position:fixed) so the card / table scroller can't clip them; flip above the button near the bottom */
function cdKbPlace(){const m=document.querySelector(".cd-kb-menu");if(!m)return;const b=m.parentElement.querySelector(".lb-icon-btn");if(!b)return;
 const r=b.getBoundingClientRect(),h=m.offsetHeight,w=m.offsetWidth,below=r.bottom+4+h<=innerHeight-8;
 m.style.top=(below?r.bottom+4:Math.max(8,r.top-4-h))+"px";m.style.left=Math.max(8,Math.min(r.right-w,innerWidth-w-8))+"px";
 typeof menuAlignRight==="function"&&menuAlignRight(m,r)}
/* header "select all" boxes marked data-indet show the indeterminate (–) state when only some rows are selected; it's a DOM property, so set it after each render */
const bulkIndet=()=>document.querySelectorAll("input[data-indet]").forEach(i=>{i.indeterminate=true});
const _renderBulk=render;render=function(...a){_renderBulk(...a);bulkIndet();if(S.view==="cycle"){cdBulkFit();cdKbPlace()}if(S.view==="cycles")cdBulkFit()};
addEventListener("resize",()=>{if(S.view==="cycle"){cdBulkFit();cdKbPlace()}if(S.view==="cycles")cdBulkFit()});
addEventListener("scroll",()=>{if(S.view==="cycle")cdKbPlace()},true);
cycPeople=function(c,ps,attn){
 const Q=["All","Needs attention","Removed"];   /* Removed always shows, even with nothing removed (its empty state explains it) */
 if(!Q.includes(S.quick))S.quick="All";
 const flat=!!CD_FLAT[S.quick],cnt=q=>q==="All"?ps.filter(p=>p.exc!=="Removed").length:CD_FLAT[q]?cdFlatRows(c,ps.filter(p=>cdQuickIn(c,p,q)),q).length:ps.filter(p=>cdQuickIn(c,p,q)).length;
 const rows=empSorted(cdSearchPk(c,ps)).filter(p=>cdPendKeep(c,p)),sel=[...S.sel].filter(id=>rows.some(p=>p.id===id)),selP=sel.map(PK),pk="emp-"+c.id+"-"+S.quick,fr=flat?cdFlatRows(c,rows,S.quick):rows;
 Object.assign(cdCols(),{chev:!flat||(S.quick==="Removed"&&rows.some(p=>p.exc==="Removed")),dot:rows.some(p=>cdNeedsAttn(c,p))});
 return `

 <div class="cd-card">
  <div class="cd-tools"><div class="cd-tools-l">${btnGroup(Q.map(q=>({id:q,label:q,count:cnt(q),tone:q!==S.quick?undefined:q==="Needs attention"?"warning":undefined})),{active:S.quick,label:"Show employees",variant:"segmented",onSelect:q=>`S.quick='${q}';S.blk='';S.sel=new Set();render()`})}${S.quick==="Needs attention"&&S.blk&&S.blkCid===c.id?`<span class="tag x" onclick="S.blk='';render()">${CD_BLK_NAME[S.blk]} ✕</span>`:""}${sel.length?cdBulkBar(sel,selP):""}</div>
   <div class="cd-tools-r">${fCount()?`<button type="button" class="lb-btn lb-btn--tertiary" onclick="cdFltReset()"><span class="lb-btn__label">Reset</span></button>`:""}<label class="cd-srch">${ic("search")}<input id="rq" placeholder="Search participants" aria-label="Search participants" value="${esc(S.q)}" oninput="S.q=this.value;render();const i=$('#rq');i.focus();i.setSelectionRange(i.value.length,i.value.length)"></label>
   <button type="button" class="cd-btn" onclick="openFilters()">${ic("filter")} Filters${fCount()?` · ${fCount()}`:""}</button>
   <button type="button" class="cd-btn" onclick="snackbar({title:'Participants exported'})">${ic("down","s")} Export</button></div></div>

  ${fr.length?`<div class="tw"><table class="tbl cd-tbl cd-tbl-fixed"><colgroup><col class="c-cbx">${cdCols().chev?'<col class="c-chev">':""}${cdCols().dot?'<col class="c-dot">':""}<col class="c-emp"><col class="c-rev"><col class="c-tpl"><col class="c-due">${cdRated(c)?'<col class="c-rate">':""}<col class="c-st"><col class="c-act"></colgroup><thead><tr><th class="cbx"><input type="checkbox" aria-label="Select all" ${sel.length&&sel.length===rows.length?"checked":""} ${sel.length&&sel.length<rows.length?'data-indet="1" aria-checked="mixed"':""} onchange="S.sel=new Set(this.checked&&!this.hasAttribute('data-indet')?[${rows.map(p=>p.id)}]:[]);render()"></th>${cdCols().chev?'<th class="cd-chev-c"><span class="cd-vh">Expand</span></th>':""}${cdCols().dot?'<th class="cd-dot-c"><span class="cd-vh">Needs attention</span></th>':""}${cdSortTh("Employee","Reviewee")}${cdSortTh("Reviewer","Reviewer")}${cdSortTh("Questionnaire","Questionnaire")}${cdSortTh("Due","Due Date")}${cdRateTh(c)}${cdSortTh("Status","Status")}<th class="cd-act"><span class="cd-vh">Actions</span></th></tr></thead><tbody>
  ${flat?pgRows(fr,pk).map(x=>x.group?cdEmpGroup(c,x.p):cdRevRow(c,x.p,x.r,0,[],"",true)).join(""):pgRows(rows,pk).map(p=>cdEmpGroup(c,p)).join("")}
  </tbody></table></div>${pgFoot(fr.length,pk)}`:cdPeopleEmpty(ps)}
 </div>`};
/* empty Participants table: the Review Cycles page's empty state (emptyState, .listing-empty) — search / filters / segment each get their own message.
   The card around it loses its border (cd-emp--empty), so it sits on the page like the Review Cycles one */
const CD_QUICK_EMPTY={"Needs attention":["Nothing needs attention","Participants with overdue reviews, missing reviewers or pending approvals show up here."],
 "Overdue":["Nothing is overdue","Reviews past their due date show up here."],
 "Not started":["No reviews waiting to start","Participants whose reviews haven't started show up here."],
 "In progress":["No reviews in progress","Participants whose reviews have started show up here."],
 "Done":["No completed reviews yet","Participants show up here once all their reviews are submitted."],
 "Removed":["Nothing removed","Participants and reviewers you remove from this cycle show up here, and you can add them back."]};
function cdPeopleEmpty(ps){const live=ps.filter(p=>p.exc!=="Removed").length;
 return `<div class="listing-empty">${S.q?emptyState(`No participants match “${esc(S.q)}”`,"Try a different name, or check the other tabs.")
  :fCount()?emptyState("No participants match your filters","Try changing or resetting the filters to see more participants.")
  :S.quick!=="All"&&CD_QUICK_EMPTY[S.quick]?emptyState(...CD_QUICK_EMPTY[S.quick])
  :!live?emptyState("No participants yet","Employees assigned to this cycle show up here, so you can track their reviews.")
  :emptyState("No participants here","Try the other tabs to see more participants.")}</div>`}
/* Needs attention (Employees table segmented control + row dot): only the three blockers (cdAttnIssues): a peer nomination awaiting approval, an overdue review, or no reviewer assigned */
function cdMDYiso(d){return /^\d{2}\/\d{2}\/\d{4}$/.test(d||"")?`${d.slice(6)}-${d.slice(0,2)}-${d.slice(3,5)}`:""}
function cdMineIds(){return (S.role||"admin")==="admin"&&typeof myAdminTasks==="function"?new Set(myAdminTasks().map(t=>t.p.id)):new Set()}
function cdNeedsAttn(c,p){return !cycCancelled(c)&&p.exc!=="Removed"&&cdAttnIssues(c,[p]).length>0}
/* Blockers tooltip (hover on the needs-attention dot, Figma Tooltip 4584:38427): every category of issue among the given people, with how many.
   Only the three blockers: peer nomination awaiting approval, overdue reviews (incl. past due date), no reviewer assigned. Returns [{t:category, s:caption}]. byPerson: caption is the area it lives in instead of a count. */
function cdAttnIssues(c,ps,byPerson){const today=toISO(TODAY),K={};
 const add=(k,t,area)=>{(K[k]||(K[k]={t,area,n:0})).n++};
 ps.filter(p=>p.exc!=="Removed").forEach(p=>{
  const R=cdRevs(c,p);
  if(R.some(r=>r.pending))add("pend","Peer nomination awaiting approval","Reviewers");
  if(p.exc==="Overdue"||R.some(r=>r.by&&!r.pending&&!CD_REV_DONE.has(r.st)&&(d=>d&&d<today)(cdMDYiso(cdRevDue(c,p,r)))))add("od","Overdue reviews","Reviews");
  if(p.noReviewer)add("nr","No reviewer assigned","Reviewers")});
 return Object.entries(K).map(([k,o])=>({k,js:`cdBlockerGo('${c.id}','${k}')`,t:o.t,s:byPerson?o.area:`${o.n} ${o.n===1?"reviewee":"reviewees"}`,c:"#F04438"}))}
/* dot class: red whenever any blocker is there (all three are red) */
/* click a blocker in the tooltip: open that cycle's Participants tab filtered to it. every blocker uses Needs attention narrowed to it (S.blk, cleared by the chip or any tab) */
function cdBlockerGo(cid,k){nav("cycle",{cid,tab:"participants",quick:"Needs attention",blk:k,blkCid:cid})}
const CD_BLK_NAME={od:"Overdue reviews",pend:"Peer nomination awaiting approval",nr:"No reviewer assigned"};
function cdAttnDot(c,ps){return cdAttnIssues(c,ps).length?"rdot rdot--red":"rdot"}
/* data-tip attributes that turn the dot into the Blockers tooltip (tooltip.js, data-tip-list) */
function cdAttnTip(c,ps,byPerson){const L=cdAttnIssues(c,ps,byPerson);
 return L.length?`data-tip="Blockers" data-tip-list="${esc(JSON.stringify(L))}" data-tip-pos="right"`:'data-tip="Needs attention"'}
function cdQuickOf(c,p,mine){return p.exc==="Removed"?"Removed":cdNeedsAttn(c,p,mine)?"Needs attention":DONE.includes(p.st)?"Done":"In progress"}
/* "Not started" tab: every participant whose review hasn't started, even one that is also flagged Needs attention (so the tabs overlap there); In progress leaves them out */
function cdQuickIn(c,p,q,mine){if(q==="Needs attention"&&S.blk&&S.blkCid===c.id)return p.exc!=="Removed"&&cdAttnIssues(c,[p]).some(o=>o.k===S.blk);if(q==="Removed")return p.exc==="Removed"||(p.removedRevs||[]).length>0;if(q==="Overdue")return p.exc!=="Removed"&&cdRevs(c,p).some(r=>cdLate(c,p,r));if(q==="Not started")return p.exc!=="Removed"&&p.st==="Not started";if(q==="In progress")return cdQuickOf(c,p,mine)==="In progress"&&p.st!=="Not started";return cdQuickOf(c,p,mine)===q}
/* table rows: filterPk's other filters, the segmented control via cdQuickOf, and search on the reviewee's or any reviewer's name */
function cdSearchPk(c,ps){const q=(S.q||"").trim().toLowerCase(),kq=S.q,kk=S.quick;
 S.q="";S.quick=kk==="Removed"?"Removed":"All";const r=filterPk(ps);S.q=kq;S.quick=kk;
 const mine=cdMineIds();
 return r.filter(p=>(kk==="All"||kk==="Removed"||cdQuickIn(c,p,kk,mine))&&(!q||E(p.eid).name.toLowerCase().includes(q)||cdRevs(c,p).some(rv=>rv.by&&rv.by.toLowerCase().includes(q))))}
/* ===== Overview tab: Reviewer Summary, then the settings cards (cycSettings) led by Rating Summary, same width as the section cards.
   Submissions: one card per reviewer role picked for this cycle (Settings › Reviewers, rxKeys), in that order:
   role name (e.g. "Crew Manager") · arrow-right (20px, top right, stays gray) · "% submitted" · stacked bar (not started · in progress · submitted; tooltip "Not Started • 2") · reviewer count · due date.
   Counts = every review slot, including peer nominees waiting for approval (yellow) and unfilled roles (Missing Reviewer, yellow).
   Clicking a card applies a regular table filter — Filters › Pending Reviews = that role (S.flt.cycle, counted in the Filters button badge) —
   and opens the Participants tab, so the table shows people whose review from that role isn't submitted yet; Reset on the table toolbar clears it. ===== */
function cdRoleLbl(k){return k==="Self"?"Self Reviews":k==="Peers"?"Peer reviews":`${k} reviews`}
function cdRoleMatch(k,r){return k==="Self"?r.role==="Reviewee":k==="Peers"?r.role==="Peer":r.role===k}
function cdRoleStats(c,k){const o={tot:0,done:0,prog:0,todo:0,over:0,pend:0,miss:0,due:new Set(),by:new Set(),open:[]};
 D.packets.filter(p=>p.cid===c.id&&p.exc!=="Removed").forEach(p=>cdRevs(c,p).forEach(r=>{if(!cdRoleMatch(k,r))return;
  if(r.pending){o.tot++;o.pend++;return}if(!r.by){o.tot++;o.miss++;return}o.tot++;o.by.add(r.by);
  const d=cdRevDue(c,p,r);if(d)o.due.add(d);
  if(CD_REV_DONE.has(r.st)){o.done++;return}
  if(cdLate(c,p,r))o.over++;else if(/progress/i.test(r.st||""))o.prog++;else o.todo++;o.open.push({p,r})}));
 return o}
/* role's due date: a role has one due date → "Due 06/01/2026" (if the data ever holds several, the latest); none → "No due date" */
function cdRoleDue(o){const d=[...o.due].sort((a,b)=>(a.slice(6)+a.slice(0,5)).localeCompare(b.slice(6)+b.slice(0,5)));
 return d.length?`Due ${d[d.length-1]}`:"No due date"}
/* Filters › Pending Reviews: options = this cycle's reviewer roles (card labels); keep employees with an unsubmitted review from any picked role */
const CD_PEND="Pending Reviews";
FCATS.cycle[CD_PEND]=()=>{const c=C(S.cid);return c?rxKeys(csRx(c)).map(cdRoleLbl):[]};
function cdPendSel(c){const v=((S.flt||{}).cycle||{})[CD_PEND]||[];return rxKeys(csRx(c)).filter(k=>v.includes(cdRoleLbl(k)))}
function cdPendKeep(c,p){const K=cdPendSel(c);if(!K.length)return true;return cdRevs(c,p).some(r=>K.some(k=>cdRoleMatch(k,r))&&r.by&&!r.pending&&!CD_REV_DONE.has(r.st))}
/* card click: Pending Reviews = just this role (every click re-applies it, never toggles it off), then open the Participants tab; Reset on the table clears it */
function cdRoleFilter(k){const f=((S.flt=S.flt||{}).cycle=S.flt.cycle||{});
 f[CD_PEND]=[cdRoleLbl(k)];
 Object.keys(S.pg||{}).filter(key=>key.startsWith("emp-")).forEach(key=>S.pg[key].p=1);
 nav("cycle",{cid:S.cid,tab:"participants",quick:"All"})}
/* Rating Summary bar click: Participants tab filtered to that score range (replaces any other applied filter) */
function cdRatingFilter(i){(S.flt=S.flt||{}).cycle={Rating:[CS_LVL_RANGE[i]]};
 Object.keys(S.pg||{}).filter(key=>key.startsWith("emp-")).forEach(key=>S.pg[key].p=1);
 nav("cycle",{cid:S.cid,tab:"participants",quick:"All"})}
/* Reset (Participants toolbar, shown while any filter is applied): clears every filter on this page, incl. the one a Reviewer Summary card set */
function cdFltReset(){if(S.flt)delete S.flt[S.view];Object.keys(S.pg||{}).filter(key=>key.startsWith("emp-")).forEach(key=>S.pg[key].p=1);render()}
function cdSubCard(c,k){const o=cdRoleStats(c,k),pct=o.tot?Math.round(o.done/o.tot*100):0,q=esc(k).replace(/'/g,"\\'"),lbl=cdRoleLbl(k);
 const seg=(n,cls)=>`<span class="sub-card__seg sub-card__seg--${cls}" style="flex:${n} 1 0"></span>`;
 const ST=[["Not Started",o.todo,"todo","#98A2B3"],["In Progress",o.prog,"prog","#2970FF"],["Overdue",o.over,"over","#F97066"],["Pending Approval",o.pend,"pend","#FDB022"],["Missing Reviewer",o.miss,"miss","#DC6803"],["Submitted",o.done,"done","#47CD89"]];
 const tip=o.tot?`data-tip="${esc(lbl)}" data-tip-rows="${esc(JSON.stringify(ST.map(([t,n,,c])=>({t,v:String(n),c}))))}"`:"";
 return `<div class="sub-card">
  <button type="button" class="sub-card__link" aria-label="${esc(`${lbl}: ${o.done} of ${o.tot} submitted. Show employees still waiting on these reviews`)}" onclick="cdRoleFilter('${q}')"><span class="sub-card__label">${esc(k)}</span>${ic("arrow","sub-card__arrow")}</button>
  <div class="sub-card__stat"><span class="sub-card__pct">${pct}%</span><span class="sub-card__pct-lbl">Submitted</span></div>
  <div class="sub-card__bar" role="img" onclick="cdRoleFilter('${q}')" aria-label="${esc(`${o.done} submitted, ${o.prog} in progress, ${o.over} overdue, ${o.todo} not started, ${o.pend} pending approval, ${o.miss} missing reviewer`)}" ${tip}>${o.tot?ST.map(([,n,cls])=>seg(n,cls)).join(""):""}</div>
  <div class="sub-card__foot"><span class="sub-card__due">${o.by.size} reviewer${o.by.size===1?"":"s"}<span class="sub-card__dot" aria-hidden="true">·</span>${esc(cdRoleDue(o))}</span></div></div>`}
/* Reviewer Summary: role cards are a fixed 320px wide at every breakpoint, in one row. When they overflow the card,
   secondary icon buttons (previous / next, vertically centred on the row's left / right edge) appear and scroll the row by one card; each hides at its
   end of the row. cdSubsNav runs after every render, on resize and on every scroll. */
function cdSubsScroll(btn,dir){const t=btn.closest(".ov-card").querySelector(".sub-cards"),card=t.querySelector(".sub-card");
 t.scrollBy({left:dir*(card?card.getBoundingClientRect().width+12:t.clientWidth),behavior:"smooth"})}
function cdSubsNav(t){const w=t&&t.parentElement;if(!w)return;const n=w.querySelectorAll(".sub-nav");if(n.length<2)return;
 n[0].hidden=t.scrollLeft<=1;n[1].hidden=t.scrollLeft+t.clientWidth>=t.scrollWidth-1}
function cdOverview(c,ps,attn){const K=rxKeys(csRx(c));
 const rk=csRatingKey(c.rating||(c.wz||{}).rating||"");
 const subs=K.length?`<section class="ov-subs" aria-label="Reviewer Summary"><div class="sub-cards-wrap"><div class="sub-cards" onscroll="cdSubsNav(this)">${K.map(k=>cdSubCard(c,k)).join("")}</div>${K.length>1?`<button type="button" class="lb-icon-btn lb-icon-btn--secondary sub-nav sub-nav--prev" aria-label="Previous reviewers" hidden onclick="cdSubsScroll(this,-1)">${ic("back")}</button><button type="button" class="lb-icon-btn lb-icon-btn--secondary sub-nav sub-nav--next" aria-label="Next reviewers" hidden onclick="cdSubsScroll(this,1)">${ic("arrow")}</button>`:""}</div></section>`:`<section class="cd-card ov-card ov-card--subs">${emptyState("No reviewers yet","Reviewer roles set for this cycle show up here with their submission progress.")}</section>`;
 /* Rating Summary: a section card like Cycle Details / Participants (same header, no Edit button),
    first card under Reviewer Summary (top of the bento's left column, same width as the section cards); the chart's "6 reviews rated · 2 not submitted yet" line sits under the title */
 let dist=rk==="No rating"?"":csRatingDist(c,rk),sum="";
 dist=dist.replace(/<figcaption class="rating-dist__summary">([\s\S]*?)<\/figcaption>/,(m,t)=>{sum=t;return""});
 const rating=`<section class="card cs-card cs-card--rating" style="--o:-1"><div class="hd"><div class="cs-card__titles"><h3>Rating Summary</h3>${sum?`<p class="cs-card__subtitle">${sum}</p>`:""}</div></div>
  ${rk==="No rating"?emptyState("No rating for this cycle",CS_NO_RATING):dist}</section>`;
 return `${subs}${cycSettings(c,ps,rating)}`}
/* Participants tab: the Employees card — header = one row: segmented control (+ bulk bar / role chip) on the left, Search · Filters on the right */
function cdParticipants(c,ps,attn){const h=cycPeople(c,ps,attn);return h.replace('<div class="cd-card">',`<div class="cd-card cd-emp${h.includes('class="listing-empty"')?" cd-emp--empty":""}" id="cdEmp">`)}
/* Audit Log tab: the activity log, inline */
function cycAudit(c){const ev=D.packets.filter(p=>p.cid===c.id).flatMap(p=>p.hist.map(h=>({...h,n:E(p.eid).name}))).reverse();
 return `<div class="cd-card"><div class="cd-card-hd"><div><h3>Audit Log</h3><p>Every change in this cycle, with who made it and when</p></div><button type="button" class="cd-btn" onclick="toast('Audit log exported.')">${ic("down","s")} Export</button></div>
  ${ev.length?`<div class="bd feed cd-feed">${ev.map(h=>`<div class="ev"><span class="dot ${h.c}"></span><div><b>${esc(h.n)}</b> · ${esc(h.txt)}<div class="m">${h.t} · ${esc(h.who)}</div></div></div>`).join("")}</div>`:`<div class="listing-empty">${emptyState("No activity yet","Every change in this cycle shows up here, with who made it and when.")}</div>`}</div>`}
/* Review drawer: no label, no tabs. One section per cycle the person was in, stacked: the opened cycle first
   (with its next step), then past cycles newest first. Each section: cycle name, period, status, reviewer progress, result. */
/* what the card shows under the cycle name: General Review = its period (MM/DD/YYYY – MM/DD/YYYY); New Hire / Project Completion Review have
   no cycle period, so their Review Schedule shows instead ("At the end of probation", "Every 3 months till…"), as on Cycle Settings */
/* review item status icon (employee profile): tooltip = Submitted · Not started · In progress. An in-progress review draws its progress
   in the circle (Figma LMS 1169:14387): white 32px circle, 1px #D0D5DD border, green #16B364 arc 2.4px thick on its outer edge, flat ends,
   N% of the way round clockwise from 12 o'clock (how much of the form is answered).
   The prototype has no per-answer data, so N is a stable made-up value per review (20–80%), or rv.pct when set. */
function cdRevPct(x,rv){if(rv.pct!=null)return rv.pct;let h=x.id*31;for(const ch of (rv.role||"")+(rv.by||""))h=(h*7+ch.charCodeAt(0))%997;return 20+(h%7)*10}
function cdRevProg(x,rv){return !CD_REV_DONE.has(rv.st)&&/progress/i.test(rv.st||"")?cdRevPct(x,rv):null}
function cdRevTip(x,rv){if(CD_REV_DONE.has(rv.st))return "Submitted";return /progress/i.test(rv.st||"")?"In progress":rv.st||"Not started"}
function cdDotHTML(done,tip,pct){const ring=pct!=null,C=2*Math.PI*14.25;
 return `<span class="tdot${ring?" tdot--progress":""}"${tip?` tabindex="0" role="img" aria-label="${esc(tip)}${ring?`, ${pct}% complete`:""}" data-tip="${esc(tip)}"`:""}>${done?"✓":""}${ring?`<svg class="tdot__ring" viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><circle class="tdot__track" cx="16" cy="16" r="15.5"/><circle class="tdot__arc" cx="16" cy="16" r="14.25" stroke-dasharray="${(C*pct/100).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 16 16)"/></svg>`:""}</span>`}
/* escape a "a · b • c" line and wrap each separator dot so it can take the divider color (.pk-dot) */
function cdDots(t){return esc(t).replace(/ [·•] /g,' <span class="pk-dot">·</span> ')}
function cdCycSub(c){const w=cdCycWhen(c);return [clType(c),w].filter(Boolean).join(" · ")}   /* header secondary line: "type • period / schedule" */
function cdCycWhen(c){if(clType(c)!=="General Review")return clProbSched(c);const[cs,ce]=cycDates(c);return cs&&ce?`${isoMDY(cs)} – ${isoMDY(ce)}`:(c.period||"")}
/* employee profile: while a reminder is cooling down, Remind is replaced by the shared gray badge (pill n, same box as the header's In progress) with a leading clock icon; hover / focus explains the 10-day limit and when Remind opens again */
function cdCooldownBadge(end){const tip=`Reminders can be sent once every ${CD_REM_DAYS()} days so reviewers aren't flooded. You can remind again on ${isoMDY(end)}.`;return `<span class="pill n pill--icon" tabindex="0" role="status" aria-label="${esc(tip)}" data-tip="${esc(tip)}">${ic("clock","pill__icon")}Reminded</span>`}
/* employee profile card badge: an Active cycle whose end date has passed reads "Closed" (gray), not "In progress" */
function cdProfCycStatus(c){if(c.status!=="Active")return c.status;const ce=cycDates(c)[1];return ce&&ce<toISO(TODAY)?"Closed":"In progress"}
/* the profile card's status badge, title-cased ("In Progress"); the color still comes from the status (PILL) */
function cdProfCycPill(c){const st=cdProfCycStatus(c);return `<span class="pill ${PILL[st]||"n"}"><i></i>${esc(st.replace(/\b\w/g,m=>m.toUpperCase()))}</span>`}
/* closed / archived in the profile (incl. past its end date): rows keep only View Review — no Remind, Assign Reviewer, Approve / Reject */
function cdProfCycDone(c){return cdProfCycStatus(c)!=="In progress"&&c.status!=="Draft"&&c.status!=="Scheduled"&&c.status!=="Paused"}
/* employee profile: peer nominee Approve / Reject, then redraw the profile panel (render() doesn't redraw #layer); undo also redraws it */
function epPeerApprove(id,name){cdPeerApprove(id,name);cdRemRefreshProfile()}
function epPeerReject(id,name){cdPeerReject(id,name,cdRemRefreshProfile)}
/* employee profile: peer nominee Approve · Reject (8px apart, .peer-approval) — 36px icon buttons (the participants table uses the same buttons at 40px) (primary ✓, tertiary × that turns error red on hover, .peer-approval__reject) with a tooltip naming the action. Remind = tertiary bell icon button (a cooling-down Remind keeps its cooldown badge) */
function epIconSpec(name){return ({Reject:["x","tertiary peer-approval__reject","Reject"],Approve:["check","primary","Approve"],Remind:["bell","tertiary","Remind"]})[name]||null}
/* an action shown as an icon button in the profile (Approve, Reject, Remind — not a cooling-down Remind) */
function cdIsIconAct(a){return !!epIconSpec(a[0])&&!(a[0]==="Remind"&&a[2])}
function cdIconAct(a){const [icon,v,label]=epIconSpec(a[0]);return `<button type="button" class="lb-icon-btn lb-icon-btn--${v} lb-icon-btn--sm" aria-label="${label}" data-tip="${label}" onclick="${a[1].replace(/"/g,"&quot;")}">${ic(icon)}</button>`}
/* rating value on a submitted review (employee profile): the shared rating badge (.rating-badge n1–n5, colored by the rounded level), one decimal */
/* employee profile card: the cycle's overall rating, only once the cycle has ended, and once any review in it has one (rated cycles only) — the final rating (calibrated if changed) when there
   is one, else the average of the submitted reviews' ratings (same numbers as their rows). It takes the place of the cycle type tile. 0 = none yet */
function cdCycScore(c,x){if(!c||clRating(c)==="No rating"||typeof wzPvScore!=="function"||!["Closed","Archived"].includes(cdProfCycStatus(c)))return 0;   /* only once the cycle has ended (Closed / Archived, incl. past its end date) */const fin=+(x.adj||x.rating||0);if(fin)return fin;
 const v=cdRevs(c,x).filter(rv=>rv.by&&CD_REV_DONE.has(rv.st)).map(rv=>{const sc=wzPvScore(x,rv.role==="Reviewee"?"self":rv.mgr?"mgr":"c",rv.by,rv.tpl);return sc?sc.r:0}).filter(Boolean);
 return v.length?v.reduce((a,b)=>a+b,0)/v.length:0}
/* a review row's rating: just the value ("4.0"), no box, in its level's rating color (n1–n5, same as the rating badge text) — the badge is kept for the cycle's overall rating in the card header */
function cdScoreText(r){const lv=Math.min(5,Math.max(1,Math.round(r))),n=(+r).toFixed(1),lvl=(D.settings.levels||[])[lv-1]||"";
 return `<span class="review-score-text n${lv}" role="img" aria-label="Rating ${n} out of 5${lvl?`, ${esc(lvl)}`:""}" data-tip="Rating${lvl?` · ${esc(lvl)}`:""}">${n}</span>`}
/* the cycle's overall rating in the card header ("Overall rating" (the packet's final rating, calibrated if changed — replaces View results) */
function cdScoreBadge(r,label="Rating",cls="review-score"){const lv=Math.min(5,Math.max(1,Math.round(r))),n=(+r).toFixed(1),lvl=(D.settings.levels||[])[lv-1]||"";
 return `<span class="rating-badge n${lv} ${cls}" tabindex="0" role="img" aria-label="${label} ${n} out of 5${lvl?`, ${esc(lvl)}`:""}" data-tip="${label}${lvl?` · ${esc(lvl)}`:""}">${n}</span>`}
function cdPkSection(x,cur,noNext){/* noNext: employee profile: hide the Next step box; the header badge is the cycle's status (Active → "In progress", else Closed / Archived), not the review's workflow status (Approved, In calibration…) */const c=cycOf(x),e=E(x.eid),ns=nextStep(x),[cs,ce]=cycDates(c);

 const step=(name,who,st,acts,isDone,tip,pct,score)=>{if(st==="Off"||!st)return"";if(noNext&&cdProfCycDone(c))acts=acts.filter(a=>a[0]==="View");const done=isDone??["Submitted","Shared","Acknowledged","Closed"].includes(st);
  return `<div class="tk ${done?"done":""}">${cdDotHTML(done,noNext?tip:"",noNext?pct:null)}<div class="grow"><div class="b" style="font-weight:500">${name}</div><div class="dim sm">${cdDots(who)}</div></div>${score||""}${noNext&&(done||st==="Not started"||/progress/i.test(st)||st==="No reviewer"||st==="Pending approval")?"":cdPill(st)}${noNext&&acts.some(cdIsIconAct)?`<div class="peer-approval">${acts.filter(cdIsIconAct).map(cdIconAct).join("")}</div>`:""}${acts.filter(a=>!(noNext&&cdIsIconAct(a))).map(a=>noNext&&a[0]==="Remind"&&a[2]?cdCooldownBadge(a[3]):`<button type="button" class="${noNext?`lb-btn lb-btn--${a[0]==="Approve"?"primary":"secondary"} lb-btn--sm`:"btn xs"}" ${a[2]?`aria-disabled="true" data-tip="${esc(a[2])}"`:`onclick="${a[1].replace(/"/g,"&quot;")}"`}>${noNext&&a[0]==="View"?"View Review":a[0]}</button>`).join("")}</div>`};
 const res=DONE.includes(x.st)||["Disputed","Recalled"].includes(x.st)?(x.st==="Approved"?"Not shared":x.st):"Not shared",r=x.adj||x.rating;
 const acts=a=>cur?a:[];
 return `<section class="pk-cyc${cur?" is-cur":""}${noNext&&epCycOpen(c)?" is-open":""}">
  <div class="pk-cyc-hd"><div class="pk-cyc-hd__main">${noNext?epCycChev(c):""}${noNext?(cdCycScore(c,x)?cdScoreBadge(cdCycScore(c,x),"Overall rating","cd-tile-rating"):cdTypeTile(c)):""}<div style="min-width:0"><h3>${esc(c.name)}</h3><div class="dim sm">${cdDots(cdCycSub(c)+(cur&&!noNext?" · This cycle":""))}</div></div></div><div class="pk-cyc-hd__acts">${noNext?cdProfCycPill(c):pill(empStatus(x))}</div></div>
  ${cur&&!noNext&&ns.a.length?`<div class="nextbox"><div class="k">Next step</div><div class="t">${ns.t}</div><div class="row">${ns.a.map(a=>`<button class="btn s ${a.k}" onclick="${a.f.replace(/"/g,"&quot;")}">${a.l}</button>`).join("")}</div></div>`:""}
  <div class="pk-steps">
   ${[...cdRevs(c,x).map(rv=>{const self=rv.role==="Reviewee",t=rv.tpl&&typeof T==="function"?T(rv.tpl):null,done=CD_REV_DONE.has(rv.st),due=done||rv.missing?"":cdRevDue(c,x,rv),q=v=>esc(v).replace(/'/g,"\\'");
    /* employee profile (noNext): the reviewer's name is the title, their role ("Crew Manager", no "review") leads the secondary line, then the review form name; the drawer keeps role → name · form */
    const roleL=self?"Self Review":`${rv.role} review`,who=[noNext?(self?"Self Review":rv.pending?"Peer nominee":rv.role):(rv.by||"Not assigned"),t&&t.name,due&&`Due ${due}`].filter(Boolean).join(" · ");   /* small dots, same color as the line */
    const a=rv.missing?(noNext?[["Assign Reviewer",`cdAssignDlg('${c.id}',${x.id},'${q(rv.role)}')`]]:acts([["Assign",`cdAssignDlg('${c.id}',${x.id},'${q(rv.role)}')`]]))   /* employee profile: Assign Reviewer instead of the No reviewer badge */
     :rv.pending&&noNext?[["Approve",`epPeerApprove(${x.id},'${q(rv.by)}')`],["Reject",`epPeerReject(${x.id},'${q(rv.by)}')`]]   /* employee profile: a nominated peer waits for the admin: Approve · Reject */
     :done?(noNext?[["View",`wzPvView(${x.id},'${self?"self":rv.mgr?"mgr":"c"}','${q(rv.by)}','${q(rv.tpl||"")}','${q(rv.role)}')`]]   /* employee profile: View Review opens the read-only form drawer (37-cycle-form-preview.js) */
     :self?[["View",`viewForm(${x.id},'self')`]]:rv.mgr?[["View",`viewForm(${x.id},'mgr')`]]:[])
     :acts([["Remind",self?`actRemind([${x.id}])`:`cdRemind(${x.id},'${q(rv.by)}')`,cdRemTip(x,self?"__self":rv.by),cdRemUntil(x,self?"__self":rv.by)]]);
    /* employee profile: a submitted review in a rated cycle shows its rating value (same number as the View Review drawer) before View Review */
    const sc=noNext&&done&&typeof wzPvScore==="function"?wzPvScore(x,self?"self":rv.mgr?"mgr":"c",rv.by,rv.tpl):null;
    return step(noNext?esc(rv.by||"Not assigned"):esc(roleL),who,rv.st,a,done,rv.missing?"No reviewer":cdRevTip(x,rv),rv.missing?null:cdRevProg(x,rv),sc&&sc.r?cdScoreText(sc.r):"")}),
   noNext?"":step("Results",r?`Rating ${r} · ${D.settings.levels[r-1]}${x.adj?` (calibrated from ${x.rating})`:""}`:"Shared after "+(c.calib?"calibration":"manager review"),res,r&&(S.role||"admin")==="admin"?[["View results",`cdResultsDlg(${x.id})`]]:[])]   /* employee profile: no Results row (sharing isn't a setting); View results sits in the card header */
   .filter(Boolean).join(noNext?`<hr class="pk-steps__divider">`:"")}
  </div></section>`}
/* Final results (admin only, once a final rating exists): read-only dialog with the overall rating + level, calibration change and reason,
   whether results are shared yet, and every submitted review with a View link to its form. Opened from the Results row of a cycle card. */
function cdResultsDlg(id){const x=PK(id),c=cycOf(x),e=E(x.eid),r=x.adj||x.rating;if(!r)return;
 const shared=["Shared","Acknowledged","Closed","Disputed"].includes(x.st),[cs,ce]=cycDates(c),per=cs&&ce?`${isoMDY(cs)} – ${isoMDY(ce)}`:(c.period||"");
 const revs=cdRevs(c,x).filter(rv=>rv.by&&CD_REV_DONE.has(rv.st));
 openModal(`<div class="results-dialog">
  <div class="results-dialog__hd"><h3 class="results-dialog__title">Final results · ${esc(e.name)}</h3><p class="results-dialog__sub">${esc(c.name)}${per?` · ${esc(per)}`:""}</p></div>
  <div class="results-dialog__score results-dialog__score--r${r}"><span class="results-dialog__badge">${r}</span>
   <div class="results-dialog__score-txt"><b>${esc(D.settings.levels[r-1]||"")}</b><span>${x.adj?`Calibrated from ${x.rating} · ${esc(D.settings.levels[x.rating-1]||"")}`:"Overall rating"}</span>${x.adj&&x.adjReason?`<span>${esc(x.adjReason)}</span>`:""}</div>
   ${pill(shared?"Shared":"Not shared")}</div>
  <div class="results-dialog__k">Reviews</div>
  <div class="results-dialog__list">${revs.length?revs.map(rv=>{const self=rv.role==="Reviewee",k=self?"self":rv.mgr?"mgr":"";
   return `<div class="results-dialog__row"><div class="results-dialog__who"><b>${esc(rv.by)}</b><span>${self?"Self Review":esc(rv.role)+" review"}</span></div>${k?`<button type="button" class="lb-btn lb-btn--link-blue lb-btn--sm" onclick="viewForm(${x.id},'${k}')">View</button>`:""}</div>`}).join("")
   :`<p class="results-dialog__none">No submitted reviews.</p>`}</div>
  <div class="mf"><button type="button" class="lb-btn lb-btn--secondary" onclick="closeModal()">Close</button></div></div>`,560)}
openPacket=function(id){const p=PK(id),e=E(p.eid),start=x=>cycDates(cycOf(x))[0]||"";
 const others=D.packets.filter(x=>x.eid===p.eid&&x.id!==id&&cycOf(x)).sort((a,b)=>start(b).localeCompare(start(a)));
 openDrawer({avatar:avInner(e.name),title:esc(e.name),sub:`${esc(e.title)} · ${crewName(e.crew)}${e.code?` · #${esc(e.code)}`:""}`,w:720,
  body:`<div class="pk-stack">${[p,...others].map(x=>cdPkSection(x,x.id===id)).join("")}${others.length?"":`<p class="dim sm pk-none">No past cycles for ${esc(e.name.split(" ")[0])} yet.</p>`}</div>`,
  foot:`${p.exc==="Removed"?`<button class="btn" onclick="actRestore(${p.id})">Restore</button>`:`<button class="btn d" onclick="actRemove([${p.id}])">Remove</button>`}<span style="flex:1"></span><button class="btn" onclick="toast('PDF downloaded.')">${ic("down","s")} PDF</button><button class="btn p" onclick="closeLayer()">Done</button>`});
 S.pkOpen=id};
render();

/* Header + tabs are one block (.cd-head), like the Review Cycles page header. The block is sticky, pulled up by the height of
   everything above the tab row, so while the page scrolls the title slides under the main nav and only the tab row stays pinned
   beneath it. cdHeadStick() measures that offset after each render and on resize. */
function cdHeadStick(){const h=document.querySelector(".cd-head"),t=h&&h.querySelector(".cd-tabwrap");if(!h||!t)return;
 const nav=document.querySelector(".lt-bar"),navH=nav&&getComputedStyle(nav).display!=="none"?nav.offsetHeight:0;
 const bar=h.querySelector(".cd-stuck"),bh=bar?bar.offsetHeight:0;
 h.style.top=(navH+bh-t.offsetTop)+"px";cdStuckSync()}
/* the name bar only shows once the header is pinned (page scrolled) */
function cdStuckSync(){const h=document.querySelector(".cd-head");if(!h)return;
 h.classList.toggle("is-stuck",h.getBoundingClientRect().top<=parseFloat(h.style.top||0)+0.5&&scrollY+(document.querySelector(".cd-body")?.scrollTop||0)>0)}
addEventListener("scroll",()=>{if(S.view==="cycle")cdStuckSync()},true);
const _renderStick=render;render=function(...a){const r=_renderStick(...a);if(S.view==="cycle"){cdHeadStick();cdSubsNav(document.querySelector(".sub-cards"))}return r};
addEventListener("resize",()=>{if(S.view==="cycle"){cdHeadStick();cdSubsNav(document.querySelector(".sub-cards"))}});

/* ===== Linked Cycles tab (recurring cycles): every occurrence of the same recurring cycle — past, current and upcoming — in one table.
   The prototype has no series id, so occurrences are cycles that repeat on the same schedule and share a name once the quarter / year is removed
   ("Q3 2026 Field Crew Check-in" and "Q4 2026 Field Crew Check-in"). Returns [] for a cycle that doesn't recur or has no other occurrence. */
function cdSeriesKey(c){return String(c.name||"").replace(/\b(Q[1-4]|H[12])\b/gi,"").replace(/\b(19|20)\d{2}\b/g,"").replace(/\s+/g," ").trim().toLowerCase()+"|"+(c.recurring||"")}
function cycSeries(c){if(!cycIsRecurring(c))return[];const k=cdSeriesKey(c),all=D.cycles.filter(x=>cycIsRecurring(x)&&cdSeriesKey(x)===k);
 return all.length>1?all.sort((a,b)=>(cycDates(b)[0]||"").localeCompare(cycDates(a)[0]||"")):[]}
/* Upcoming = Scheduled / Draft, Past = Closed / Archived / Cancelled, otherwise it is running now */
function cdLinkedWhen(x){return["Scheduled","Draft"].includes(x.status)?"Upcoming":["Closed","Archived","Cancelled"].includes(x.status)?"Past":"Current"}
/* same table as the Participants tab: .cd-card.cd-emp > .tw > table.tbl.cd-tbl.cd-tbl-fixed with a colgroup, cdSortTh headers (empSort), .cd-n / .tab-num cells, clickable rows.
   Sort keys are shared with the Participants sort state (S.empSort); they return null for anything that isn't a cycle. Newest first until a header is clicked. */
const cdLinkedPpl=x=>D.packets.filter(p=>p.cid===x.id&&p.exc!=="Removed").length;
Object.assign(EMP_SORT,{Cycle:x=>x.tpls?x.name:null,Period:x=>x.tpls?cycDates(x)[0]||"":null,Ppl:x=>x.tpls?cdLinkedPpl(x):null,CycStatus:x=>x.tpls?x.status:null});
/* row kebab = the Review Cycles ⋮ menu (cycMenuItems, app.js) in the Participants table's floating kebab (cdKebab) */
function cdLinkedKebab(x){const m=cycMenuItems(x),it=[...m.items.map(i=>i[3]?[i[0],i[1],i[2],false,i[3]]:[i[0],i[1],i[2]]),...m.danger.map(i=>[i[0],i[1],i[2],true])];
 return it.length?cdKebab("lk-"+x.id,`Actions for ${x.name}`,it):""}
function cdLinked(c,series){const pk="linked-"+c.id,k=S.empSort&&S.empSort.k,mine=["Cycle","Period","Ppl","CycStatus"].includes(k);
 const list=mine?empSorted(series):[...series].sort((a,b)=>(cycDates(b)[0]||"").localeCompare(cycDates(a)[0]||""));
 return `<div class="cd-card cd-emp"><div class="tw"><table class="tbl cd-tbl cd-tbl-fixed"><colgroup><col class="c-tpl"><col class="c-rev"><col class="c-due"><col class="c-st"><col class="c-act"></colgroup><thead><tr>${cdSortTh("Cycle","Cycle Name")}${cdSortTh("Period","Cycle Period")}${cdSortTh("Ppl","Participants")}${cdSortTh("CycStatus","Status")}<th class="cd-act"><span class="cd-vh">Actions</span></th></tr></thead><tbody>
  ${pgRows(list,pk).map(x=>`<tr class="click ${x.id===c.id?"hl":""}" onclick="nav('cycle',{cid:'${x.id}',tab:'overview'})"><td><span class="cd-n cd-linked__name" title="${esc(x.name)}">${esc(x.name)}</span></td><td class="tab-num">${esc(clPeriod(x))}</td><td class="tab-num">${cdLinkedPpl(x)||"—"}</td><td>${cycPill(x)}</td><td class="cd-act" onclick="event.stopPropagation()">${cdLinkedKebab(x)}</td></tr>`).join("")}
  </tbody></table></div>${pgFoot(list.length,pk)}</div>`}
