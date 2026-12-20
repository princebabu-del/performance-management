/* ===== Resources › Users, same layout as the Performance listing pages (Review Cycles V2, layer 34):
   Header: "People" title + page tabs (Employees · Contractors · Crews) on the sticky .pagehead.
   Body: toolbar (segmented Active / New Hires / LOA / Archive control + bulk bar left; Search · Filters · Columns · Add Employee right)
   above the table card (sortable, resizable headers via lsTh, pinned first-name column, pagination via pgFoot).
   Reuses the listing body classes (body.listpage + body.listpage-v2, styles in 25-listing-pages.css / 30-listing-v2.css),
   the Filters drawer (LF_CATS, layer 31) and the Columns dropdown (COLV, layer 21).
   Function declarations (not consts) for anything render() reaches, so a load-time render can't hit the TDZ. */

LISTPAGE_VIEWS.push("users");   // layer 30: split #main into .pagehead / .pagebody
RK_KEYS.users=["usrTab"];        // layer 28: keep the Active / New Hires / LOA / Archive tab in the URL

function usrRole(e){return e.isMgr?"Foreman":e.type==="Office"?"Office":"Worker"}
function usrFirst(e){return e.name.split(" ")[0]}
function usrLast(e){return e.name.split(" ").slice(1).join(" ")}
function usrCrew(e){return e.crew?crewName(e.crew):"—"}
/* new hire = status "New Hire", or hired in the last 90 days (prototype today = TODAY, app.js). Hire dates come as "Aug 5, 2026", "Feb 2026" or "2018". */
function usrNewHire(e){if(e.status==="New Hire")return true;const h=Date.parse(e.hire||""),t=Date.parse(TODAY);return !isNaN(h)&&t-h>=0&&t-h<=90*864e5}
function usrTabs(){return [
 {id:"Active",label:"Active",f:e=>!["LOA","Archived"].includes(e.status)&&!usrNewHire(e)},
 {id:"NewHires",label:"New Hires",f:e=>!["LOA","Archived"].includes(e.status)&&usrNewHire(e)},
 {id:"LOA",label:"LOA",f:e=>e.status==="LOA"},
 {id:"Archive",label:"Archive",f:e=>e.status==="Archived"}]}
function usrCols(){return [
 {k:"first",l:"First Name",lock:true,sv:usrFirst,td:e=>`<td><div class="who">${av(e.name,28)}${clT(esc(usrFirst(e)))}</div></td>`},
 {k:"last",l:"Last Name",sv:usrLast,td:e=>`<td>${clT(esc(usrLast(e)))}</td>`},
 {k:"code",l:"Employee ID",sv:e=>e.code,td:e=>`<td class="tab-num">${esc(e.code)}</td>`},
 {k:"role",l:"Role",sv:usrRole,td:e=>`<td>${clT(usrRole(e))}</td>`},
 {k:"title",l:"Job Title",sv:e=>e.title,td:e=>`<td>${clT(esc(e.title))}</td>`},
 {k:"crew",l:"Crew",sv:usrCrew,td:e=>`<td>${clT(esc(usrCrew(e)))}</td>`},
 {k:"dept",l:"Department",sv:e=>e.dept,td:e=>`<td>${clT(esc(e.dept))}</td>`},
 {k:"email",l:"Email",sv:e=>e.email?usrEmail(e):"",td:e=>`<td>${clT(esc(usrEmail(e)))}</td>`},
 {k:"phone",l:"Phone",sv:e=>e.phone?usrPhone(e):"",td:e=>`<td class="tab-num nw">${esc(usrPhone(e))}</td>`},
 {k:"union",l:"Union",sv:usrUnion,td:e=>`<td>${usrUnion(e)}</td>`}]}
/* contact + union (sample data only says whether each exists): email = first.last@example.com, phone = a 555 number from the employee ID */
function usrEmail(e){if(e.emailAddr)return e.emailAddr;return e.email?e.name.toLowerCase().replace(/[^a-z ]/g,"").trim().replace(/\s+/g,".")+"@example.com":"—"}
function usrPhone(e){if(e.phoneNum)return e.phoneNum;if(!e.phone)return"—";const n=String(e.code).replace(/\D/g,"").padStart(4,"0").slice(-4);return `(555) ${String(200+e.id%700).padStart(3,"0")}-${n}`}
function usrUnion(e){return e.union?"Yes":"No"}
/* column choices + order, same model as Review Cycles (clOrder / clColsOn): locked columns first, the rest in the saved order */
function usrOrder(){const C_=usrCols(),all=C_.map(x=>x.k),o=Array.isArray(S.usrOrder)?S.usrOrder.filter(k=>all.includes(k)):[];
 const rest=[...o];all.forEach((k,i)=>{if(!rest.includes(k))rest.splice(Math.min(i,rest.length),0,k)});
 const lock=C_.filter(x=>x.lock).map(x=>x.k);return [...lock,...rest.filter(k=>!lock.includes(k))]}
