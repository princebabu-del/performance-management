/* ===== Add / Edit Questionnaire: full-page editor laid out like LMS course creation
   (Figma LMS 1:17984 page · 1:19383 settings panel · 1129:14348 Question Settings + panel header). Styles: src/styles/29-questionnaire-editor.css
   Top bar: same as New Review Cycle (fcHeader) — Exit | questionnaire name · Edit / Preview · Save as Draft · Publish (no Save as Draft on Active (V2) or Archived forms).
   Left: grey canvas with one white sheet (name, type, length note, then each section's question cards, "Add Question" under each section, "Add Section" at the end).
   Right: 560px settings panel. Nothing selected → Questionnaire Settings; a question selected → Question Settings (← back, × close).
   Canvas toolbar: English · Español · Both segmented control (S.bld.lang EN / ES / BOTH; V2: Preview only, V2 Edit has none). Spanish is typed by hand or filled by "Translate with AI";
   AI text is flagged (obj.ai = {es, hes}) with an "AI translation · Check" tag until it's edited or marked checked, and Publish asks for a check first.
   Questions reorder by dragging the grip (or Move Up / Move Down); standard sections are added from the canvas, under Add Section.
   Preview (header Edit / Preview, S.bld.preview): no settings panel and a read-only sheet — no inline editing, selecting, moving or adding.
   S.bld.sel = [section, question] or null · S.bld.add = section index whose "Add Question" menu is open · S.bld.panel = false hides the panel. ===== */

/* answer types: short description + 24px stroke icon, used by the Add Question menu and the Question Settings type row */
const QE_TYPES={
 "Numeric scale":["1–5 scale with level names",'<path d="M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z"/>'],
 "Star rating":["1 to 5 stars",'<path d="M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z"/>'],
 "Named-level scale":["Below, Meets, Exceeds",'<path d="M224,128a8,8,0,0,1-8,8H104a8,8,0,0,1,0-16H216A8,8,0,0,1,224,128ZM104,72H216a8,8,0,0,0,0-16H104a8,8,0,0,0,0,16ZM216,184H104a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16ZM43.58,55.16,48,52.94V104a8,8,0,0,0,16,0V40a8,8,0,0,0-11.58-7.16l-16,8a8,8,0,0,0,7.16,14.32ZM79.77,156.72a23.73,23.73,0,0,0-9.6-15.95,24.86,24.86,0,0,0-34.11,4.7,23.63,23.63,0,0,0-3.57,6.46,8,8,0,1,0,15,5.47,7.84,7.84,0,0,1,1.18-2.13,8.76,8.76,0,0,1,12-1.59A7.91,7.91,0,0,1,63.93,159a7.64,7.64,0,0,1-1.57,5.78,1,1,0,0,0-.08.11L33.59,203.21A8,8,0,0,0,40,216H72a8,8,0,0,0,0-16H56l19.08-25.53A23.47,23.47,0,0,0,79.77,156.72Z"/>'],
 "Short text":["A short typed answer",'<path d="M208,56V88a8,8,0,0,1-16,0V64H136V192h24a8,8,0,0,1,0,16H96a8,8,0,0,1,0-16h24V64H64V88a8,8,0,0,1-16,0V56a8,8,0,0,1,8-8H200A8,8,0,0,1,208,56Z"/>'],
 "Paragraph":["Longer written answer",'<path d="M32,64a8,8,0,0,1,8-8H216a8,8,0,0,1,0,16H40A8,8,0,0,1,32,64Zm8,48H168a8,8,0,0,0,0-16H40a8,8,0,0,0,0,16Zm176,24H40a8,8,0,0,0,0,16H216a8,8,0,0,0,0-16Zm-48,40H40a8,8,0,0,0,0,16H168a8,8,0,0,0,0-16Z"/>'],
 "Number":["A number, like hours or a count",'<path d="M224,88H175.4l8.47-46.57a8,8,0,0,0-15.74-2.86l-9,49.43H111.4l8.47-46.57a8,8,0,0,0-15.74-2.86L95.14,88H48a8,8,0,0,0,0,16H92.23L83.5,152H32a8,8,0,0,0,0,16H80.6l-8.47,46.57a8,8,0,0,0,6.44,9.3A7.79,7.79,0,0,0,80,224a8,8,0,0,0,7.86-6.57l9-49.43H144.6l-8.47,46.57a8,8,0,0,0,6.44,9.3A7.79,7.79,0,0,0,144,224a8,8,0,0,0,7.86-6.57l9-49.43H208a8,8,0,0,0,0-16H163.77l8.73-48H224a8,8,0,0,0,0-16Zm-76.5,64H99.77l8.73-48h47.73Z"/>'],
 "Single select":["Pick one option",'<path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm0-144a56,56,0,1,0,56,56A56.06,56.06,0,0,0,128,72Zm0,96a40,40,0,1,1,40-40A40,40,0,0,1,128,168Z"/>'],
 "Multi-select":["Pick one or more options",'<path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48ZM208,208V48H48V208H208Z"/>'],
 "Date":["A calendar date",'<path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z"/>'],
 "Checkbox":["Yes or no confirmation",'<path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48ZM208,208V48H48V208H208Z"/>'],
 "E-signature":["Sign to confirm the answers",'<path d="M232,168H63.86c2.66-5.24,5.33-10.63,8-16.11,15,1.65,32.58-8.78,52.66-31.14,5,13.46,14.45,30.93,30.58,31.25,9.06.18,18.11-5.2,27.42-16.37C189.31,143.75,203.3,152,232,152a8,8,0,0,0,0-16c-30.43,0-39.43-10.45-40-16.11a7.67,7.67,0,0,0-5.46-7.75,8.14,8.14,0,0,0-9.25,3.49c-12.07,18.54-19.38,20.43-21.92,20.37-8.26-.16-16.66-19.52-19.54-33.42a8,8,0,0,0-14.09-3.37C101.54,124.55,88,133.08,79.57,135.29,88.06,116.42,94.4,99.85,98.46,85.9c6.82-23.44,7.32-39.83,1.51-50.1-3-5.38-9.34-11.8-22.06-11.8C61.85,24,49.18,39.18,43.14,65.65c-3.59,15.71-4.18,33.21-1.62,48s7.87,25.55,15.59,31.94c-3.73,7.72-7.53,15.26-11.23,22.41H24a8,8,0,0,0,0,16H37.41c-11.32,21-20.12,35.64-20.26,35.88a8,8,0,1,0,13.71,8.24c.15-.26,11.27-18.79,24.7-44.12H232a8,8,0,0,0,0-16ZM58.74,69.21C62.72,51.74,70.43,40,77.91,40c5.33,0,7.1,1.86,8.13,3.67,3,5.33,6.52,24.19-21.66,86.39C56.12,118.78,53.31,93,58.74,69.21Z"/>'],
 "Attachment":["Upload a file or photo",'<path d="M209.66,122.34a8,8,0,0,1,0,11.32l-82.05,82a56,56,0,0,1-79.2-79.21L147.67,35.73a40,40,0,1,1,56.61,56.55L105,193A24,24,0,1,1,71,159L154.3,74.38A8,8,0,1,1,165.7,85.6L82.39,170.31a8,8,0,1,0,11.27,11.36L192.93,81A24,24,0,1,0,159,47L59.76,147.68a40,40,0,1,0,56.53,56.62l82.06-82A8,8,0,0,1,209.66,122.34Z"/>']};
const qeIcon=type=>`<svg class="featured-icon__svg ph" width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${(QE_TYPES[type]||QE_TYPES["Short text"])[1]}</svg>`;
const qeFeatured=type=>`<span class="featured-icon" aria-hidden="true">${qeIcon(type)}</span>`;
const QE_STANDARD=["Safety","Quality and rework","Attendance and reliability","Leadership"];
/* V2 buttons follow the component specs (public/components/button: Button.tsx · IconButton.tsx); V1 keeps its older per-screen classes */
const qeIconBtnCls=danger=>qeV2()?`lb-icon-btn lb-icon-btn--tertiary lb-icon-btn--sm${danger?" icon-button--danger":""}`:`icon-button${danger?" icon-button--danger":""}`;
/* 20px icon from an asset file: V2 masks it in currentColor (follows the button's state colours), V1 keeps the <img> */
const qeAssetIcon=file=>qeV2()?`<span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(${file})" aria-hidden="true"></span>`:`<img src="${file}" width="20" height="20" alt="">`;
/* "+ label" secondary button: V2 = lb-btn secondary, 36px (sm) by default or 32px (size "xs": sidebar Add Module / Add Question, Suggested Modules chips); V1 = .button (+ small) */
function qeAddBtn(label,onclick,small,attrs="",size="sm"){
 return qeV2()?`<button type="button" class="lb-btn lb-btn--secondary lb-btn--${size}" onclick="${onclick}"${attrs}><span class="lb-btn__icon lb-btn__icon--plus" aria-hidden="true"></span><span class="lb-btn__label">${label}</span></button>`
  :`<button type="button" class="button ${small?"button--small ":""}button--with-icon" onclick="${onclick}"${attrs}><img src="/assets/plus-gray-20.svg" width="20" height="20" alt="">${label}</button>`}
/* divider-row button (Add Question / Add Module): V2 = lb-btn secondary, 36px (sm) by default, 40px with size "" (canvas Add Question); keeps .divider-action__button as the JS hook */
function qeDividerBtn(label,onclick,attrs="",size="sm"){
 return qeV2()?`<button type="button" class="lb-btn lb-btn--secondary${size?` lb-btn--${size}`:""} divider-action__button"${attrs} onclick="${onclick}"><span class="lb-btn__icon lb-btn__icon--plus" aria-hidden="true"></span><span class="lb-btn__label">${label}</span></button>`
  :`<button type="button" class="divider-action__button"${attrs} onclick="${onclick}"><img src="/assets/plus-gray-20.svg" width="20" height="20" alt="">${label}</button>`}
const qeLinkBtnCls=()=>qeV2()?"lb-btn lb-btn--link-blue lb-btn--sm":"link-button";
/* checkbox size: sm (16px box, 4px corners, 12px tick) — V2 settings use the same checkbox as the question card's Required; V1 too */
const qeCbCls=()=>"checkbox";   /* 20px box: every checkbox with a 14px label */
/* V2 character count, right end of the label row ("12/100", InputField.tsx › CHARACTER COUNT); kept live by the input listener at the bottom */
const qeCount=(id,v,max)=>qeV2()?`<span class="field__count" id="${id}Count" aria-live="polite">${(v||"").length}/${max}</span>`:"";
/* field whose label row carries a character count on the right */
const qeFieldCount=(label,id,control,count)=>`<div class="field"><div class="field__label-row"><label class="field__label" for="${id}" id="${id}Q">${label}</label>${count}</div>${control}</div>`;
/* new select options: V2 starts them empty (placeholder "Enter option text"), V1 keeps "Option 1", "Option 2" */
function qeNewOpts(){return qeV2()?[["",""],["",""]]:[["Option 1",""],["Option 2",""]]}
/* V2 character limits: questionnaire name 200 · description 500 · question 200 · helper text 300 · module name 200 (V1 keeps name 100, no limit on the rest) */
const QE_MAX={name:200,desc:500,q:200,mod:200,help:300};
const qeMaxName=()=>qeV2()?QE_MAX.name:100;
const qeMaxAttr=k=>qeV2()?` maxlength="${QE_MAX[k]}"`:"";
/* V2 Español: the sheet reads in Spanish — every label, button, tag and placeholder the English view shows has a Spanish twin.
   qeL(en, es) picks by the sheet language; QE_ES holds answer types (name + menu description) and standard modules. */
function qeEsOn(){return qeV2()&&!!S.bld&&S.bld.lang==="ES"}
function qeL(en,es){return qeEsOn()?es:en}
var QE_ES={types:{"Numeric scale":["Escala numérica","Escala de 1 a 5 con nombres de nivel"],"Star rating":["Calificación con estrellas","De 1 a 5 estrellas"],"Named-level scale":["Escala por niveles","Por debajo, Cumple, Supera"],
 "Short text":["Respuesta corta","Una respuesta escrita breve"],"Paragraph":["Párrafo","Respuesta escrita más larga"],"Number":["Número","Un número, como horas o una cantidad"],
 "Single select":["Selección única","Elija una opción"],"Multi-select":["Selección múltiple","Elija una o más opciones"],"Date":["Selector de fecha","Una fecha del calendario"],
 "Checkbox":["Casilla","Confirmación de sí o no"],"E-signature":["Firma electrónica","Firme para confirmar las respuestas"],"Attachment":["Archivo adjunto","Suba un archivo o foto"]},
 std:{"Safety":"Seguridad","Quality and rework":"Calidad y retrabajo","Attendance and reliability":"Asistencia y confiabilidad","Leadership":"Liderazgo"}};
/* English type names are Title Case everywhere (Add Question menu, type picker, card tag, Question Settings): Numeric Scale, Multi-Select, Date Picker, E-Signature */
function qeTypeName(x){return qeEsOn()&&QE_ES.types[x]?QE_ES.types[x][0]:(x==="Short text"?"Short answer":x==="Date"?"Date picker":x).replace(/(^|[\s-])([a-z])/g,(m,a,b)=>a+b.toUpperCase())}
function qeTypeDesc(x){return qeEsOn()&&QE_ES.types[x]?QE_ES.types[x][1]:(QE_TYPES[x]||[""])[0]}
/* Spanish for the app's own default texts (shown as the Spanish placeholder until someone types the real Spanish) */
function qeEsDefault(en){en=(en||"").trim();const std=QE_ES.std;let m;
 if(en==="New question")return "Nueva pregunta";if(en==="New module")return "Nuevo módulo";
 if((m=en.match(/^Module (\d+)$/)))return "Módulo "+m[1];if(std[en])return std[en];
 if((m=en.match(/^(.+) rating$/))&&std[m[1]])return "Calificación de "+std[m[1]].toLowerCase();return ""}
const QE_REQ=`<span class="required-mark" aria-hidden="true">*</span>`;
const qeSel=()=>{const s=S.bld&&S.bld.sel;if(!s)return null;const t=bT(),sec=t&&t.sections[s[0]],q=sec&&sec.qs[s[1]];return q?{si:s[0],qi:s[1],sec,q}:null};
const qeNewQ=type=>({t:qeV2()?"":"New question",   /* V2: a new question starts empty (placeholder "Enter your question") — "New question" would end up on the real form */es:"",type,req:true,help:"",hes:"",cond:"Everyone",low:false,data:"",o:/select/i.test(type)?qeNewOpts():null});

/* V2: the status badge moves out of the sheet; a Draft shows it next to the title in the top bar (8px gap, .editor__title-group).
   A brand-new questionnaire isn't a draft until Save as Draft is clicked once (t.saved). */
