/* ===== V2 admin review form (HR admin writing a review from My Tasks / the dashboard): full-page editor laid out like Add / Edit Review Form
   (33-questionnaire-editor.js). Styles: src/styles/32-review-write-editor.css
   Top bar: Exit | employee name (+ Draft / Submitted) · View Profile · Save as Draft · Submit Review.
   Left: grey canvas with one white sheet (review type, cycle + due date, progress, then each module's questions as cards).
   Right: 560px "Review Details" panel (At a glance · Certifications · Self-evaluation · Additional notes, same cards as V.write's aside), × closes it,
   the canvas toolbar's "Review Details" button brings it back (S.wrPanel). The fixed bottom bar (.wrfoot) is gone: its actions live in the top bar.
   Only for S.role==="admin" on V2; foremen, supers and V1 keep the regular page. ===== */
function rwOn(){return S.view==="write"&&S.role==="admin"&&typeof perfV2==="function"&&perfV2()}
/* remember the page the review was opened from, so Exit goes back there */
const _openWriteRw=openWrite;
openWrite=function(...a){if(S.view!=="write")S.wrFrom=S.view;return _openWriteRw(...a)};
function rwExit(){wrCollect();const to=S.wrFrom&&S.wrFrom!=="write"?S.wrFrom:"home";S.wrFrom=null;nav(to)}
function rwPanel(on){wrCollect();S.wrSkip=true;S.wrPanel=on;const y=window.scrollY;render();window.scrollTo(0,y)}
function rwRows(h){const a=h.indexOf('<aside class="stack ctxp'),b=h.lastIndexOf("</aside>");
 return a<0||b<0?"":h.slice(h.indexOf(">",a)+1,b)}
/* module header: name left, "n questions" right (same row as the Review Form editor's .question-section__header) */
function rwSections(html,t){let i=0;
 return html.replace(/<div class="wsec"><h3>([\s\S]*?)<\/h3>/g,(m,name)=>{const s=t.sections[i++],n=s?s.qs.length:0;
  return `<section class="wsec"><div class="wsec__header"><h3 class="wsec__title">${name}</h3><span class="wsec__count">${n} question${n===1?"":"s"}</span></div>`})
  .replace(/<\/div><\/div>(?=<section class="wsec"|$)/g,"</div></section>")}
