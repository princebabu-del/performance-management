/* ===== V2 admin review form (HR admin writing a review from My Tasks / the dashboard): full-page editor laid out like Add / Edit Review Form
   (33-questionnaire-editor.js). Styles: src/styles/32-review-write-editor.css
   Top bar: Exit | employee name (+ Draft / Submitted) · Save as Draft · Submit Review (the profile opens from the link after the name in Reviewee at a glance).
   Left: grey canvas with one white sheet (review type, cycle + due date, progress, then each module's questions as cards).
   Right: 440px "Review Details" panel, always open and without a header (Reviewee at a glance · Credentials · Self Review · Additional notes,
   same cards as V.write's aside),
   No canvas toolbar or "n of N to do" pager: one form, its modules stacked. The fixed bottom bar (.wrfoot) is gone: its actions live in the top bar.
   Only for S.role==="admin" (and the payroll admin's peer reviews) on V2; foremen, supers and V1 keep the regular page. ===== */
function rwOn(){return S.view==="write"&&["admin","payroll"].includes(S.role)&&typeof perfV2==="function"&&perfV2()}
/* who is writing: the HR admin (ADMIN_ME) or, on the payroll admin's My Tasks, the payroll admin (PR_ME, layer 24) */
function rwMe(){return S.role==="payroll"&&typeof PR_ME!=="undefined"?PR_ME:typeof ADMIN_ME!=="undefined"?ADMIN_ME:ME}
/* this review's own status, whoever writes it: the HR admin's My Tasks (manager reviews they own, peer reviews by ADMIN_ME) as well as the
   foreman's My Reviews (myItems, by ME). Returns {st, label} or null. */
function rwItem(p,kind){if(!p)return null;
 if(kind==="mgr")return {st:p.mgr.st,label:"Manager review"};
 if(kind==="peer"){const x=(p.peers||[]).find(x=>x.by===rwMe())||(p.peers||[]).find(x=>x.by===ME);return x?{st:x.st,label:"Peer review",x}:null}
 if(kind==="c"){const x=(p.contrib||[]).find(x=>x.by===ME);return x?{st:x.st,label:"Other foreman's notes",x}:null}
 return null}
/* remember the page the review was opened from, so Exit goes back there */
const _openWriteRw=openWrite;
openWrite=function(...a){if(S.view!=="write")S.wrFrom=S.view;S.rwSaved=false;const r=_openWriteRw(...a);rwSnap();return r};
/* ---- Exit: answers are kept as you type, so remember them as they were when the review was opened or last saved as a draft (S.rwSnap).
   Nothing changed → leave. Otherwise the New Review Cycle exit dialog (fcExit, 14-reviewee-reviewers.js · Figma LMS 1:20632):
   Exit Without Saving puts the answers back; Save & Exit saves the draft (Draft badge) and leaves. ---- */
function rwAns(){const w=S.wr,p=w&&PK(w.pid);return p?JSON.stringify((p.ans||{})[w.kind]||{}):"{}"}
function rwSnap(){const w=S.wr;S.rwSnap=w?{pid:w.pid,kind:w.kind,ans:rwAns()}:null}
function rwLeave(){const to=S.wrFrom&&S.wrFrom!=="write"?S.wrFrom:"home";S.wrFrom=null;S.rwSnap=null;nav(to)}
function rwExit(){wrCollect();const w=S.wr,sn=S.rwSnap;
 if(!w||!sn||sn.pid!==w.pid||sn.kind!==w.kind||sn.ans===rwAns())return rwLeave();
 const ex=$("#layer .mbg");if(ex)ex.remove();
 $("#layer").insertAdjacentHTML("beforeend",`<div class="mbg" onclick="if(event.target===this)closeModal()"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="rwDlgT" aria-describedby="rwDlgD">
  <div class="dialog__backdrop" aria-hidden="true"><img src="/assets/dlg-pattern.svg" width="336" height="336" alt=""></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary dialog__close" aria-label="Close" onclick="closeModal()"><span class="lb-icon-btn__icon lb-icon-btn__icon--close" aria-hidden="true"></span></button>
  <div class="dialog__header"><span class="dialog__icon" aria-hidden="true"><img src="/assets/x-close-featured.svg" width="24" height="24" alt=""></span>
   <div class="dialog__title"><h2 id="rwDlgT">Are you sure you want to exit?</h2><p id="rwDlgD">You can save this review as a draft and pick up where you left off from <b>My Tasks.</b></p></div></div>
  <div class="dialog__actions"><button type="button" class="lb-btn lb-btn--secondary" onclick="rwExitDiscard()">Exit Without Saving</button><button type="button" class="lb-btn lb-btn--primary" id="rwDlgSave" onclick="rwExitSave()">Save &amp; Exit</button></div></div></div>`);
 $("#rwDlgSave").focus()}
function rwExitDiscard(){closeModal();const w=S.wr,p=w&&PK(w.pid),sn=S.rwSnap;if(p&&sn){p.ans=p.ans||{};p.ans[w.kind]=JSON.parse(sn.ans)}rwLeave()}
function rwExitSave(){closeModal();wrSave();rwLeave()}
/* hire date as MM/DD/YYYY. Seed data only has "2021", "Mar 2021" or "Aug 5, 2026": a missing month / day is filled from the employee id,
   so the same person always shows the same date (prototype stand-in for the real hire date) */
const RW_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function rwHireDate(e){const h=String(e.hire||"").trim(),pad=n=>String(n).padStart(2,"0");let m;
 if(/^\d\d\/\d\d\/\d{4}$/.test(h))return h;
 if((m=h.match(/^([A-Za-z]{3})\w* (\d{1,2}), (\d{4})$/)))return `${pad(RW_MON.indexOf(m[1])+1)}/${pad(m[2])}/${m[3]}`;
 const day=pad(e.id*7%28+1);
 if((m=h.match(/^([A-Za-z]{3})\w* (\d{4})$/)))return `${pad(RW_MON.indexOf(m[1])+1)}/${day}/${m[2]}`;
 if((m=h.match(/^(\d{4})$/)))return `${pad(e.id*5%12+1)}/${day}/${m[1]}`;
 return esc(h)}