/* ---- top bar: the New Review Cycle header (fcHeader, 14-reviewee-reviewers.js · 23-cycle-header.css) plus the Edit / Preview segmented control (button-group component) ---- */
function qeHeader(t){
 return `<header class="editor__header">
  <div class="editor__heading"><button type="button" class="lb-btn lb-btn--link-gray editor__exit" onclick="qeExit()"><span class="lb-btn__icon lb-btn__icon--close" aria-hidden="true"></span><span class="lb-btn__label">Exit</span></button><span class="editor__divider" aria-hidden="true"></span>${qeV2()&&t.status==="Draft"&&!(t.isNew&&!t.saved)?`<div class="editor__title-group"><h1 class="editor__title" id="qeTitle">${esc(qeNameOr(t))}</h1>${pill("Draft")}</div>`:`<h1 class="editor__title" id="qeTitle">${esc(qeNameOr(t))}</h1>`}</div>
  <div class="editor__actions"><div class="editor__push${typeof vhOn==="function"&&vhOn()?" is-pushed":""}"${typeof vhOn==="function"&&vhOn()?" inert aria-hidden=\"true\"":""}>${typeof vhAvail==="function"&&vhAvail(t)?`<button type="button" class="lb-icon-btn lb-icon-btn--secondary editor__history" aria-label="Version History" data-tip="Version History" onclick="vhOpen()"><span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(/assets/icons/clock-counter-clockwise.svg)" aria-hidden="true"></span></button>`:""}${btnGroup([{id:"Edit",label:"Edit"},{id:"Preview",label:"Preview"}],{active:S.bld.preview?"Preview":"Edit",label:"Editor mode",variant:"segmented",onSelect:id=>`qeMode(${id==="Preview"})`})}
   ${(qeV2()&&t.status==="Active")||t.status==="Archived"?"":`<button type="button" class="lb-btn lb-btn--secondary editor__save" id="qeSaveBtn" onclick="qeSave()">Save as Draft</button>`}
   <button type="button" class="lb-btn lb-btn--primary" onclick="bPublish()">${t.status==="Active"?"Publish Changes":t.status==="Archived"?"Republish":"Publish"}</button></div></div>
 </header>`}
/* fallback title while the name field is empty: V2 says "New Review Form", V1 keeps "Untitled questionnaire" */
function qeNameOr(t){return (t&&t.name)||(qeV2()?"New Review Form":"Untitled questionnaire")}
function qeExit(){S.bld.add=null;{const t=bT();if(t&&!(t.name||"").trim())t.name=qeNameOr(t)}   // never leave a blank name in the listing
 if(S.returnTo==="wizard"){S.returnTo=null;nav("wizard")}else nav("templates")}

/* ---- canvas: the questionnaire sheet ---- */
function qeLength(t,n,m){const field=/Field|New hires/.test(t.aud);
 const txt=`<b>${n} questions · ~${m} min.</b> ${field?(n>15?"Long for a field form. We recommend 10–15 questions so crews finish in about 3–5 minutes.":"Good length for crews (10–15 recommended)."):"Office forms can be longer."}`;
 return banner(field&&n>15?"warning":"info",txt)}
/* V2 Edit layout (Scenarios › Review Form editor, 34-listing-v2.js › formCards): "cards" (default) = the header and each module in its own white card
   on the grey canvas, 4px apart, module grip + actions hanging outside the card's left edge on hover (Figma Exploration – Lumber Web App 927:2072);
   "sheet" = the single white sheet with modules split by rules. Preview › Web follows the same switch (qeWebPreview › .review-sheet--cards) */
function qeCards(){return qeV2()&&!!S.bld&&!S.bld.preview&&typeof formCards==="function"&&formCards()}
function qeSheet(t,n,m){if(S.bld.lang==="BOTH"&&qeV2())S.bld.lang="EN";const live=t.used.filter(c=>C(c)&&["Active","Scheduled"].includes(C(c).status));
 /* numbering restarts at 1 in each section, so a move only renumbers the sections involved */
 const lang=S.bld.lang,pv=!!S.bld.preview,cards=qeCards(),std=QE_STANDARD.filter(x=>!t.sections.some(s=>s.n===x)),ai=qeAiCount(t),missing=t.sections.reduce((a,s)=>a+s.qs.filter(q=>!q.es).length,0);
 return `<article class="questionnaire-sheet${cards?" questionnaire-sheet--cards":""}">
  <header class="questionnaire-sheet__header">
   ${qeSheetHead(t,lang)}
   ${qeV2()?"":`<div class="questionnaire-sheet__meta">${pill(t.status)}${live.length?`<span class="pill a">In use by ${live.length} live cycle${live.length>1?"s":""}</span>`:""}</div>`}
   ${qeV2()?"":qeLength(t,n,m)}
   ${ai?banner("warning",`<b>${ai} Spanish text${ai>1?"s were":" was"} translated by AI.</b> Check each one before publishing. Select a question to edit its translation or mark it checked.`):""}
   ${lang!=="EN"&&missing?banner("warning",`${missing} question${missing>1?"s":""} still need Spanish text. Spanish speakers see English for those.`):""}
  </header>
  ${qeV2()&&t.sections.length?(pv?`<hr class="questionnaire-sheet__divider">`:cards?"":qeInsertModule(0)):""}
  ${t.sections.map((s,si)=>`${si&&qeV2()&&!pv&&!cards?qeInsertModule(si):""}<section class="question-section${cards?" question-section--card":""}" id="qeSec${si}" aria-label="${esc(s.n)}">
   ${qeV2()?(pv?qeSecHeadV2Static(s,lang):qeSecHeadV2(t,s,si,lang)):`<div class="question-section__header">
    ${qeSecName(s,si,pv,lang)}
    <span class="question-section__count">${s.qs.length} ${qeL("question","pregunta")}${s.qs.length===1?"":qeL("s","s")}</span>
    ${!pv&&t.sections.length>1?`<button type="button" class="${qeIconBtnCls(true)}" aria-label="Delete module ${esc(s.n)}" data-tip="Delete Module" onclick="qeDelSection(${si})">${ic("trash")}</button>`:""}
   </div>`}
   ${lang==="BOTH"?qeSecNameEs(s,si,pv):""}
   <div class="question-section__list" data-si="${si}">${s.qs.map((q,qi)=>`${cards?qeInsertQ(si,qi):""}${qeCard(q,si,qi,qeNum(t,si,qi),s.qs.length)}`).join("")}</div>
   ${pv?"":qeAddQ(si)}
  </section>`).join("")}
  ${pv?"":`<div class="divider-action">${qeDividerBtn(qeL("Add Module","Agregar módulo"),"qeAddSection()")}</div>${qeErr("empty")?`<div class="questionnaire-sheet__error">${qeErrMsg("empty")}</div>`:""}
  ${std.length?`<div class="standard-sections"><div class="standard-sections__card"><span class="standard-sections__label">${qeL("Suggested Modules:","Módulos sugeridos:")}</span><div class="chip-buttons">${std.map(x=>qeAddBtn(qeL(x,QE_ES.std[x]||x),`qeAddStandard('${x}')`,true,"","xs")).join("")}</div></div></div>`:""}`}
 </article>`}
/* sheet title + description in the selected language: Español shows the Spanish (or "Needs Spanish"), Both adds an ES line under each */
function qeSheetHead(t,lang){if(qeV2()&&!S.bld.preview)return qeSheetHeadEdit(t,lang);const nm=esc(qeNameOr(t)),miss=v=>`<span class="question-card__missing">${v}</span>`;
 const es=lang==="ES",both=lang==="BOTH";
 const title=es?(t.nameEs?esc(t.nameEs):miss("Needs Spanish · "+nm)):nm;
 const desc=es?(t.descEs?esc(t.descEs):t.desc?miss("Needs Spanish · "+esc(t.desc)):""):esc(t.desc||"");
 return `<h2 class="questionnaire-sheet__title" id="qeSheetTitle">${title}</h2>
   ${both?`<p class="question-card__translation"><span class="lang-tag">ES</span><span id="qeSheetTitleEs">${t.nameEs?esc(t.nameEs):miss("No Spanish name yet")}</span></p>`:""}
   <p class="questionnaire-sheet__description" id="qeSheetDesc">${desc}</p>
   ${both&&t.desc?`<p class="question-card__translation"><span class="lang-tag">ES</span><span id="qeSheetDescEs">${t.descEs?esc(t.descEs):miss("No Spanish description yet")}</span></p>`:""}`}
/* V2 Edit: name and description are typed straight on the sheet (inline fields, 4px in); Español edits the Spanish text.
   They stay in sync with the settings panel fields (qeName / qeDesc / qeTplEsInput → qeSetText). */
/* V2 Español: empty Spanish fields on the sheet say so in Spanish ("Falta en español · <English text>") */
function qeSheetHeadEdit(t,lang){const es=lang==="ES",nm=esc(qeNameOr(t));
 const badName=!es&&qeErr("name");
 return `<div class="field-group"><textarea rows="1" class="questionnaire-sheet__title inline-field${badName?" bad":""}"${badName?' aria-invalid="true"':""} id="qeSheetTitle" maxlength="${QE_MAX.name}" placeholder="${es?(t.name?"Nombre del formulario":"Nuevo formulario de evaluación"):"New Review Form"}" aria-label="Questionnaire name${es?" in Spanish":""}" onkeydown="qeNoBreak(event)" oninput="qeOneLine(this);qeAutoGrow(this);${es?"qeTplEsInput('nameEs',this.value)":"qeName(this.value)"}">${esc(es?t.nameEs||"":t.name||"")}</textarea>${badName?qeErrMsg("name"):""}</div>
   <textarea class="questionnaire-sheet__description inline-field" id="qeSheetDesc" rows="1" maxlength="500" placeholder="${es?"Agregue una descripción":"Add a description"}" aria-label="Description${es?" in Spanish":""}" oninput="qeAutoGrow(this);${es?"qeTplEsInput('descEs',this.value)":"qeDesc(this.value)"}">${esc(es?t.descEs||"":t.desc||"")}</textarea>`}
/* textarea grows with its text (no scrollbar, no resize handle) */
/* one-line fields that still wrap (form name, module name): Enter doesn't add a line, pasted line breaks become spaces */
function qeNoBreak(e){if(e.key==="Enter"){e.preventDefault();e.target.blur()}}
function qeOneLine(el){if(/[\r\n]/.test(el.value)){const p=el.selectionStart;el.value=el.value.replace(/[\r\n]+/g," ");try{el.setSelectionRange(p,p)}catch(x){}}}
function qeAutoGrow(el){el.style.height="auto";el.style.height=el.scrollHeight+2+"px"}
/* write a value into a field (or text into a heading) unless it's the one being typed in */
function qeSetText(id,v,fallback=""){const el=document.getElementById(id);if(!el||el===document.activeElement)return;
 if(el.tagName==="INPUT"||el.tagName==="TEXTAREA"){el.value=v||"";if(el.tagName==="TEXTAREA"&&el.classList.contains("inline-field"))qeAutoGrow(el);
  const c=document.getElementById(id+"Count");if(c&&el.maxLength>0)c.textContent=`${el.value.length}/${el.maxLength}`}   // keep a panel field's count in step with sheet typing
 else el.textContent=v||fallback}
/* re-render but keep the caret in the field being typed in */
function qeRenderKeep(){const a=document.activeElement,id=a&&a.id,ss=a&&a.selectionStart,se=a&&a.selectionEnd;render();
 const el=id&&document.getElementById(id);if(el){el.focus({preventScroll:true});try{el.setSelectionRange(ss,se)}catch(e){}}}
/* section name: EN edits s.n, ES edits s.es (typing clears the AI flag); Both shows English here and Spanish on the line below (qeSecNameEs) */
function qeSecName(s,si,pv,lang){const es=lang==="ES",v=es?s.es||"":s.n,aiTag=es&&s.ai&&s.ai.es?QE_AI_TAG:"";
 if(pv)return `<h3 class="question-section__name question-section__name--static">${es&&!v?`<span class="question-card__missing">Needs Spanish · ${esc(s.n)}</span>`:esc(v)}${aiTag}</h3>`;
 return `<input class="question-section__name"${qeMaxAttr("mod")} value="${esc(v)}" ${es?`placeholder="${qeV2()?esc(qeEsDefault(s.n)||"Nombre del módulo"):`Spanish name for ${esc(s.n)}`}"`:""} aria-label="Module name${es?" in Spanish":""}" oninput="${es?`qeSecEs(${si},this.value)`:`bT().sections[${si}].n=this.value;qeSecRow(${si},this.value)`}">${aiTag}`}
function qeSecNameEs(s,si,pv){const aiTag=s.ai&&s.ai.es?QE_AI_TAG:"";
 if(pv)return `<p class="question-section__translation"><span class="lang-tag">ES</span>${s.es?esc(s.es):`<span class="question-card__missing">No Spanish name yet</span>`}${aiTag}</p>`;
 return `<div class="question-section__translation"><span class="lang-tag">ES</span><input class="question-section__name question-section__name--translation"${qeMaxAttr("mod")} value="${esc(s.es||"")}" placeholder="Spanish module name" aria-label="Module name in Spanish" oninput="qeSecEs(${si},this.value)">${aiTag}</div>`}
/* "Add Question" on the section's bottom rule; opens the answer-type menu (Figma "Add Module" + Resource Link / Document menu) */
function qeAddQ(si){const open=S.bld.add===si;
 return `<div class="divider-action">
  ${qeDividerBtn(qeL("Add Question","Agregar pregunta"),`qeToggleAdd(${si})`,` aria-haspopup="menu" aria-expanded="${open}"`,"")}
  ${open?qeTypeMenu(si):""}
 </div>`}
/* "Require a comment on low ratings" on a card: a plain-language note with a chat icon (14/400 tertiary, 16px icon, 6px gap) — styles: .low-rating-note */
function qeLowNote(q){const n=lowMax(q),en=n===1?"1":n===2?"1 or 2":`1 to ${n}`,es=n===1?"1":n===2?"1 o 2":`1 a ${n}`;
 return `<p class="low-rating-note">${ic("chat","low-rating-note__icon")}<span>${qeL(`A rating of ${en} asks the reviewer to explain why`,`Una calificación de ${es} pide al evaluador que explique por qué`)}</span></p>`}
function qeTypeMenu(si,at){return `<div class="type-menu" role="menu" aria-label="Answer type">${QT.map(x=>`<button type="button" role="menuitem" class="type-menu__item" onclick="qeAddQuestion(${si},'${x}'${at!=null?`,${at}`:""})">${qeFeatured(x)}<span class="type-menu__text"><span class="type-menu__title">${qeTypeName(x)}</span><span class="type-menu__description">${qeTypeDesc(x)}</span></span></button>`).join("")}</div>`}
/* Cards (V2 Edit): the 16px gap between two question cards — hovering it shows a rule with Add Question centred on it, which opens the
   answer-type menu and inserts the question right there (before question qi). S.bld.add = "si_qi" while its menu is open. Styles: .question-insert */
function qeInsertQ(si,qi){const k=`${si}_${qi}`,open=S.bld.add===k;
 const l=qeL("Add Question","Agregar pregunta");
 return `<div class="question-insert${open?" is-open":""}"><button type="button" class="lb-icon-btn lb-icon-btn--secondary lb-icon-btn--xs question-insert__button" aria-label="${l}" data-tip="${l}" aria-haspopup="menu" aria-expanded="${open}" data-add="${k}" onclick="qeToggleAdd('${k}')"><span class="lb-btn__icon lb-btn__icon--plus" aria-hidden="true"></span></button>${open?qeTypeMenu(si,qi):""}</div>`}
function qeCard(q,si,qi,num,count){if(qeV2())return S.bld.preview?qeCardV2Static(q,si,qi,num):qeCardV2(q,si,qi,num,count);
 const pv=!!S.bld.preview,on=!pv&&!!(S.bld.sel&&S.bld.sel[0]===si&&S.bld.sel[1]===qi),lang=S.bld.lang,es=lang==="ES",both=lang==="BOTH";
 const inline=qeV2()&&!pv;   // V2 Edit: the question is typed straight on the card (focusing it selects the card)
 const txt=inline?`<input class="question-card__input inline-field" id="qt${si}_${qi}" maxlength="${QE_MAX.q}" value="${esc(es?q.es||"":q.t)}" placeholder="${es?esc(qeEsDefault(q.t)||"Ingrese la pregunta"):"Enter question"}" aria-label="Question ${num}${es?" in Spanish":""}" onclick="event.stopPropagation()" onfocus="qeFocusQ(${si},${qi})" onkeydown="event.stopPropagation()" oninput="${es?`qeEsInput(${si},${qi},'es',this.value)`:`bTxt(${si},${qi},'t',this.value)`}" autocomplete="off">`
  :es?(q.es?esc(q.es):`<span class="question-card__missing">Needs Spanish · ${esc(q.t)}</span>`):esc(q.t);
 const help=es&&q.hes?q.hes:q.help;
 const esLine=(v,id,none)=>`<p class="question-card__translation"><span class="lang-tag">ES</span><span ${id?`id="${id}"`:""}>${v?esc(v):`<span class="question-card__missing">${none}</span>`}</span></p>`;
 const trans=both?esLine(q.es,`qtes${si}_${qi}`,"No Spanish text yet")+(q.help?esLine(q.hes,"","No Spanish helper text yet"):""):"";
 const aiTag=lang!=="EN"&&q.ai&&(q.ai.es||q.ai.hes)?`<span class="tag tag--ai">AI translation · Check</span>`:"";
 const body=/scale/i.test(q.type)&&q.type!=="Named-level scale"?`<div class="scale">${[1,2,3,4,5].map(n=>`<span title="${lvl(n-1,es?"ES":"EN")}">${n}<small>${lvl(n-1,es?"ES":"EN").split(" ")[0]}</small></span>`).join("")}</div>`
  :q.type==="Named-level scale"?`<div class="scale">${(qeEsOn()?["Por debajo","Cumple","Supera"]:["Below","Meets","Exceeds"]).map(s=>`<span>${s}</span>`).join("")}</div>`
  :q.type==="Star rating"?`<div class="scale">${"★★★★★".split("").map(s=>`<span>${s}</span>`).join("")}</div>`
  :q.o?`<div class="ochips">${q.o.map(o=>`<span>${q.type==="Multi-select"?"☐":"○"} ${esc(es&&o[1]?o[1]:o[0])}${both&&o[1]?` / ${esc(o[1])}`:""}</span>`).join("")}</div>`
  :q.type==="Paragraph"?`<div class="finp ta question-card__field question-card__field--tall"></div>`
  :q.type==="E-signature"?`<div class="sigbox question-card__gap">${qeL("Sign here","Firme aquí")}</div>`
  :q.type==="Checkbox"?`<label class="check-option question-card__gap"><input class="checkbox" type="checkbox" disabled><span class="check-option__title">${qeL("Yes","Sí")}</span></label>`
  :q.type==="Number"?`<div class="question-card__gap">${numStepper("disabled")}</div>`
  :q.type==="Date"?`<div class="question-card__gap" style="max-width:240px">${dateField({disabled:true,cls:"input",aria:"Date"})}</div>`
  :`<div class="finp question-card__field ${q.type==="Number"||q.type==="Date"?"question-card__field--short":""}">${q.type==="Date"?`<span class="dim">${qeL("MM/DD/YYYY","MM/DD/AAAA")}</span>`:q.type==="Attachment"?`<span class="dim">${qeL("Upload a file or photo","Suba un archivo o foto")}</span>`:""}</div>`;
 /* card actions behind a kebab (shared .kebab / S.menu / toggleMenu — outside click and Escape close it); items stop the click so the card isn't selected */
 const menuId=`qe-q-${si}-${qi}`,open=S.menu===menuId;
 const mi=(icon,label,js,cls="")=>`<button type="button" role="menuitem" class="action-menu__item${cls}" onclick="event.stopPropagation();S.menu=null;${js}">${icon}${label}</button>`;
 const arrow=n=>`<svg class="action-menu__icon ph" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${n}</svg>`;   // Phosphor path markup
 const mask=f=>`<span class="action-menu__icon action-menu__icon--mask" style="--icon:url(/assets/icons/${f})" aria-hidden="true"></span>`;
 const kebab=`<div class="question-card__actions kebab"><button type="button" class="${qeIconBtnCls()}" aria-label="Question actions" aria-haspopup="menu" aria-expanded="${open}" data-tip="More Options" onclick="toggleMenu('${menuId}',event)">${qeAssetIcon("/assets/icons/dots-vertical.svg")}</button>${open?`<div class="action-menu question-menu" role="menu" aria-label="Question actions">${[
   qi>0?mi(arrow('<path transform="scale(12.8)" d="M9.99935 15.8327V4.16602M15.8327 9.99935L9.99935 4.16602L4.16602 9.99935" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'),"Move Up",`bMove(${si},${qi},-1)`):"",
   qi<count-1?mi(arrow('<path transform="scale(12.8)" d="M9.99935 4.16602V15.8327M4.16602 9.99935L9.99935 15.8327L15.8327 9.99935" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'),"Move Down",`bMove(${si},${qi},1)`):"",
   mi(mask("copy-03.svg"),"Duplicate",`qeDuplicate(${si},${qi})`),
   count>1?mi(mask("trash-04.svg"),"Delete",`qeDelete(${si},${qi})`," action-menu__item--danger"):""].join("")}</div>`:""}</div>`;
 if(pv)return `<div class="question-card question-card--static">${qeCardInner(q,si,qi,num,txt,help,body,"",trans,false,aiTag)}</div>`;
 return `<div class="question-card ${on?"is-selected":""}" data-si="${si}" data-qi="${qi}" role="button" tabindex="0" aria-pressed="${on}" onclick="qeSelect(${si},${qi})" onkeydown="if(event.target===this&&(event.key==='Enter'||event.key===' ')){event.preventDefault();qeSelect(${si},${qi})}">
${qeCardInner(q,si,qi,num,txt,help,body,kebab,trans,true,aiTag)}
 </div>`}
/* ===== V2 Edit sheet (Figma Exploration – Lumber Web App 904:1006) =====
   Module: [name (20/600 #000) + description (14/400 #344054), 4px in] · "n questions" (14/400 #344054, 36px row) · kebab (Move / Delete).
   Question card: #F9FAFB shell, 1px #EAECF0, 12px corners, 2px in →
     top bar (4px in, 16px gaps): grip + "QUESTION n" (12/600, 0.96px tracking, caps) · answer type (36px, 14/500, chevron) · Required (16px checkbox) · kebab
     block (white, 1px #EAECF0, 8px corners, 16px in, 12px gaps): question field (8px × 6px in, 16/400) · answer preview 8px in (options 1px #D0D5DD boxes, 80% opacity) · help text. */
const QE_CARET='<svg class="ph" width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M5 7.5L10 12.5L15 7.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const QE_CARET_UP='<svg class="ph" width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M15 12.5L10 7.5L5 12.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';   // open menu
const QE_UP='<path transform="scale(12.8)" d="M9.99935 15.8327V4.16602M15.8327 9.99935L9.99935 4.16602L4.16602 9.99935" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
const QE_DOWN='<path transform="scale(12.8)" d="M9.99935 4.16602V15.8327M4.16602 9.99935L9.99935 15.8327L15.8327 9.99935" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
/* shared kebab + action menu (S.menu / toggleMenu: outside click and Escape close it) */
function qeKebab(menuId,label,items){const open=S.menu===menuId,list=items.filter(Boolean);if(!list.length)return "";
 return `<div class="kebab question-card__menu"><button type="button" class="${qeIconBtnCls()}" aria-label="${label}" aria-haspopup="menu" aria-expanded="${open}" data-tip="More Options" onclick="event.stopPropagation();toggleMenu('${menuId}',event)">${qeAssetIcon("/assets/icons/dots-vertical.svg")}</button>${open?`<div class="action-menu question-menu" role="menu" aria-label="${label}">${list.join("")}</div>`:""}</div>`}
function qeMenuItem(icon,label,js,danger){return `<button type="button" role="menuitem" class="action-menu__item${danger?" action-menu__item--danger":""}" onclick="event.stopPropagation();S.menu=null;${js}">${icon}${label}</button>`}
/* Module actions on the sheet (V2): a column of 36px tertiary icon buttons (View Settings · Duplicate · Delete) under the module grip, in the sheet's left gutter,
   shown while the module is hovered (or a button in it has focus). Each item: [icon, label, js, danger]; null = hidden.
   Tooltips sit to the left (Cards: to the right, over the card — the column hangs outside its left edge). Styles: .item-actions in 29-questionnaire-editor.css */
function qeItemActions(kind,label,items){const list=items.filter(Boolean);if(!list.length)return "";
 return `<div class="item-actions item-actions--${kind}" role="toolbar" aria-orientation="vertical" aria-label="${label}">${list.map(([icon,l,js,danger])=>
  `<button type="button" class="${qeIconBtnCls(danger)} item-actions__button" aria-label="${l}" data-tip="${l}" data-tip-pos="${qeCards()?"right":"left"}" onclick="event.stopPropagation();${js}">${icon}</button>`).join("")}</div>`}
function qeActIcon(file){return `<span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(/assets/icons/${file})" aria-hidden="true"></span>`}
var QE_ACT={get settings(){return QE_GEAR},get copy(){return qeActIcon("copy-03.svg")},get trash(){return qeActIcon("trash-04.svg")}};
/* gear (QE_GEAR) sized as an action-menu icon: "View Settings" in the question kebab */
function qeMenuGear(){return QE_GEAR.replace('class="ph" width="20" height="20"','class="action-menu__icon ph"')}
const qeMenuArrow=n=>`<svg class="action-menu__icon ph" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">${n}</svg>`;
const qeMenuMask=f=>`<span class="action-menu__icon action-menu__icon--mask" style="--icon:url(/assets/icons/${f})" aria-hidden="true"></span>`;
/* drag a module: its grip (left of the name, in the sheet's padding) or any empty part of its header; drop before / after another module */
function qeArmSecDrag(e,head){if(e.button!==0||bT().sections.length<2||e.target.closest("button,input,textarea,label,.action-menu"))return;head.closest(".question-section").draggable=true}
/* module grip (sheet header + panel row): always shown; with a single module it's disabled — grey, no hover, can't drag, tooltip says why */
function qeSecGrip(n,host){const cls=host==="question-section"?"question-section__handle":"section-list__handle",off=n<2;
 return `<span class="${cls}${off?` ${cls}--disabled`:""}" aria-hidden="true" data-tip="${off?"Add another module to reorder":"Drag to Reorder"}"${host==="question-section"&&qeCards()?` data-tip-pos="right"`:""}${off?"":` onmousedown="this.closest('.${host}').draggable=true"`} onclick="event.stopPropagation()">${qeV2()||host!=="question-section"?QE_LIST_GRIP:'<img src="/assets/icons/reorder.svg" width="20" height="20" alt="" draggable="false">'}</span>`}   /* a mask, not an <img>: dragging an image starts a native image drag instead of the module drag */
/* panel list rows (Modules, Module › Questions), V2 module grips and the V2 question card bar: the grip is a mask so it takes a CSS colour (tertiary) */
var QE_LIST_GRIP='<span class="grip-icon icon-mask" style="--lb-icon:url(/assets/icons/reorder.svg)"></span>';
/* a module has errors (after a failed Create) when any of its questions does: empty question or empty options */
function qeSecHasErr(si){if(!S.bld||!S.bld.check)return false;const e=qeErrors(bT());return Object.keys(e).some(k=>new RegExp(`^(q|opt)${si}_\\d`).test(k))}
function qeSecHeadV2(t,s,si,lang){const es=lang==="ES",n=t.sections.length,name=es?s.es||"":s.n,desc=es?s.descEs||"":s.desc||"";
 const aiTag=es&&s.ai&&s.ai.es?QE_AI_TAG:"";
 const menu=qeItemActions("module",qeL("Module actions","Acciones del módulo"),[
  [QE_ACT.settings,qeL("View Settings","Ver configuración"),`qeShowModule(${si})`],   /* every module has it, even while its Module Settings is already open */
  [QE_ACT.copy,qeL("Duplicate","Duplicar"),`qeDupSection(${si})`],
  [QE_ACT.trash,qeL("Delete","Eliminar"),`qeDelSection(${si})`,true]]);   // the sheet can be empty (V2), so the last module can be deleted too
 return `<div class="question-section__header question-section__header--v2" onmousedown="qeArmSecDrag(event,this)">
   ${qeSecGrip(n,"question-section")}
   <div class="question-section__titles">
    <textarea rows="1" class="question-section__name inline-field" id="qeSecName${si}"${qeMaxAttr("mod")} placeholder="${es?esc(qeEsDefault(s.n)||"Nombre del módulo"):"Module name"}" aria-label="Module name${es?" in Spanish":""}" onkeydown="qeNoBreak(event)" oninput="qeOneLine(this);qeAutoGrow(this);${es?`qeSecEs(${si},this.value)`:`bT().sections[${si}].n=this.value;qeSecRow(${si},this.value)`}">${esc(name)}</textarea>${aiTag}
    <textarea class="question-section__description inline-field" id="qeSecDesc${si}" rows="1" maxlength="500" placeholder="${es?"Agregue una descripción":"Add a description"}" aria-label="Module description${es?" in Spanish":""}" oninput="qeAutoGrow(this);qeSecDescSet(${si},'${es?"descEs":"desc"}',this.value)">${esc(desc)}</textarea>
   </div>
   <span class="question-section__count">${s.qs.length} ${qeL("question","pregunta")}${s.qs.length===1?"":"s"}</span>
   ${menu}
  </div>`}
function qeDupSection(si){const t=bT(),c=JSON.parse(JSON.stringify(t.sections[si]));c.n=c.n+" (copy)";if(c.es)c.es=c.es+" (copia)";t.sections.splice(si+1,0,c);S.bld.sel=null;render();qeJump(si+1)}
/* Preview: optional descriptions only show when written (Español falls back to the English one, like the questions do) */
function qeSecDescPreview(s,lang){const d=lang==="ES"?(s.descEs||s.desc||""):(s.desc||"");return d.trim()?`<p class="question-section__description">${esc(d)}</p>`:""}
/* question numbers: V2 counts 1…N through the whole form (moving a module or question renumbers everything after it, like the app);
   V1 restarts at 1 in each module */
function qeNum(t,si,qi){if(!qeV2())return qi+1;let n=0;for(let i=0;i<si;i++)n+=t.sections[i].qs.length;return n+qi+1}
/* settings panel › Modules: a kebab on each row (V2) — Add Question, Move Up / Down, Duplicate, Delete */
/* ===== Module Settings (V2): clicking a module in Review Form Settings › Modules opens it in the panel (← back to Review Form Settings),
   scrolls the sheet to it and flashes it. Content: Module Name (required, 200) and Description (500), English / Español like every Content section.
   Fields stay in step with the module's fields on the sheet. Picking a question (or Back) closes it. ===== */
function qeModSel(){const m=S.bld&&S.bld.mod,t=bT();return m!=null&&t&&t.sections[m]?{si:m,s:t.sections[m]}:null}
function qeOpenModule(si){qeShowModule(si);qeJump(si,true)}
function qeModSettings({si,s}){const es=S.bld.setLang==="ES"&&qeHasEs(bT());
 const name=es?qeFieldCount("Nombre del módulo","qeModNameEs",`<input class="input" id="qeModNameEs" maxlength="${QE_MAX.mod}" value="${esc(s.es||"")}" placeholder="${esc(qeEsDefault(s.n)||"Ingrese el nombre del módulo")}" oninput="qeSecEs(${si},this.value);if(qeEsOn())qeSetText('qeSecName${si}',this.value)" autocomplete="off">`,qeCount("qeModNameEs",s.es,QE_MAX.mod))
  :qeFieldCount("Module Name"+QE_REQ,"qeModName",`<input class="input" id="qeModName" aria-required="true" maxlength="${QE_MAX.mod}" value="${esc(s.n||"")}" placeholder="Enter module name" oninput="bT().sections[${si}].n=this.value;qeSecRow(${si},this.value);qeSetText('qeSecName${si}',this.value)" autocomplete="off">`,qeCount("qeModName",s.n,QE_MAX.mod));
 const k=es?"descEs":"desc",dId=es?"qeModDescEs":"qeModDesc";
 const desc=qeFieldCount(es?"Descripción":"Description",dId,`<textarea class="input input--textarea" id="${dId}" maxlength="500" placeholder="${es?"Qué cubre este módulo":"What this module covers"}" oninput="qeSecDescSet(${si},'${k}',this.value,true)">${esc(s[k]||"")}</textarea>`,qeCount(dId,s[k],500));
 return `${qePanelHead("Module Settings","qeSelect(null)","Review Form Settings")}<div class="settings-panel__body">${qeContentGroup(`${name}${desc}`,"","mod")}${QE_DIVIDER}${qeModQuestions(si,s)}</div>`}
/* Module Settings › Questions: one row per question — grip (drag to reorder inside the module), form-wide number + English text,
   red dot when it has an error, kebab (Move Up / Move Down / Duplicate / Delete; the panel stays on Module Settings).
   A row opens Question Settings and scrolls the sheet to its card. Add Question adds a Numeric scale question at the end of the module. */
function qeModQuestions(si,s){const t=bT(),n=s.qs.length;
 const rows=s.qs.map((q,qi)=>{const open=`qeOpenQuestion(${si},${qi})`;
  const grip=`<span class="section-list__handle${n<2?" section-list__handle--disabled":""}" aria-hidden="true" data-tip="${n<2?"Add another question to reorder":"Drag to Reorder"}"${n<2?"":` onmousedown="this.closest('.section-list__item').draggable=true"`} onclick="event.stopPropagation()">${QE_LIST_GRIP}</span>`;
  const menu=qeKebab(`qe-mq-${si}-${qi}`,"Question actions",[
   qi>0?qeMenuItem(qeMenuArrow(QE_UP),"Move Up",`qeModMoveQ(${si},${qi},${qi-1})`):"",
   qi<n-1?qeMenuItem(qeMenuArrow(QE_DOWN),"Move Down",`qeModMoveQ(${si},${qi},${qi+1})`):"",
   qeMenuItem(qeMenuMask("copy-03.svg"),"Duplicate",`qeModDupQ(${si},${qi})`),
   qeMenuItem(qeMenuMask("trash-04.svg"),"Delete",`qeDelete(${si},${qi})`,true)]);   // a module can be left with no questions
  return `<div class="section-list__item" role="button" tabindex="0" data-qi="${qi}" onclick="${open}" onkeydown="if(event.target===this&&(event.key==='Enter'||event.key===' ')){event.preventDefault();${open}}">
   ${grip}<span class="section-list__number">${qeNum(t,si,qi)}.</span><span class="section-list__name">${esc((q.t||"").trim()||"Untitled question")}</span>
   ${qeErr(`q${si}_${qi}`)?`<span class="section-list__error" role="img" aria-label="Has errors" data-tip="Has errors"></span>`:""}${menu}</div>`}).join("");
 return qeGroup("Questions",`${rows?`<div class="section-list">${rows}</div>`:""}${qeAddBtn("Add Question",`qeAddQuestionFromPanel(${si})`,false,"","xs")}`)}
/* move / duplicate a question from Module Settings without leaving it */
function qeModMoveQ(si,from,to){const qs=bT().sections[si].qs;if(to<0||to>=qs.length||to===from)return;const [q]=qs.splice(from,1);qs.splice(to,0,q);S.bld.sel=null;render()}
function qeModDupQ(si,qi){const qs=bT().sections[si].qs;qs.splice(qi+1,0,JSON.parse(JSON.stringify(qs[qi])));S.bld.sel=null;render()}
function qeOpenQuestion(si,qi){qeSelect(si,qi);const c=document.querySelector(".question-card.is-selected");if(c)qeScrollTo(c,"center")}
/* module description typed on the sheet or in Module Settings: save it and mirror it into the other place */
function qeSecDescSet(si,k,v,fromPanel){bT().sections[si][k]=v;const sheetLang=qeEsOn()?"descEs":"desc";
 if(fromPanel){if(k===sheetLang)qeSetText("qeSecDesc"+si,v)}else if(S.bld.mod===si&&(S.bld.setLang==="ES")===(k==="descEs"))qeSetText(k==="descEs"?"qeModDescEs":"qeModDesc",v)}
function qeSecRowMenu(t,si){const n=t.sections.length;
 return qeKebab(`qe-row-${si}`,"Module actions",[
  qeMenuItem(qeMenuArrow('<path transform="scale(12.8)" d="M9.99935 4.16602V15.8327M4.16602 9.99935H15.8327" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>'),"Add Question",`qeAddQuestionFromPanel(${si})`),
  si>0?qeMenuItem(qeMenuArrow(QE_UP),"Move Up",`qeMoveSection(${si},-1)`):"",
  si<n-1?qeMenuItem(qeMenuArrow(QE_DOWN),"Move Down",`qeMoveSection(${si},1)`):"",
  qeMenuItem(qeMenuMask("copy-03.svg"),"Duplicate",`qeDupSection(${si})`),
  qeMenuItem(qeMenuMask("trash-04.svg"),"Delete",`qeDelSection(${si})`,true)])}
/* Add Question from the panel: a Numeric scale question at the end of that module, selected (Question Settings opens) and scrolled into view */
function qeAddQuestionFromPanel(si){qeAddQuestion(si,"Numeric scale");const c=document.querySelector(".question-card.is-selected");if(c)qeScrollTo(c,"center")}
function qeMoveSection(si,d){const t=bT(),j=si+d;if(j<0||j>=t.sections.length)return;S.bld.mod=null;const [x]=t.sections.splice(si,1);t.sections.splice(j,0,x);S.bld.sel=null;render();qeJump(j)}
/* answer preview inside the block: scale levels / options as boxes (number + label); other types keep their field preview */
function qeAnswerBoxes(q,si,qi,body,ro){const es=qeEsOn(),k=es?1:0;
 const box=(n,inner)=>`<div class="answer-box"><span class="answer-box__number">${n}</span>${inner}</div>`;
 /* single / multi-select options: a radio circle / checkbox square (look only) before the option text, on one line */
 const mk=q.type==="Multi-select"?"checkbox":"radio";
 const opt=(i,inner)=>`<div class="answer-box answer-box--option"><span class="answer-box__marker answer-box__marker--${mk}" aria-hidden="true"></span>${inner}</div>`;
 if(/select/i.test(q.type)&&q.o&&ro)return `<div class="${qeBoxesCls(q)}">${q.o.map((o,i)=>opt(i,`<span class="answer-box__label">${esc((es&&o[1])||o[0]||"")}</span>`)).join("")}</div>`;
 if(/select/i.test(q.type)&&q.o)return `<div class="${qeBoxesCls(q)}">${q.o.map((o,i)=>opt(i,`<input class="answer-box__input${!es&&qeErr(`o${si}_${qi}_${i}`)?" bad":""}" id="qo${si}_${qi}_${i}" value="${esc(o[k]||"")}" placeholder="${es?"Ingrese el texto de la opción":"Enter option text"}" aria-label="Option ${i+1}${es?" in Spanish":""}" onclick="event.stopPropagation()" onfocus="qeFocusQ(${si},${qi})" onkeydown="event.stopPropagation()" oninput="qeOptInline(${si},${qi},${i},${k},this.value)" autocomplete="off">`)).join("")}</div>`;
 if(/scale|rating/i.test(q.type)){const lv=qeLevels(q);   // scale levels: editable labels, starting from the rating format
  return `<div class="${qeBoxesCls(q)}">${lv.map((l,i)=>box(i+1,ro?`<span class="answer-box__label">${esc((es&&l[1])||l[0]||"")}</span>`
   :`<input class="answer-box__input${!es&&qeErr(`o${si}_${qi}_${i}`)?" bad":""}" id="qo${si}_${qi}_${i}" value="${esc(l[k]||"")}" placeholder="${esc(qeLevelDefaults(q.type)[i][k]||(es?"Ingrese la etiqueta":"Enter label"))}" aria-label="Level ${i+1}${es?" in Spanish":""}" onclick="event.stopPropagation()" onfocus="qeFocusQ(${si},${qi})" onkeydown="event.stopPropagation()" oninput="qeLvText(${si},${qi},${i},${k},this.value,true)" autocomplete="off">`)).join("")}</div>`}
 return `<div class="answer-preview">${body}</div>`}
/* ===== V2 Preview › Web: the same module header and question card as Edit, read-only =====
   Module: name + description (only when written) · count. Card: "QUESTION n" bar, then the question (red * when required), answer boxes and help text.
   Español shows the Spanish text, falling back to English where it's missing (as reviewers see it). */
function qeSecHeadV2Static(s,lang){const es=lang==="ES",name=es?(s.es||s.n):s.n;
 return `<div class="question-section__header question-section__header--v2">
   <div class="question-section__titles"><h3 class="question-section__name question-section__name--preview">${esc(name)}</h3>${qeSecDescPreview(s,lang)}</div>
   <span class="question-section__count">${s.qs.length} ${qeL("question","pregunta")}${s.qs.length===1?"":"s"}</span>
  </div>`}
function qeCardV2Static(q,si,qi,num){const es=qeEsOn(),txt=es?(q.es||q.t):q.t,help=es?(q.hes||q.help):q.help;
 return `<div class="question-card question-card--v2 question-card--static" role="group" aria-label="${qeL("Question","Pregunta")} ${num}">
  <div class="question-card__bar question-card__bar--static"><div class="question-card__bar-start"><span class="question-card__label">${qeL("Question","Pregunta")} ${num}</span></div></div>
  <div class="question-card__block">
   <p class="question-card__question">${esc(txt)}${q.req?`<span class="required-mark" aria-label="${qeL("Required","Obligatorio")}">*</span>`:""}</p>
   ${qeAnswerBoxes(q,si,qi,qeCardBody(q,es,si,qi),true)}
   ${help?`<p class="question-card__help">${esc(help)}</p>`:""}
   ${q.low?qeLowNote(q):""}
  </div>
 </div>`}
/* typing an option on the card: save it and mirror it into Question Settings when that shows the same language */
function qeOptInline(si,qi,i,k,v){bT().sections[si].qs[qi].o[i][k]=v;if(k===0)qeOptErrSync(si,qi,i,v);if((S.bld.setLang==="ES"?1:0)===k)qeSetText("qeOpt"+i,v)}
function qeCardV2(q,si,qi,num,count){const on=!!(S.bld.sel&&S.bld.sel[0]===si&&S.bld.sel[1]===qi),es=qeEsOn(),key=`${si}_${qi}`,typeOpen=S.bld.typeFor===key;
 const aiTag=es&&q.ai&&(q.ai.es||q.ai.hes)?`<span class="tag tag--ai">AI translation · Check</span>`:"";
 const help=es&&q.hes?q.hes:q.help;
 const body=qeCardBody(q,es,si,qi);
 const menu=qeKebab(`qe-q-${si}-${qi}`,"Question actions",[
  on?"":qeMenuItem(qeMenuGear(),qeL("View Settings","Ver configuración"),`qeSelect(${si},${qi})`),   /* hidden while its Question Settings is open */
  qi>0?qeMenuItem(qeMenuArrow(QE_UP),qeL("Move Up","Subir"),`bMove(${si},${qi},-1)`):"",
  qi<count-1?qeMenuItem(qeMenuArrow(QE_DOWN),qeL("Move Down","Bajar"),`bMove(${si},${qi},1)`):"",
  qeMenuItem(qeMenuMask("copy-03.svg"),qeL("Duplicate","Duplicar"),`qeDuplicate(${si},${qi})`),
  qeMenuItem(qeMenuMask("trash-04.svg"),qeL("Delete","Eliminar"),`qeDelete(${si},${qi})`,true)]);   // the only question can be deleted too
 const grip=`<span class="question-card__handle" aria-hidden="true" data-tip="Drag to Reorder" onmousedown="this.closest('.question-card').draggable=true" onclick="event.stopPropagation()">${QE_LIST_GRIP}</span>`;   /* mask grip: takes the bar's tertiary icon colour */
 const type=`<div class="question-card__type"><button type="button" class="question-card__type-button" aria-haspopup="menu" aria-expanded="${typeOpen}" onclick="event.stopPropagation();qeToggleType(${si},${qi})">${qeIcon(q.type)}<span>${qeTypeName(q.type)}</span>${typeOpen?QE_CARET_UP:QE_CARET}</button>
  ${typeOpen?`<div class="type-menu type-menu--card" role="menu" aria-label="Answer type">${QT.map(x=>`<button type="button" class="type-menu__item${x===q.type?" is-active":""}" role="menuitemradio" aria-checked="${x===q.type}" onclick="event.stopPropagation();qeSetType(${si},${qi},'${x}')">${qeFeatured(x)}<span class="type-menu__text"><span class="type-menu__title">${qeTypeName(x)}</span><span class="type-menu__description">${qeTypeDesc(x)}</span></span>${x===q.type?`<img class="type-menu__check" src="/assets/check-blue-16.svg" width="20" height="20" alt="">`:""}</button>`).join("")}</div>`:""}</div>`;
 return `<div class="question-card question-card--v2 ${on?"is-selected":""}" data-si="${si}" data-qi="${qi}" role="group" aria-label="${qeL("Question","Pregunta")} ${num}" onclick="qeSelect(${si},${qi})">
  <div class="question-card__bar" onmousedown="qeArmDrag(event,this)">
   <div class="question-card__bar-start">${grip}<span class="question-card__label">${qeL("Question","Pregunta")} ${num}</span>${aiTag}${q.cond!=="Everyone"?`<span class="tag">${qeL("Only","Solo")}: ${esc(q.cond)}</span>`:""}</div>
   ${type}${menu}
  </div>
  <div class="question-card__block">
   <div class="field-group"><input class="question-card__input${!es&&qeErr(`q${si}_${qi}`)?" bad":""}" id="qt${si}_${qi}" maxlength="${QE_MAX.q}" value="${esc(es?q.es||"":q.t)}" placeholder="${es?esc(qeEsDefault(q.t)||"Ingrese la pregunta"):"Enter your question"}" aria-label="Question ${num}${es?" in Spanish":""}" onclick="event.stopPropagation()" onfocus="qeFocusQ(${si},${qi})" onkeydown="event.stopPropagation()" oninput="${es?`qeEsInput(${si},${qi},'es',this.value)`:`bTxt(${si},${qi},'t',this.value)`}" autocomplete="off">${es?"":qeErrMsg(`q${si}_${qi}`)}</div>
   <div class="field-group">${qeAnswerBoxes(q,si,qi,body)}${es?"":qeErr(`opt${si}_${qi}`)?`<p class="error-text field__error" id="qoErr${si}_${qi}" role="alert">${esc(qeErr(`opt${si}_${qi}`))}</p>`:""}</div>
   ${help?`<p class="question-card__help">${esc(help)}</p>`:""}
   ${q.low?qeLowNote(q):""}
  </div>
 </div>`}
/* field previews for the non-option answer types (same as the classic card) */
function qeCardBody(q,es,si,qi){const live=qeLiveField(q,si,qi,es);if(live)return live;const ph=qeHasPh(q)?esc(qePh(q,es)):"",phEl=`<span class="dim question-card__placeholder"${si!=null?` id="qph${si}_${qi}"`:""}>${ph}</span>`;   // si/qi let Question Settings update the placeholder live
 return q.type==="Paragraph"?`<div class="finp ta question-card__field question-card__field--tall">${phEl}</div>`
  :q.type==="E-signature"?`<div class="sigbox question-card__gap">${qeL("Sign here","Firme aquí")}</div>`
  :q.type==="Checkbox"?`<label class="check-option question-card__gap"><input class="checkbox" type="checkbox" disabled><span class="check-option__title">${qeL("Yes","Sí")}</span></label>`
  :q.type==="Number"?`<div class="question-card__gap">${numStepper("disabled")}</div>`
  :q.type==="Date"?`<div class="question-card__gap" style="max-width:240px">${dateField({disabled:true,cls:"input",aria:"Date"})}</div>`
  :`<div class="finp question-card__field ${q.type==="Number"||q.type==="Date"?"question-card__field--short":""}">${q.type==="Short text"?phEl:q.type==="Date"?`<span class="dim">${qeL("MM/DD/YYYY","MM/DD/AAAA")}</span>`:q.type==="Attachment"?`<span class="dim">${qeL("Upload a file or photo","Suba un archivo o foto")}</span>`:""}</div>`}
/* the whole top bar is the drag handle: pressing anywhere on it (except its controls) arms the card for dragging */
function qeArmDrag(e,bar){if(e.button!==0||e.target.closest("button,label,input,.type-menu,.action-menu"))return;bar.closest(".question-card").draggable=true}
/* answer type from the card: same rules as Question Settings › Answer Type */
function qeToggleType(si,qi){const k=`${si}_${qi}`;S.bld.typeFor=S.bld.typeFor===k?null:k;S.bld.add=null;S.bld.sel=[si,qi];S.bld.panel=true;render()}
/* Answer type menus (a card's type picker, Add Question under a module, Add Question between cards): open below their button, or above it when there's
   more room above (near the bottom of the screen), capped to the room they have. Re-checked on every render, scroll and resize. The sticky top bar
   (.editor__header) is the upper limit; the menus sit under it (z-index 10 < 20) when scrolled. */
function qePlaceTypeMenu(){document.querySelectorAll(".editor--questionnaire .type-menu").forEach(m=>{const b=m.parentElement.getBoundingClientRect(),
 bar=document.querySelector(".editor__header"),top=bar?bar.getBoundingClientRect().bottom:0,gap=12,below=innerHeight-b.bottom-gap,above=b.top-top-gap;
 m.style.maxHeight="";m.classList.remove("type-menu--up");const need=Math.min(m.scrollHeight+2,420),up=below<need&&above>below;
 m.classList.toggle("type-menu--up",up);m.style.maxHeight=Math.max(160,Math.min(420,up?above:below))+"px"})}
window.addEventListener("scroll",()=>qePlaceTypeMenu(),{passive:true});window.addEventListener("resize",()=>qePlaceTypeMenu());
(function(){const r=render;render=function(...a){const x=r.apply(this,a);qePlaceTypeMenu();return x}})();   /* menus open on a re-render */
function qeSetType(si,qi,v){const q=bT().sections[si].qs[qi];if(q.type!==v)q.lv=null;q.type=v;if(/select/i.test(v)&&!q.o)q.o=qeNewOpts();if(!/scale|rating/i.test(v))q.low=false;S.bld.typeFor=null;S.bld.sel=[si,qi];render()}
/* drag grip = Figma "reorder" icon (Exploration 894:19988, also public/assets/icons/reorder.svg): 20px, 1.25 stroke, #344054 */
/* card contents shared by Edit (selectable, with move / duplicate / delete) and Preview (read-only, no actions) */
function qeCardInner(q,si,qi,num,txt,help,body,actions,trans,drag,aiTag){return `  <div class="question-card__header">
   ${drag?`<span class="question-card__handle" aria-hidden="true" data-tip="Drag to Reorder" onmousedown="this.closest('.question-card').draggable=true" onclick="event.stopPropagation()"><svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M14.1667 4.16667C14.1667 4.6269 13.7936 5 13.3333 5C12.8731 5 12.5 4.6269 12.5 4.16667C12.5 3.70643 12.8731 3.33333 13.3333 3.33333C13.7936 3.33333 14.1667 3.70643 14.1667 4.16667ZM14.1667 10C14.1667 10.4602 13.7936 10.8333 13.3333 10.8333C12.8731 10.8333 12.5 10.4602 12.5 10C12.5 9.53976 12.8731 9.16667 13.3333 9.16667C13.7936 9.16667 14.1667 9.53976 14.1667 10ZM14.1667 15.8333C14.1667 16.2936 13.7936 16.6667 13.3333 16.6667C12.8731 16.6667 12.5 16.2936 12.5 15.8333C12.5 15.3731 12.8731 15 13.3333 15C13.7936 15 14.1667 15.3731 14.1667 15.8333ZM8.33333 4.16667C8.33333 4.6269 7.96024 5 7.5 5C7.03976 5 6.66667 4.6269 6.66667 4.16667C6.66667 3.70643 7.03976 3.33333 7.5 3.33333C7.96024 3.33333 8.33333 3.70643 8.33333 4.16667ZM8.33333 10C8.33333 10.4602 7.96024 10.8333 7.5 10.8333C7.03976 10.8333 6.66667 10.4602 6.66667 10C6.66667 9.53976 7.03976 9.16667 7.5 9.16667C7.96024 9.16667 8.33333 9.53976 8.33333 10ZM8.33333 15.8333C8.33333 16.2936 7.96024 16.6667 7.5 16.6667C7.03976 16.6667 6.66667 16.2936 6.66667 15.8333C6.66667 15.3731 7.03976 15 7.5 15C7.96024 15 8.33333 15.3731 8.33333 15.8333Z" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`:""}
   <span class="question-card__number">${num}</span>
   <div class="question-card__text">${/^<input/.test(txt)?txt:`<span id="qt${si}_${qi}">${txt}</span>`}${q.req?`<span class="req">*</span>`:""}</div>
   ${actions}
  </div>
  ${trans}
  <div class="question-card__tags"><span class="tag">${qeTypeName(q.type)}</span>${aiTag}${q.cond!=="Everyone"?`<span class="tag">${qeL("Only","Solo")}: ${esc(q.cond)}</span>`:""}</div>
  ${help?`<p class="question-card__help">${esc(help)}</p>`:""}
  ${body}
  ${q.low?qeLowNote(q):""}`}

/* ---- settings panel ---- */
const qeGroup=(title,body,cls)=>`<section class="settings-panel__group${cls?" "+cls:""}"><h3 class="settings-panel__group-title">${title}</h3>${body}</section>`;
const qeField=(label,id,control,hint)=>`<div class="field"><label class="field__label" for="${id}" id="${id}Q">${label}</label>${control}${hint?`<p class="field__hint">${hint}</p>`:""}</div>`;
const qeCheck=(checked,onchange,title,desc)=>`<label class="check-option"><input class="${qeCbCls()}" type="checkbox" ${checked?"checked":""} onchange="${onchange}"><span class="check-option__text"><span class="check-option__title">${title}</span>${desc?`<span class="check-option__description">${desc}</span>`:""}</span></label>`;
const QE_DIVIDER=`<hr class="settings-panel__divider">`;
/* "Require a comment on ratings of [N] or lower": checkbox + the standard number stepper (1–5) inline in the label. Disabled while the box is unchecked. Typing is digits only and
   clamps to 1–5 as you type (empty → 1 on blur); ▲ is disabled at 5, ▼ at 1. Styles: .check-option--inline */
var QE_LOW_MIN=1,QE_LOW_MAX=5;
function qeLowStepBtns(n){return `<span class="number-stepper__buttons"><button type="button" tabindex="-1" aria-label="Increase" ${n>=QE_LOW_MAX?"disabled":""} onmousedown="event.preventDefault()" onclick="event.preventDefault();qeLowStep(this,1)"><img src="/assets/chevron-down.svg" class="up" width="12" height="12" alt=""></button><button type="button" tabindex="-1" aria-label="Decrease" ${n<=QE_LOW_MIN?"disabled":""} onmousedown="event.preventDefault()" onclick="event.preventDefault();qeLowStep(this,-1)"><img src="/assets/chevron-down.svg" width="12" height="12" alt=""></button></span>`}
function qeLowCheck(q,si,qi,set){const n=lowMax(q);
 const field=`<span class="number-stepper number-stepper--fluid"><input class="input input--number" id="qeLowMax" type="number" inputmode="numeric" min="${QE_LOW_MIN}" max="${QE_LOW_MAX}" value="${n}" ${q.low?"":"disabled"} aria-label="Lowest rating that needs a comment" data-si="${si}" data-qi="${qi}" onclick="event.preventDefault()" onkeydown="if(!/^[0-9]$/.test(event.key)&&event.key.length===1&&!event.metaKey&&!event.ctrlKey)event.preventDefault()" oninput="qeLowIn(this)" onblur="qeLowIn(this,true)">${qeLowStepBtns(n)}</span>`;
 return `<label class="check-option check-option--inline"><input class="${qeCbCls()}" type="checkbox" ${q.low?"checked":""} onchange="${set("low","this.checked")};render()"><span class="check-option__text"><span class="check-option__title inline-fields">Require a comment on ratings of ${field} or lower</span></span></label>`}
function qeLowIn(el,done){let v=parseInt(el.value,10);
 if(isNaN(v)){if(!done)return;v=QE_LOW_MIN}
 v=Math.min(QE_LOW_MAX,Math.max(QE_LOW_MIN,v));if(el.value!==String(v))el.value=v;
 const q=bT().sections[+el.dataset.si].qs[+el.dataset.qi];q.lowMax=v;
 const b=el.parentNode.querySelectorAll(".number-stepper__buttons button");b[0].disabled=v>=QE_LOW_MAX;b[1].disabled=v<=QE_LOW_MIN;
 if(q.low)qeLiveCard()}
function qeLowStep(btn,d){const i=btn.closest(".number-stepper").querySelector("input");const v=(parseInt(i.value,10)||QE_LOW_MIN)+d;
 if(v<QE_LOW_MIN||v>QE_LOW_MAX)return;i.value=v;qeLowIn(i);i.focus()}
/* header: [← back 36px] title [× close 36px]. back = true (V1: back to Questionnaire Settings) or the onclick that goes up one level (V2).
   V2 title follows the page — Review Form Settings › Module Settings › Question Settings; ← goes up a level (Question → its Module → Review Form),
   × always closes the panel. Only the body slides on a page switch (qePanelPage); the header swaps in place. */
function qePanelHead(title,back,backTo){const go=back===true?"qeSelect(null)":back;
 return `<header class="settings-panel__header">${back?`<button type="button" class="${qeV2()?qeIconBtnCls():"settings-panel__back"}" aria-label="Back to ${backTo||"Questionnaire Settings"}" data-tip="Back" onclick="${go}">${qeAssetIcon("/assets/arrow-left-20.svg")}</button>`:""}
  <h2 class="settings-panel__title">${title}</h2>
  <button type="button" class="${qeV2()?qeIconBtnCls():"settings-panel__close"}" aria-label="Close ${title}" data-tip="Close" onclick="${back&&!qeV2()?"qeSelect(null)":"qePanel(false)"}">${qeAssetIcon("/assets/x-close-header-20.svg")}</button></header>`}
/* V2 Content group: one Name + one Description, switched between English and Español by a small segmented control (S.bld.setLang) */
function qeTplContent(t){const es=S.bld.setLang==="ES";
 const body=es?`${qeTplEsField(t,"Nombre del formulario","qeNameEs","nameEs","name",true,"Ingrese el nombre del formulario")}
   ${qeTplEsField(t,"Descripción","qeDescEs","descEs","desc",false,"Qué cubre este formulario y quién lo completa")}`
  :`${qeFieldCount("Form Name"+QE_REQ,"qeName",`<input class="input${qeErr("name")?" bad":""}" id="qeName" aria-required="true"${qeErr("name")?' aria-invalid="true"':""} maxlength="${QE_MAX.name}" placeholder="Enter form name" value="${esc(t.name)}" oninput="qeName(this.value)" autocomplete="off">${qeErrMsg("name")}`,qeCount("qeName",t.name,QE_MAX.name))}
   ${qeFieldCount("Description","qeDesc",`<textarea class="input input--textarea" id="qeDesc" maxlength="500" placeholder="What this questionnaire covers and who fills it in" oninput="qeDesc(this.value)">${esc(t.desc||"")}</textarea>`,qeCount("qeDesc",t.desc,500))}`;
 return qeContentGroup(body,qeLangsField(t),"tpl")}
/* V2 "Content" group shell (Questionnaire Settings and Question Settings): title + small English / Español segmented control; the language is shared (S.bld.setLang) */
/* V2 form languages (t.langs): English always; Spanish is opt-in in Review Form Settings › Languages. Only a form with Spanish shows the
   English / Español switch in the panel's Content sections and in Preview */
function qeHasEs(t){return !!(t&&(t.langs||[]).includes("ES"))}
/* Form Languages = the prototype's multi-select (same markup / behaviour as New Review Cycle › "Who can reopen": rxReopenByField, rxOpen, RXP):
   checkbox options in the menu, picked languages as chips in the field. English is always on — its checkbox is disabled and its chip has no ×. */
var QE_LANGS=[["EN","English"],["ES","Español"]];
function qeLangsField(t){const open=RXP.id==="qeLangs",sel=QE_LANGS.filter(([c])=>c==="EN"||(t.langs||[]).includes(c));
 const tags=sel.map(([c,l])=>`<span class="chip"><span class="chip__label">${l}</span>${c==="EN"?"":`<button type="button" class="chip__remove" aria-label="Remove ${l}" onclick="qeLangToggle('${c}',false)"><img src="/assets/icons/x-close-badge.svg" width="20" height="20" alt=""></button>`}</span>`).join("");
 const field=`<div class="dropdown">
  <div class="input multiselect ${open?"open":""}" onclick="rxOpen('qeLangs',event)">${tags}
   <button type="button" class="dropdown__trigger multiselect__toggle" data-for="qeLangs" id="qeLangs" aria-haspopup="true" aria-expanded="${open}" aria-label="Form languages, ${sel.length} selected"></button></div>
  ${open?`<div class="dropdown__menu" data-for="qeLangs" role="group" aria-label="Form languages">${QE_LANGS.map(([c,l],i)=>`<label class="dropdown__option"><input class="checkbox" type="checkbox" id="qeLangOpt${i}" ${sel.some(x=>x[0]===c)?"checked":""} ${c==="EN"?'disabled title="English is always included"':""} onchange="qeLangToggle('${c}',this.checked,${i})"><span>${l}</span></label>`).join("")}</div>`:""}
 </div>`;
 return qeField("Languages","qeLangs",field)}
/* Removing Español only hides the Spanish text; adding it back while the form is still being created (not yet Created) shows everything
   typed before. Once the form has been Created, adding Español back starts from empty Spanish fields (default scale labels). */
function qeCreating(t){return t.status!=="Active"}
function qeClearEs(t){delete t.nameEs;delete t.descEs;delete t.ai;
 t.sections.forEach(s=>{delete s.es;delete s.descEs;delete s.ai;s.qs.forEach(q=>{delete q.es;delete q.hes;delete q.phEs;delete q.ai;
  if(q.o)q.o.forEach(o=>{o[1]=""});
  if(q.lv){const d=qeLevelDefaults(q.type);q.lv.forEach((l,i)=>{l[1]=d[i]?d[i][1]:""})}})})}
function qeLangToggle(c,on,i){if(c==="EN")return;const t=bT();if(on&&!qeHasEs(t)&&!qeCreating(t))qeClearEs(t);t.langs=["EN",...(on?["ES"]:[])];if(!on){S.bld.setLang="EN";S.bld.lang="EN"}render();
 const x=i===undefined?null:document.getElementById("qeLangOpt"+i);if(x)x.focus({preventScroll:true})}
/* ai = Translate with AI target ("tpl" | "q" | "mod"); with Español selected the button sits before the segmented control, 12px apart,
   and translates every field of this Content section that has English text */
function qeContentGroup(body,extra="",ai=""){if(!qeHasEs(bT())){S.bld.setLang="EN";return `<section class="settings-panel__group"><div class="settings-panel__group-header"><h3 class="settings-panel__group-title">Content</h3></div>${body}${extra}</section>`}
 const seg=btnGroup([{id:"EN",label:"English"},{id:"ES",label:"Español"}],{active:S.bld.setLang==="ES"?"ES":"EN",label:"Content language",variant:"segmented",size:"sm",onSelect:id=>`qeSetLang('${id}')`});
 const aiBtn=QE_AI_V2&&ai&&S.bld.setLang==="ES"&&qeAiJobs(ai).length?qeAiButton(`qeAiGroup('${ai}')`):"";
 return `<section class="settings-panel__group"><div class="settings-panel__group-header"><h3 class="settings-panel__group-title">Content</h3><div class="settings-panel__group-actions">${aiBtn}${seg}</div></div>${body}${extra}</section>`}
/* the fields one Content section translates: [object, Spanish key, English text] for each field with English text */
function qeAiJobs(ai){const t=bT(),j=[],add=(o,k,v)=>{if(v&&v.trim())j.push([o,k,v])};
 if(ai==="tpl"){add(t,"nameEs",t.name);add(t,"descEs",t.desc)}
 else if(ai==="q"){const x=qeSel();if(x){add(x.q,"es",x.q.t);add(x.q,"hes",x.q.help)}}
 else if(ai==="mod"){const m=qeModSel();if(m){add(m.s,"es",m.s.n);add(m.s,"descEs",m.s.desc)}}
 return j}
async function qeAiGroup(ai){if(qeAiBusy)return;const jobs=qeAiJobs(ai);if(!jobs.length)return;qeAiBusy=true;toast("Translating with AI…");
 const res=await Promise.allSettled(jobs.map(([o,k,v])=>qeTranslate(v).then(es=>{if(es){o[k]=es;o.ai={...o.ai,[k]:true}}})));
 qeAiBusy=false;render();const bad=res.filter(r=>r.status==="rejected").length;
 toast(bad===jobs.length?"Couldn't translate right now. Try again or type the Spanish.":bad?`${jobs.length-bad} translated, ${bad} couldn't be translated. Try again or type the Spanish.`:"Translated by AI. Check it before publishing.")}
/* V2 Question Settings › Content, after Question + Helper Text: Answer Type, Answer Options, low-rating comment — in the Content language */
function qeAnswerFields(q,si,qi,set){const es=S.bld.setLang==="ES",tn=v=>es&&QE_ES.types[v]?QE_ES.types[v]:[v,(QE_TYPES[v]||[""])[0]];
 return `${qeField((es?"Tipo de respuesta":"Answer Type")+QE_REQ,"qeAns",fcSel({id:"qeAns",value:q.type,options:QT.map(v=>({v,t:tn(v)[0],s:tn(v)[1]})),ph:es?"Seleccione":"Select",pick:"qePickAnswer"}))}
   ${qeOptions(q,si,qi)}
   ${qeLayoutField(q)}
   ${qePhField(q,si,qi)}
   ${qeHelpField(q,si,qi,set)}
   `}
/* Options Layout (single-select field, 30-single-select.js): answer boxes side by side (default) or stacked — for scales and select questions */
function qeHasBoxes(q){return /scale|rating/i.test(q.type)||(/select/i.test(q.type)&&!!q.o)}
function qeBoxesCls(q){return `answer-boxes${q.layout==="vertical"?" answer-boxes--vertical":""}`}
/* Placeholder Text (Short text / Paragraph): what the empty answer field says, per language (q.ph / q.phEs, 100 characters).
   Shown in the card's field preview and in both Previews; empty = no placeholder */
const QE_PH_MAX=100;
function qeHasPh(q){return q.type==="Short text"||q.type==="Paragraph"}
function qePh(q,es){return es?(q.phEs||q.ph||""):(q.ph||"")}
function qePhField(q,si,qi){if(!qeHasPh(q))return "";const es=S.bld.setLang==="ES",k=es?"phEs":"ph",
 val=q[k]||(es&&q.ph?"":es?"Escriba su respuesta":"Type your answer");   /* empty = the default the card shows, so the field shows it as its text */
 return qeFieldCount(es?"Texto de ejemplo":"Placeholder Text","qePh",`<input class="input" id="qePh" maxlength="${QE_PH_MAX}" value="${esc(val)}" placeholder="${es?(q.ph?esc(q.ph):"Se muestra en el campo de respuesta vacío"):"Shown in the empty answer field"}" oninput="qePhInput(${si},${qi},'${k}',this.value)" autocomplete="off">`,qeCount("qePh",val,QE_PH_MAX))}
/* Edit: Short answer, Paragraph, E-signature, Checkbox, Number, Date and Attachment show the same field the reviewer gets (rwAnswer, layer 36),
   with its placeholder — `inert` takes away every interaction (click, focus, typing) */
function qeLiveField(q,si,qi,es){if(typeof rwAnswer!=="function"||!["Short text","Paragraph","E-signature","Checkbox","Number","Date","Attachment"].includes(q.type))return "";
 return `<div class="question-card__live"${si!=null?` id="qph${si}_${qi}"`:""} inert>${rwAnswer(q,`e${si}_${qi}`,"",{ro:false,e:null,L:es?"ES":"EN"})}</div>`}
function qePhInput(si,qi,k,v){const q=bT().sections[si].qs[qi];q[k]=v;const el=document.getElementById(`qph${si}_${qi}`),f=el&&el.querySelector("input,textarea");if(f)f.placeholder=qePh(q,qeEsOn())||(qeEsOn()?"Escriba su respuesta":"Type your answer")}
/* put each Short text / Paragraph question's placeholder on its answer field in formBody() output (Preview › Web, Mobile App) */
function qePhApply(html,t,es){t.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{const ph=qeHasPh(q)&&qePh(q,es);if(!ph)return;
 html=html.replace(new RegExp(`name="q${si}_${qi}"`),m=>`${m} placeholder="${esc(ph)}"`)}));return html}
