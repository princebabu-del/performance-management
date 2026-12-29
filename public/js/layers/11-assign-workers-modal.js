/* ===== Step 3 uses Lumber's standard "Assign Workers" bulk-assignment modal ===== */
const clsOf=e=>e.type==="Office"?"Salaried":e.title==="Foreman"?"Foreman":/Apprentice/.test(e.title)?"Apprentice":/Laborer/.test(e.title)?"Laborer":"Journeyman";
const AM_F=[["crew","Crew","Crews",e=>e.crew?crewName(e.crew):""],["dept","Department","Departments",e=>e.dept],["cls","Class","Class",clsOf],["title","Job Title","Job Titles",e=>e.title],["union","Union","Union Status",e=>e.union?"Union":"Non-union"],["branch","Branch","Branches",e=>e.branch],["project","Project","Projects",e=>e.project||"No project"],["wp","Workplace","Workplaces",e=>wpOf(e)]];
const amPool=()=>D.emps.filter(e=>!e.isMgr||e.title==="Foreman");
function amInit(){const w=W();if(!w.asgInit){w.picked=wzCount().map(e=>e.id);w.mode="people";w.asgInit=true}}
/* the cycle's reviewee role (Worker, Project Manager…), plural + lowercase for copy: "workers" */
const amRole=()=>{const r=S.am&&S.am.cfg.role;return r&&r!=="—"?r.toLowerCase()+"s":""};
function openAssign(cfg){if(!cfg){const w=W();amInit();cfg={name:w.name,role:(w.rx&&w.rx.reviewee)||"",sel:w.picked,onSave:ids=>{w.picked=ids;w.mode="people";w.excl=[];closeLayer();render();toast(`${ids.length} ${ids.length===1?"person":"people"} assigned.`)}}}
 S.am={cfg,tab:"un",q:"",f:Object.fromEntries(AM_F.map(f=>[f[0],[]])),dd:null,sel:new Set()};
 openDrawer({title:"Assign Review Cycle",sub:[cfg.name,cfg.role&&cfg.role!=="—"?cfg.role:""].filter(Boolean).map(esc).join(`<i class="am-dot am-dot--inline"></i>`),w:640,bodyCls:"am-db",body:`<div id="amBody"></div>`,foot:`<button class="btn" onclick="closeLayer()">Cancel</button><button class="btn p" id="amNext" onclick="amSave()">Next</button>`});{const x=document.querySelector("#layer .drawer .dh .x");if(x){x.className="lb-icon-btn lb-icon-btn--tertiary lb-icon-btn--sm";x.setAttribute("data-tip","Close");x.innerHTML='<img src="/assets/x-close-header-20.svg" width="20" height="20" alt="">'}}
 const bg=document.querySelector("#layer .dbg");if(bg)bg.classList.add("dr-push");amRender()}
