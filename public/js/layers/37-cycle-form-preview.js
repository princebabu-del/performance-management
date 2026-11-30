/* ===== V2 New Review Cycle: Preview on a review form opens the Review Form editor's own preview, full screen over the cycle page:
   English · Español (left) and Web · Mobile App (right) in the canvas toolbar, then the web sheet or the phone mockup
   (33-questionnaire-editor.js › qeToolbar / qeWebPreview / qePhone). Those read the editor state S.bld, so while the preview is open
   S.bld holds a preview-only state (wzPv:true) and the editor's own S.bld is parked in S.wzPvBld; closing puts it back.
   Answers are dummy and never saved. Esc or × closes. V1 keeps the old preview drawer. Styles: src/styles/33-cycle-form-preview.css ===== */
var _previewTplWzPv=previewTpl;
previewTpl=function(id){if(!(perfV2()&&S.view==="wizard"))return _previewTplWzPv(id);wzPvOpen(id)};
function wzPvOn(){return S.view==="wizard"&&!!S.bld&&!!S.bld.wzPv}
function wzPvOpen(id){const t=T(id);if(!t)return;if(!t.sections)t.sections=sampleSections(id);
 if(!(S.bld&&S.bld.wzPv))S.wzPvBld=S.bld;
 S.bld={id:t.id,sel:null,add:null,lang:"EN",device:"web",preview:true,pvAns:{},wzPv:true};render();
 const c=document.querySelector("#formPreview .form-preview__close");if(c)c.focus({preventScroll:true})}
function wzPvClose(){if(!(S.bld&&S.bld.wzPv))return;S.bld=S.wzPvBld||null;S.wzPvBld=null;render()}
function wzPvHtml(){const t=bT(),n=t.sections.reduce((a,s)=>a+s.qs.length,0);
 return `<div class="form-preview" role="dialog" aria-modal="true" aria-labelledby="formPreviewTitle">
  <header class="form-preview__header">
   <div class="form-preview__title-group"><h2 class="form-preview__title" id="formPreviewTitle">Preview</h2>
    <span class="form-preview__subtitle">${esc(t.name||"Untitled")} · ${n} question${n===1?"":"s"}</span></div>
   <button type="button" class="form-preview__close" aria-label="Close preview" onclick="wzPvClose()"><img src="/assets/x-close-panel-20.svg" width="20" height="20" alt=""></button>
  </header>
  <div class="form-preview__body editor__canvas">${qeToolbar(t,true,false)}${S.bld.device==="mobile"?qePhone(t):qeWebPreview(t)}</div>
 </div>`}
var _renderWzPv=render;
render=function(...a){
 if(S.bld&&S.bld.wzPv&&S.view!=="wizard"){S.bld=S.wzPvBld||null;S.wzPvBld=null}   // left the cycle page with the preview open: drop it
 const old=document.querySelector("#formPreview .form-preview__body"),y=old?old.scrollTop:0;
 const r=_renderWzPv(...a);
 let el=document.getElementById("formPreview");
 if(!wzPvOn()){if(el)el.remove();document.body.classList.remove("form-preview-open");return r}
 if(!el){el=document.createElement("div");el.id="formPreview";document.body.appendChild(el)}
 el.innerHTML=wzPvHtml();document.body.classList.add("form-preview-open");
 const b=el.querySelector(".form-preview__body");if(b&&old)b.scrollTop=y;   // language / device / answer changes keep the scroll
 return r};
addEventListener("keydown",e=>{if(e.key==="Escape"&&wzPvOn()&&!document.querySelector(".mbg,.dbg")){e.preventDefault();wzPvClose()}});