function qeLayoutField(q){if(!qeHasBoxes(q))return "";const es=S.bld.setLang==="ES";
 return qeField(es?"Disposición de las opciones":"Options Layout","qeLayout",fcSel({id:"qeLayout",value:q.layout==="vertical"?"vertical":"horizontal",
  options:[{v:"horizontal",t:es?"Apilar horizontalmente":"Stack horizontally"},{v:"vertical",t:es?"Apilar verticalmente":"Stack vertically"}],ph:es?"Seleccione":"Select",pick:"qePickLayout"}))}
function qePickLayout(v){const x=qeSel();if(!x||!v)return;x.q.layout=v;render()}
/* Helper Text sits under Answer Options (it shows under the options on the card too) */
function qeHelpField(q,si,qi,set){return S.bld.setLang==="ES"?`${qeEsField("Texto de ayuda","qeHelpEs","hes",q.help,q,si,qi,false,"Se muestra debajo de las opciones")}`:`${qeFieldCount("Helper Text","qeHelp",`<textarea class="input input--textarea" id="qeHelp" maxlength="${QE_MAX.help}" placeholder="Shown under the answer options" oninput="${set("help","this.value")};qeLiveCard()">${esc(q.help)}</textarea>`,qeCount("qeHelp",q.help,QE_MAX.help))}`}
function qeSetLang(id){if(S.bld.setLang===id)return;S.bld.setLang=id;render()}
function qeTplSettings(t){
 return `${qePanelHead("Questionnaire Settings")}<div class="settings-panel__body">
  ${qeV2()?qeTplContent(t):qeGroup("Questionnaire Details",`
   ${qeField("Questionnaire Name · English"+QE_REQ,"qeName",`<input class="input" id="qeName" aria-required="true" maxlength="100" placeholder="Enter questionnaire name" value="${esc(t.name)}" oninput="qeName(this.value)" autocomplete="off">`)}
   ${qeTplEsField(t,"Questionnaire Name · Spanish","qeNameEs","nameEs","name",true)}
   ${qeField("Description · English","qeDesc",`<textarea class="input input--textarea" id="qeDesc" maxlength="500" placeholder="What this questionnaire covers and who fills it in" oninput="qeDesc(this.value)">${esc(t.desc||"")}</textarea>`)}
   ${qeTplEsField(t,"Description · Spanish","qeDescEs","descEs","desc",false)}`)}
  ${QE_DIVIDER}
  ${qeGroup("Modules",`
   ${t.sections.length?`<div class="section-list">${t.sections.map((s,i)=>`<div class="section-list__item" role="button" tabindex="0" data-si="${i}" onclick="qeOpenModule(${i})" onkeydown="if(event.target===this&&(event.key==='Enter'||event.key===' ')){event.preventDefault();qeOpenModule(${i})}">${qeSecGrip(t.sections.length,"section-list__item")}<span class="section-list__name" id="qeSecRow${i}">${esc(s.n)}</span>${qeV2()?`${qeSecHasErr(i)?`<span class="section-list__error" role="img" aria-label="Has errors" data-tip="Has errors"></span>`:""}${qeSecRowMenu(t,i)}`:`<span class="section-list__count">${s.qs.length}</span>`}</div>`).join("")}</div>`:""}
   ${qeAddBtn("Add Module","qeAddSection()",false,"","xs")}`)}
 </div>`}