/* header due date "MMM DD, YYYY" (Figma 910:19909): phase ends are stored as "Oct 30"; the year comes from the cycle period or name */
function rwDueDate(d,c){d=String(d||"").trim();if(/\d{4}$/.test(d))return d;
 const y=(String(c.period||"").match(/\d{4}/)||String(c.name||"").match(/\d{4}/)||[new Date().getFullYear()])[0];
 const m=d.match(/^([A-Za-z]{3})\w* (\d{1,2})$/);return m?`${m[1]} ${m[2].padStart(2,"0")}, ${y}`:d}
/* due date as MM/DD/YYYY for the Reviewee at a glance rows */
function rwDueNum(d,c){const t=rwDueDate(d,c),m=t.match(/^([A-Za-z]{3}) (\d{2}), (\d{4})$/);return m?`${String(RW_MON.indexOf(m[1])+1).padStart(2,"0")}/${m[2]}/${m[3]}`:esc(t)}
/* employee start date (first day on the job), MM/DD/YYYY. Seed data has none: e.startDate when present, else 7, 14 or 21 days after the hire date */
function rwStartDate(e){if(e.startDate)return esc(e.startDate);const m=rwHireDate(e).match(/^(\d\d)\/(\d\d)\/(\d{4})$/);if(!m)return "-";
 const d=new Date(+m[3],+m[1]-1,+m[2]+7*(e.id%3+1)),pad=n=>String(n).padStart(2,"0");return `${pad(d.getMonth()+1)}/${pad(d.getDate())}/${d.getFullYear()}`}
/* Credentials goes last in the panel: cut its card out and append it (its markup holds no nested ".card") */
/* Self Review section: no badge, one line, 14/400 tertiary — when it was submitted and when it can be opened (View button once it can).
   Same visibility rule as V.write (cycle selfVis: During review · After reviewer submits · Hidden until cycle end). The seed date is "Oct 9". */
/* Scenarios › Self Review (scenarios.js), three states (S.rwSelf; unset = what the data says):
   "empty"     = not submitted yet            → "Not submitted. You can view it once <First> submits it (and you submit your review / when the cycle closes)."
   "hidden"    = submitted, not viewable yet  → "Submitted on <date>. You can view it after you submit your review." (or "when the cycle closes")
   "submitted" = submitted and viewable       → "Submitted on <date>." + the questions and selected answers (first 5, then Show More) */
function rwSelfData(p,c,submitted){const st=p.self.st,sv=(typeof csRx==="function"&&csRx(c).selfVis)||D.settings.selfVis;
 if(st!=="Submitted")return "empty";
 return sv==="During review"||(sv==="After reviewer submits"&&submitted)||c.status==="Closed"?"submitted":"hidden"}
function rwSelfState(){const w=S.wr,p=w&&PK(w.pid);if(["empty","hidden","submitted"].includes(S.rwSelf))return S.rwSelf;if(!p)return "empty";
 const c=cycOf(p),it=rwItem(p,w.kind);return rwSelfData(p,c,!!(it&&it.st==="Submitted"))}
/* Submitted Self Review, shown inside the Self Review section: the cycle's Self Review form (rwSelfTpl), question + selected answer.
   Answers: the saved ones when they fit this form, else rwSampleSelf (built from this form's own questions). */
/* sample Self Review answers for the form shown: one per question, keyed like readForm ("module_question"), so every pick lines up with its box */
/* saved answers only count when they fit this form (seed data stores field-form answers even on office cycles) */
function rwAnsFits(t,a){if(!a||!Object.keys(a).length)return false;
 return t.sections.every((s,si)=>s.qs.every((q,qi)=>{const v=a[si+"_"+qi];if(v===undefined||v==="")return true;
  if(/scale|rating/i.test(q.type))return /^\d+$/.test(v)&&+v>=1&&+v<=qeLevels(q).length;
  if(q.type==="Single select")return /^\d+$/.test(v)&&+v<(q.o||[]).length;
  if(q.type==="Multi-select")return Array.isArray(v)&&v.every(x=>+x<(q.o||[]).length);
  if(q.type==="Paragraph"||q.type==="Short text")return typeof v==="string"&&!/^\d+$/.test(v);
  return true}))}
function rwSampleSelf(t,p){const a={},e=E(p.eid),txt=["Delivered the Riverside estimate two weeks early and kept the bid within 2% of actuals.","Took over vendor follow-ups when the team was short and cleared the backlog by month end.","I'd like to lead a bid from start to finish next year."];let n=0;
 t.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{const k=si+"_"+qi,i=n++;
  if(/scale|rating/i.test(q.type)){const max=qeLevels(q).length;a[k]=String(Math.min(max,Math.max(1,max-1-((p.id+i)%3===0?1:0))))}
  else if(q.type==="Single select")a[k]=String((p.id+i)%Math.max(1,(q.o||[]).length));
  else if(q.type==="Multi-select")a[k]=(q.o||[]).slice(0,2).map((o,j)=>String(j));
  else if(q.type==="Paragraph"||q.type==="Short text")a[k]=txt[i%txt.length];
  else if(q.type==="Checkbox")a[k]=true;
  else if(q.type==="Number")a[k]="40";
  else if(q.type==="Date")a[k]="10/09/2026";
  else if(q.type==="E-signature")a[k]=e.name}));return a}
function rwSelfTpl(c){return (c.tpls||[]).find(id=>/Self/.test((T(id)||{}).type||""))||"t1"}
/* inline Self Review (Submitted state): numbered question ("1. …") over the selected answer, first 5 shown, "Show More" reveals the rest in place (no re-render) */
const RW_SELF_MAX=5;
function rwSelfAnswer(q,v,e){if(v===undefined||v===""||v===false||(Array.isArray(v)&&!v.length))return "";
 if(/scale|rating/i.test(q.type)){const l=qeLevels(q)[+v-1];return `${esc(v)} — ${esc(l?l[0]:"")}`}
 if(q.type==="Single select")return esc(((q.o||[])[+v]||[v])[0]);
 if(q.type==="Multi-select")return v.map(i=>esc(((q.o||[])[+i]||[i])[0])).join(", ");
 if(q.type==="Checkbox")return "Yes";
 return esc(v)}
