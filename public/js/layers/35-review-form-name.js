/* ===== V2 naming: "Questionnaire" is called "Review Form" (Spanish: "formulario") everywhere on V2 screens.
   The word lives in ~200 strings across V1 and V2, and some of them double as ids / keys ("Questionnaires" tabs, column keys),
   so instead of editing every source string this layer rewrites what V2 shows: text nodes plus placeholder, aria-label,
   data-tip and title attributes. Field values (what people type) and class names are never touched. V1 is left as it was.
   Casing: "Questionnaire Settings" → "Review Form Settings" (next word capitalised or nothing follows),
           "Questionnaire name" → "Review form name", "a questionnaire" → "a review form"; plurals keep their "s". ===== */
var RF_ATTRS=["placeholder","aria-label","data-tip","title"];
var RF_RE=/\b([Qq])uestionnaire(s?)\b(?=(\s+([A-Za-z]))?)/g;
function rfOn(){return typeof perfV2==="function"&&perfV2()}
function rfText(s){if(!s||s.indexOf("uestionnaire")<0)return s;
 return s.replace(RF_RE,(m,q,pl,_sp,next)=>{const cap=q==="Q",title=cap&&(!next||next===next.toUpperCase());return (cap?"Review ":"review ")+(title?"Form":"form")+pl})}
function rfSkip(el){return !el||/^(SCRIPT|STYLE|TEXTAREA)$/.test(el.nodeName)}
function rfNode(root){if(!rfOn()||!root)return;
 if(root.nodeType===3){if(!rfSkip(root.parentNode)){const v=rfText(root.nodeValue);if(v!==root.nodeValue)root.nodeValue=v}return}
 if(root.nodeType!==1||rfSkip(root))return;
 const els=[root,...root.querySelectorAll("*")];
 els.forEach(el=>RF_ATTRS.forEach(a=>{const v=el.getAttribute(a);if(v){const n=rfText(v);if(n!==v)el.setAttribute(a,n)}}));
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let t;
 while((t=w.nextNode())){if(rfSkip(t.parentNode))continue;const v=rfText(t.nodeValue);if(v!==t.nodeValue)t.nodeValue=v}}
/* every render, modal, toast and live text update (qeSetText etc.) adds nodes → rewrite them as they arrive */
new MutationObserver(list=>{if(!rfOn())return;list.forEach(m=>{
 if(m.type==="attributes")rfNode(m.target);else if(m.type==="characterData")rfNode(m.target);else m.addedNodes.forEach(rfNode)})})
 .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:RF_ATTRS});
rfNode(document.body);