/* Spanish field in Question Settings: typed by hand, or filled by "Translate with AI" (flagged until edited or marked checked) */
function qeEsField(label,id,k,src,q,si,qi,input,ph="Type it in Spanish"){const ai=q.ai&&q.ai[k];
 const on=`qeEsInput(${si},${qi},'${k}',this.value)`,lim=qeV2()?(k==="es"?QE_MAX.q:k==="hes"?QE_MAX.help:0):0;   // V2: question 200, help text 300
 const ml=lim?` maxlength="${lim}"`:"";
 const ctl=input?`<input class="input" id="${id}"${ml} value="${esc(q[k]||"")}" placeholder="${ph}" oninput="${on}" autocomplete="off">`:`<textarea class="input input--textarea" id="${id}"${ml} placeholder="${ph}" oninput="${on}">${esc(q[k]||"")}</textarea>`;
 const aiBtn=src&&!qeV2()?qeAiButton(`qeAiOne(${si},${qi},'${k}')`):"",count=lim?qeCount(id,q[k],lim):"";
 return `<div class="field"><div class="field__label-row"><label class="field__label" for="${id}">${label}</label>${count&&aiBtn?`<span class="field__label-actions">${aiBtn}${count}</span>`:aiBtn+count}</div>${ctl}
  ${ai?`<p class="field__hint field__hint--ai">Translated by AI. Check it before publishing. <button type="button" class="${qeLinkBtnCls()}" onclick="qeAiChecked(${si},${qi},'${k}')">Mark as Checked</button></p>`:""}</div>`}