function rwSelfList(p,e,c){const t=T(rwSelfTpl(c));if(!t||!t.sections)return {html:"",n:0,more:false};
 let a=(p.ans||{}).self;if(!rwAnsFits(t,a))a=rwSampleSelf(t,p);
 const rows=t.sections.flatMap((s,si)=>s.qs.map((q,qi)=>({q:qText(q,"EN",e),v:rwSelfAnswer(q,a[si+"_"+qi],e)}))).filter(r=>r.v);
 if(!rows.length)return {html:"",n:0,more:false};
 const more=rows.length>RW_SELF_MAX;
 return {n:rows.length,more,html:`${rows.map((r,i)=>`<div class="self-answer${i>=RW_SELF_MAX?" self-answer--extra":""}"><span class="self-answer__number">${i+1}.</span><span class="self-answer__question">${esc(r.q)}</span><span class="self-answer__value">${r.v}</span></div>`).join("")}${more?`<button type="button" class="lb-btn lb-btn--link-blue lb-btn--sm review-details__more" aria-expanded="false" onclick="rwMore(this)"><span class="lb-btn__label">Show More</span><span class="lb-btn__icon review-details__more-icon" aria-hidden="true"></span></button>`:""}`}}
/* Show More / Show Less (Self Review answers, Credentials): toggles .is-collapsed on the button's container, in place (no re-render) */
function rwMore(btn){const body=btn.parentElement,open=body.classList.toggle("is-collapsed")===false;
 btn.setAttribute("aria-expanded",String(open));btn.querySelector(".lb-btn__label").textContent=open?"Show Less":"Show More"}
function rwSelfCard(html,p,e,c,submitted){const a=html.indexOf('<div class="card"><div class="hd"><h3>Self Review</h3>');if(a<0)return html;
 let b=html.indexOf('<div class="card"',a+1);if(b<0)b=html.length;
 const sv=(typeof csRx==="function"&&csRx(c).selfVis)||D.settings.selfVis,on=rwDueNum("Oct 9",c),state=rwSelfState();
 const first=esc(e.name.split(" ")[0]);
 /* not submitted: say so, then when the reviewer can open it (same visibility rule) */
 const txt=state==="empty"?(p.self.st==="Off"&&!S.rwSelf?"Not part of this review cycle."
   :`Not submitted. You can view it ${sv==="Hidden until cycle end"?"when the cycle closes":sv==="During review"?`once ${first} submits it`:`once ${first} submits it and you submit your review`}.`)
  :state==="submitted"?`Submitted on ${on}.`
  :`Submitted on ${on}. You can view it ${sv==="Hidden until cycle end"?"when the cycle closes":"after you submit your review"}.`;
 const list=state==="submitted"?rwSelfList(p,e,c):{html:"",n:0,more:false};
 /* status line = the section's description, 4px under the heading; the body (answers) only when submitted and viewable */
 const card=`<div class="card"><div class="hd review-details__hd--described"><h3>Self Review</h3><p class="review-details__description">${txt}</p></div>${list.html?`<div class="bd review-details__self${list.more?" is-collapsed":""}">${list.html}</div>`:""}</div>`;
 return html.slice(0,a)+card+html.slice(b)}
/* ---- Credentials section: Figma Exploration – Lumber Web App 916:885 (card) · 912:21891 (credential types) ----
   Verified check shows unless x.verified === false (Figma shows it on expired / expiring credentials too).
   Card: 56px type tile (colour + 44px white icon, 4px corners; Figma 64px scaled 7/8) · 16px · issuer 12/500 #344054, 16px lines (+ 16px green check when verified)
   · name 16/600 #101828 (two lines max) · "Category · issued – expires" 14/400 #667085 (small dot, same color as the text; expired → red alert-circle,
   expiring soon → orange alert-triangle, 4px after). Text rows 4px apart; cards 16px apart with a #EAECF0 rule between.
   Icons: public/assets/credentials. Types: Certificate · Trainings · Membership · Licenses · Others · Education. */
const RW_CRED_TYPES={certificate:["Certificates","#86CB3C"],training:["Trainings","#2ED3B7"],membership:["Memberships","#22CCEE"],
 license:["Licenses","#528BFF"],other:["Others","#A48AFB"],education:["Education","#FD6F8E"]};
/* seed credentials → type (real data would carry its own type) */
const RW_CRED_OF={"OSHA 10":"training","OSHA 30":"training","Fall Protection":"training","Confined Space Awareness":"training","Fire Extinguisher Training":"training",
 "First Aid / CPR":"certificate","Forklift Operator":"license"};
function rwCredType(x){return x.type&&RW_CRED_TYPES[x.type]?x.type:RW_CRED_OF[x.n]||"other"}
function rwCred(x,extra){const m=(typeof CERT_META!=="undefined"&&CERT_META[x.n])||{},t=rwCredType(x),[cat,col]=RW_CRED_TYPES[t];
 const d=/^\d\d\/\d\d\/\d{4}$/.test(x.d||"")?x.d:"",iss=x.iss||(d&&m.yrs?d.slice(0,6)+(+d.slice(6)-m.yrs):"");
 const ok=x.s==="active",ex=x.s==="expired",icon=f=>`<img src="/assets/credentials/${f}" width="16" height="16" alt="">`;
 const flag=ok?"":`<span class="credential__flag" role="img" aria-label="${ex?"Expired":"Expiring soon"}" data-tip="${ex?"Expired":"Expiring soon"}">${icon(ex?"alert-circle.svg":"alert-triangle.svg")}</span>`;
 const dates=iss&&x.d?`${esc(iss)} – ${esc(x.d)}`:x.d?`Expires ${esc(x.d)}`:iss?`Issued ${esc(iss)}`:"";
 return `<article class="credential${extra?" credential--extra":""}">
  <span class="credential__tile credential__tile--${t}" style="background:${col}" aria-hidden="true"><span class="credential__icon"><img src="/assets/credentials/type-${t}.svg" alt=""></span></span>
  <div class="credential__text">
   <span class="credential__issuer"><span class="credential__issuer-name">${esc(x.by||m.by||"-")}</span>${x.verified!==false?`<span class="credential__verified" role="img" aria-label="Verified" data-tip="Verified">${icon("check-circle.svg")}</span>`:""}</span>
   <h4 class="credential__name">${esc(x.n)}</h4>
   <span class="credential__meta"><span class="credential__meta-text">${esc(cat)}${dates?` <span class="credential__dot" aria-hidden="true">·</span> <span class="credential__dates">${dates}${flag?flag.replace("credential__flag","credential__flag credential__flag--inline"):""}</span>`:""}</span>${flag}</span>
  </div>
 </article>`}
