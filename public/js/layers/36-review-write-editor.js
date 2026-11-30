/* ===== V2 admin review form (HR admin writing a review from My Tasks / the dashboard): full-page editor laid out like Add / Edit Review Form
   (33-questionnaire-editor.js). Styles: src/styles/32-review-write-editor.css
   Top bar: Exit | employee name (+ Draft / Submitted) · Save as Draft · Submit Review (the profile opens from the link after the name in Reviewee at a glance).
   Left: grey canvas with one white sheet (review type, cycle + due date, progress, then each module's questions as cards).
   Right: 480px "Review Details" panel, always open and without a header (Reviewee at a glance · Credentials · Self-evaluation · Additional notes,
   same cards as V.write's aside),
   The canvas toolbar only appears for the "n of N to do ‹ ›" pager. The fixed bottom bar (.wrfoot) is gone: its actions live in the top bar.
   Only for S.role==="admin" on V2; foremen, supers and V1 keep the regular page. ===== */
function rwOn(){return S.view==="write"&&S.role==="admin"&&typeof perfV2==="function"&&perfV2()}
/* remember the page the review was opened from, so Exit goes back there */
const _openWriteRw=openWrite;
openWrite=function(...a){if(S.view!=="write")S.wrFrom=S.view;const r=_openWriteRw(...a);rwSnap();return r};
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
/* Self-evaluation section: Submitted badge + one line, 14/400 tertiary — when it was submitted and when it can be opened (View button once it can).
   Same visibility rule as V.write (cycle selfVis: During review · After reviewer submits · Hidden until cycle end). The seed date is "Oct 9". */
function rwSelfCard(html,p,e,c,submitted){const a=html.indexOf('<div class="card"><div class="hd"><h3>Self-evaluation</h3>');if(a<0)return html;
 let b=html.indexOf('<div class="card"',a+1);if(b<0)b=html.length;
 const sv=(typeof csRx==="function"&&csRx(c).selfVis)||D.settings.selfVis,st=p.self.st,on=rwDueNum("Oct 9",c);
 const open=st==="Submitted"&&(sv==="During review"||(sv==="After reviewer submits"&&submitted)||c.status==="Closed");
 const txt=st==="Off"?"Not part of this review cycle."
  :st!=="Submitted"?`${esc(e.name.split(" ")[0])} hasn't submitted it yet.`
  :open?`Submitted on ${on}.`
  :`Submitted on ${on}. You can view it ${sv==="Hidden until cycle end"?"when the cycle closes":"after you submit your review"}.`;
 const card=`<div class="card"><div class="hd"><h3>Self-evaluation</h3>${st==="Submitted"?pill("Submitted"):""}</div><div class="bd review-details__self"><p class="review-details__self-text">${txt}</p>${open?`<button type="button" class="lb-btn lb-btn--secondary lb-btn--sm" onclick="viewForm(${p.id},'self')">View Self-evaluation</button>`:""}</div></div>`;
 return html.slice(0,a)+card+html.slice(b)}
function rwCredsLast(html){const a=html.indexOf('<div class="card"><div class="hd"><h3>Credentials</h3>');if(a<0)return html;
 const b=html.indexOf('<div class="card"',a+1);if(b<0)return html;
 return html.slice(0,a)+html.slice(b)+html.slice(a,b)}