/* Spanish name / description (Questionnaire Details): typed by hand or Translate with AI — same flagging as the question fields (t.ai) */
function qeTplEsField(t,label,id,k,src,input,ph="Type it in Spanish"){const ai=t.ai&&t.ai[k],on=`qeTplEsInput('${k}',this.value)`,max=input?qeMaxName():500;
 const ctl=input?`<input class="input" id="${id}" maxlength="${max}" value="${esc(t[k]||"")}" placeholder="${ph}" oninput="${on}" autocomplete="off">`:`<textarea class="input input--textarea" id="${id}" maxlength="${max}" placeholder="${ph}" oninput="${on}">${esc(t[k]||"")}</textarea>`;
 const count=qeCount(id,t[k],max);
 return `<div class="field"><div class="field__label-row"><label class="field__label" for="${id}">${label}</label>${(()=>{const ai=(t[src]||"").trim()&&!qeV2()?qeAiButton(`qeTplAi('${k}','${src}')`):"";return count&&ai?`<span class="field__label-actions">${ai}${count}</span>`:ai+count})()}</div>${ctl}
  ${ai?`<p class="field__hint field__hint--ai">Translated by AI. Check it before publishing. <button type="button" class="${qeLinkBtnCls()}" onclick="qeTplChecked('${k}')">Mark as Checked</button></p>`:""}</div>`}
function qeQSettings(x){const {si,qi,q}=x,set=(k,v)=>`bT().sections[${si}].qs[${qi}].${k}=${v}`;
 return `${qePanelHead("Question Settings",qeV2()?`qeShowModule(${si})`:true,qeV2()?"Module Settings":"")}<div class="settings-panel__body">
  ${qeV2()?qeContentGroup(S.bld.setLang==="ES"?`${qeEsField("Pregunta","qeQEs","es",q.t,q,si,qi,true,"Ingrese la pregunta")}`
   :`${qeFieldCount("Question"+QE_REQ,"qeQEn",`<input class="input${qeErr(`q${si}_${qi}`)?" bad":""}" id="qeQEn" aria-required="true" maxlength="${QE_MAX.q}" placeholder="Enter question" value="${esc(q.t)}" oninput="bTxt(${si},${qi},'t',this.value)" autocomplete="off">${qeErrMsg(`q${si}_${qi}`)}`,qeCount("qeQEn",q.t,QE_MAX.q))}
   `,qeAnswerFields(q,si,qi,set),"q")
  :qeGroup("Content",`
   ${qeField("Question · English"+QE_REQ,"qeQEn",`<input class="input" id="qeQEn" aria-required="true" value="${esc(q.t)}" oninput="bTxt(${si},${qi},'t',this.value)" autocomplete="off">`)}
   ${qeEsField("Question · Spanish","qeQEs","es",q.t,q,si,qi,true)}
   ${qeField("Helper Text · English","qeHelp",`<textarea class="input input--textarea" id="qeHelp" placeholder="Shown under the question" oninput="${set("help","this.value")};qeLiveCard()">${esc(q.help)}</textarea>`)}
   ${qeEsField("Helper Text · Spanish","qeHelpEs","hes",q.help,q,si,qi,false)}`)}
  ${qeV2()?"":`${QE_DIVIDER}
  ${qeGroup("Answer",`
   ${qeField("Answer Type"+QE_REQ,"qeAns",fcSel({id:"qeAns",value:q.type,options:QT.map(v=>({v,t:qeTypeName(v),s:(QE_TYPES[v]||[""])[0]})),ph:"Select",pick:"qePickAnswer"}))}
   ${qeOptions(q,si,qi)}
   ${/scale|rating/i.test(q.type)?qeLowCheck(q,si,qi,set):""}`)}`}
  ${QE_DIVIDER}
  ${qeV2()?qeGroup("Additional Settings",`${/scale|rating/i.test(q.type)?qeLowCheck(q,si,qi,set):""}
   ${qeCheck(q.req,`${set("req","this.checked")};render()`,"Required")}`,"settings-panel__group--additional")   /* V2: both question checkboxes live here */
  :qeGroup("Access",qeCheck(q.req,`${set("req","this.checked")};render()`,"Required"))}
 </div>`}
/* Answer Options (Question Settings › Answer): English + Spanish side by side.
   Single select / Multi-select: editable rows (q.o = [[en, es], …]), at least 2, Add Option below.
   Scales: the fixed levels, read-only (Numeric scale and Star rating use the company levels from Performance Settings).
   Other types have no options, so nothing is shown. */
function qeOptions(q,si,qi){if(qeV2())return qeOptionsV2(q,si,qi);
 const head=`<div class="answer-options__row answer-options__row--head" aria-hidden="true"><span>English</span><span>Spanish</span></div>`;
 if(/select/i.test(q.type)&&q.o){const one=q.o.length<=2;
  return `<div class="field"><span class="field__label" id="qeOptsQ">Answer Options${QE_REQ}</span><div class="answer-options" role="group" aria-labelledby="qeOptsQ">${head}
   ${q.o.map((o,i)=>`<div class="answer-options__row answer-options__row--edit">
    <input class="input" id="qeOpt${i}" value="${esc(o[0])}" aria-label="Option ${i+1} in English" oninput="qeOptText(${si},${qi},${i},0,this.value)" autocomplete="off">
    <input class="input" value="${esc(o[1]||"")}" placeholder="Type it in Spanish" aria-label="Option ${i+1} in Spanish" oninput="qeOptText(${si},${qi},${i},1,this.value)" autocomplete="off">
    <button type="button" class="${qeIconBtnCls(true)}" aria-label="Delete option ${i+1}" ${one?`disabled data-tip="At least 2 options"`:`data-tip="Delete Option"`} onclick="qeOptDel(${si},${qi},${i})">${ic("trash")}</button></div>`).join("")}</div>
   ${qeAddBtn("Add Option",`qeOptAdd(${si},${qi})`)}</div>`}
 const levels=q.type==="Named-level scale"?[["Below","Por debajo"],["Meets","Cumple"],["Exceeds","Supera"]]
  :/scale|rating/i.test(q.type)?[0,1,2,3,4].map(i=>[`${i+1} · ${lvl(i,"EN")}`,`${i+1} · ${lvl(i,"ES")}`]):null;
 if(!levels)return "";
 return `<div class="field"><span class="field__label" id="qeOptsQ">Answer Options${QE_REQ}</span><div class="answer-options" role="group" aria-labelledby="qeOptsQ">${head}
  ${levels.map(l=>`<div class="answer-options__row"><input class="input" value="${esc(l[0])}" disabled aria-label="${esc(l[0])}"><input class="input" value="${esc(l[1])}" disabled aria-label="${esc(l[1])} (Spanish)"></div>`).join("")}</div>
  ${q.type==="Named-level scale"?"":`<p class="field__hint">Labels come from Performance Settings.</p>`}</div>`}
/* V2 Answer Options (inside Content): one column at a time, in the Content language (S.bld.setLang) */
function qeOptionsV2(q,si,qi){const es=S.bld.setLang==="ES",k=es?1:0;
 const head=`<span class="field__label" id="qeOptsQ">${es?"Opciones de respuesta":"Answer Options"}${QE_REQ}</span>`;
 if(/select/i.test(q.type)&&q.o){const one=q.o.length<=2;
  return `<div class="field">${head}<div class="answer-options" role="group" aria-labelledby="qeOptsQ">
   ${q.o.map((o,i)=>`<div class="answer-options__row answer-options__row--single answer-options__row--edit">
    <input class="input" id="qeOpt${i}" value="${esc(o[k]||"")}" placeholder="${es?esc(o[0]?`Opción ${i+1}`:"Ingrese la opción"):"Enter option text"}" aria-label="Option ${i+1}${es?" in Spanish":" in English"}" oninput="qeOptText(${si},${qi},${i},${k},this.value)" autocomplete="off">
    <button type="button" class="${qeIconBtnCls(true)}" aria-label="Delete option ${i+1}" ${one?`disabled data-tip="At least 2 options"`:`data-tip="Delete Option"`} onclick="qeOptDel(${si},${qi},${i})">${ic("trash")}</button></div>`).join("")}</div>
   ${qeAddBtn(es?"Agregar opción":"Add Option",`qeOptAdd(${si},${qi})`)}</div>`}
 if(!/scale|rating/i.test(q.type))return "";
 const lv=qeLevels(q),def=qeLevelDefaults(q.type);
 return `<div class="field">${head}<div class="answer-options" role="group" aria-labelledby="qeOptsQ">
  ${lv.map((l,i)=>`<div class="answer-options__row answer-options__row--single answer-options__row--level"><span class="answer-options__number">${i+1}</span>
   <input class="input" id="qeOpt${i}" value="${esc(l[k]||"")}" placeholder="${esc(def[i][k]||"")}" aria-label="Level ${i+1}${es?" in Spanish":" in English"}" oninput="qeLvText(${si},${qi},${i},${k},this.value)" autocomplete="off"></div>`).join("")}</div></div>`}
/* scale levels per question (q.lv = [[en, es], …]); until edited they come from the rating format (Performance Settings) */
function qeLevelDefaults(type){return type==="Named-level scale"?[["Below","Por debajo"],["Meets","Cumple"],["Exceeds","Supera"]]:[0,1,2,3,4].map(i=>[lvl(i,"EN"),lvl(i,"ES")])}
function qeLevels(q){const d=qeLevelDefaults(q.type);return q.lv&&q.lv.length===d.length?q.lv:d}
/* typing a level label (panel or card): copy the defaults into the question the first time, then save; mirror into the other place */
function qeLvText(si,qi,i,k,v,fromCard){if(k===0)setTimeout(()=>qeOptErrSync(si,qi,i,v),0);const q=bT().sections[si].qs[qi];if(!q.lv||q.lv.length!==qeLevelDefaults(q.type).length)q.lv=JSON.parse(JSON.stringify(qeLevelDefaults(q.type)));
 q.lv[i][k]=v;if(fromCard){if((S.bld.setLang==="ES"?1:0)===k)qeSetText("qeOpt"+i,v)}else if((qeEsOn()?1:0)===k)qeSetText(`qo${si}_${qi}_${i}`,v)}
function qeOptText(si,qi,i,k,v){bT().sections[si].qs[qi].o[i][k]=v;qeLiveCard()}
function qeOptAdd(si,qi){const o=bT().sections[si].qs[qi].o;o.push([qeV2()?"":`Option ${o.length+1}`,""]);render();
 const el=document.getElementById("qeOpt"+(o.length-1));if(el){el.focus();el.select()}}
function qeOptDel(si,qi,i){const o=bT().sections[si].qs[qi].o;if(o.length<=2)return;o.splice(i,1);render()}

/* ---- page ---- */
V.builder=()=>{
 const t=bT();if(!t)return V.templates();const {n,m}=bStats(t);
 if(S.bld.sel&&!qeSel())S.bld.sel=null;
 const vh=typeof vhOn==="function"&&vhOn(),pv=!!S.bld.preview&&!vh,x=pv||vh?null:qeSel(),panel=!pv&&(S.bld.panel!==false||!!x);
 if(qeV2()&&!pv)S.bld.lang="EN";   // V2 Edit has no English / Español switch: the sheet is English, Spanish is edited in the settings panel's Content group
 return `<div class="editor editor--questionnaire${pv||vh?" editor--preview":""}${vh?" editor--history":""}">
  ${qeHeader(t)}
  <div class="editor__body">
   <div class="editor__canvas">${vh?vhCanvas(t):`${qeToolbar(t,pv,panel)}${pv&&qeV2()?(S.bld.device==="mobile"?qePhone(t):qeWebPreview(t)):qeSheet(t,n,m)}`}</div>
   ${vh?vhPanel(t):panel?`<aside class="settings-panel" aria-label="${x?"Question Settings":qeModSel()?"Module Settings":"Questionnaire Settings"}">${x?qeQSettings(x):qeModSel()?qeModSettings(qeModSel()):qeTplSettings(t)}</aside>`:""}
  </div>
 </div>`};

/* ---- languages: canvas toolbar + AI translation ----
   Left: English · Español · Both. Right (Edit only): Translate with AI (Español selected, Spanish missing) · Questionnaire Settings (when the panel is closed). */
/* Translate with AI buttons (toolbar + Question Settings): blue link button, 20px sparkle (sparkle-ai.svg as a mask, #2970FF) + 14/600 label
   with a #2970FF → #EE46BC gradient. Styles: .ai-button in 29-questionnaire-editor.css */
var QE_AI_ICON='<span class="lb-btn__icon ai-button__icon" aria-hidden="true"></span>';
/* V2: Translate with AI is switched off for now (Content header + Preview toolbar). Set true to bring it back; V1 is unaffected */
var QE_AI_V2=false;
function qeAiButton(onclick){return `<button type="button" class="lb-btn lb-btn--link-blue lb-btn--sm ai-button" onclick="${onclick}">${QE_AI_ICON}<span class="lb-btn__label ai-button__label">Translate with AI</span></button>`}
var QE_AI_TAG='<span class="tag tag--ai">AI translation · Check</span>';
/* everything that still needs Spanish: question text, help text, section names */
function qeMissingEs(t){let n=(t.nameEs?0:1)+(t.desc&&!t.descEs?1:0);t.sections.forEach(s=>{if(!s.es)n++;s.qs.forEach(q=>{if(!q.es)n++;if(q.help&&!q.hes)n++})});return n}
function qeAiCount(t){let n=t.ai?(t.ai.nameEs?1:0)+(t.ai.descEs?1:0):0;t.sections.forEach(s=>{if(s.ai&&s.ai.es)n++;s.qs.forEach(q=>{if(q.ai){if(q.ai.es)n++;if(q.ai.hes)n++}})});return n}
/* English → Spanish machine translation (MyMemory public API: no key, CORS-enabled; prototype stand-in for the real AI call).
   Rejects on a network error, a non-200 status or a quota warning, so a failed call never leaves fake text in a field. */
async function qeTranslate(v){if(!v||!v.trim())return "";
 const r=await fetch("https://api.mymemory.translated.net/get?langpair=en|es&q="+encodeURIComponent(v.trim()));
 const j=await r.json(),out=j&&j.responseData&&j.responseData.translatedText;
 if(!r.ok||+j.responseStatus!==200||!out||/MYMEMORY WARNING/i.test(out))throw new Error("translation failed");
 const d=document.createElement("textarea");d.innerHTML=out;return d.value}   // decode &#39; etc.
var qeAiBusy=false;
/* V2 (Scenarios › page versions): English · Español only (no Both). V1 and V2 both put the switcher in the canvas toolbar above the sheet,
   with Translate with AI (Edit, Español selected) and Questionnaire Settings (panel closed) on the right. */
function qeV2(){return typeof perfV2==="function"&&perfV2()}
function qeLangSeg(t){const missing=qeV2()&&!qeHasEs(t)?0:qeMissingEs(t),   /* no "missing Spanish" badge when the form isn't in Spanish */items=[{id:"EN",label:"English"},{id:"ES",label:"Español",count:missing||undefined,tone:"warning"}];
 if(!qeV2())items.push({id:"BOTH",label:"Both"});
 return btnGroup(items,{active:S.bld.lang,label:"Questionnaire language",variant:"segmented",onSelect:id=>`qeLang('${id}')`})}