/* also the "expiring soon" example: expires 12/24/2026 → orange alert-triangle after the dates */
const RW_LONG_CRED={n:"GMAW and FCAW – Equipment and Filler Metals",by:"American Welding Society",type:"certificate",s:"expiring",iss:"12/24/2023",d:"12/24/2026"};
const RW_MORE_CREDS=[
 {n:"Forklift Operator",by:"Lumber Training",type:"license",s:"active",iss:"06/12/2024",d:"06/12/2027"},
 {n:"Associated General Contractors",by:"AGC of America",type:"membership",s:"active",iss:"01/01/2026",d:"12/31/2026"},
 {n:"B.S. Construction Management",by:"Purdue University",type:"education",s:"active",iss:"05/14/2016",d:""},
 {n:"Notary Public",by:"State of California",type:"other",s:"active",iss:"08/01/2023",d:"08/01/2027"},
 {n:"OSHA 30",by:"OSHA Outreach Training",type:"training",s:"active",iss:"02/10/2025",d:"02/10/2030"},
 {n:"Project Management Professional (PMP)",by:"Project Management Institute",type:"certificate",s:"active",iss:"09/18/2024",d:"09/18/2027"},
 {n:"LEED Green Associate",by:"U.S. Green Building Council",type:"certificate",s:"expiring",iss:"12/20/2024",d:"12/20/2026"},
 {n:"General Contractor License – Class B",by:"Contractors State License Board",type:"license",s:"active",iss:"03/02/2022",d:"03/31/2028"},
 {n:"Commercial Driver's License – Class A",by:"California DMV",type:"license",s:"expired",iss:"10/05/2021",d:"10/05/2025"},
 {n:"Scaffold Competent Person",by:"Scaffold & Access Industry Association",type:"training",s:"active",iss:"04/22/2025",d:"04/22/2028"},
 {n:"Excavation and Trenching Safety",by:"National Safety Council",type:"training",s:"active",iss:"07/08/2025",d:"07/08/2028"},
 {n:"National Association of Women in Construction",by:"NAWIC",type:"membership",s:"active",iss:"02/01/2026",d:"01/31/2027"},
 {n:"Certified Estimating Professional",by:"AACE International",type:"certificate",s:"active",iss:"11/03/2023",d:"11/03/2026"},
 {n:"Advanced Blueprint Reading",by:"Construction Industry Training Council",type:"education",s:"active",iss:"06/30/2019",d:""},
 {n:"First Responder Volunteer",by:"County Fire Department",type:"other",s:"active",iss:"05/05/2024",d:"05/05/2027"},
 {n:"Aerial Lift Operator",by:"Lumber Training",type:"license",s:"active",iss:"01/12/2026",d:"01/12/2029"},
 {n:"Hazard Communication (HazCom)",by:"OSHA Outreach Training",type:"training",s:"active",iss:"03/15/2026",d:"03/15/2027"}];
function rwCredsCard(html,e){const a=html.indexOf('<div class="card"><div class="hd"><h3>Credentials</h3>');if(a<0)return html;
 let b=html.indexOf('<div class="card"',a+1);if(b<0)b=html.length;
 /* prototype: one long-named example so the two-line name shows (added here, not to the seed data, so a refresh never hides it) */
 let certs=e.certs.some(x=>x.n.length>32)?e.certs:[...e.certs,RW_LONG_CRED];
 /* prototype: top up to 20 with samples of every type (one expired, one expiring soon), so Show More (more than 5) and every tile colour show */
 const RW_CRED_TARGET=20;
 if(certs.length<RW_CRED_TARGET)certs=[...certs,...RW_MORE_CREDS.filter(x=>!certs.some(c=>c.n===x.n))].slice(0,Math.max(certs.length,RW_CRED_TARGET));
 const more=certs.length>RW_SELF_MAX;   // more than 5 → first 5, then Show More
 const list=certs.length?`<div class="credential-list">${certs.map((x,i)=>rwCred(x,i>=RW_SELF_MAX)).join("")}</div>${more?`<button type="button" class="lb-btn lb-btn--link-blue lb-btn--sm review-details__more" aria-expanded="false" onclick="rwMore(this)"><span class="lb-btn__label">Show More</span><span class="lb-btn__icon review-details__more-icon" aria-hidden="true"></span></button>`:""}`:`<p class="review-details__self-text">No credentials on file.</p>`;
 /* heading + count: the shared neutral count badge (tabs.css .lb-tab__badge), 8px after the title */
 return html.slice(0,a)+`<div class="card"><div class="hd review-details__hd--count"><h3>Credentials</h3><span class="lb-tab__badge" aria-label="${certs.length} credential${certs.length===1?"":"s"}">${certs.length}</span></div><div class="bd credentials-body${more?" is-collapsed":""}">${list}</div></div>`+html.slice(b)}
function rwCredsLast(html){const t=html.indexOf('<h3>Credentials</h3>'),a=t<0?-1:html.lastIndexOf('<div class="card"',t);if(a<0)return html;
 const b=html.indexOf('<div class="card"',a+1);if(b<0)return html;
 return html.slice(0,a)+html.slice(b)+html.slice(a,b)}
/* Last Review: the most recent closed cycle this person was reviewed in — its name, then the rating (e.g. "Q2 2026 Field Crew Check-in · 4 · Exceeds expectations");
   none → "First review" */
function rwLastReview(e){if(!e)return "First review";
 const last=D.packets.filter(x=>x.eid===e.id&&C(x.cid)&&C(x.cid).status==="Closed"&&x.rating).pop();if(!last)return "First review";
 return `${esc(C(last.cid).name)} · ${last.rating} · ${esc(D.settings.levels[last.rating-1]||"")}`}
