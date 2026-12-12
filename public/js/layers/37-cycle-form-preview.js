/* ===== V2 New Review Cycle and review cycle details (Questionnaires eye buttons): Preview on a review form opens the Review Form editor's own preview in a side panel that slides in from the right:
   English · Español (left) and Web · Mobile App (right) in the canvas toolbar, then the web sheet or the phone mockup
   (33-questionnaire-editor.js › qeToolbar / qeWebPreview / qePhone). Those read the editor state S.bld, so while the preview is open
   S.bld holds a preview-only state (wzPv:true) and the editor's own S.bld is parked in S.wzPvBld; closing puts it back.
   Answers are dummy and never saved. Esc, × or a click on the dimmed page closes (the panel slides back out). V1 keeps the old preview drawer. Styles: src/styles/33-cycle-form-preview.css ===== */
var _previewTplWzPv=previewTpl;
previewTpl=function(id){if(!perfV2())return _previewTplWzPv(id);wzPvOpen(id)};   // V2: every review form preview uses this panel (cards look, Scenarios › Review Form editor)
/* open on the page it was opened from (S.bld.pvView); navigating away drops it */
function wzPvOn(){return !!S.bld&&!!S.bld.wzPv&&S.view===S.bld.pvView}
function wzPvOpen(id,extra){const t=T(id);if(!t)return;if(!t.sections)t.sections=sampleSections(id);
 if(!(S.bld&&S.bld.wzPv))S.wzPvBld=S.bld;
 S.bld={id:t.id,sel:null,add:null,lang:"EN",device:"web",preview:true,pvAns:{},wzPv:true,pvView:S.view,...(extra||{})};render();
 const c=document.querySelector("#formPreview .form-preview__close");if(c)c.focus({preventScroll:true})}
/* close: slide the panel out, then drop the preview state (no animation when reduced motion is on) */
function wzPvClose(){if(!(S.bld&&S.bld.wzPv))return;const el=document.querySelector("#formPreview .form-preview");
 const done=()=>{if(!(S.bld&&S.bld.wzPv))return;S.bld=S.wzPvBld||null;S.wzPvBld=null;render()};
 if(!el||matchMedia("(prefers-reduced-motion: reduce)").matches)return done();
 if(el.classList.contains("form-preview--leave"))return;el.classList.remove("form-preview--enter");el.classList.add("form-preview--leave");setTimeout(done,220)}
/* Use This Form (header, only when opened from a reviewer row's Questionnaire picker in New Review Cycle: S.bld.useFor = that row's key):
   drops the preview and picks this form for that row, same as clicking it in the picker */
function wzPvUse(){if(!(S.bld&&S.bld.wzPv&&S.bld.useFor))return;const k=S.bld.useFor,id=S.bld.id;S.bld=S.wzPvBld||null;S.wzPvBld=null;rxTplPick(k,id)}
function wzPvHtml(enter){const t=bT(),n=t.sections.reduce((a,s)=>a+s.qs.length,0),v=S.bld.view;
 const sub=v?`${esc(v.role)}<i class="am-dot am-dot--inline"></i>${esc(v.by)}`:`${n} question${n===1?"":"s"}<i class="am-dot am-dot--inline"></i>Available in ${QE_LANGS.filter(([c])=>c==="EN"||(t.langs||[]).includes(c)).map(([,l])=>l).join(" & ")}`;
 return `<div class="form-preview${v?" form-preview--view":""}${enter?" form-preview--enter":""}">
  <div class="form-preview__backdrop" onclick="wzPvClose()"></div>
  <aside class="form-preview__panel" role="dialog" aria-modal="true" aria-labelledby="formPreviewTitle">
   <header class="form-preview__header">
    <div class="form-preview__title-group"><h2 class="form-preview__title" id="formPreviewTitle">${esc(qeNameOr(t))}</h2>
     <span class="form-preview__subtitle">${sub}</span></div>
    <div class="form-preview__actions">${S.bld.useFor&&!v?`<button type="button" class="lb-btn lb-btn--primary form-preview__use" onclick="wzPvUse()"><span class="lb-btn__label">Use This Form</span></button>`:""}
     <button type="button" class="form-preview__close" aria-label="${v?"Close review":"Close preview"}" onclick="wzPvClose()"><img src="/assets/x-close-panel-20.svg" width="20" height="20" alt=""></button></div>
   </header>
   <div class="form-preview__body editor__canvas">${v?qeWebPreview(t):qeToolbar(t,true,false)+(S.bld.device==="mobile"?qePhone(t):qeWebPreview(t))}</div>
  </aside>
 </div>`}
var _renderWzPv=render;
render=function(...a){
 if(S.bld&&S.bld.wzPv&&S.view!==S.bld.pvView){S.bld=S.wzPvBld||null;S.wzPvBld=null}   // left the page with the preview open: drop it
 const old=document.querySelector("#formPreview .form-preview__body"),y=old?old.scrollTop:0;
 const r=_renderWzPv(...a);
 let el=document.getElementById("formPreview");
 if(!wzPvOn()){if(el)el.remove();document.body.classList.remove("form-preview-open");return r}
 const enter=!el;   // slide in only when it opens, not on every redraw (language, device, answers)
 if(!el){el=document.createElement("div");el.id="formPreview";document.body.appendChild(el)}
 el.innerHTML=wzPvHtml(enter);document.body.classList.add("form-preview-open");
 const b=el.querySelector(".form-preview__body");if(b&&old)b.scrollTop=y;   // language / device / answer changes keep the scroll
 return r};