/* toolbar AI button: only while Español is selected and some Spanish is still empty; fills every empty Spanish field */
function qeAiBtn(t){return S.bld.lang==="ES"&&qeMissingEs(t)?qeAiButton("qeAiAll()"):""}
/* V2 Edit: no language switch on the canvas (only Questionnaire Settings when the panel is closed; nothing at all otherwise). Preview keeps it */
/* V2: with the panel closed, a 36px secondary icon button (gear, tooltip "Review Form Settings") sits in the canvas's top-right corner (out of the flow, so the sheet never moves) */
const QE_GEAR='<svg class="ph" width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path d="M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z"/></svg>';
function qeToolbar(t,pv,panel){const v2=qeV2();
 const toggle=pv||panel?"":v2?"":`<button type="button" class="lb-btn lb-btn--secondary" onclick="qePanel(true)">Questionnaire Settings</button>`;
 const gear=v2&&!pv&&!panel?`<button type="button" class="lb-icon-btn lb-icon-btn--secondary lb-icon-btn--sm canvas-settings-button" aria-label="Review Form Settings" data-tip="Review Form Settings" onclick="qePanel(true)">${QE_GEAR}</button>`:"";
 if(v2&&!pv)return gear;   /* V2 Edit: no toolbar bar for now — no language switch, no Translate with AI on the canvas (only the settings button) */
 const seg=qeLangSeg(t),ai=v2&&(!QE_AI_V2||!qeHasEs(t))?"":qeAiBtn(t);   /* Preview always has English / Español (a form without Spanish shows its English text with Spanish labels) */
 /* V2: the toolbar is a white bar above the sheet — Edit: English · Español (+ Translate with AI on the right); Preview: language left, Web · Mobile App right */
 return `${gear}<div class="canvas-toolbar${v2?" canvas-toolbar--card":""}">
  ${seg}
  ${pv?(qeV2()?`<div class="canvas-toolbar__actions">${qeDeviceSeg()}</div>`:""):`<div class="canvas-toolbar__actions">${ai}${toggle}</div>`}
 </div>`}
/* ---- V2 Preview: English / Español (left) × Web / Mobile App (right). Web = the read-only sheet; Mobile App = the worker's Lumber app
   in the same iPhone mockup as the worker side (08-worker-app.js: .pm-device / .phone2.wa, PM_SBAR, formBody), answerable but not saved ---- */
function qeDeviceSeg(){return btnGroup([{id:"web",label:"Web"},{id:"mobile",label:"Mobile App"}],{active:S.bld.device==="mobile"?"mobile":"web",label:"Preview device",variant:"segmented",onSelect:id=>`qeDevice('${id}')`})}
function qeDevice(id){if((S.bld.device||"web")===id)return;S.bld.device=id;render()}
/* Preview › Web = the standard review form (src/styles/34-review-form.css · public/components/review-form/README.md): the same markup as the
   review-taking screen (36-review-write-editor.js › rwForm) — header, divider, modules — reused by New Review Cycle's preview (37-cycle-form-preview.js),
   in the chosen language, answerable but not saved.
   Optional descriptions only show when written. */
function qeWebPreview(t){const es=S.bld.lang==="ES",L=es?"ES":"EN",cards=typeof formCards==="function"&&formCards();   // Cards: header and each module in their own card, no rule
 const tpl={sections:t.sections.map(s=>({...s,nes:s.es||s.nes}))};
 const name=es?(t.nameEs||qeNameOr(t)):qeNameOr(t),desc=(es?(t.descEs||t.desc||""):(t.desc||"")).trim();
 let form="";
 /* the review-taking screen's renderer (rwForm, 36-review-write-editor.js): same modules, cards, answer boxes and "answered/total completed" counts —
    previews show "0/3 completed" too, updating as the dummy answers come in */
 const view=S.bld.view;   /* employee profile › View Review (37-cycle-form-preview.js › wzPvView): the submitted answers, read-only */
 if(tpl.sections.length)form=rwForm(tpl,view?view.ans:(S.bld.pvAns||(S.bld.pvAns={})),{e:EN("Miguel Torres"),ro:!!view,err:new Set(),L,desc:si=>{const s=t.sections[si]||{};return ((es?(s.descEs||s.desc):s.desc)||"").trim()}});
 return `<article class="questionnaire-sheet review-sheet review-sheet--preview${cards?" review-sheet--cards":""}" aria-label="Web preview">
  ${view&&typeof wzPvRating==="function"?wzPvRating(view.rating):""}
  <header class="questionnaire-sheet__header"><h2 class="questionnaire-sheet__title">${esc(name)}</h2>${desc?`<p class="questionnaire-sheet__description">${esc(desc)}</p>`:""}</header>
  ${cards?"":`<hr class="questionnaire-sheet__divider">`}
  ${form?`<form class="review-sheet__form" id="qePvForm" onsubmit="return false"${view?"":` oninput="qePvInput()" onchange="qePvChange()"`}>${form}</form>`:`<p class="review-sheet__empty">${es?"Este formulario aún no tiene preguntas.":"This form doesn't have any questions yet."}</p>`}
 </article>`}
/* Preview answers are dummy: kept only while Preview is open (S.bld.pvAns) so the counts and the low-rating comment box react; Edit clears them */
function qePvDone(si){const a=S.bld.pvAns||{},s=bT().sections[si];if(!s)return 0;
 return s.qs.filter((q,qi)=>{const v=a[si+"_"+qi];return v!==undefined&&v!==""&&v!==false&&!(Array.isArray(v)&&!v.length)}).length}
function qePvCountText(si,n,es){return `${qePvDone(si)}/${n} ${es?"completadas":"completed"}`}
function qePvRead(){const f=document.getElementById("qePvForm");if(!f)return false;const t=bT();readForm(f,{sections:t.sections},S.bld.pvAns=S.bld.pvAns||{});return true}
function qePvInput(){if(!qePvRead())return;rwCounts(document.getElementById("qePvForm"),bT(),S.bld.pvAns,S.bld.lang==="ES"?"ES":"EN")}
/* choices can open the "Why this rating?" box, so redraw (keeping the scroll) */
function qePvChange(){if(!qePvRead())return;const y=window.scrollY;render();window.scrollTo(0,y)}
function qePhone(t){const es=S.bld.lang==="ES",L=es?"ES":"EN";
 const tpl={sections:t.sections.map(s=>({...s,nes:s.es||s.nes}))};   // formBody reads the Spanish module name from nes
 const name=es?(t.nameEs||qeNameOr(t)):qeNameOr(t),desc=(es?(t.descEs||t.desc||""):(t.desc||"")).trim();
  const lang=btnGroup([{id:"EN",label:"EN"},{id:"ES",label:"ES"}],{active:es?"ES":"EN",label:"Language",variant:"segmented",size:"sm",cls:"wa-lang",onSelect:id=>`qeLang('${id}')`});
 return `<div class="pm-stage preview-phone" aria-label="Mobile app preview"><div class="pm-device"><span class="pm-key act"></span><span class="pm-key vup"></span><span class="pm-key vdn"></span><span class="pm-key pwr"></span>
  <div class="phone2 wa"><span class="pm-island" aria-hidden="true"></span><div class="sbar">${PM_SBAR}</div>
   <div class="wa-screen"><div class="wa-page">
    <div class="wa-scroll wa-body wa-body--form" onscroll="wrsScroll(this)">
     <div class="wa-fbar"><button type="button" class="wa-back" aria-label="Back" onclick="toast('${es?"Vista previa: la navegación está desactivada":"Preview: navigation is off"}')">${back}</button><span class="wa-fbar__title" aria-hidden="true">${esc(name)}</span>${lang}</div>
     <div class="wa-formhead"><h2>${esc(name)}</h2>${desc?`<p>${esc(desc)}</p>`:""}</div>
     <form class="wa-form" onsubmit="return false">${(()=>{let i=0;return qePhApply(formBody(tpl,{},{L,e:EN("Miguel Torres"),self:true}),t,es).replace(/<\/h3>/g,m=>{const d=qeSecDescPreview(t.sections[i++]||{},S.bld.lang);return d?m+d.replace("question-section__description","wa-secdesc"):m})})()}</form></div>
    <div class="wa-foot"><button type="button" class="lb-btn lb-btn--secondary wa-draft" onclick="toast('${es?"Vista previa: sin guardado":"Preview: nothing is saved"}')">${es?"Guardar":"Save"}</button><button type="button" class="wa-submit" onclick="toast('${es?"Vista previa: las respuestas no se envían":"Preview: answers aren't submitted"}')">${es?"Enviar":"Submit"}</button></div>
   </div></div><span class="pm-home" aria-hidden="true"></span></div></div></div>`}
function qeLang(id){if(id==="BOTH"&&qeV2())id="EN";if(S.bld.lang===id)return;S.bld.lang=id;S.bld.add=null;render()}
/* Translate Missing with AI: every empty Spanish field, in parallel. Each field is filled only if its own call succeeds. */
async function qeAiAll(){if(qeAiBusy)return;const t=bT(),jobs=[];
 if(!t.nameEs&&t.name)jobs.push([t,"nameEs",t.name]);if(t.desc&&!t.descEs)jobs.push([t,"descEs",t.desc]);
 t.sections.forEach(s=>{if(!s.es)jobs.push([s,"es",s.n]);s.qs.forEach(q=>{if(!q.es)jobs.push([q,"es",q.t]);if(q.help&&!q.hes)jobs.push([q,"hes",q.help])})});
 if(!jobs.length)return;qeAiBusy=true;toast("Translating with AI…");
 const res=await Promise.allSettled(jobs.map(([o,k,v])=>qeTranslate(v).then(es=>{if(es&&!o[k]){o[k]=es;o.ai={...o.ai,[k]:true};return 1}return 0})));
 qeAiBusy=false;const n=res.filter(r=>r.status==="fulfilled"&&r.value).length,bad=res.filter(r=>r.status==="rejected").length;
 if(n&&S.bld.lang==="EN"&&!(qeV2()&&!S.bld.preview))S.bld.lang=qeV2()?"ES":"BOTH";render();
 toast(bad?`${n} translated, ${bad} couldn't be translated. Try again or type the Spanish.`:`${n} Spanish text${n>1?"s":""} added by AI. Check each one before publishing.`)}
async function qeAiOne(si,qi,k){if(qeAiBusy)return;const q=bT().sections[si].qs[qi],src=k==="es"?q.t:q.help;if(!src||!src.trim())return;
 qeAiBusy=true;toast("Translating with AI…");
 try{const es=await qeTranslate(src);q[k]=es;q.ai={...q.ai,[k]:true};render();toast("Translated by AI. Check it before publishing.")}
 catch(e){toast("Couldn't translate right now. Try again or type the Spanish.")}
 finally{qeAiBusy=false}}
async function qeTplAi(k,src){if(qeAiBusy)return;const t=bT(),v=t[src];if(!v||!v.trim())return;
 qeAiBusy=true;toast("Translating with AI…");
 try{const es=await qeTranslate(v);t[k]=es;t.ai={...t.ai,[k]:true};render();toast("Translated by AI. Check it before publishing.")}
 catch(e){toast("Couldn't translate right now. Try again or type the Spanish.")}
 finally{qeAiBusy=false}}
function qeTplChecked(k){const t=bT();if(t.ai)delete t.ai[k];render()}
/* typing the Spanish name / description: update the sheet when Spanish shows there; clears the AI flag (re-render keeps focus) */
function qeTplEsInput(k,v){const t=bT(),was=t.ai&&t.ai[k];t[k]=v;
 if(!was){if(S.bld.lang!=="EN")qeSetText(k==="nameEs"?(S.bld.lang==="ES"?"qeSheetTitle":"qeSheetTitleEs"):(S.bld.lang==="ES"?"qeSheetDesc":"qeSheetDescEs"),v);qeSetText(k==="nameEs"?"qeNameEs":"qeDescEs",v);return}
 delete t.ai[k];qeRenderKeep()}
function qeAiChecked(si,qi,k){const q=bT().sections[si].qs[qi];if(q.ai)delete q.ai[k];render()}
/* typing in a Spanish field counts as checking it: clear the AI flag (re-render only when the flag was on, so focus isn't lost mid-word otherwise) */
function qeEsInput(si,qi,k,v){const q=bT().sections[si].qs[qi],was=q.ai&&q.ai[k];
 if(k==="es")bTxt(si,qi,k,v);else{q[k]=v;qeLiveCard()}
 if(was){delete q.ai[k];qeRenderKeep()}}
function qeSecEs(si,v){const s=bT().sections[si];s.es=v;if(s.ai&&s.ai.es){delete s.ai.es;render();const el=document.querySelector(`#qeSec${si} [aria-label="Module name in Spanish"]`);if(el){el.focus();el.setSelectionRange(v.length,v.length)}}}
/* Publish: unchecked AI translations get a check-first step */
const _bPublishQe=bPublish;bPublish=function(...a){const n=qeAiCount(bT());if(!n)return _bPublishQe(...a);qeAiCheck(n,()=>_bPublishQe(...a))};
function qeAiCheck(n,go){window._pubAi=()=>{closeModal();go()};
 openModal(`<h3>Check AI translations first</h3><p class="dim" style="margin:0 0 12px">${n} Spanish text${n>1?"s were":" was"} translated by AI and ${n>1?"haven't":"hasn't"} been checked. Spanish speakers see exactly what's written, so check ${n>1?"each one":"it"} before publishing.</p>
 <div class="mf"><button class="btn" onclick="closeModal();qeLang(qeV2()?'ES':'BOTH');S.bld.preview=false;render()">Review Translations</button><button class="btn p" onclick="window._pubAi()">Publish Anyway</button></div>`)};

/* ---- Save as Draft → "Saving…" (disabled) for a moment → "Saved" until something changes (same as the New Review Cycle editor) ---- */
var QE_SAVING=false;
function qeSnap(t){return JSON.stringify({name:t.name,nameEs:t.nameEs||"",desc:t.desc||"",descEs:t.descEs||"",langs:t.langs||[],sections:t.sections})}
function qeSaveSync(){const b=document.getElementById("qeSaveBtn"),t=S.bld&&bT();if(!b||!t)return;
 if(QE_SAVING){b.textContent="Saving…";b.classList.add("is-saved");b.disabled=true;b.setAttribute("aria-busy","true");return}
 const clean=!!S.bld.snap&&S.bld.snap===qeSnap(t);b.removeAttribute("aria-busy");
 b.textContent=clean?"Saved":"Save as Draft";b.classList.toggle("is-saved",clean);b.disabled=clean}
function qeSave(){if(QE_SAVING)return;QE_SAVING=true;qeSaveSync();
 setTimeout(()=>{QE_SAVING=false;if(S.view!=="builder"||!S.bld)return;const t=bT();
  t.upd="Today";t.saved=true;if(t.status==="Starter")t.status="Active";   /* archived forms have no Save as Draft — they only Republish */
  if(S.newCo)D.checklist[2]=true;   // what bSave does, without its toast — the button says Saved
  S.bld.snap=qeSnap(t);render()},1200)}
["input","change","click"].forEach(ev=>document.addEventListener(ev,()=>{if(S.view==="builder")setTimeout(qeSaveSync,0)},true));

/* ---- actions ---- */
function qeDesc(v){bT().desc=v;if(S.bld.lang!=="ES")qeSetText("qeSheetDesc",v);qeSetText("qeDesc",v)}
/* live typing in Question Settings: update the card text for whichever language(s) it shows */
bTxt=function(si,qi,k,v){const q=bT().sections[si].qs[qi];q[k]=v;if(k==="t"&&v.trim())qeClearErr([`qt${si}_${qi}`,...(S.bld.sel&&S.bld.sel[0]===si&&S.bld.sel[1]===qi?["qeQEn"]:[])]);const L=S.bld.lang;
 const id=k==="t"&&L!=="ES"?"qt":k==="es"&&L==="ES"?"qt":k==="es"&&L==="BOTH"?"qtes":"";
 if(id)qeSetText(id+si+"_"+qi,v);
 const sel=S.bld.sel&&S.bld.sel[0]===si&&S.bld.sel[1]===qi;if(sel&&k==="t")qeSetText("qeQEn",v);if(sel&&k==="es")qeSetText("qeQEs",v)};
/* V2: focusing a question's inline field selects its card (opens Question Settings) without losing the caret */
function qeFocusQ(si,qi){const s=S.bld.sel;if(s&&s[0]===si&&s[1]===qi)return;S.bld.add=null;S.bld.sel=[si,qi];S.bld.panel=true;qeRenderKeep()}
/* drag to reorder: the grip arms the card (draggable) on mousedown; drop before/after another card, or into an empty section */
var QE_DRAG=null;
/* drop spot = the pointer's height among the list's visible cards (the carried card is out of the list, .is-lifted), so the gap where it was
   also takes the drop and puts it back in place. The blue line goes before that card, or after the last one */
function qeDropAt(e){const list=e.target.closest&&e.target.closest(".question-section__list[data-si]");if(!list)return null;
 const si=+list.dataset.si,cards=[...list.children].filter(c=>c.matches(".question-card[data-si]")&&!c.classList.contains("is-lifted"));
 let i=cards.length;for(let k=0;k<cards.length;k++){const r=cards[k].getBoundingClientRect();if(e.clientY<r.top+r.height/2){i=k;break}}
 const after=i===cards.length,card=after?cards[cards.length-1]:cards[i];
 const qi=!after?+card.dataset.qi:card?+card.dataset.qi+1:bT().sections[si].qs.length;
 return{si,qi,card,after}}
function qeClearDrop(){document.querySelectorAll(".question-card.is-drop-before,.question-card.is-drop-after").forEach(c=>c.classList.remove("is-drop-before","is-drop-after"))}
function qeSelect(si,qi){S.bld.add=null;S.bld.mod=null;S.bld.sel=si==null?null:[si,qi];if(si!=null)S.bld.panel=true;render()}
/* Edit ⇄ Preview with a short animation (V2) — transform-only (FLIP), so nothing re-lays-out while it runs:
   the view switches at once, then the settings panel slides out to the right (a copy of it, going to Preview) or in from the right (coming back to Edit),
   and the canvas content glides from where the sheet was to where it now sits (centred when the panel is gone), fading the new view in.
   300ms, cubic-bezier(.2,0,0,1). Skipped for reduced motion. */
var QE_MODE_MS=300,QE_EASE="cubic-bezier(.4,0,.2,1)",QE_BAR_DELAY=300;   /* Preview: the form glides to the centre first, then the bar drops in (and pushes the form down) */
/* ---- Edit → Preview with unsaved changes: modal asks first (Save & Preview · Discard & Preview · close = stay in Edit) ----
   "Saved" = the snapshot taken at the last save, or at open (S.bld.base, set in openBuilder). */
function qeDirty(){const t=S.bld&&bT(),ref=S.bld&&(S.bld.snap||S.bld.base);return !!(t&&ref&&ref!==qeSnap(t))}
function qeMode(preview){if(!S.bld||!!S.bld.preview===preview)return;
 if(preview&&qeDirty())return qeUnsavedDialog();
 qeModeGo(preview)}
function qeUnsavedDialog(){const ex=$("#layer .mbg");if(ex)ex.remove();
 $("#layer").insertAdjacentHTML("beforeend",`<div class="mbg" onclick="if(event.target===this)closeModal()"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="qeUnT" aria-describedby="qeUnD">
  <div class="dialog__backdrop" aria-hidden="true"><img src="/assets/dlg-pattern.svg" width="336" height="336" alt=""></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary dialog__close" aria-label="Close" onclick="closeModal()"><span class="lb-icon-btn__icon lb-icon-btn__icon--close" aria-hidden="true"></span></button>
  <div class="dialog__header"><span class="dialog__icon warn" aria-hidden="true"><img src="/assets/icons/warning.svg" width="24" height="24" alt=""></span>
   <div class="dialog__title"><h2 id="qeUnT">You have unsaved changes</h2><p id="qeUnD">Save your changes before previewing, or discard them and preview the last saved version.</p></div></div>
  <div class="dialog__actions"><button type="button" class="lb-btn lb-btn--secondary" onclick="qeUnsavedGo(false)">Discard &amp; Preview</button><button type="button" class="lb-btn lb-btn--primary" id="qeUnSave" onclick="qeUnsavedGo(true)">Save &amp; Preview</button></div></div></div>`);
 const b=$("#qeUnSave");if(b)b.focus()}
function qeUnsavedGo(save){closeModal();const t=bT();
 if(save){t.upd="Today";t.saved=true;if(t.status==="Starter")t.status="Active";if(S.newCo)D.checklist[2]=true;S.bld.snap=qeSnap(t)}   // same as qeSave, without the "Saving…" pause
 else{const r=JSON.parse(S.bld.snap||S.bld.base);Object.assign(t,{name:r.name,nameEs:r.nameEs,desc:r.desc,descEs:r.descEs,langs:r.langs,sections:r.sections});S.bld.sel=[0,0];S.bld.add=null}   // back to the last saved version
 qeModeGo(true)}