/* reviewee link (At a glance › Name, and the sticky bar): 24px gray avatar · name · arrow-up-right; opens the profile */
function rwPersonLink(e,tab){return `<button type="button" class="glance-person"${tab!=null?` tabindex="${tab}"`:""} onclick="openProfile(${e.id},'Performance')">${av(e.name,24)}<span class="glance-person__name">${esc(e.name)}<span class="glance-person__icon" aria-hidden="true"></span></span></button>`}
/* sticky bar: shows once the At a glance name row has scrolled under the top of the panel */
function rwPanelScroll(el){const row=el.querySelector(".review-details__body .glance-person");if(!row)return;
 const on=row.getBoundingClientRect().bottom<el.getBoundingClientRect().top+16,bar=el.querySelector(".review-details__sticky");
 el.classList.toggle("is-stuck",on);if(bar){bar.setAttribute("aria-hidden",String(!on));bar.querySelector(".glance-person").tabIndex=on?0:-1}}
function rwRows(h,e,cyc){const a=h.indexOf('<aside class="stack ctxp'),b=h.lastIndexOf("</aside>");
 if(a<0||b<0)return "";
 /* "At a glance" card (no "From Lumber" note), the same rows on every review, in this order:
    Reviewee (24px avatar · name · arrow-up-right, opens the profile; blue on hover) · Employee Code · Job Title · Crew · Hire Date · Start Date ·
    Last Review · Review Cycle · Due Date. Anything missing shows an em dash. */
 const dash="—",val=v=>v==null||v===""||v==="-"?dash:v,hire=e&&e.hire?rwHireDate(e):"";
 const rows=[["Reviewee",e?rwPersonLink(e):""],["Employee Code",e&&e.code?esc(e.code):""],["Job Title",e&&e.title?esc(e.title):""],
  ["Crew",e&&e.crew&&typeof crewName==="function"?esc(crewName(e.crew)):""],["Hire Date",hire],["Start Date",hire?rwStartDate(e):""],
  ["Last Review",e?rwLastReview(e):""],["Review Cycle",cyc?esc(cyc.c.name):""],["Due Date",cyc&&cyc.due?rwDueNum(cyc.due,cyc.c):""]]
  .map(([k,v])=>`<div><span>${k}</span><b>${val(v)}</b></div>`).join("");
 return h.slice(h.indexOf(">",a)+1,b).replace('<span class="dim sm">From Lumber</span>',"")
  .replace(/<div class="bd kv">[\s\S]*?<\/div><\/div>(?=\s*<div class="card">)/,`<div class="bd kv">${rows}</div></div>`)
  .replace('<h3>Additional notes</h3><span class="dim sm">From HR</span></div><div class="bd sm"','<h3>Additional notes</h3></div><div class="bd sm review-details__notes"')   // no "From HR" source note
  .replace('<h3>Certifications</h3>','<h3>Credentials</h3>').replace('No certifications on file.','No credentials on file.')
  }
/* ---- the form, drawn like the Review Form editor's V2 Preview (qeSecHeadV2Static / qeCardV2Static in 33-questionnaire-editor.js) but answerable ----
   Shared by this screen and the Review Form editor's Preview › Web (qeWebPreview), so both look and count the same.
   Module: name (20/600) + description (when written) · "answered/total questions" (live: rwCounts). Card: "QUESTION n" bar (+ "Only: …" tag),
   then the white block: question (red * when required), help text, data note, answer boxes for scales / ratings / options (the picked box
   turns blue), other types as fields, "Why this rating?" for low scores, and the error line. Numbers run 1…N through the whole form.
   Field names match formBody(), so readForm(), wrCollect() and wrSubmit() keep working unchanged.
   o = {e, ro, err, L ("EN" | "ES"), desc(si) → module description or ""} */
/* n = the scale level shown above the label; n == null (single / multi-select options) shows a radio / checkbox marker instead — no numbering */
function rwBox(type,name,value,checked,ro,n,label,onchange){const opt=n==null;
 return `<label class="answer-box answer-box--choice${opt?" answer-box--option":""}"><input class="answer-box__control" type="${type}" name="${name}" value="${value}" ${checked?"checked":""} ${ro?"disabled":""}${onchange?` onchange="${onchange}"`:""}>${opt?`<span class="answer-box__marker answer-box__marker--${type}" aria-hidden="true"></span>`:`<span class="answer-box__number">${n}</span>`}<span class="answer-box__label">${esc(label)}</span></label>`}
function rwAnswer(q,k,v,{ro,e,L}){const nm="q"+k,es=L==="ES",tx=x=>(es&&x[1])||x[0]||"";
 if(/scale|rating/i.test(q.type))return `<div class="${qeBoxesCls(q)}" role="radiogroup">${qeLevels(q).map((l,i)=>rwBox("radio",nm,i+1,v==String(i+1),ro,i+1,tx(l),"wrChange()")).join("")}</div>`;
 if(q.type==="Single select")return `<div class="${qeBoxesCls(q)}" role="radiogroup">${(q.o||[]).map((o,i)=>rwBox("radio",nm,i,v==String(i),ro,null,tx(o))).join("")}</div>`;
 if(q.type==="Multi-select"){const pre=v||(q.data==="Job sites worked"&&e?e.sites.map(s=>String((q.o||[]).findIndex(o=>o[0]===s))):[]);
  return `<div class="${qeBoxesCls(q)}">${(q.o||[]).map((o,i)=>rwBox("checkbox",nm,i,pre.includes(String(i)),ro,null,tx(o))).join("")}</div>`}
 if(q.type==="Checkbox")return `<label class="check-option answer-field"><input class="checkbox" type="checkbox" name="${nm}" ${v?"checked":""} ${ro?"disabled":""}><span class="check-option__title">${es?"Sí":"Yes"}</span></label>`;
 const ph=esc(qeHasPh(q)?qePh(q,es):"");
 if(q.type==="Paragraph")return `<div class="answer-field"><textarea class="input input--textarea" name="${nm}" ${ro?"disabled":""} placeholder="${ph||(es?"Escriba su respuesta":"Type your answer")}">${esc(v||"")}</textarea></div>`;
 if(q.type==="Short text")return `<div class="answer-field"><input class="input" name="${nm}" value="${esc(v||"")}" ${ro?"disabled":""} placeholder="${ph||(es?"Escriba su respuesta":"Type your answer")}" autocomplete="off"></div>`;
 return `<div class="answer-field answer-field--short">${field(q,k,v,{L:L||"EN",mode:"web",ro,e})}</div>`}