const _vWriteRw=V.write;
V.write=(...a)=>{const h=_vWriteRw(...a);if(!rwOn())return h;
 const w=S.wr,p=PK(w.pid),e=E(p.eid),c=cycOf(p),t=T(tplOf(p,w.kind)),ans=(p.ans||{})[w.kind]||{};
 const it=myItems().find(i=>i.p.id===p.id&&i.kind===w.kind),submitted=it&&it.st==="Submitted";
 const ro=submitted&&(c.status==="Closed"||DONE.includes(p.st)||["In calibration","Disputed","Recalled"].includes(p.st));
 const due=(((c.phases||[]).find(ph=>/manager/i.test(ph.n))||{}).e||"Oct 30");
 const an=answered(p,w.kind),expired=e.certs.filter(x=>x.s==="expired"),q=myTodos(),ix=q.findIndex(i=>i.p.id===p.id&&i.kind===w.kind);
 const panel=S.wrPanel!==false,first=esc(e.name.split(" ")[0]);
 const status=submitted?pill("Submitted"):an.done?'<span class="pill b">Draft</span>':"";
 const notes=[
  ro?banner("warning",`Submitted. Ratings were calibrated and shared, so changes go through HR.`,{action:`<button type="button" class="lb-btn lb-btn--secondary lb-btn--sm lb-banner__action" onclick="reqReopen(${p.id})">Request Reopen</button>`})
   :submitted?banner("info",`Submitted. You can still edit until the phase closes on ${due}.`):"",
  S.wrErr.size?banner("error",`<b>${S.wrErr.size} item${S.wrErr.size>1?"s need":" needs"} attention before you can submit.</b> They're marked in red below.`,{live:true}):""].join("");
 const pager=ix>=0&&q.length>1?`<div class="review-pager"><span class="review-pager__label">${ix+1} of ${q.length} to do</span>
   <button type="button" class="${qeIconBtnCls()}" aria-label="Previous review" data-tip="Previous" ${ix>0?"":"disabled"} onclick="wrGo(${ix-1})">${qeAssetIcon("/assets/icons/chevron-left.svg")}</button>
   <button type="button" class="${qeIconBtnCls()}" aria-label="Next review" data-tip="Next" ${ix<q.length-1?"":"disabled"} onclick="wrGo(${ix+1})">${qeAssetIcon("/assets/icons/chevron-right.svg")}</button></div>`:"<span></span>";
 return `<div class="editor editor--questionnaire editor--review">
 <header class="editor__header">
  <div class="editor__heading"><button type="button" class="lb-btn lb-btn--link-gray editor__exit" onclick="rwExit()"><span class="lb-btn__icon lb-btn__icon--close" aria-hidden="true"></span><span class="lb-btn__label">Exit</span></button><span class="editor__divider" aria-hidden="true"></span>
   ${status?`<div class="editor__title-group"><h1 class="editor__title">${esc(e.name)}</h1>${status}</div>`:`<h1 class="editor__title">${esc(e.name)}</h1>`}</div>
  <div class="editor__actions"><button type="button" class="lb-btn lb-btn--secondary" onclick="openProfile(${e.id},'Performance')">View Profile</button>
   ${ro?"":`<button type="button" class="lb-btn lb-btn--secondary" onclick="wrSave()">Save as Draft</button><button type="button" class="lb-btn lb-btn--primary" onclick="wrSubmit()">${submitted?"Save Changes":"Submit Review"}</button>`}</div>
 </header>
 <div class="editor__body">
  <div class="editor__canvas">
   <div class="canvas-toolbar">${pager}${panel?"":`<div class="canvas-toolbar__actions"><button type="button" class="lb-btn lb-btn--secondary" onclick="rwPanel(true)">Review Details</button></div>`}</div>
   <article class="questionnaire-sheet review-sheet">
    <header class="questionnaire-sheet__header">
     <h2 class="questionnaire-sheet__title">${it?it.label:"Review"}</h2>
     <p class="questionnaire-sheet__description">${esc(c.name)} · ${submitted?"Submitted":"Due "+due}</p>
     <p class="review-sheet__progress">${an.done} of ${an.tot} answered${ro?"":" · draft saves automatically"}</p>
     ${notes}
    </header>
    <form id="rvForm" class="review-sheet__form" onsubmit="event.preventDefault()" onchange="wrCollect()">${rwSections(formBody(t,ans,{e,ro,err:S.wrErr}),t)}
     ${expired.length?`<div class="wq review-sheet__ack ${S.wrErr.has("cert")?"qerr":""}"><label class="opt"><input type="checkbox" id="certack" ${ans.certack?"checked":""} ${ro?"disabled":""}> <span><b>I've reviewed ${first}'s credentials.</b></span></label>${S.wrErr.has("cert")?`<div class="err">Confirm you've reviewed their credentials to submit.</div>`:""}</div>`:""}
    </form>
   </article>
  </div>
  ${panel?`<aside class="settings-panel review-details" aria-label="Review Details">
   <header class="settings-panel__header"><h2 class="settings-panel__title">Review Details</h2>
    <button type="button" class="${qeIconBtnCls()}" aria-label="Close Review Details" data-tip="Close" onclick="rwPanel(false)">${qeAssetIcon("/assets/x-close-header-20.svg")}</button></header>
   <div class="review-details__body">${rwRows(h)}</div>
  </aside>`:""}
 </div>
</div>`};
/* full-page mode (hides the Lumber top nav), like the cycle and review form editors */
const _renderRw=render;render=function(...a){const r=_renderRw(...a);if(rwOn())document.body.classList.add("focusmode");return r};