addEventListener("keydown",e=>{if(e.key==="Escape"&&wzPvOn()&&!document.querySelector(".mbg,.dbg")){e.preventDefault();wzPvClose()}});

/* ===== Employee profile › View Review: the same drawer, read-only, showing one submitted review.
   No language / device toolbar; the subtitle is "role · reviewer". The form is the web preview (rwForm) with ro on: every answer control is
   disabled, so the picked option keeps its selected look and the unpicked ones are dimmed (32-review-write-editor.css). When the cycle is rated
   (Overall Rating isn't "No rating"), the review's Rating (score box + level name; never called "Overall") sits in its own card above the form: the manager review's saved rating, else the rounded average
   of this review's scale answers. Answers: the saved ones when they fit the form, else stable sample answers (prototype).
   It opens over the profile panel (.form-preview--view sits above .dbg); Esc closes only the drawer. ===== */
/* one submitted review's answers and rating → {t, a, r} (r = 0 when the cycle has no overall rating). Shared by the drawer (wzPvView) and the
   profile card's rating value (17-cycle-detail-layout.js › cdPkSection), so both always show the same number */
function wzPvScore(p,kind,by,tplId){const c=cycOf(p),id=tplId||tplOf(p,kind),t=T(id);if(!t)return null;
 if(!t.sections)t.sections=sampleSections(id);
 let a=(p.ans||{})[kind];
 if(!rwAnsFits(t,a)){const seed=[...String(by||"")].reduce((n,ch)=>n+ch.charCodeAt(0),0);a=rwSampleSelf(t,{...p,id:p.id+(kind==="self"?0:seed)})}
 let r=0;
 if(c&&clRating(c)!=="No rating"){r=kind==="mgr"?+(p.adj||p.rating||0):0;
  if(!r){const v=[];t.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{const x=a[si+"_"+qi];if(/scale|rating/i.test(q.type)&&x)v.push(+x)}));if(v.length)r=v.reduce((x,y)=>x+y,0)/v.length}   /* unrounded: shown with one decimal */
  if(!(r>=1&&r<=5))r=0}
 return {id,t,a,r}}
function wzPvView(pid,kind,by,tplId,roleName){const p=PK(pid);if(!p)return;const e=E(p.eid),sc=wzPvScore(p,kind,by,tplId);if(!sc)return;
 const role=kind==="self"?"Self Review":`${roleName||(kind==="mgr"?"Manager":"Contributor")} review`;
 wzPvOpen(sc.id,{view:{ans:sc.a,rating:sc.r,role,by:kind==="self"?e.name:by}})}
/* Rating (view mode, rated cycles only): its own card above the form, filled with the rating's tone tint. On the left, a small version of the
   Review Submitted hero (rays + the score in a tone-filled box, submitted-rays.svg), then the level name, clear of the rays; the pair is centered in the card.
   Tones (same as the profile's rating card, .ep-rate): 1 red · 2 orange · 3 blue · 4 cyan · 5 green */
/* the score always has one decimal ("4.0", "3.6", like the profile's rating card); the tone and level name come from the rounded value */
function wzPvRating(r){if(!r)return "";const lv=Math.min(5,Math.max(1,Math.round(r))),n=(+r).toFixed(1),lvl=(D.settings.levels||[])[lv-1]||"";
 return `<section class="review-rating review-rating--r${lv}" role="img" aria-label="Rating ${n} out of 5${lvl?`, ${esc(lvl)}`:""}">
  <span class="review-rating__hero" aria-hidden="true"><span class="review-rating__rays"></span><span class="review-rating__badge">${n}</span></span>
  <span class="review-rating__level" aria-hidden="true">${esc(lvl)}</span></section>`}
/* Esc while viewing a review closes only the drawer, not the profile panel under it */
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&wzPvOn()&&S.bld.view&&!document.querySelector("#layer .mbg")){e.preventDefault();e.stopImmediatePropagation();wzPvClose()}},true);
/* The previewed form is look-only: nothing in it can be picked, typed or ticked (New Review Cycle, review cycle details, everywhere this drawer opens).
   Mouse: its controls ignore pointer events (33-cycle-form-preview.css). Keyboard / anything else: input, change, clicks and keys that would
   answer (space, enter, arrows, typing) are stopped here. Tab and Esc still work; the toolbar (language, Web · Mobile App) and the phone's EN/ES stay live. */
function wzPvLocked(t){return t&&t.closest&&t.closest(".form-preview__body")&&!t.closest(".canvas-toolbar,.wa-lang")}
["click","mousedown","input","change","beforeinput","paste","drop"].forEach(ev=>document.addEventListener(ev,e=>{if(!wzPvLocked(e.target))return;e.preventDefault();e.stopImmediatePropagation();if(ev==="mousedown"&&document.activeElement&&wzPvLocked(document.activeElement))document.activeElement.blur()},true));
document.addEventListener("keydown",e=>{if(!wzPvLocked(e.target)||["Tab","Escape"].includes(e.key)||e.metaKey||e.ctrlKey)return;e.preventDefault();e.stopImmediatePropagation()},true);