function rwCard(q,k,num,a,{ro,e,err,L}){const v=a[k],low=q.low&&v&&+v<=lowMax(q),bad=err.has(k),es=L==="ES",help=es?(q.hes||q.help):q.help;
 return `<div class="question-card question-card--v2 question-card--static review-question${bad?" qerr":""}" id="wq${k}" role="group" aria-label="${es?"Pregunta":"Question"} ${num}">
  <div class="question-card__bar question-card__bar--static"><div class="question-card__bar-start"><span class="question-card__label">${es?"Pregunta":"Question"} ${num}</span>${q.cond!=="Everyone"?`<span class="tag">${es?"Solo":"Only"}: ${esc(q.cond)}</span>`:""}</div></div>
  <div class="question-card__block">
   <p class="question-card__question">${esc(qText(q,L||"EN",e))}${q.req?`<span class="required-mark" aria-label="${es?"Obligatorio":"Required"}">*</span>`:""}</p>
   ${rwAnswer(q,k,v,{ro,e,L})}
   ${help?`<p class="question-card__help">${esc(help)}</p>`:""}
   ${low?`<div class="answer-field review-question__why"><label class="field__label">${es?"Explique su calificación":"Explain your rating"} <span class="required-mark">*</span></label><textarea class="input input--textarea" name="c${k}" ${ro?"disabled":""} placeholder="${es?"Describa qué motivó esta calificación. Obligatorio para calificaciones de ${lowMax(q)} o menos.":"Describe what led to this rating. Required for ratings of ${lowMax(q)} or lower. The employee will see this."}">${esc(a["c"+k]||"")}</textarea></div>`:""}
   ${bad?`<p class="error-text review-question__error" role="alert">${low&&!a["c"+k]?(es?"Agregue el motivo de esta calificación.":"Add a reason for this rating."):(es?"Responda esta pregunta para enviar.":"Answer this question to submit.")}</p>`:""}
  </div>
 </div>`}
/* module count: "answered/total completed" (same rule as the Review Form Preview: an empty text, unticked box or no pick isn't answered) */
const rwHas=v=>v!==undefined&&v!==null&&v!==""&&v!==false&&!(Array.isArray(v)&&!v.length);
function rwCountText(s,si,a,L){const n=s.qs.length,d=s.qs.filter((q,qi)=>rwHas(a[si+"_"+qi])).length;
 return `${d}/${n} ${L==="ES"?"completadas":"completed"}`}   // "0/2 completed"
function rwForm(t,a,o){let n=0;const first=o.e?o.e.name.split(" ")[0]:"",es=o.L==="ES";
 return t.sections.map((s,si)=>{const d=o.desc?o.desc(si):"";
  return `<section class="question-section" id="rwSec${si}">
  <div class="question-section__header question-section__header--v2"><div class="question-section__titles"><h3 class="question-section__name question-section__name--preview">${esc(((es&&(s.es||s.nes))||s.n).replace("{name}",first))}</h3>${d?`<p class="question-section__description">${esc(d)}</p>`:""}</div>
   <span class="question-section__count" data-si="${si}">${rwCountText(s,si,a,o.L)}</span></div>
  <div class="question-section__list">${s.qs.map((q,qi)=>rwCard(q,si+"_"+qi,++n,a,o)).join("")}</div>
 </section>`}).join("")}
/* refresh the module counts in place (typing doesn't re-render the page) */
function rwCounts(form,t,a,L){if(!form)return;form.querySelectorAll(".question-section__count[data-si]").forEach(el=>{const s=t.sections[+el.dataset.si];if(s)el.textContent=rwCountText(s,+el.dataset.si,a,L)})}
function rwLive(){wrCollect();const w=S.wr,p=w&&PK(w.pid);if(p)rwCounts(document.getElementById("rvForm"),T(tplOf(p,w.kind)),(p.ans||{})[w.kind]||{},"EN")}
/* Save as Draft marks this review (packet + kind) as a saved draft, which shows the Draft badge in the top bar */
const _wrSaveRw=wrSave;
wrSave=function(...a){const w=S.wr,p=w&&PK(w.pid);if(p){p.draftSaved=p.draftSaved||{};p.draftSaved[w.kind]=true}const r=_wrSaveRw(...a);rwSnap();if(rwOn()){S.wrSkip=true;const y=window.scrollY;render();window.scrollTo(0,y)}return r};
/* ---- Save as Draft → "Saving…" (disabled) for a moment → "Saved" until an answer changes (same as the New Review Cycle and Review Form editors).
   The button says it, so no "Draft saved" toast. ---- */
var RW_SAVING=false;
function rwSaveSync(){const b=document.getElementById("rwSaveBtn");if(!b||!rwOn())return;
 if(RW_SAVING){b.textContent="Saving…";b.classList.add("is-saved");b.disabled=true;b.setAttribute("aria-busy","true");return}
 wrCollect();const w=S.wr,sn=S.rwSnap,clean=!!S.rwSaved&&!!w&&!!sn&&sn.pid===w.pid&&sn.kind===w.kind&&sn.ans===rwAns();b.removeAttribute("aria-busy");
 b.textContent=clean?"Saved":"Save";b.classList.toggle("is-saved",clean);b.disabled=clean}
function rwSave(){if(RW_SAVING)return;RW_SAVING=true;rwSaveSync();
 setTimeout(()=>{RW_SAVING=false;if(!rwOn())return;const t=toast;toast=()=>{};try{wrSave()}finally{toast=t}S.rwSaved=true;rwSaveSync()},1200)}
["input","change","click"].forEach(ev=>document.addEventListener(ev,()=>{if(rwOn()&&!RW_SAVING)setTimeout(rwSaveSync,0)},true));
/* Submit Review (admin V2): when it goes through, stay on the review and show the New Review Cycle
   Review Submitted dialog (rwSubmittedDialog, below); Close (or closing it any way) goes back to where the review was opened from (rwLeave).
   Validation errors keep the page as before.
   Overall rating: the manager review's saved rating (p.rating), else the rounded average of this review's scale answers. */