function qeModeGo(preview){if(!!S.bld.preview===preview)return;
 const anim=qeAnimOk(),q=sel=>document.querySelector(".editor--questionnaire "+sel);
 const centre=el=>{if(!el)return null;const r=el.getBoundingClientRect();return r.left+r.width/2};
 const oldView=anim?(q(".editor__canvas .questionnaire-sheet")||q(".editor__canvas .preview-phone")):null;
 const oldX=centre(oldView),oldTop=oldView?oldView.getBoundingClientRect().top:null;
 const oldBar=anim&&q(".editor__canvas > .canvas-toolbar");let barGhost=null,viewGhost=null;
 if(oldView&&!preview){const r=oldView.getBoundingClientRect();viewGhost=oldView.cloneNode(true);viewGhost.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));   /* leaving Preview: the Preview form fades out where it is */
  viewGhost.classList.add("canvas-view--ghost");Object.assign(viewGhost.style,{top:r.top+"px",left:r.left+"px",width:r.width+"px",margin:0})}
 if(oldBar&&!preview){const r=oldBar.getBoundingClientRect();barGhost=oldBar.cloneNode(true);barGhost.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));   /* leaving Preview: the bar lifts away */
  barGhost.classList.add("canvas-toolbar--ghost");Object.assign(barGhost.style,{top:r.top+"px",left:r.left+"px",right:"auto",bottom:"auto",width:r.width+"px",margin:0})}
 let ghost=null;const oldPanel=anim&&preview&&!window.VH_SWAP&&q(".settings-panel");   /* Version History swaps the panel instantly (VH_SWAP) */
 if(oldPanel){const r=oldPanel.getBoundingClientRect();ghost=oldPanel.cloneNode(true);ghost.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
  ghost.classList.add("settings-panel--ghost");Object.assign(ghost.style,{top:r.top+"px",left:r.left+"px",width:r.width+"px",height:r.height+"px"});ghost.scrollTop=oldPanel.scrollTop}
 S.bld.preview=preview;S.bld.pvAns={};S.bld.add=null;   /* dummy Preview answers never survive a trip to Edit */
 if(!preview&&qeV2())S.bld.lang="EN";   /* Edit has no language switch for now: it always shows English (Spanish is edited in the settings panel) */
 render();scrollTo(0,0);
 if(!anim)return;
 const tr=`transform ${QE_MODE_MS}ms ${QE_EASE},opacity ${QE_MODE_MS}ms ${QE_EASE}`,later=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn));
 /* panel: the copy slides away (to Preview) / the real one slides in (to Edit) */
 if(ghost){document.body.appendChild(ghost);later(()=>{ghost.style.transition=tr;ghost.style.transform="translateX(100%)";ghost.style.opacity="0"});setTimeout(()=>ghost.remove(),QE_MODE_MS+60)}
 const panel=!preview&&!window.VH_SWAP&&q(".settings-panel");
 const back=!!barGhost,wait=0;   /* leaving Preview: the bar sinks away while everything else moves at the same time (no waiting for it) */
 if(panel){panel.style.transition="none";panel.style.transform="translateX(100%)";panel.style.opacity="0";
  later(()=>{panel.style.transition=`transform ${QE_MODE_MS}ms ${QE_EASE} ${wait}ms,opacity ${QE_MODE_MS}ms ${QE_EASE} ${wait}ms`;panel.style.transform="";panel.style.opacity=""});setTimeout(()=>{panel.style.transition=""},QE_MODE_MS+wait+60)}
 /* canvas content: the sheet / phone starts where the old one was (centre and top) and glides to its new place, fading in.
    The toolbar bar: in Preview only — it drops in from above as the sheet moves down to make room; leaving Preview, a copy of it lifts away
    while the sheet moves back up. A bar that is in both views just glides sideways with the sheet. */
 const view=()=>q(".editor__canvas .questionnaire-sheet")||q(".editor__canvas .preview-phone"),nv=view(),nr=nv&&nv.getBoundingClientRect();
 let dx=oldX!=null&&nr?oldX-(nr.left+nr.width/2):0,dy=oldTop!=null&&nr?oldTop-nr.top:0;
 if(Math.abs(dy)>120)dy=0;   /* the page was scrolled (switching jumps to the top): don't fly the sheet in from far away */
 /* the bar drops in after a short delay (QE_BAR_DELAY), once the panel is on its way out; the sheet's downward move (the `translate` property,
    separate from its sideways `transform`) waits with it so the bar still pushes the sheet down */
 const bar=q(".editor__canvas > .canvas-toolbar"),entering=bar&&!oldBar,d=entering?QE_BAR_DELAY:0;
 const move=(k,x,y)=>{k.style.transition="none";k.style.transform=`translateX(${x}px)`;k.style.translate=`0 ${y}px`};
 if(nv){move(nv,dx,dy);nv.style.opacity="0"}
 /* going back, all at once (0–300ms): the bar sinks, the form moves up into its space and glides back left while the Preview form
    cross-fades into the Edit form (both ride the same path), and the panel slides in */
 if(viewGhost){document.body.appendChild(viewGhost);
  later(()=>{viewGhost.style.transition=`translate ${QE_MODE_MS}ms ${QE_EASE},transform ${QE_MODE_MS}ms ${QE_EASE} ${wait}ms,opacity ${QE_MODE_MS}ms ${QE_EASE} ${wait}ms`;
   viewGhost.style.translate=`0 ${-dy}px`;viewGhost.style.transform=`translateX(${-dx}px)`;viewGhost.style.opacity="0"});
  setTimeout(()=>viewGhost.remove(),2*QE_MODE_MS+60)}
 if(bar){if(oldBar){move(bar,dx,0)}else{const h=window.innerHeight-bar.getBoundingClientRect().top;move(bar,0,h);bar.style.opacity="0"}}   /* the Preview bar floats at the bottom: it rises up from below the screen edge, no sideways move */
 if(barGhost){document.body.appendChild(barGhost);later(()=>{barGhost.style.transition=tr;barGhost.style.transform=`translateY(${window.innerHeight-barGhost.getBoundingClientRect().top}px)`;barGhost.style.opacity="0"})   /* sinks back below the screen edge */;setTimeout(()=>barGhost.remove(),QE_MODE_MS+60)}
 const els=[nv,bar].filter(Boolean);
 /* smoothness: everything that moves gets its own GPU layer (will-change) before it starts, released when done */
 const layered=[...els,ghost,barGhost,viewGhost,panel].filter(Boolean);layered.forEach(k=>{k.style.willChange="transform,translate,opacity";k.style.backfaceVisibility="hidden"});
 setTimeout(()=>layered.forEach(k=>{k.style.willChange="";k.style.backfaceVisibility=""}),2*QE_MODE_MS+120);
 const trFor=k=>k===bar&&entering?`transform ${QE_MODE_MS}ms ${QE_EASE} ${d}ms,translate ${QE_MODE_MS}ms ${QE_EASE} ${d}ms,opacity ${QE_MODE_MS}ms ${QE_EASE} ${d}ms`
  :back?`translate ${QE_MODE_MS}ms ${QE_EASE},transform ${QE_MODE_MS}ms ${QE_EASE} ${wait}ms,opacity ${QE_MODE_MS}ms ${QE_EASE} ${wait}ms`
  :`transform ${QE_MODE_MS}ms ${QE_EASE},translate ${QE_MODE_MS}ms ${QE_EASE} ${d}ms,opacity ${QE_MODE_MS}ms ${QE_EASE}`;
 later(()=>els.forEach(k=>{k.style.transition=trFor(k);k.style.transform="";k.style.translate="";k.style.opacity=""}));
 setTimeout(()=>els.forEach(k=>{k.style.transition=""}),QE_MODE_MS+d+wait+60)}
function qeAnimOk(){return qeV2()&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)}
function qePanel(on){S.bld.panel=on;if(!on){S.bld.sel=null;S.bld.mod=null}render()}
function qeName(v){const t=bT();t.name=v;if(v.trim())qeClearErr(["qeName","qeSheetTitle"]);qeSetText("qeTitle",v,qeNameOr(t));if(S.bld.lang!=="ES")qeSetText("qeSheetTitle",v,qeNameOr(t));qeSetText("qeName",v)}
function qeSecRow(si,v){const el=document.getElementById("qeSecRow"+si);if(el)el.textContent=v;if(S.bld.mod===si)qeSetText("qeModName",v)}
/* scroll the canvas to a module; from the settings panel's Modules list (flash) it also outlines the module in blue for 300ms once the scroll settles */
/* Scroll only the canvas's own scroller to an element (block "start" | "center"). scrollIntoView also scrolls every
   ancestor when the target can't reach the requested spot (e.g. the last module), which drags the side panel along. */
function qeScrollTo(el,block){let s=el.parentElement;while(s&&s!==document.body){const o=getComputedStyle(s).overflowY;if((o==="auto"||o==="scroll")&&s.scrollHeight>s.clientHeight)break;s=s.parentElement}
 if(!s||s===document.body)s=document.scrollingElement;const win=s===document.scrollingElement,r=el.getBoundingClientRect(),vTop=win?0:s.getBoundingClientRect().top,vH=win?window.innerHeight:s.clientHeight,
 m=parseFloat(getComputedStyle(el).scrollMarginTop)||0,top=block==="center"?r.top-vTop-(vH-r.height)/2:r.top-vTop-m;
 s.scrollTo({top:Math.max(0,Math.min(s.scrollTop+top,s.scrollHeight-s.clientHeight)),behavior:"smooth"})}
function qeJump(si,flash){const el=document.getElementById("qeSec"+si);if(!el)return;qeScrollTo(el,"start");if(!flash)return;
 let done=false;const go=()=>{if(done)return;done=true;window.removeEventListener("scrollend",go);el.classList.add("is-flash");setTimeout(()=>el.classList.remove("is-flash"),300)};
 window.addEventListener("scrollend",go,{once:true});setTimeout(go,700)}   /* no scroll needed / no scrollend support: flash anyway */
function qeToggleAdd(si){S.bld.add=S.bld.add===si?null:si;render();qeAddBtnFocus(si,true)}
/* the Add Question button for an S.bld.add key: a module index (button under the module) or "si_qi" (between two cards) */
function qeAddBtnFocus(k,keep){const b=typeof k==="string"?document.querySelector(`.question-insert [data-add="${k}"]`):document.querySelector(`#qeSec${k}>.divider-action>.divider-action__button`);if(b)b.focus(keep?{preventScroll:true}:undefined)}   // re-render drops focus; keep it on the button
/* a new question opens ready to type: V2 puts the cursor in its field on the card (text selected, scrolled into view), like a new module's name;
   V1 keeps Question Settings' field */
function qeAddQuestion(si,type,at){const s=bT().sections[si],qi=at==null?s.qs.length:at;s.qs.splice(qi,0,qeNewQ(type));S.bld.add=null;qeSelect(si,qi);
 const el=document.getElementById(qeV2()?`qt${si}_${qi}`:"qeQEn");if(el){if(qeV2())qeScrollTo(el,"center");el.focus({preventScroll:qeV2()});el.select()}}
/* V2: the separator between two modules — and the rule under the header, above the first module; hovering it shows Add Module,
   which inserts a module right there (styles: .divider-action--insert) */
function qeInsertModule(si){return `<div class="divider-action divider-action--insert">${qeDividerBtn(qeL("Add Module","Agregar módulo"),`qeAddSection(${si})`)}</div>`}
function qeAddSection(at){const t=bT(),si=at==null?t.sections.length:at;t.sections.splice(si,0,{n:qeV2()?`Module ${t.sections.length+1}`:"New module",qs:[qeNewQ("Numeric scale")]});
 if(qeV2())qeShowModule(si);else qeSelect(si,0);   /* V2: a new module opens Module Settings, no question selected */
 const el=document.querySelector(`#qeSec${si} .question-section__name`);if(el){qeScrollTo(el,"center");el.focus({preventScroll:true});el.select()}}
/* Suggested modules (shown as "Suggested Modules:" under the form; code names stay QE_STANDARD / qeAddStandard) = ready-made question sets used in US construction field reviews (crews, foremen, superintendents), each with Spanish text.
   Question: [type, English, Spanish, {req (default true), low (comment on low ratings, scales), help:[en,es], o:[[en,es],…] for selects}] */
var QE_STD={   // var, not const: no TDZ if a load-time render reaches it (layers render on load)
 "Safety":{desc:["Jobsite safety habits, PPE and hazard reporting","Hábitos de seguridad en la obra, EPP y reporte de riesgos"],qs:[
  ["Numeric scale","Wears the required PPE on every task (hard hat, eye protection, gloves, fall protection)","Usa el EPP requerido en cada tarea (casco, protección ocular, guantes, protección contra caídas)",{low:true}],
  ["Numeric scale","Spots and reports hazards and near misses right away","Detecta y reporta de inmediato los riesgos y los casi accidentes",{low:true}],
  ["Single select","Safety incidents this period","Incidentes de seguridad en este período",{o:[["None","Ninguno"],["Near miss only","Solo casi accidente"],["First aid","Primeros auxilios"],["OSHA recordable","Registrable ante OSHA"]]}]]},
 "Quality and rework":{desc:["Workmanship, following plans and specs, getting it right the first time","Calidad de la mano de obra, seguir planos y especificaciones, hacerlo bien desde la primera vez"],qs:[
  ["Numeric scale","Work meets plans, specs and code the first time","El trabajo cumple con los planos, las especificaciones y el código desde la primera vez",{low:true}],
  ["Numeric scale","Reads and follows drawings and submittals accurately","Lee y sigue los planos y los documentos aprobados con precisión"],
  ["Single select","How often did this person's work need rework?","¿Con qué frecuencia el trabajo de esta persona necesitó retrabajo?",{o:[["Never","Nunca"],["Once or twice","Una o dos veces"],["Several times","Varias veces"],["Often","Con frecuencia"]]}]]},
 "Attendance and reliability":{desc:["Showing up on time, ready to work, and following through","Llegar a tiempo, listo para trabajar, y cumplir con lo asignado"],qs:[
  ["Numeric scale","Shows up on time and ready to work (tools, PPE, fit for duty)","Llega a tiempo y listo para trabajar (herramientas, EPP, en condiciones de trabajar)",{low:true}],
  ["Numeric scale","Calls in ahead of time when late or absent","Avisa con anticipación cuando llegará tarde o faltará"],
  ["Single select","Would you want this person on your next job?","¿Querría a esta persona en su próxima obra?",{o:[["Yes","Sí"],["Yes, with conditions","Sí, con condiciones"],["No","No"]]}]]},
 "Leadership":{desc:["Leading the crew, communicating and developing others","Dirigir la cuadrilla, comunicarse y desarrollar a otros"],qs:[
  ["Numeric scale","Plans the day and keeps the crew productive","Planifica el día y mantiene productiva a la cuadrilla",{low:true}],
  ["Numeric scale","Trains and mentors apprentices and new hires","Capacita y orienta a los aprendices y al personal nuevo"],
  ["Single select","Ready for more responsibility?","¿Listo para más responsabilidad?",{o:[["Ready now","Listo ahora"],["Ready in 6–12 months","Listo en 6 a 12 meses"],["Not yet","Todavía no"]]}]]}};
function qeStdQ([type,en,es,x={}]){const v2=qeV2(),q={...qeNewQ(type),t:en,es:v2?es:"",req:x.req!==false,low:!!x.low};
 if(x.help){q.help=x.help[0];q.hes=v2?x.help[1]:""}
 if(x.o)q.o=x.o.map(([e,s])=>[e,v2?s:""]);
 return q}
function qeAddStandard(name){const t=bT(),es=QE_ES.std[name],d=QE_STD[name],v2=qeV2();   // standard modules come with their description and questions, in English and Spanish
 t.sections.push({n:name,es:v2&&es?es:undefined,desc:d?d.desc[0]:"",descEs:v2&&d?d.desc[1]:"",qs:d?d.qs.map(qeStdQ):[{...qeNewQ("Numeric scale"),t:name+" rating",low:true}]});
 if(qeV2()){qeShowModule(t.sections.length-1);qeJump(t.sections.length-1)}else{render();qeJump(t.sections.length-1)}}
/* show a module in Module Settings (panel open, nothing else selected) */
function qeShowModule(si){S.bld.sel=null;S.bld.add=null;S.bld.mod=si;S.bld.panel=true;render()}
function qeDelSection(si){S.bld.mod=null;const t=bT(),s=t.sections[si];t.sections.splice(si,1);S.bld.sel=null;render();
 toast(`${s.n} deleted.`,()=>{t.sections.splice(si,0,s);render()})}
function qeDuplicate(si,qi){const s=bT().sections[si];s.qs.splice(qi+1,0,JSON.parse(JSON.stringify(s.qs[qi])));qeSelect(si,qi+1)}
function qeDelete(si,qi){const s=bT().sections[si],q=s.qs[qi];s.qs.splice(qi,1);S.bld.sel=null;render();
 toast("Question deleted.",()=>{s.qs.splice(qi,0,q);render()})}
/* help text typed in the panel: redraw just that card so the panel field keeps focus */
function qeLiveCard(){const x=qeSel();if(!x)return;const el=document.querySelector(".question-card.is-selected");if(!el)return;
 el.outerHTML=qeCard(x.q,x.si,x.qi,qeNum(bT(),x.si,x.qi),x.sec.qs.length)}
/* single-select picks (fcSel calls these with the value) */
function qePickType(v){if(v){bT().type=v;render()}}
function qePickAud(v){if(v){bT().aud=v;render()}}
function qePickAnswer(v){const x=qeSel();if(!x||!v)return;if(x.q.type!==v)x.q.lv=null;x.q.type=v;if(/select/i.test(v)&&!x.q.o)x.q.o=qeNewOpts();if(!/scale|rating/i.test(v))x.q.low=false;render()}

/* a questionnaire opens on Questionnaire Settings (nothing selected), like a new course */
const _openBuilderQe=openBuilder;openBuilder=function(...a){_openBuilderQe(...a);if(S.bld){
 /* V2: a new blank questionnaire opens with an empty name field (title shows "New Review Form" until one is typed) */
 const t=bT();if(qeV2()&&t&&t.isNew&&!a[0]&&!a[1]&&t.name==="Untitled questionnaire"){t.name="";t.sections=[];t.langs=["EN"]}   /* new V2 form: English only until Spanish is turned on */   /* …and an empty sheet: no modules or questions until Add Module */
 S.bld.sel=null;S.bld.add=null;S.bld.panel=true;S.bld.setLang="EN";S.bld.preview=false;render();
 /* V2: the page opens with the cursor in the form name on the sheet, at the end of any existing name.
    Done after the opening click (or closing modal) has finished and any follow-up render has run, so nothing takes the focus back */
 if(qeV2())qeFocusName()}};
function qeFocusName(tries=6){setTimeout(()=>{if(S.view!=="builder"||!S.bld||S.bld.preview)return;const el=document.getElementById("qeSheetTitle");
 if(el&&document.activeElement!==el){el.focus({preventScroll:true});const n=el.value.length;try{el.setSelectionRange(n,n)}catch(e){}}
 if(tries>1&&document.activeElement!==document.getElementById("qeSheetTitle"))qeFocusName(tries-1)},tries===6?0:50)}