function usrColsOn(){const C_=usrCols();if(!Array.isArray(S.usrCols))S.usrCols=C_.filter(x=>!x.off).map(x=>x.k);
 if(!S._usrColsV2){S._usrColsV2=1;["email","phone","union"].forEach(k=>{if(!S.usrCols.includes(k))S.usrCols.push(k)})}   // Email · Phone · Union are new: on for choices saved before them
 return usrOrder().map(k=>C_.find(x=>x.k===k)).filter(x=>x.lock||S.usrCols.includes(x.k))}
function usrSortVal(e,k){const x=usrCols().find(x=>x.k===k);return x?x.sv(e):""}
COLV.users={cols:usrCols,order:usrOrder,on:usrColsOn,onKey:()=>"usrCols",orderKey:()=>"usrOrder"};
COL_KEYS.push("usrCols","usrOrder");
const _colResetUsr=colReset;
colReset=function(){if(S.view!=="users")return _colResetUsr();delete S.usrCols;delete S.usrOrder;colPrefsSave();render();colSync(true)};
/* Columns sits near the right end of the toolbar, so its menu lines up with the button's right edge (as on Review Cycles V2) */
const _colSyncUsr=colSync;
colSync=function(...a){_colSyncUsr(...a);if(S.view!=="users")return;const p=document.getElementById("colPop"),b=colBtn();if(!p||!b)return;
 const r=b.getBoundingClientRect();p.style.left=Math.max(8,Math.min(r.right-p.offsetWidth,innerWidth-p.offsetWidth-8))+"px"};

/* Filters drawer categories (layer 31) */
LF_CATS.users={
 "Role":{opts:()=>["Foreman","Office","Worker"],val:usrRole},
 "Job Title":{opts:()=>lfSorted(D.emps.map(e=>e.title)),val:e=>e.title},
 "Crew":{opts:()=>lfSorted(D.emps.map(usrCrew)),val:usrCrew},
 "Department":{opts:()=>lfSorted(D.emps.map(e=>e.dept)),val:e=>e.dept},
 "Union":{opts:()=>["Yes","No"],val:usrUnion}};

/* row kebab (same markup as the Review Forms row menu, tplMenu in app.js): Edit · Archive, or Restore on the Archive tab */
function usrMenu(e){const id="um"+e.id,arch=e.status==="Archived";
 const items=arch?[["checkcircle","Restore",`usrSetStatus(${e.id},"Active","restored")`]]
  :[["edit","Edit",`openProfile(${e.id},"Employee Info")`],["archive","Archive",`usrSetStatus(${e.id},"Archived","archived")`]];
 return `<div class="kebab"><button class="lb-icon-btn lb-icon-btn--tertiary" aria-label="More options for ${esc(e.name)}" data-tip="More Options" onclick="toggleMenu('${id}',event)">${ic("more")}</button>${S.menu===id?`<div class="action-menu" role="menu">${items.map(i=>`<button type="button" role="menuitem" class="action-menu__item" onclick="S.menu=null;${esc(i[2])}">${ic(i[0],"action-menu__icon")}${i[1]}</button>`).join("")}</div>`:""}</div>`}
function usrSetStatus(id,st,verb){const e=E(id),was=e.status;e.status=st;S.sel.delete(id);render();
 toast(`${e.name} ${verb}.`,()=>{e.status=was;render()})}

/* blocker dot column (same as Review Cycles: clDotTh / clDotCell, layer 12 · tooltip list cdAttnTip, layer 17). Red dot = a blocker
   (expired credential, no phone number to send the app invite to); orange = needs attention (credential expiring soon). Click a dot for
   the list; each item opens the profile where it gets fixed. Not on the Archive tab. */
function usrIssues(e){const L=[],certs=e.certs||[],names=s=>certs.filter(c=>c.s===s).map(c=>c.n).join(", ");
 if(names("expired"))L.push({k:"exp",t:"Expired credential",s:names("expired"),c:"#F04438",js:`openProfile(${e.id},'Credentials')`});
 if(!e.phone)L.push({k:"ph",t:"No phone number",s:"Can't receive the app invite",c:"#F04438",js:`openProfile(${e.id},'Employee Info')`});
 if(names("expiring"))L.push({k:"soon",t:"Credential expiring soon",s:names("expiring"),c:"#F79009",js:`openProfile(${e.id},'Credentials')`});
 return L}