/* reviewee row (48px avatar · name over employee code · View Profile): pinned at the top of the panel; its bottom rule shows once the panel scrolls */
function rwPerson(e){return `<div class="review-person">${av(e.name,48)}<div class="review-person__text"><span class="review-person__name">${esc(e.name)}</span>${e.code?`<span class="review-person__code">${esc(e.code)}</span>`:""}</div><button type="button" class="lb-btn lb-btn--link-blue lb-btn--sm review-person__link" onclick="openProfile(${e.id},'Performance')"><span class="lb-btn__label">View Profile</span></button></div>`}
function rwPanelScroll(el){el.classList.toggle("is-scrolled",el.scrollTop>0)}
function rwRows(h,e,cyc){const a=h.indexOf('<aside class="stack ctxp'),b=h.lastIndexOf("</aside>");
 if(a<0||b<0)return "";
 /* "At a glance" card: no heading; it opens with the reviewee (40px avatar · name over employee code · View Profile link on the right),
    then Review Cycle · Due Date (or Status) and the Lumber rows */
 return h.slice(h.indexOf(">",a)+1,b).replace('<div class="hd"><h3>At a glance</h3><span class="dim sm">From Lumber</span></div>',"")
  .replace('<div class="bd kv">',`<div class="bd kv">${cyc?`<div><span>Review Cycle</span><b>${esc(cyc.c.name)}</b></div><div><span>${cyc.submitted?"Status":"Due Date"}</span><b>${cyc.submitted?"Submitted":rwDueNum(cyc.due,cyc.c)}</b></div>`:""}`)
  .replace('<div><span>Title</span>','<div><span>Job Title</span>').replace('<div><span>Last review</span>','<div><span>Last Review</span>')
  .replace('<h3>Additional notes</h3><span class="dim sm">From HR</span></div><div class="bd sm"','<h3>Additional notes</h3></div><div class="bd sm review-details__notes"')   // no "From HR" source note
  .replace('<h3>Certifications</h3>','<h3>Credentials</h3>').replace('No certifications on file.','No credentials on file.')
  .replace(/<div><span>Hired<\/span><b>[^<]*<\/b><\/div>/,()=>e&&e.hire?`<div><span>Hire Date</span><b>${rwHireDate(e)}</b></div><div><span>Start Date</span><b>${rwStartDate(e)}</b></div>`:"")}   // reviewee's name as the first row; "Title" reads "Job Title"
/* ---- the form, drawn like the Review Form editor's V2 Preview (qeSecHeadV2Static / qeCardV2Static in 33-questionnaire-editor.js) but answerable ----
   Shared by this screen and the Review Form editor's Preview › Web (qeWebPreview), so both look and count the same.
   Module: name (20/600) + description (when written) · "answered/total questions" (live: rwCounts). Card: "QUESTION n" bar (+ "Only: …" tag),
   then the white block: question (red * when required), help text, data note, answer boxes for scales / ratings / options (the picked box
   turns blue), other types as fields, "Why this rating?" for low scores, and the error line. Numbers run 1…N through the whole form.
   Field names match formBody(), so readForm(), wrCollect() and wrSubmit() keep working unchanged.
   o = {e, ro, err, L ("EN" | "ES"), desc(si) → module description or ""} */
function rwBox(type,name,value,checked,ro,n,label,onchange){
 return `<label class="answer-box answer-box--choice"><input class="answer-box__control" type="${type}" name="${name}" value="${value}" ${checked?"checked":""} ${ro?"disabled":""}${onchange?` onchange="${onchange}"`:""}><span class="answer-box__number">${n}</span><span class="answer-box__label">${esc(label)}</span></label>`}
function rwAnswer(q,k,v,{ro,e,L}){const nm="q"+k,es=L==="ES",tx=x=>(es&&x[1])||x[0]||"";
 if(/scale|rating/i.test(q.type))return `<div class="${qeBoxesCls(q)}" role="radiogroup">${qeLevels(q).map((l,i)=>rwBox("radio",nm,i+1,v==String(i+1),ro,i+1,tx(l),"wrChange()")).join("")}</div>`;
 if(q.type==="Single select")return `<div class="${qeBoxesCls(q)}" role="radiogroup">${(q.o||[]).map((o,i)=>rwBox("radio",nm,i,v==String(i),ro,i+1,tx(o))).join("")}</div>`;
 if(q.type==="Multi-select"){const pre=v||(q.data==="Job sites worked"&&e?e.sites.map(s=>String((q.o||[]).findIndex(o=>o[0]===s))):[]);
  return `<div class="${qeBoxesCls(q)}">${(q.o||[]).map((o,i)=>rwBox("checkbox",nm,i,pre.includes(String(i)),ro,i+1,tx(o))).join("")}</div>`}
 if(q.type==="Checkbox")return `<label class="check-option answer-field"><input class="checkbox" type="checkbox" name="${nm}" ${v?"checked":""} ${ro?"disabled":""}><span class="check-option__title">${es?"Sí":"Yes"}</span></label>`;
 const ph=esc(qeHasPh(q)?qePh(q,es):"");
 if(q.type==="Paragraph")return `<div class="answer-field"><textarea class="input input--textarea" name="${nm}" ${ro?"disabled":""} placeholder="${ph||(es?"Escriba su respuesta":"Type your answer")}">${esc(v||"")}</textarea></div>`;
 if(q.type==="Short text")return `<div class="answer-field"><input class="input" name="${nm}" value="${esc(v||"")}" ${ro?"disabled":""} placeholder="${ph}" autocomplete="off"></div>`;
 return `<div class="answer-field answer-field--short">${field(q,k,v,{L:L||"EN",mode:"web",ro,e})}</div>`}