function rwRating(p,kind){const t=T(tplOf(p,kind)),a=(p.ans||{})[kind]||{};
 let r=kind==="mgr"&&p.rating?+p.rating:0;
 if(!r){const v=[];t.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{const x=a[si+"_"+qi];if(/scale|rating/i.test(q.type)&&x)v.push(+x)}));
  if(v.length)r=Math.round(v.reduce((x,y)=>x+y,0)/v.length)}
 return r>=1&&r<=5?r:0}
/* the cycle's Reviewers › Allow edits after submission (x.revEdit, 14-reviewee-reviewers.js; it covers the Self Review too).
   Seeded cycles have no setting saved, so edits aren't allowed there. */
/* FOR NOW: every review shows the edit note (RW_EDIT_ALWAYS). Set it to false to go back to following the cycle's setting. */
var RW_EDIT_ALWAYS=true;
function rwCanEdit(p){if(RW_EDIT_ALWAYS)return true;const c=cycOf(p),x=c&&(c.rx||(c.wz||{}).rx);return !!(x&&x.revEdit&&x.revEdit.on)}
/* edit note: "until the due date" when this review has one, else "until the cycle end date".
   Due date = the reviewer row's Due Date in the cycle (rx.rows[key].dueN, 14-reviewee-reviewers.js): Peers for a peer review, Self for the
   Self Review, the reviewer roles for a manager review. Seeded cycles have no saved setup; their phases carry the due dates. */
function rwHasDue(p,kind){const c=cycOf(p),x=c&&(c.rx||(c.wz||{}).rx);if(!x||!x.rows)return true;
 const keys=kind==="peer"?["Peers"]:kind==="self"?["Self"]:(x.revs||[]).filter(k=>k!=="Peers");
 return keys.some(k=>{const r=x.rows[k];return !!r&&r.dueN!==""&&r.dueN!=null})}
function rwEditNote(p,kind){return ` You can still edit it until the ${rwHasDue(p,kind)?"due date":"cycle end date"}.`}
/* Review Submitted dialog (Figma Exploration 942:5138, styles: 32-review-write-editor.css): rating hero (tone per rating 1–5,
   a check when there's no rating), centered title + description, one Close button. Closing it any way leaves the page (rwLeave). */
function rwSubmittedDialog({name,label,r,note,cycle}){
 const lvl=r?D.settings.levels[r-1]||"":"";
 if(!/peer/i.test(label))label="review";   /* only peer reviews are named as such; manager / self reviews are just "review" */
 const cyc=cycle?` for <b>${esc(cycle)}</b>`:"";
 const text=r?`<b>${esc(name)}</b>'s ${esc(label)}${cyc} has been submitted.`
  :`<b>${esc(name)}</b>'s ${esc(label)}${cyc} has been submitted successfully.`;
 if(!r)return successDialog({title:"Review Submitted",text:text+note});   /* no rating: the shared success dialog (check on the left over the circles), same as other success dialogs */
 openModal(`<div class="submitted-dialog__hero${r?" submitted-dialog__hero--rated":""}${r&&r<5?` submitted-dialog__hero--r${r}`:""}"><div class="submitted-dialog__stage" aria-hidden="true"><span class="submitted-dialog__rays"></span>
   <span class="submitted-dialog__badge">${r||`<img src="/assets/icons/check-white.svg" width="40" height="40" alt="">`}</span></div>${r?`<p class="submitted-dialog__level"><b>${r}${lvl?` · ${esc(lvl)}`:""}</b>.</p>`:""}</div>
  <div class="submitted-dialog__body"><div class="submitted-dialog__text"><h2 class="submitted-dialog__title" id="submittedTitle">Review Submitted</h2><p class="submitted-dialog__description">${text}${note}</p></div>
  <div class="submitted-dialog__actions"><button type="button" class="lb-btn lb-btn--secondary" onclick="closeModal()">Close</button></div></div>`,480);
 const m=document.querySelector("#layer .mbg .modal");if(m){m.classList.add("submitted-dialog");m.setAttribute("aria-labelledby","submittedTitle");const b=m.querySelector(".lb-btn");if(b)b.focus()}}
const _wrSubmitRw=wrSubmit;
/* Submit Review asks first (confirmDialog, 31-listing-filters.js — same as Create on New Review Cycle / New Review Form), once nothing is
   missing; missing answers go straight to the error state. Save Changes on a submitted review doesn't ask. */
function rwMissing(){wrCollect();const w=S.wr,p=PK(w.pid),e=E(p.eid),t=T(tplOf(p,w.kind)),a=(p.ans||{})[w.kind]||{};let n=0;
 t.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{const k=si+"_"+qi,v=a[k];if(q.cond!=="Everyone"&&!e.title.match(/Lead|Foreman/))return;
  if(q.req&&(v===undefined||v===""||v===false||(Array.isArray(v)&&!v.length)))n++;else if(q.low&&v&&+v<=lowMax(q)&&!(a["c"+k]||"").trim())n++}));
 if(!a.certack)n++;return n}
wrSubmit=function(...args){if(!rwOn())return _wrSubmitRw(...args);
 const w=S.wr,p=PK(w.pid),it=rwItem(p,w.kind);
 if((it&&it.st==="Submitted")||rwMissing())return rwSubmitNow(...args);
 const label=((it&&it.label)||"Review").toLowerCase();
 confirmDialog({icon:"check",tone:"primary",title:"Are you sure you want to submit?",
  desc:`Once submitted, <b>${esc(E(p.eid).name)}</b>'s ${esc(label)} is shared with the review cycle.${rwCanEdit(p)?rwEditNote(p,w.kind):" You won't be able to edit it afterwards."}`,
  cancel:"Keep Reviewing",confirm:"Submit",onOk:()=>{closeModal();rwSubmitNow(...args)}})};