function usrDotOn(){return S.view==="users"&&S.usrTab!=="Archive"}
function usrDotTh(){return usrDotOn()?'<th class="cd-dot-c"><span class="cd-vh">Needs attention</span></th>':""}
function usrDotCell(e){if(!usrDotOn())return"";const L=usrIssues(e);if(!L.length)return'<td class="cd-dot-c"></td>';
 const red=L.some(i=>i.c==="#F04438");
 return `<td class="cd-dot-c"><span class="rdot${red?" rdot--red":""}" role="button" aria-label="${red?"Blockers":"Needs attention"}" data-tip="${red?"Blockers":"Needs attention"}" data-tip-list="${esc(JSON.stringify(L))}" data-tip-pos="right" data-tip-trigger="click" tabindex="0"></span></td>`}

const USR_EMPTY={Active:["No active employees","Employees you add show up here, ready to assign to crews and reviews."],
 NewHires:["No new hires","Employees hired in the last 90 days show up here, then move to Active."],
 LOA:["No employees on leave","Employees on a leave of absence show up here until they return to work."],
 Archive:["No archived employees","Employees you archive move here. Their history stays, and you can restore them anytime."]};

/* no Add Employee on the LOA / Archive tabs (new employees start as Active or New Hires), like Review Cycles' Archive tab */
V.users=()=>{
 if(!usrTabs().some(t=>t.id===S.usrTab))S.usrTab="Active";
 const tabs=usrTabs(),tab=tabs.find(t=>t.id===S.usrTab);
 let rows=D.emps.filter(tab.f).filter(e=>!S.q||e.name.toLowerCase().includes(S.q.toLowerCase()));
 rows=lsFilterRows("users",rows);
 const list=lsSorted("users",rows,usrSortVal,"first"),cols=usrColsOn();
 const sel=[...S.sel].filter(id=>list.some(e=>e.id===id)),all=list.length&&sel.length===list.length,some=sel.length&&!all;
 const seg=lsV2Seg(tabs.map(t=>({...t,n:D.emps.filter(t.f).length})),S.usrTab,"Employee status",id=>`S.usrTab='${id}';S.sel=new Set();S.menu=null;render()`);
 const pk="users-"+S.usrTab,tabEmpty=!D.emps.some(tab.f);
 const head=tabBar([["Employees",D.emps.length],["Contractors",0],["Crews",D.crews.length]].map(([t,n])=>({id:t,label:t,count:n})),   // neutral count badges, like the Performance tabs
  {active:"Employees",label:"People",cls:"perf-tabs",onSelect:t=>`toast('${t} is unchanged in this prototype.')`});
 return `<div class="ph"><div><h1>People</h1></div></div>${head}
 ${lsV2Tools({seg,empty:tabEmpty,bulk:sel.length?bulkBar(sel.length,[]):"",id:"uq",label:"Search employees",ph:"Search employee",
  add:["LOA","Archive"].includes(S.usrTab)?"":`<button type="button" class="lb-btn lb-btn--primary" onclick="uaStart()"><span class="lb-btn__icon lb-btn__icon--plus" aria-hidden="true"></span><span class="lb-btn__label">Add Employee</span></button>`})}
 ${list.length?`<div class="card"><div class="tw"><table class="tbl cyctbl usrtbl${usrDotOn()?" has-dot":""}"><thead><tr><th class="cbx"><input type="checkbox" aria-label="Select all employees" ${all?"checked":""} ${some?'data-indet="1" aria-checked="mixed"':""} onchange="S.sel=new Set(this.checked&&!this.hasAttribute('data-indet')?[${list.map(e=>e.id)}]:[]);S.menu=null;render()"></th>${usrDotTh()}${cols.map(x=>lsTh("users",x.k,x.l,"","first")).join("")}<th class="act"></th></tr></thead><tbody>${pgRows(list,pk).map(e=>{const on=S.sel.has(e.id);
  return `<tr class="click${on?" sel":""}" onclick="openProfile(${e.id},'Employee Info')"><td class="cbx" onclick="event.stopPropagation()"><input type="checkbox" aria-label="Select ${esc(e.name)}" ${on?"checked":""} onchange="this.checked?S.sel.add(${e.id}):S.sel.delete(${e.id});S.menu=null;render()"></td>${usrDotCell(e)}${cols.map(x=>x.td(e)).join("")}<td class="act" onclick="event.stopPropagation()"><div class="cyc-act">${usrMenu(e)}</div></td></tr>`}).join("")}</tbody></table></div>${pgFoot(list.length,pk)}</div>`
  :lsV2Empty("employees",tab.label,USR_EMPTY[S.usrTab],tabEmpty)}`};

/* body classes: the Users page wears the V2 listing styles (set before render too: earlier layers measure the table during render) */
const _renderUsers=render;
render=function(...a){const on=S.view==="users";
 if(on)document.body.classList.add("listpage-v2");
 _renderUsers(...a);
 if(!on)return;
 document.body.classList.add("listpage","listpage-v2");
 /* layer 34 drops listpage-v2 while the page renders (Users isn't one of its views), so the pinned first-name column was placed
    against the V1 68px checkbox column — a 16px gap. Re-place it now that the V2 52px column is back. */
 lsColApply();clPinAll()};