document.addEventListener("dragstart",e=>{const c=S.view==="builder"&&e.target.closest&&e.target.closest(".question-card[data-si]");if(!c||!c.draggable)return;
 QE_DRAG={si:+c.dataset.si,qi:+c.dataset.qi};c.classList.add("is-dragging");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","")});
document.addEventListener("dragover",e=>{if(!QE_DRAG)return;const d=qeDropAt(e);if(!d)return;e.preventDefault();e.dataTransfer.dropEffect="move";
 qeClearDrop();if(d.card)d.card.classList.add(d.after?"is-drop-after":"is-drop-before")});
document.addEventListener("drop",e=>{if(!QE_DRAG)return;const d=qeDropAt(e);qeClearDrop();if(!d)return;e.preventDefault();
 const t=bT(),from=t.sections[QE_DRAG.si].qs,sel=S.bld.sel,wasSel=sel&&sel[0]===QE_DRAG.si&&sel[1]===QE_DRAG.qi;
 let qi=d.qi;if(d.si===QE_DRAG.si&&qi>QE_DRAG.qi)qi--;
 const [q]=from.splice(QE_DRAG.qi,1);t.sections[d.si].qs.splice(qi,0,q);
 S.bld.sel=wasSel?[d.si,qi]:null;QE_DRAG=null;render()});
document.addEventListener("dragend",e=>{const c=e.target.closest&&e.target.closest(".question-card");if(c){c.draggable=false;c.classList.remove("is-dragging")}qeClearDrop();QE_DRAG=null});
document.addEventListener("mouseup",()=>{if(!QE_DRAG)document.querySelectorAll(".question-card[draggable=true]").forEach(c=>c.draggable=false);if(QE_SEC_DRAG==null)document.querySelectorAll(".question-section[draggable=true]").forEach(c=>c.draggable=false)});
/* module reorder (V2): drag a module by its grip / header on the sheet, or by its grip in the side panel's Modules list.
   The drop point follows the pointer's height (not the element under it), so the separators between modules, the header rule
   and Add Module all accept the drop. A 2px blue line marks where the module will land, including its own spot (dropping there leaves it). */
var QE_SEC_DRAG=null;
function qeSecDropAt(e){const t=e.target.closest&&e.target;if(!t)return null;
 const list=t.closest(".section-list"),sheet=!list&&t.closest(".editor__canvas");if(!list&&!sheet)return null;
 const els=[...(list||sheet).querySelectorAll(list?".section-list__item[data-si]":".question-section[id^='qeSec']")].filter(x=>!x.classList.contains("is-lifted"));if(!els.length)return null;   // the carried module is out of the sheet
 const idx=x=>list?+x.dataset.si:+x.id.slice(5);
 let k=els.length;for(let i=0;i<els.length;i++){const r=els[i].getBoundingClientRect();if(e.clientY<r.top+r.height/2){k=i;break}}
 const after=k===els.length,el=after?els[els.length-1]:els[k],si=after?idx(el)+1:idx(el);
 return{si,el,after,noop:si===QE_SEC_DRAG||si===QE_SEC_DRAG+1}}   // noop = its own spot: the line still shows there, the drop just leaves it
function qeClearSecDrop(){document.querySelectorAll(".is-drop-before,.is-drop-after").forEach(c=>{if(c.matches(".question-section,.section-list__item"))c.classList.remove("is-drop-before","is-drop-after")})}
function qeSecSrc(e){const el=e.target.closest&&e.target.closest(".question-section,.section-list__item");return el&&el.draggable&&el.dataset.qi==null?el:null}
document.addEventListener("dragstart",e=>{if(S.view!=="builder")return;const el=qeSecSrc(e);if(!el||e.target!==el)return;
 QE_SEC_DRAG=el.dataset.si!=null&&el.classList.contains("section-list__item")?+el.dataset.si:+el.id.slice(5);
 el.classList.add("is-dragging");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","")});
document.addEventListener("dragover",e=>{if(QE_SEC_DRAG==null)return;const d=qeSecDropAt(e);qeClearSecDrop();if(!d)return;e.preventDefault();e.dataTransfer.dropEffect="move";
 d.el.classList.add(d.after?"is-drop-after":"is-drop-before")});   // its own spot too, so it can be dropped back where it was
document.addEventListener("drop",e=>{if(QE_SEC_DRAG==null)return;const d=qeSecDropAt(e);qeClearSecDrop();if(!d){QE_SEC_DRAG=null;return}e.preventDefault();
 const t=bT(),from=QE_SEC_DRAG;let to=d.si;if(to>from)to--;QE_SEC_DRAG=null;if(d.noop||to===from)return;
 const [x]=t.sections.splice(from,1);t.sections.splice(to,0,x);if(S.bld.mod===from)S.bld.mod=to;else if(S.bld.mod!=null)S.bld.mod=null;S.bld.sel=null;S.bld.add=null;render()});   /* Module Settings follows the module it shows */
document.addEventListener("dragend",e=>{const el=e.target.closest&&e.target.closest(".question-section,.section-list__item");if(el&&el.dataset.qi==null){el.draggable=false;el.classList.remove("is-dragging")}qeClearSecDrop();QE_SEC_DRAG=null});
document.addEventListener("mouseup",()=>{if(QE_SEC_DRAG==null)document.querySelectorAll(".section-list__item[draggable=true]").forEach(c=>c.draggable=false)});
/* question reorder in Module Settings › Questions: drag a row by its grip; the drop point follows the pointer's height,
   a 2px blue line marks where it lands, including its own spot (dropping there leaves it) */
var QE_MQ_DRAG=null;
function qeMqDropAt(e){const list=e.target.closest&&e.target.closest(".settings-panel .section-list");if(!list)return null;
 const els=[...list.querySelectorAll(".section-list__item[data-qi]")];if(!els.length)return null;
 let qi=els.length;for(let i=0;i<els.length;i++){const r=els[i].getBoundingClientRect();if(e.clientY<r.top+r.height/2){qi=i;break}}
 const after=qi===els.length;return{qi,el:after?els[els.length-1]:els[qi],after,noop:qi===QE_MQ_DRAG||qi===QE_MQ_DRAG+1}}
document.addEventListener("dragstart",e=>{if(S.view!=="builder")return;const el=e.target.closest&&e.target.closest(".section-list__item[data-qi]");if(!el||e.target!==el||!el.draggable)return;
 QE_MQ_DRAG=+el.dataset.qi;el.classList.add("is-dragging");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain","")});
document.addEventListener("dragover",e=>{if(QE_MQ_DRAG==null)return;const d=qeMqDropAt(e);qeClearSecDrop();if(!d)return;e.preventDefault();e.dataTransfer.dropEffect="move";
 d.el.classList.add(d.after?"is-drop-after":"is-drop-before")});   // its own spot too, so it can be dropped back where it was
document.addEventListener("drop",e=>{if(QE_MQ_DRAG==null)return;const d=qeMqDropAt(e),from=QE_MQ_DRAG;qeClearSecDrop();QE_MQ_DRAG=null;if(!d||d.noop||S.bld.mod==null)return;e.preventDefault();
 qeModMoveQ(S.bld.mod,from,d.qi>from?d.qi-1:d.qi)});
document.addEventListener("dragend",e=>{const el=e.target.closest&&e.target.closest(".section-list__item[data-qi]");if(el){el.draggable=false;el.classList.remove("is-dragging")}if(QE_MQ_DRAG!=null){qeClearSecDrop();QE_MQ_DRAG=null}});
/* Add Question menu: outside click / Escape closes it */
/* anywhere but the open menu or an Add Question button (its own click toggles) closes it — including the rest of the divider row */
document.addEventListener("mousedown",e=>{if(S.view==="builder"&&S.bld&&S.bld.add!=null&&!e.target.closest(".type-menu,.divider-action__button[aria-haspopup],.question-insert__button")){S.bld.add=null;render()}});
/* V2 card answer-type menu: outside click / Escape closes it */
document.addEventListener("mousedown",e=>{if(S.view==="builder"&&S.bld&&S.bld.typeFor&&!e.target.closest(".question-card__type")){S.bld.typeFor=null;render()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.view==="builder"&&S.bld&&S.bld.typeFor){S.bld.typeFor=null;render()}});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&S.view==="builder"&&S.bld&&S.bld.add!=null){const k=S.bld.add;S.bld.add=null;render();qeAddBtnFocus(k)}});
/* full-page mode, like the New Review Cycle editor: hide the Lumber top nav */
const _renderQe=render;render=function(...a){const r=_renderQe(...a);if(S.view==="builder"){document.body.classList.add("focusmode");qeSaveSync();document.querySelectorAll("textarea.inline-field").forEach(qeAutoGrow)}return r};
/* V2 character counts: update "n/max" as the field changes */
document.addEventListener("input",e=>{const el=e.target;if(S.view!=="builder"||!el.id||!el.maxLength||el.maxLength<0)return;const c=document.getElementById(el.id+"Count");if(c)c.textContent=`${el.value.length}/${el.maxLength}`});
/* V2: a click anywhere on the canvas outside a question card deselects it (panel goes back to Review Form Settings).
   Clicks that re-rendered the page (Add Question, Add Module…) leave a detached target and are ignored; the caret stays in an inline field. */
document.addEventListener("click",e=>{const t=e.target;
 if(!qeV2()||S.view!=="builder"||!S.bld||!S.bld.sel||!t.isConnected)return;
 if(!t.closest(".editor__canvas")||t.closest(".question-card,.action-menu,.type-menu"))return;
 S.bld.sel=null;qeRenderKeep()});

/* ===== V2 Create: the form name and every question are required (English). Same pattern as New Review Cycle's Create (fcCreate):
   red border (.bad) + red message under the field (.error-text), "Fix n items first." toast, scroll to the first one.
   After a failed Create (S.bld.check) errors are worked out from the data on every render, so they follow moved / deleted questions,
   and each one clears as soon as its field gets text. Save as Draft is never blocked. ===== */
/* typing an option / level after a failed Create: clear its red border, and the card's message once every option has text */
function qeOptErrSync(si,qi,i,v){if(!S.bld||!S.bld.check||!v.trim())return;const el=document.getElementById(`qo${si}_${qi}_${i}`);if(el)el.classList.remove("bad");
 if(!qeErr(`opt${si}_${qi}`)){const m=document.getElementById(`qoErr${si}_${qi}`);if(m)m.remove()}}
function qeErrors(t){const e={};if(!(t.name||"").trim())e.name="Enter a form name";
 if(!t.sections.some(s=>s.qs.length))e.empty="Add at least one question";   // a form needs a question to be created
 /* question content: every option of a single / multi-select and every scale level needs its English text */
 t.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{const list=/select/i.test(q.type)&&q.o?q.o:/scale|rating/i.test(q.type)?qeLevels(q):null;if(!list)return;
  let bad=0;list.forEach((o,i)=>{if(!(o[0]||"").trim()){e[`o${si}_${qi}_${i}`]=1;bad++}});if(bad)e[`opt${si}_${qi}`]=/select/i.test(q.type)?"Enter text for every option":"Enter a label for every level"}));
 t.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{if(!(q.t||"").trim())e[`q${si}_${qi}`]="Enter a question"}));return e}
function qeErr(k){return qeV2()&&S.bld&&S.bld.check?qeErrors(bT())[k]:""}
function qeErrMsg(k){const m=qeErr(k);return m?`<p class="error-text field__error" role="alert">${esc(m)}</p>`:""}
function qeClearErr(ids){if(!S.bld||!S.bld.check)return;ids.forEach(id=>{const el=document.getElementById(id);if(!el)return;el.classList.remove("bad");el.removeAttribute("aria-invalid");
 const m=el.parentElement&&el.parentElement.querySelector(".error-text");if(m)m.remove()})}
/* V2 Create Form (a new review form or a draft — not Publish Changes on an Active one): after the field checks and the AI-translation
   check, the create confirmation (Figma LMS 1161:13618, confirmDialog in 31-listing-filters.js), then the success dialog.
   Closing the success dialog goes to the Review Forms list (or back to the cycle that opened the editor). */
var _bPublishCreate=bPublish;bPublish=function(...a){const t=bT();if(!qeV2()||t.status==="Active"||t.status==="Archived")return _bPublishCreate(...a);   // an archived form is published again (not "created")
 const n=qeAiCount(t);if(n)qeAiCheck(n,qeCreateConfirm);else qeCreateConfirm()};
function qeCreateConfirm(){confirmDialog({icon:"check",tone:"primary",title:"Are you sure you want to publish?",
 desc:"Once published, this review form becomes available to use in your review cycles.",
 cancel:"Keep Editing",confirm:"Publish",onOk:()=>{closeModal();qeCreateForm()}})}
function qeCreateForm(){const t=bT();t.status="Active";t.ver++;t.upd="Today";t.saved=true;if(S.newCo)D.checklist[2]=true;
 const back=S.returnTo==="wizard";
 if(back){S.returnTo=null;const w=W();if(w&&w.tpl){const r=w.tpl.find(x=>x.t===t.type)||w.tpl[0];if(r)r.id=t.id}}
 S.createdNav=back?{view:"wizard"}:{view:"templates",opts:{tplTab:"Active"}};
 successDialog({title:"Review Form Published",text:`<b>${esc(qeNameOr(t))}</b> has been published successfully. You can now use it in your review cycles.`})}
const _bPublishReq=bPublish;bPublish=function(...a){if(!qeV2())return _bPublishReq(...a);
 const t=bT(),n=Object.keys(qeErrors(t)).filter(k=>!/^o\d/.test(k)).length;S.bld.check=true;   // one item per question for its options, not per empty option
 if(n){S.bld.lang="EN";S.bld.setLang="EN";S.bld.preview=false;S.bld.add=null;S.bld.typeFor=null;render();   // errors are on the English fields
  const f=document.querySelector(".editor__canvas .bad")||document.querySelector(".editor__canvas .questionnaire-sheet__error");if(f){qeScrollTo(f,"center");f.focus({preventScroll:true})}
  toast(`Fix ${n} item${n>1?"s":""} first.`);return}
 return _bPublishReq(...a)};
/* V2 drag look: the browser's faded drag image is replaced by a full-opacity copy of the question card / module that follows the cursor;
   the original is taken out of the list while it's carried (.is-lifted, added a tick later — hiding the source inside dragstart cancels the drag).
   Native drag & drop still does the moving (handlers above). */
var QE_GHOST=null;
function qeGhostEnd(){if(QE_GHOST){QE_GHOST.el.remove();QE_GHOST=null}document.querySelectorAll(".is-lifted").forEach(x=>x.classList.remove("is-lifted"))}
document.addEventListener("dragstart",e=>{if(!qeV2()||S.view!=="builder")return;
 const src=e.target.closest&&(e.target.closest(".question-card[draggable=true]")||(e.target.classList&&e.target.classList.contains("question-section")&&e.target.draggable?e.target:null));if(!src)return;
 const r=src.getBoundingClientRect(),g=src.cloneNode(true);g.removeAttribute("id");g.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
 g.classList.remove("is-dragging","is-selected");g.classList.add("drag-ghost");Object.assign(g.style,{width:r.width+"px",left:r.left+"px",top:r.top+"px"});
 document.body.appendChild(g);QE_GHOST={el:g,dx:e.clientX-r.left,dy:e.clientY-r.top};setTimeout(()=>{if(QE_GHOST)src.classList.add("is-lifted")},0);
 const img=new Image();img.src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";e.dataTransfer.setDragImage(img,0,0)},true);
document.addEventListener("dragover",e=>{if(!QE_GHOST)return;QE_GHOST.el.style.left=(e.clientX-QE_GHOST.dx)+"px";QE_GHOST.el.style.top=(e.clientY-QE_GHOST.dy)+"px"},true);
document.addEventListener("dragend",qeGhostEnd,true);
document.addEventListener("drop",qeGhostEnd,true);
/* the sheet's wrapping fields (form name, description, module name / description) size to their text when drawn, so redo it whenever the
   sheet's width changes (window resize, settings panel opened / closed) or the web font finishes loading — otherwise wrapped lines get cut off */
function qeRegrow(){if(S.view==="builder")document.querySelectorAll("textarea.inline-field").forEach(qeAutoGrow)}
if(window.ResizeObserver){let qeRegrowW=0;new ResizeObserver(es=>{const w=Math.round(es[0].contentRect.width);if(w!==qeRegrowW){qeRegrowW=w;qeRegrow()}}).observe(document.body)}
window.addEventListener("resize",qeRegrow);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(qeRegrow);

/* ===== Settings panel motion (V2 Edit), 300ms (QE_PANEL_MS), QE_EASE. Hooked onto render(): it compares the panel page before and after each render,
   so re-renders that keep the same page (typing, toggles) never animate. Edit ⇄ Preview is left to qeMode().
   · Open / close: the panel slides in from / out to the right; the sheet glides from its old centre to its new one (FLIP).
   · Page switch, a stack like a mobile app's navigation — Review Form › Module › Question. Only the body moves; the header stays.
     Pages push each other, side by side, never overlapping: deeper (or sideways to another module / question) — the old page leaves to the
     left as the new one comes in from the right; up a level (← back) — the old page leaves to the right as the new one comes in from the left. ===== */
var qePanelSig=null;   /* Preview flag at the last render */
function qePanelKey(){if(S.view!=="builder"||!S.bld||S.bld.preview)return null;const p=document.querySelector(".editor--questionnaire .settings-panel");if(!p)return "";
 const x=qeSel();return x?`q:${x.si}:${x.qi}`:qeModSel()?`mod:${S.bld.mod}`:"tpl"}
/* the page on screen after the last render ({key, id}): "before" must come from what's drawn, not from S.bld — callers change S.bld first, then render() */
var qePanelShown=null;
var QE_PANEL_MS=300;   /* settings panel open / close and page switches (Edit ⇄ Preview keeps QE_MODE_MS) */
var _renderQePanel=render;render=function(...a){
 const anim=qeAnimOk()&&S.view==="builder",q=sel=>document.querySelector(".editor--questionnaire "+sel),shown=qePanelShown;
 const before=anim&&shown?{key:shown.key,tpl:shown.id,panel:q(".settings-panel"),sheet:q(".editor__canvas .questionnaire-sheet")}:null;
 const oldRect=before&&before.panel?before.panel.getBoundingClientRect():null,oldScroll=before&&before.panel?before.panel.scrollTop:0;
 const oldX=before&&before.sheet?(r=>r.left+r.width/2)(before.sheet.getBoundingClientRect()):null;
 const ghost=before&&before.panel?before.panel.cloneNode(true):null;
 const r=_renderQePanel(...a),pv=!!(S.bld&&S.bld.preview),pvChanged=qePanelSig!==null&&qePanelSig!==pv;qePanelSig=pv;
 {const k=qePanelKey();qePanelShown=k==null?null:{key:k,id:S.bld&&S.bld.id}}
 if(!before||before.key==null||pvChanged)return r;   /* Edit ⇄ Preview animates in qeMode() */
 const key=qePanelKey();if(key==null||key===before.key||S.bld.id!==before.tpl)return r;
 if(ghost)ghost.querySelectorAll("[id]").forEach(x=>x.removeAttribute("id"));
 if(before.key===""||key==="")qePanelSlide(key!=="",ghost,oldRect,oldScroll,oldX);else qePanelPage(before.key,key,ghost,oldScroll);
 return r};
function qeLater(fn){requestAnimationFrame(()=>requestAnimationFrame(fn))}
/* open (in) / close (out) */
function qePanelSlide(open,ghost,oldRect,oldScroll,oldX){const q=sel=>document.querySelector(".editor--questionnaire "+sel),tr=`transform ${QE_PANEL_MS}ms ${QE_EASE}`;
 const sheet=q(".editor__canvas .questionnaire-sheet");
 if(sheet&&oldX!=null){const r=sheet.getBoundingClientRect(),dx=oldX-(r.left+r.width/2);
  if(dx){sheet.style.transition="none";sheet.style.transform=`translateX(${dx}px)`;
   qeLater(()=>{sheet.style.transition=tr;sheet.style.transform=""});setTimeout(()=>{sheet.style.transition=""},QE_PANEL_MS+60)}}
 if(open){const p=q(".settings-panel");if(!p)return;p.style.transition="none";p.style.transform="translateX(100%)";
  qeLater(()=>{p.style.transition=tr;p.style.transform=""});setTimeout(()=>{p.style.transition=""},QE_PANEL_MS+60);return}
 if(!ghost||!oldRect)return;
 ghost.classList.add("settings-panel--ghost");Object.assign(ghost.style,{top:oldRect.top+"px",left:oldRect.left+"px",width:oldRect.width+"px",height:oldRect.height+"px"});
 document.body.appendChild(ghost);ghost.scrollTop=oldScroll;
 qeLater(()=>{ghost.style.transition=tr;ghost.style.transform="translateX(100%)"});setTimeout(()=>ghost.remove(),QE_PANEL_MS+60)}
/* page switch inside the open panel */
/* depth in the panel stack: Review Form 0 › Module 1 › Question 2 — going up a level is "back" */
function qeKeyDepth(k){return k==="tpl"?0:k.startsWith("mod")?1:2}
function qePanelPage(from,to,ghost,oldScroll){const p=document.querySelector(".editor--questionnaire .settings-panel");if(!p||!ghost)return;
 const oldBody=ghost.querySelector(".settings-panel__body"),body=p.querySelector(":scope>.settings-panel__body");if(!oldBody||!body)return;
 const back=qeKeyDepth(to)<qeKeyDepth(from),tr=`transform ${QE_PANEL_MS}ms ${QE_EASE},opacity ${QE_PANEL_MS}ms ${QE_EASE}`;
 /* only the body moves; the header (title + ← for the new page) swaps in place above it */
 const old=document.createElement("div");old.className="settings-panel__page-ghost";old.setAttribute("aria-hidden","true");old.appendChild(oldBody);
 Object.assign(old.style,{top:body.offsetTop+"px",height:(p.clientHeight-body.offsetTop)+"px",zIndex:back?"2":"0"});p.appendChild(old);old.scrollTop=oldScroll;
 const page=[body];p.classList.add("is-paging");
 const set=(els,t,o)=>els.forEach(k=>{k.style.transform=t;if(o!=null)k.style.opacity=o});
 [old,...page].forEach(k=>{k.style.transition="none";k.style.willChange="transform,opacity"});
 /* push, no overlap: the two pages move together, side by side — the old one leaves fully as the new one arrives */
 set(page,back?"translateX(-100%)":"translateX(100%)");
 qeLater(()=>{[old,...page].forEach(k=>{k.style.transition=tr});set([old],back?"translateX(100%)":"translateX(-100%)");set(page,"")});
 setTimeout(()=>{old.remove();p.classList.remove("is-paging");page.forEach(k=>{k.style.transition="";k.style.transform="";k.style.opacity="";k.style.willChange=""})},QE_PANEL_MS+60)}
