/* ===== V2 New Review Cycle and review cycle details (Questionnaires eye buttons): Preview on a review form opens the Review Form editor's own preview in a side panel that slides in from the right:
   English · Español (left) and Web · Mobile App (right) in the canvas toolbar, then the web sheet or the phone mockup
   (33-questionnaire-editor.js › qeToolbar / qeWebPreview / qePhone). Those read the editor state S.bld, so while the preview is open
   S.bld holds a preview-only state (wzPv:true) and the editor's own S.bld is parked in S.wzPvBld; closing puts it back.
   Answers are dummy and never saved. Esc, × or a click on the dimmed page closes (the panel slides back out). V1 keeps the old preview drawer. Styles: src/styles/33-cycle-form-preview.css ===== */
var _previewTplWzPv=previewTpl;
previewTpl=function(id){if(!perfV2())return _previewTplWzPv(id);wzPvOpen(id)};   // V2: every review form preview uses this panel (cards look, Scenarios › Review Form editor)
/* open on the page it was opened from (S.bld.pvView); navigating away drops it */
function wzPvOn(){return !!S.bld&&!!S.bld.wzPv&&S.view===S.bld.pvView}
function wzPvOpen(id){const t=T(id);if(!t)return;if(!t.sections)t.sections=sampleSections(id);
 if(!(S.bld&&S.bld.wzPv))S.wzPvBld=S.bld;
 S.bld={id:t.id,sel:null,add:null,lang:"EN",device:"web",preview:true,pvAns:{},wzPv:true,pvView:S.view};render();
 const c=document.querySelector("#formPreview .form-preview__close");if(c)c.focus({preventScroll:true})}
/* close: slide the panel out, then drop the preview state (no animation when reduced motion is on) */
function wzPvClose(){if(!(S.bld&&S.bld.wzPv))return;const el=document.querySelector("#formPreview .form-preview");
 const done=()=>{if(!(S.bld&&S.bld.wzPv))return;S.bld=S.wzPvBld||null;S.wzPvBld=null;render()};
 if(!el||matchMedia("(prefers-reduced-motion: reduce)").matches)return done();
 if(el.classList.contains("form-preview--leave"))return;el.classList.remove("form-preview--enter");el.classList.add("form-preview--leave");setTimeout(done,220)}
function wzPvHtml(enter){const t=bT(),n=t.sections.reduce((a,s)=>a+s.qs.length,0);
 return `<div class="form-preview${enter?" form-preview--enter":""}">
  <div class="form-preview__backdrop" onclick="wzPvClose()"></div>
  <aside class="form-preview__panel" role="dialog" aria-modal="true" aria-labelledby="formPreviewTitle">
   <header class="form-preview__header">
    <div class="form-preview__title-group"><h2 class="form-preview__title" id="formPreviewTitle">${esc(qeNameOr(t))}</h2>
     <span class="form-preview__subtitle">${n} question${n===1?"":"s"} · ${QE_LANGS.filter(([c])=>c==="EN"||(t.langs||[]).includes(c)).map(([,l])=>l).join(", ")}</span></div>
    <button type="button" class="form-preview__close" aria-label="Close preview" onclick="wzPvClose()"><img src="/assets/x-close-panel-20.svg" width="20" height="20" alt=""></button>
   </header>
   <div class="form-preview__body editor__canvas">${qeToolbar(t,true,false)}${S.bld.device==="mobile"?qePhone(t):qeWebPreview(t)}</div>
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