function rwCard(q,k,num,a,{ro,e,err,L}){const v=a[k],low=q.low&&v&&+v<=2,bad=err.has(k),es=L==="ES",help=es?(q.hes||q.help):q.help;
 return `<div class="question-card question-card--v2 question-card--static review-question${bad?" qerr":""}" id="wq${k}" role="group" aria-label="${es?"Pregunta":"Question"} ${num}">
  <div class="question-card__bar question-card__bar--static"><div class="question-card__bar-start"><span class="question-card__label">${es?"Pregunta":"Question"} ${num}</span>${q.cond!=="Everyone"?`<span class="tag">${es?"Solo":"Only"}: ${esc(q.cond)}</span>`:""}</div></div>
  <div class="question-card__block">
   <p class="question-card__question">${esc(qText(q,L||"EN",e))}${q.req?`<span class="required-mark" aria-label="${es?"Obligatorio":"Required"}">*</span>`:""}</p>
   ${help?`<p class="question-card__help">${esc(help)}</p>`:""}
   ${e&&q.data?`<div class="question-card__note">${dataNote(q,e)}</div>`:""}
   ${rwAnswer(q,k,v,{ro,e,L})}
   ${low?`<div class="answer-field review-question__why"><label class="field__label">${es?"¿Por qué esta calificación?":"Why this rating?"} <span class="required-mark">*</span></label><textarea class="input input--textarea" name="c${k}" ${ro?"disabled":""} placeholder="${es?"Obligatorio para calificaciones de 2 o menos.":"Required for ratings of 2 or lower. The employee sees this."}">${esc(a["c"+k]||"")}</textarea></div>`:""}
   ${bad?`<p class="error-text review-question__error" role="alert">${low&&!a["c"+k]?(es?"Agregue el motivo de esta calificación.":"Add a reason for this rating."):(es?"Responda esta pregunta para enviar.":"Answer this question to submit.")}</p>`:""}
  </div>
 </div>`}
