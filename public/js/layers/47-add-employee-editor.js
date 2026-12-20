/* ===== Resources › Users › Add Employee: full-page editor (view "useradd"), same shell as the New Review Cycle editor
   (layers 13/14): sticky .editor__header (Exit | title · primary action), left .editor__nav (click to scroll, highlights the
   section in view), .editor__main sections of .setting rows (question left, field right — layer 27 wraps the field column).
   Wears body.focusmode + body.editor-white like the V2 cycle editor (styles 15-focused-editor / 22-section-rows / 30-listing-v2).
   Text fields write straight into S.ua (no render, so typing keeps focus); selects (fcSel) and dates (dateField) re-render.
   Function declarations for anything render() reaches, so a load-time render can't hit the TDZ. */

ROLE_OK.admin.push("useradd");ROLE_OK.super.push("useradd");ROLE_OK.foreman.push("useradd");

var UA_SECS=[["ua-personal","Personal Information"],["ua-job","Job Details"],["ua-contact","Contact Information"]],uaOn=0,uaLock=0;
function uaBlank(){return {first:"",middle:"",last:"",pref:"",dob:"",title:"",role:"",etype:"",dept:"",crew:"",hire:"",code:"",email:"",phone:"",lang:"",errs:{}}}
function uaStart(){S.ua=uaBlank();uaOn=0;nav("useradd");setTimeout(()=>{const n=$("#uaFirst");if(n)n.focus({preventScroll:true})},0)}

/* field helpers (same markup as the cycle editor's Cycle name row: fcQ label · .input · .error-text) */
function uaErr(k){return (S.ua.errs||{})[k]}
function uaMsg(k){return uaErr(k)?`<div class="error-text">${esc(uaErr(k))}</div>`:""}
function uaText(k,label,ph,o={}){const id="ua"+k[0].toUpperCase()+k.slice(1);
 return `<div class="setting">${fcQ(label+(o.req?FC_REQ:""),{for:id,d:o.d})}
  <input class="input ${uaErr(k)?"bad":""}" id="${id}" type="${o.type||"text"}" ${o.req?'aria-required="true"':""} maxlength="${o.max||100}" placeholder="${esc(ph)}" value="${esc(S.ua[k])}" oninput="uaSet('${k}',this)" autocomplete="off">${uaMsg(k)}</div>`}
function uaSelect(k,label,opts,o={}){const id="uaSel-"+k;
 return `<div class="setting">${fcQ(label+(o.req?FC_REQ:""),{id:id+"Q",d:o.d})}
  ${fcSel({id,value:S.ua[k],options:opts.map(v=>({v,t:v})),ph:"Select",pick:"uaPick",bad:!!uaErr(k),clear:o.req?"":"Clear "+label.toLowerCase()})}${uaMsg(k)}</div>`}
function uaDate(k,label,o={}){
 return `<div class="setting">${fcQ(label+(o.req?FC_REQ:""),{d:o.d})}
  <div class="ua-date">${dateField({value:S.ua[k],cls:`input ${uaErr(k)?"bad":""}`,max:o.max||"",aria:label,onchange:`uaDateSet('${k}',this.value)`})}</div>${uaMsg(k)}</div>`}
function uaSet(k,el){S.ua[k]=el.value;if(uaErr(k)&&el.value.trim()){delete S.ua.errs[k];el.classList.remove("bad");const m=el.parentElement.querySelector(".error-text");if(m)m.remove();uaNavDots()}}
function uaPick(v,id){const k=id.replace("uaSel-","");S.ua[k]=v;if(v)delete S.ua.errs[k];render()}
function uaDateSet(k,v){S.ua[k]=v||"";if(v)delete S.ua.errs[k];render()}