function amFiltered(){const a=S.am,hide=a.cfg.hide||new Set();return amPool().filter(e=>!hide.has(e.id)&&AM_F.every(f=>!a.f[f[0]].length||a.f[f[0]].includes(f[3](e)))&&(!a.q||(e.name+" "+e.code).toLowerCase().includes(a.q.toLowerCase())))}
function amClearQ(){S.am.q="";amRender();const i=document.getElementById("amQ");if(i)i.focus()}
function amRender(){const a=S.am,el=document.getElementById("amBody");if(!el)return;const fid=document.activeElement&&["amQ","amFQ"].includes(document.activeElement.id)?document.activeElement.id:"";
 const list=amFiltered().filter(e=>a.tab==="un"||a.sel.has(e.id)),allOn=list.length&&a.tab==="un"&&false;
 /* a filter = a shared 32px tertiary-blue button (Crew ⌄) that opens the shared multi-select menu; with picks it turns tertiary blue, "Crew (2) ×", the × clearing it */
 const dd=f=>{const k=f[0],vals=amFVals(k),cur=a.f[k],open=a.dd===k,q=(a.fq||"").toLowerCase(),shown=vals.filter(v=>!q||v.toLowerCase().includes(q));
  /* with picks: the same button in tertiary blue, "Crew (4)", with the shared close icon in place of the chevron;
     clicking the × (or Delete / Backspace on the button) clears the filter, clicking the label opens the menu */
  const trig=cur.length?`<button type="button" class="lb-btn lb-btn--tertiary-blue lb-btn--xs lb-btn--selected" aria-haspopup="true" aria-expanded="${open}" aria-keyshortcuts="Delete" onclick="event.target.closest('.lb-btn__icon--close')?amFClear('${k}'):amFOpen('${k}')" onkeydown="if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();amFClear('${k}')}"><span class="lb-btn__label">${f[1]} (${cur.length})</span><span class="lb-btn__icon lb-btn__icon--close" data-tip="Clear ${f[1]}" aria-hidden="true"></span></button>`
   :`<button type="button" class="lb-btn lb-btn--tertiary-blue lb-btn--xs" aria-haspopup="true" aria-expanded="${open}" onclick="amFOpen('${k}')"><span class="lb-btn__label">${f[1]}</span><span class="lb-btn__icon lb-btn__icon--chevron-${open?"up":"down"}" aria-hidden="true"></span></button>`;
  return `<div class="dropdown am-fdd">${trig}${open?`<div class="dropdown__menu" data-for="am:${k}" role="group" aria-label="${f[1]}"><div class="dropdown__search"><input id="amFQ" class="dropdown__search-input" type="search" placeholder="Search" aria-label="Search ${f[1]}" autocomplete="off" value="${esc(a.fq||"")}" oninput="S.am.fq=this.value;amRender()"></div>
   <div class="dropdown__list">${shown.length?`<label class="dropdown__option dropdown__option--all"><input class="checkbox" type="checkbox" ${shown.every(v=>cur.includes(v))?"checked":""} onchange="amFAll('${k}',this.checked)"><span>Select all</span></label><div class="dropdown__divider" role="separator"><hr class="dropdown__divider-line"></div>`+shown.map(v=>`<label class="dropdown__option"><input class="checkbox" type="checkbox" ${cur.includes(v)?"checked":""} onchange="amFT('${k}',${vals.indexOf(v)})"><span>${esc(v)}</span></label>`).join(""):`<div class="dropdown__empty">No matches</div>`}</div></div>`:""}</div>`};
 el.innerHTML=`${a.cfg.note?`<div class="am-card"><div class="dim sm">${a.cfg.note}</div></div>`:""}<div class="am-filters${a.fmore?" am-filters--all":""}">${AM_F.filter((f,i)=>a.fmore||i<4||a.f[f[0]].length).map(dd).join("")}<button type="button" class="lb-btn lb-btn--tertiary-blue lb-btn--xs" aria-expanded="${!!a.fmore}" onclick="S.am.fmore=!S.am.fmore;S.am.dd=null;amRender()"><span class="lb-btn__label">${a.fmore?"Less":"More"}</span><span class="lb-btn__icon lb-btn__icon--chevron-${a.fmore?"up":"down"}" aria-hidden="true"></span></button></div>
 ${btnGroup([{id:"un",label:"All",count:amFiltered().length},{id:"as",label:"Selected",count:a.sel.size}],{active:a.tab,variant:"segmented",cls:"am-tabs",label:"Workers",onSelect:id=>`S.am.tab='${id}';amRender()`})}
  <div class="srch am-s" role="search"><svg class="ph srch__icon" width="20" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg><input id="amQ" type="search" class="srch__input" placeholder="Search${amRole()?" "+amRole():""}" aria-label="Search${amRole()?" "+amRole():""}" value="${esc(a.q)}" oninput="S.am.q=this.value;amRender()" onkeydown="if(event.key==='Escape'&&this.value){event.preventDefault();amClearQ()}">${a.q?`<button type="button" class="srch__clear" aria-label="Clear search" data-tip="Clear search" onclick="amClearQ()"><span class="clearable__icon" aria-hidden="true"></span></button>`:""}</div>
  <div class="am-list">${list.length?`<label class="am-row all"><input type="checkbox" class="checkbox" onchange="amAll(this.checked)" ${list.every(e=>a.sel.has(e.id))?"checked":""}> ${a.tab==="un"?"Select all":"Unselect all"} (${list.length})</label><div class="am-divider"><hr class="am-divider__line"></div>${list.map(e=>`<label class="cd-asg-o"><input type="checkbox" class="checkbox" ${a.sel.has(e.id)?"checked":""} onchange="amT(${e.id})">${cdAv(e.name)}<span class="cd-asg-t"><span class="cd-n">${esc(e.name)}</span><span class="cd-s">${[e.code,e.title].filter(Boolean).map(esc).join(`<i class="am-dot"></i>`)}</span></span></label>`).join("")}`
   :a.q?(typeof lsNoResults==="function"?lsNoResults("amClearQ()"):""):`<div class="dim" style="padding:16px 4px">${a.tab==="un"?"No workers match these filters.":"No one selected yet."}</div>`}</div>`;
 {const sa=el.querySelector(".am-row.all .checkbox");if(sa){const n=list.filter(e=>a.sel.has(e.id)).length;sa.indeterminate=n>0&&n<list.length}}   /* Select all: dash when only some are picked */
 const nb=document.getElementById("amNext");if(nb){nb.disabled=!a.sel.size}
 if(!fid&&a.dd&&a.ddNew){a.ddNew=false;const i=document.getElementById("amFQ");if(i)i.focus()}
 if(fid){const i=document.getElementById(fid);if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}}