/* module count: "answered/total questions" (same rule as the Review Form Preview: an empty text, unticked box or no pick isn't answered) */
const rwHas=v=>v!==undefined&&v!==null&&v!==""&&v!==false&&!(Array.isArray(v)&&!v.length);
function rwCountText(s,si,a,L){const n=s.qs.length,d=s.qs.filter((q,qi)=>rwHas(a[si+"_"+qi])).length;
 return `${d}/${n} ${L==="ES"?"pregunta":"question"}${n===1?"":"s"}`}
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
const _vWriteRw=V.write;
V.write=(...a)=>{const h=_vWriteRw(...a);if(!rwOn())return h;
 const w=S.wr,p=PK(w.pid),e=E(p.eid),c=cycOf(p),t=T(tplOf(p,w.kind)),ans=(p.ans||{})[w.kind]||{};
 const it=myItems().find(i=>i.p.id===p.id&&i.kind===w.kind),submitted=it&&it.st==="Submitted";
 const ro=submitted&&(c.status==="Closed"||DONE.includes(p.st)||["In calibration","Disputed","Recalled"].includes(p.st));
 const due=(((c.phases||[]).find(ph=>/manager/i.test(ph.n))||{}).e||"Oct 30");
 const an=answered(p,w.kind),expired=e.certs.filter(x=>x.s==="expired"),q=myTodos(),ix=q.findIndex(i=>i.p.id===p.id&&i.kind===w.kind);
 const first=esc(e.name.split(" ")[0]);
 const status=submitted?pill("Submitted"):(p.draftSaved||{})[w.kind]?pill("Draft"):"";   // gray Draft badge (same as cycle / form editors) only after Save as Draft
 const notes=[
  ro?banner("warning",`Submitted. Ratings were calibrated and shared, so changes go through HR.`,{action:`<button type="button" class="lb-btn lb-btn--secondary lb-btn--sm lb-banner__action" onclick="reqReopen(${p.id})">Request Reopen</button>`})
   :submitted?banner("info",`Submitted. You can still edit until the phase closes on ${due}.`):"",
  S.wrErr.size?banner("error",`<b>${S.wrErr.size} item${S.wrErr.size>1?"s need":" needs"} attention before you can submit.</b> They're marked in red below.`,{live:true}):""].join("");
 const pager=ix>=0&&q.length>1?`<div class="review-pager"><span class="review-pager__label">${ix+1} of ${q.length} to do</span>
   <button type="button" class="${qeIconBtnCls()}" aria-label="Previous review" data-tip="Previous" ${ix>0?"":"disabled"} onclick="wrGo(${ix-1})">${qeAssetIcon("/assets/icons/chevron-left.svg")}</button>
   <button type="button" class="${qeIconBtnCls()}" aria-label="Next review" data-tip="Next" ${ix<q.length-1?"":"disabled"} onclick="wrGo(${ix+1})">${qeAssetIcon("/assets/icons/chevron-right.svg")}</button></div>`:"";
 return `<div class="editor editor--questionnaire editor--review">
 <header class="editor__header">
  <div class="editor__heading"><button type="button" class="lb-btn lb-btn--link-gray editor__exit" onclick="rwExit()"><span class="lb-btn__icon lb-btn__icon--close" aria-hidden="true"></span><span class="lb-btn__label">Exit</span></button><span class="editor__divider" aria-hidden="true"></span>
   <div class="review-heading"><div class="editor__title-group"><h1 class="editor__title">${esc(c.name)} <span class="review-heading__dot" aria-hidden="true">•</span><span class="sr-only">,</span> ${esc(e.name)}</h1>${status}</div></div></div>
  <div class="editor__actions">${ro?"":`<button type="button" class="lb-btn lb-btn--secondary" onclick="wrSave()">Save as Draft</button><button type="button" class="lb-btn lb-btn--primary" onclick="wrSubmit()">${submitted?"Save Changes":"Submit Review"}</button>`}</div>
 </header>
 <div class="editor__body">
  <div class="editor__canvas">
   ${pager?`<div class="canvas-toolbar">${pager}</div>`:""}
   <article class="questionnaire-sheet review-sheet">
    <header class="questionnaire-sheet__header">
     <h2 class="questionnaire-sheet__title">${esc(t.name)}</h2>
     ${t.desc&&t.desc.trim()?`<p class="questionnaire-sheet__description">${esc(t.desc)}</p>`:""}
     ${notes}
    </header>
    <hr class="questionnaire-sheet__divider">
    <form id="rvForm" class="review-sheet__form" onsubmit="event.preventDefault()" oninput="rwLive()" onchange="rwLive()">${rwForm(t,ans,{e,ro,err:S.wrErr})}
     ${expired.length?`<div class="review-ack${S.wrErr.has("cert")?" qerr":""}"><label class="check-option"><input class="checkbox" type="checkbox" id="certack" ${ans.certack?"checked":""} ${ro?"disabled":""}><span class="check-option__text"><span class="check-option__title">I've reviewed ${first}'s credentials.</span><span class="check-option__description">${expired.length} expired: ${expired.map(x=>esc(x.n)).join(", ")}</span></span></label>
      ${S.wrErr.has("cert")?`<p class="error-text review-question__error" role="alert">Confirm you've reviewed their credentials to submit.</p>`:""}</div>`:""}
    </form>
   </article>
  </div>
  <aside class="settings-panel review-details" aria-label="Review Details" onscroll="rwPanelScroll(this)">
   <div class="review-details__head">${rwPerson(e)}</div>
   <div class="review-details__body">${rwCredsLast(rwSelfCard(rwRows(h,e,{c,due,submitted}),p,e,c,submitted))}</div>
  </aside>
 </div>
</div>`};
/* full-page mode (hides the Lumber top nav), like the cycle and review form editors */
const _renderRw=render;render=function(...a){const r=_renderRw(...a);if(rwOn())document.body.classList.add("focusmode");return r};