function uaSections(){const u=S.ua,depts=lfSorted(D.emps.map(e=>e.dept)),crews=D.crews.map(c=>c.name);
 return [
 `<section class="section" id="ua-personal"><h2 class="section-hd">Personal Information</h2><div class="setting-list">
  ${uaText("first","First name","Enter first name",{req:true})}
  ${uaText("middle","Middle name","Enter middle name")}
  ${uaText("last","Last name","Enter last name",{req:true})}
  ${uaText("pref","Preferred name","Enter preferred name",{d:"Shown on schedules and in the app instead of the first name."})}
  ${uaDate("dob","Date of birth",{max:toISO(TODAY)})}
 </div></section>`,
 `<section class="section" id="ua-job"><h2 class="section-hd">Job Details</h2><div class="setting-list">
  ${uaText("title","Job title","Enter job title",{req:true})}
  ${uaSelect("role","Role",["Worker","Foreman","Office","Admin"],{req:true,d:"Sets what they can see and do in Lumber."})}
  ${uaSelect("etype","Employment type",["Hourly","Salaried"])}
  ${uaSelect("dept","Department",depts)}
  ${uaSelect("crew","Crew",crews)}
  ${uaDate("hire","Hire date",{req:true,d:"Employees hired in the last 90 days show in the New Hires tab."})}
  ${uaText("code","Employee ID","Enter employee ID",{max:20})}
 </div></section>`,
 `<section class="section" id="ua-contact"><h2 class="section-hd">Contact Information</h2><div class="setting-list">
  ${uaText("email","Email","Enter email",{type:"email"})}
  ${uaText("phone","Phone number","Enter phone number",{type:"tel",max:20,d:"Used to send the app download link and onboarding steps."})}
  ${uaSelect("lang","Preferred language",["English","Spanish"],{d:"Language for messages and the worker app."})}
 </div></section>`].join("")}

V.useradd=()=>{if(!S.ua)S.ua=uaBlank();
 return `<div class="editor">
  <header class="editor__header">
   <div class="editor__heading"><button type="button" class="lb-btn lb-btn--link-gray editor__exit" onclick="uaExit()"><span class="lb-btn__icon lb-btn__icon--close" aria-hidden="true"></span><span class="lb-btn__label">Exit</span></button><span class="editor__divider" aria-hidden="true"></span><h1 class="editor__title">Add Employee</h1></div>
   <div class="editor__actions"><button type="button" class="lb-btn lb-btn--primary" onclick="uaCreate()">Add Employee</button></div>
  </header>
  <div class="editor__body"><nav class="editor__nav" aria-label="Sections">${UA_SECS.map(([,t],i)=>`<button type="button" class="editor__nav-item ${i===uaOn?"on":""}" ${i===uaOn?'aria-current="step"':""} onclick="uaJump(${i})"><span class="editor__nav-label">${t}</span></button>`).join("")}</nav>
   <div class="editor__main">${uaSections()}</div></div>
 </div>`};

/* left nav: click scrolls to the section; scrolling highlights the section in view (same as fcJump / fcMark, layer 14) */
function uaMark(i){uaOn=i;document.querySelectorAll(".editor__nav-item").forEach((b,j)=>{b.classList.toggle("on",j===i);j===i?b.setAttribute("aria-current","step"):b.removeAttribute("aria-current")})}
function uaJump(i){const c=document.getElementById(UA_SECS[i][0]);if(!c)return;uaMark(i);uaLock=Date.now()+700;c.scrollIntoView({block:"start",behavior:"smooth"})}
addEventListener("scroll",()=>{if(S.view!=="useradd"||Date.now()<uaLock)return;const top=(document.querySelector(".editor__header")||{}).offsetHeight||0;
 const cards=UA_SECS.map(([id])=>document.getElementById(id)).filter(Boolean);if(!cards.length)return;
 const atEnd=innerHeight+scrollY>=document.documentElement.scrollHeight-2;
 let i=0;cards.forEach((c,j)=>{if(c.getBoundingClientRect().top<=top+120)i=j});uaMark(atEnd?cards.length-1:i)},{passive:true});
/* red dot on a nav item whose section has an error (fcNavDots, layer 14) */
function uaNavDots(){document.querySelectorAll(".editor__nav-item").forEach((b,i)=>{const c=document.getElementById(UA_SECS[i][0]),bad=!!(c&&c.querySelector(".error-text")),d=b.querySelector(".editor__nav-dot");
 if(bad&&!d)b.insertAdjacentHTML("beforeend",'<span class="editor__nav-dot" aria-label="Has required fields to fill"></span>');else if(!bad&&d)d.remove()})}