function rwSubmitNow(...args){
 const w={...S.wr},p=PK(w.pid),e=E(p.eid),from=S.wrFrom,t0=window.toast;let ok=false;
 window.toast=function(m,...r){if(S.wrErr&&S.wrErr.size)return t0(m,...r)};   // the "Submitted … Next: …" toast is replaced by the dialog
 /* wrSubmit (app.js) moves on to the next review (openWrite) or My Reviews (nav) — here you stay on this one, so both are held off */
 const ow=openWrite,nv=nav;openWrite=()=>{};nav=()=>{};
 try{_wrSubmitRw(...args)}finally{window.toast=t0;openWrite=ow;nav=nv}
 ok=!(S.wrErr&&S.wrErr.size);
 /* wrSubmit only marks manager reviews and the foreman's notes; a peer review (HR admin's My Tasks) is marked here */
 const it=rwItem(p,w.kind);if(ok&&it&&it.x&&w.kind==="peer"&&it.x.st!=="Submitted"){it.x.st="Submitted";log(p,"Peer review submitted","g",it.x.by)}
 if(!ok)return;
 /* stay on this review (now Submitted) under the success dialog; closing it any way (Done, ×, Escape, backdrop) leaves the page (rwLeave) */
 const y=window.scrollY;S.wr=w;S.wrFrom=from;S.wrErr=new Set();render();rwSnap();window.scrollTo(0,y);
 const label=(it&&it.label)||"Review";S.rwDoneLeave=true;
 rwSubmittedDialog({name:e.name,cycle:(C(p.cid)||{}).name,label:label.toLowerCase(),r:(window.FEATURES&&FEATURES.ratedSuccess===false)?null:rwRating(p,w.kind),note:rwCanEdit(p)?rwEditNote(p,w.kind):""})}
var _rwCloseModal=closeModal;closeModal=function(){const r=_rwCloseModal.apply(this,arguments);if(S.rwDoneLeave&&!$("#layer .mbg")){S.rwDoneLeave=false;rwLeave()}return r};
const _vWriteRw=V.write;
V.write=(...a)=>{const h=_vWriteRw(...a);if(!rwOn())return h;
 const w=S.wr,p=PK(w.pid),e=E(p.eid),c=cycOf(p),t=T(tplOf(p,w.kind)),ans=(p.ans||{})[w.kind]||{};
 const it=rwItem(p,w.kind),submitted=it&&it.st==="Submitted";
 const ro=submitted&&(c.status==="Closed"||DONE.includes(p.st)||["In calibration","Disputed","Recalled"].includes(p.st));
 const due=(((c.phases||[]).find(ph=>/manager/i.test(ph.n))||{}).e||"Oct 30");
 const an=answered(p,w.kind),expired=e.certs.filter(x=>x.s==="expired");
 const first=esc(e.name.split(" ")[0]);
 const status=submitted?pill("Submitted"):(p.draftSaved||{})[w.kind]?pill("Draft"):"";   // gray Draft badge (same as cycle / form editors) only after Save as Draft
 const notes=[
  ro?banner("warning",`Submitted. Ratings were calibrated and shared, so changes go through HR.`,{action:`<button type="button" class="lb-btn lb-btn--secondary lb-btn--sm lb-banner__action" onclick="reqReopen(${p.id})">Request Reopen</button>`})
   :submitted?banner("info",`Submitted. You can still edit until the phase closes on ${due}.`):"",
  S.wrErr.size?banner("error",`<b>${S.wrErr.size} item${S.wrErr.size>1?"s":""}</b> need${S.wrErr.size>1?"":"s"} attention before you can submit. They're marked in red below.`,{live:true,icon:"alert-error-fill.svg"}):""].join("");
 return `<div class="editor editor--questionnaire editor--review">
 <header class="editor__header">
  <div class="editor__heading"><button type="button" class="lb-btn lb-btn--link-gray editor__exit" onclick="rwExit()"><span class="lb-btn__icon lb-btn__icon--close" aria-hidden="true"></span><span class="lb-btn__label">Exit</span></button><span class="editor__divider" aria-hidden="true"></span>
   <div class="review-heading"><div class="editor__title-group"><h1 class="editor__title">${esc(c.name)}: ${esc(e.name)}</h1>${status}</div></div></div>
  <div class="editor__actions">${ro?"":`<button type="button" class="lb-btn lb-btn--secondary editor__save" id="rwSaveBtn" onclick="rwSave()">Save</button><button type="button" class="lb-btn lb-btn--primary" onclick="wrSubmit()">${submitted?"Save Changes":"Submit Review"}</button>`}</div>
 </header>
 <div class="editor__body">
  <div class="editor__canvas">
   <article class="questionnaire-sheet review-sheet">
    ${submitted?wzPvRating(rwRating(p,w.kind)):""}
    <header class="questionnaire-sheet__header">
     <h2 class="questionnaire-sheet__title">${esc(t.name)}</h2>
     ${t.desc&&t.desc.trim()?`<p class="questionnaire-sheet__description">${esc(t.desc)}</p>`:""}
     ${notes}
    </header>
    <hr class="questionnaire-sheet__divider">
    <form id="rvForm" class="review-sheet__form" onsubmit="event.preventDefault()" oninput="rwLive()" onchange="rwLive()">${rwForm(t,ans,{e,ro,err:S.wrErr})}
     ${`<div class="review-ack${S.wrErr.has("cert")?" qerr":""}"><label class="check-option"><input class="checkbox" type="checkbox" id="certack" ${ans.certack||submitted?"checked":""} ${ro?"disabled":""}><span class="check-option__text"><span class="check-option__title">I've reviewed ${first}'s credentials.</span></span></label>
      ${S.wrErr.has("cert")?`<p class="error-text review-question__error" role="alert">Confirm you've reviewed their credentials to submit.</p>`:""}</div>`}
    </form>
   </article>
  </div>
  <aside class="settings-panel review-details" aria-label="Review Details" onscroll="rwPanelScroll(this)">
   <div class="review-details__sticky" aria-hidden="true">${rwPersonLink(e,-1)}</div>
   <div class="review-details__body">${rwCredsLast(rwCredsCard(rwSelfCard(rwRows(h,e,{c,due,submitted}),p,e,c,submitted),e))}</div>
  </aside>
 </div>
</div>`};
/* full-page mode (hides the Lumber top nav), like the cycle and review form editors */
const _renderRw=render;render=function(...a){const r=_renderRw(...a);if(rwOn()){document.body.classList.add("focusmode");rwSaveSync()}return r};   // keep Saving… / Saved across re-renders