const amFVals=k=>{const f=AM_F.find(x=>x[0]===k);return [...new Set(amPool().map(f[3]).filter(Boolean))].sort()};
function amFOpen(k){const a=S.am;a.dd=a.dd===k?null:k;a.fq="";a.ddNew=!!a.dd;amRender()}
function amFClear(k){S.am.f[k]=[];S.am.dd=null;amRender()}
function amFT(k,i){const v=amFVals(k)[i];if(v!=null)amF(k,v)}
function amFAll(k,on){const a=S.am,q=(a.fq||"").toLowerCase(),shown=amFVals(k).filter(v=>!q||v.toLowerCase().includes(q));a.f[k]=on?[...new Set([...a.f[k],...shown])]:a.f[k].filter(v=>!shown.includes(v));amRender()}
document.addEventListener("mousedown",e=>{if(S.am&&S.am.dd&&!e.target.closest(".am-fdd")){S.am.dd=null;amRender()}});
function amF(k,v){const c=S.am.f[k],i=c.indexOf(v);i<0?c.push(v):c.splice(i,1);amRender()}
function amT(id){const s=S.am.sel;s.has(id)?s.delete(id):s.add(id);amRender()}
function amAll(on){const a=S.am,list=amFiltered().filter(e=>a.tab==="un"||a.sel.has(e.id));list.forEach(e=>on?a.sel.add(e.id):a.sel.delete(e.id));amRender()}
function amSave(){S.am.cfg.onSave([...S.am.sel])}
/* the same modal for adding people to a live cycle */
addPeople=function(cid){const c=C(cid),inC=new Set(D.packets.filter(p=>p.cid===cid&&p.exc!=="Removed").map(p=>p.eid));
 openAssign({name:c.name,role:clReviewee(c),note:`${inC.size} already in this cycle are hidden. New people get a review link right away.`,sel:[],hide:inC,onSave:ids=>{
  ids.forEach(id=>{const e=E(id);D.packets.push({id:Math.max(...D.packets.map(p=>p.id))+1,cid,eid:id,st:"Not started",exc:null,due:"Oct 23",self:{st:"Not started"},mgr:{st:"Not started",by:e.mgr},contrib:[],peers:[],rating:null,ver:1,ans:{},hist:[{t:"Today",who:"Rachel Kim",txt:"Added to cycle; review link sent",c:"g"}]})});
  closeLayer();render();toast(`Added ${ids.length} ${ids.length>1?"people":"person"} to ${c.name}. Review links sent.`)}})};
/* Questionnaires › row Assign action: start a cycle with this questionnaire and open the modal */
const _assignTpl22=assignTpl;assignTpl=function(id){_assignTpl22(id);if(S.view==="wizard"&&W()){W().step=2;render();openAssign()}};
/* step 3 body: summary + the modal */
function asgStepBody(w){amInit();const pool=wzCount();
 return `<div class="sec"><div class="row" style="justify-content:space-between;gap:12px"><div style="min-width:0"><h4>Assign employees</h4><div class="sd" style="margin:0">Pick workers in the assignment modal by department, class, job title, union, branch, project, workplace or crew.</div></div><button class="btn p" onclick="openAssign()">${ic("plus","s")} ${pool.length?"Edit assignment":"Assign workers"}</button></div></div><div class="sec">${asgView(pool)}</div>`}
render();

/* Assign drawer: pushes in from the right (CSS .dr-push) and pushes back out on close. closeLayer waits for the exit
   motion, then clears the layer, unless something else has replaced it in the meantime. Other drawers close instantly as before. */
const _closeLayerPush=closeLayer;
closeLayer=function(...a){const bg=document.querySelector("#layer .dbg.dr-push");
 if(!bg)return _closeLayerPush(...a);
 if(bg.classList.contains("dr-leave"))return;
 bg.classList.add("dr-leave");document.body.style.overflow="";
 setTimeout(()=>{if(document.querySelector("#layer .dbg")===bg)_closeLayerPush()},240)};