function uaDirty(){const u=S.ua||{};return Object.entries(uaBlank()).some(([k,v])=>k!=="errs"&&(u[k]||"")!==v)}
function uaCreate(){const u=S.ua,errs={};
 if(!u.first.trim())errs.first="Enter a first name";
 if(!u.last.trim())errs.last="Enter a last name";
 if(!u.title.trim())errs.title="Enter a job title";
 if(!u.role)errs.role="Select a role";
 if(!u.hire)errs.hire="Select a hire date";
 if(u.email.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u.email.trim()))errs.email="Enter a valid email";
 u.errs=errs;
 if(Object.keys(errs).length){render();const i=UA_SECS.findIndex(([id])=>{const s=document.getElementById(id);return s&&s.querySelector(".error-text")});if(i>-1)uaJump(i);return}
 const id=Math.max(...D.emps.map(e=>e.id))+1,crew=D.crews.find(c=>c.name===u.crew),name=[u.first.trim(),u.last.trim()].join(" ");
 const [y,m,d]=u.hire.split("-").map(Number);
 D.emps.push({id,name,code:u.code.trim()||String(1100+id*7),type:u.role==="Office"||u.role==="Admin"||u.etype==="Salaried"?"Office":"Field",title:u.title.trim(),trade:"—",
  dept:u.dept||"—",crew:crew?crew.id:null,site:"—",sites:[],mgr:crew?crew.fm:"",hire:new Date(y,m-1,d).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}),
  phone:!!u.phone.trim(),email:!!u.email.trim(),phoneNum:u.phone.trim(),emailAddr:u.email.trim(),lang:u.lang==="Spanish"?"ES":"EN",certs:[],status:"Active",isMgr:u.role==="Foreman"});
 const e=E(id),tab=usrTabs().find(t=>t.f(e));
 S.ua=null;S.q="";nav("users",{usrTab:tab?tab.id:"Active"});
 toast(`${name} added.`,()=>{D.emps=D.emps.filter(x=>x.id!==id);render()})}

/* Exit: straight back to Users when nothing was filled in; otherwise confirm (same dialog as the cycle editor's Exit) */
function uaExit(){if(!uaDirty()){S.ua=null;nav("users");return}
 const ex=$("#layer .mbg");if(ex)ex.remove();
 $("#layer").insertAdjacentHTML("beforeend",`<div class="mbg" onclick="if(event.target===this)closeModal()"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="uaDlgT" aria-describedby="uaDlgD">
  <div class="dialog__backdrop" aria-hidden="true"><img src="/assets/dlg-pattern.svg" width="336" height="336" alt=""></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary dialog__close" aria-label="Close" onclick="closeModal()"><span class="lb-icon-btn__icon lb-icon-btn__icon--close" aria-hidden="true"></span></button>
  <div class="dialog__header"><span class="dialog__icon" aria-hidden="true"><img src="/assets/x-close-featured.svg" width="24" height="24" alt=""></span>
   <div class="dialog__title"><h2 id="uaDlgT">Are you sure you want to exit?</h2><p id="uaDlgD">The employee won't be added, and what you've entered will be lost.</p></div></div>
  <div class="dialog__actions"><button type="button" class="lb-btn lb-btn--secondary" onclick="closeModal();S.ua=null;nav('users')">Exit Without Saving</button><button type="button" class="lb-btn lb-btn--primary" id="uaDlgKeep" onclick="closeModal()">Keep Editing</button></div></div></div>`);
 $("#uaDlgKeep").focus()}

/* body classes: the cycle editor's full-page look (no top bar, white page, sections split by dividers) */
const _renderUa=render;
render=function(...a){_renderUa(...a);if(S.view!=="useradd")return;
 document.body.classList.add("focusmode","editor-white");uaNavDots()};
