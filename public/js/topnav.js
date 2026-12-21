/* ================= Lumber Topbar (port of TopNav.tsx) + Performance tab: every role version ================= */
(function(){
/* Phosphor (regular) */
const ICON={
 down:'<path transform="scale(12.8)" d="M5 7.5L10 12.5L15 7.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
 right:'<path transform="scale(12.8)" d="M7.5 15L12.5 10L7.5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
 gear:'<path d="M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z"/>',
 logout:'<path d="M120,216a8,8,0,0,1-8,8H48a8,8,0,0,1-8-8V40a8,8,0,0,1,8-8h64a8,8,0,0,1,0,16H56V208h56A8,8,0,0,1,120,216Zm109.66-93.66-40-40a8,8,0,0,0-11.32,11.32L204.69,120H112a8,8,0,0,0,0,16h92.69l-26.35,26.34a8,8,0,0,0,11.32,11.32l40-40A8,8,0,0,0,229.66,122.34Z"/>',
 bell:'<path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216ZM48,184c7.7-13.24,16-43.92,16-80a64,64,0,1,1,128,0c0,36.05,8.28,66.73,16,80Z"/>'
};
const svg=(k,c)=>`<svg viewBox="0 0 256 256" aria-hidden="true"${c?` class="${c}"`:""}>${ICON[k]}</svg>`;
const LOGO='<img class="lt-logo-img" src="/assets/Lumber-logo-full.svg" width="141" height="36" alt="Lumber">';

/* ---- nav data: bar order Time · Expenses · Pay · Scheduler · Resources · Reports · Documents · HR · Learning · Performance · Forms.
   Credential management lives inside HR. "More" only appears as a fallback when the screen is too narrow for every tab. ---- */
const ALL=[
 {link:"timesheet",title:"Time",subs:[["weekly","Timesheets"],["overview","Timesheet overview"],["holiday","Holiday config"],["timeoff","Time off requests"],["payout_request","Payout requests"],["equipment","Equipment timesheets"]]},
 {link:"expenses",title:"Expenses"},
 {link:"payroll",title:"Pay",subs:[["view","Payroll validation"],["overview","Payroll overview"],["drafts","Payroll drafts"],["history","Payroll history"],["manage","Company info"],["workforceJunctionBenefit","Benefits"]]},
 {link:"scheduler",title:"Scheduler",subs:[["projects","Project"],["serviceorders","Service order"]]},
 {link:"resources",title:"Resources",subs:[["users","People"],["map","Map"],["equipment","Equipment"]]},
 {link:"reports",title:"Reports"},
 {link:"documents",title:"Documents",subs:[["project","Project"],["payroll","Payroll"],["onboarding","Onboarding"],["data_vault","Data vault"]]},
 {link:"hr",title:"HR",subs:[["hiring","Hiring"],["onboarding","Onboarding"],["lumber_onboarding","Templates"],["hr_onboarding","HR onboarding"],["benefit_admin","Benefits eligibility grouping"],["benefit_admin_console","SSO to benefits junction"],["credentials","Credential management"]]},
 {link:"learning",title:"Learning",subs:[["courses","Courses"],["assignments","Assignments"],["certifications","Certifications"]]},
 {link:"performance",title:"Performance",perf:true},
 {link:"forms",title:"Forms"}
];
const NOTIF=15;
const ALL_BAR=ALL.filter(x=>!x.inMore),MORE_ONLY=ALL.filter(x=>x.inMore);
/* V2 (layers/34-listing-v2.js): Performance leaves the top bar and lives in the HR menu as a plain link */
const v2Nav=()=>typeof perfV2==="function"&&(perfV2()||(typeof perfMgrV2==="function"&&perfMgrV2()));
const bar=()=>v2Nav()?ALL_BAR.filter(x=>!x.perf):ALL_BAR;

/* ---- Performance tab versions (one per role; items come from the prototype's live ROLE_NAV) ---- */
const ROLES=[
 ["admin","HR Admin","Rachel Kim"],
 ["super","Superintendent","Dana Whitfield"],
 ["foreman","Foreman","Luis Delgado"],
 ["worker","Worker (phone)","Miguel Torres"],
 ["payroll","Payroll admin","Priya Shah"]
];
const ROLE_TOAST={admin:"Viewing as HR admin.",super:"Viewing as Dana Whitfield, superintendent over 4 crews.",foreman:"Viewing as Luis Delgado, foreman of Roofing Crew A.",worker:"Viewing as Miguel Torres on his phone.",payroll:"Viewing as Priya Shah, payroll admin (view only)."};
const role=()=>(S&&S.role)||"admin";
const safe=f=>{try{return f()}catch(e){return 0}};
function badgeFor(r,v){
 if(r!==role())return 0;
 if(v==="home")return safe(()=>r==="admin"&&typeof myTaskCount==="function"?myTaskCount():attention().length);
 if(v==="stasks"||v==="ftasks")return safe(()=>mgrTasks().length);
 if(v==="crew")return safe(()=>crewTodo().length);
 if(v==="outliers")return safe(()=>outliers().filter(o=>!o.done).length);
 return 0;
}
function perfGo(r,v){
 closeAll();if(S)S.pmOpen=false;
 if(role()!==r){S.role=r;if(typeof closeLayer==="function")closeLayer();if(r!=="admin"&&S.newCo)init(false);nav(v);toast(ROLE_TOAST[r])}
 else nav(v);
}
// The role is picked in the floating Scenarios menu (bottom-left); the dropdown only lists that role's Performance tabs.
function perfMenu(){
 const r=role();
 const items=(ROLE_NAV[r]||[]).map(([v,t])=>({label:t,sel:navOn(v),badge:badgeFor(r,v),go:()=>perfGo(r,v),testid:"nav-performance-"+v}));
 /* Performance Settings lives only under the gear menu (Company settings) */
 return items;
}

const soon=t=>()=>{closeAll();toast(`${t} isn't part of this Performance prototype.`)};
function subMenu(item){
 if(item.perf)return perfMenu();
 /* V2: HR lists Hiring · Templates · HR Dashboard above the benefits items (no Onboarding / HR onboarding) */
 const subs=item.link==="hr"&&v2Nav()?[["hiring","Hiring"],["lumber_onboarding","Templates"],["hr_dashboard","HR Dashboard"],...item.subs.filter(([l])=>l.startsWith("benefit")||l==="credentials")]:item.subs||[];
 return subs.flatMap(([l,t,kids])=>{
  /* Resources › People: a plain link to the People page, no submenu (the page has its own Employees · Contractors · Crews tabs) */
  if(item.link==="resources"&&l==="users")return {label:t,sel:["users","useradd"].includes(S.view),go:()=>{closeAll();nav("users")}};
  /* V2: Performance sits in HR right above Credential management — a plain link, no submenu (the page has its own tabs) */
  if(item.link==="hr"&&l==="credentials"&&v2Nav())
   return [{label:"Performance",sel:perfTabList().some(([v])=>navOn(v)),go:()=>perfGo(role(),ROLE_HOME[role()]),testid:"nav-hr-performance"},{label:t,go:soon(t)}];
  return {label:t,go:soon(t)};
 });
}
const selectedApp=()=>S&&S.view==="users"?"resources":v2Nav()?"hr":"performance";

/* ---- generic MUI-like menu engine (stack of open menus) ---- */
let stack=[];        // [{el, anchor, kind}]
function closeFrom(level){
 stack.slice(level).forEach(m=>{m.el.remove();if(m.anchor){m.anchor.classList.remove("open","hot");m.anchor.setAttribute&&m.anchor.getAttribute("aria-expanded")&&m.anchor.setAttribute("aria-expanded","false")}});
 stack=stack.slice(0,level);
}
function closeAll(){closeFrom(0)}
function place(el,anchor,pos){
 const r=anchor.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,vw=innerWidth,vh=innerHeight;
 let x,y;
 if(pos==="right"){x=r.right;y=r.top-8;if(x+w>vw-8)x=Math.max(8,r.left-w)}
 else{x=r.left;y=r.bottom+4}
 x=Math.max(16,Math.min(x,vw-w-16));y=Math.max(8,Math.min(y,vh-h-8));
 el.style.left=x+"px";el.style.top=y+"px";
}
function openMenu(level,anchor,items,opt={}){
 closeFrom(level);
 const el=document.createElement("div");
 /* opt.dd: the shared dropdown component (.dropdown__menu › .dropdown__list › .dropdown__option, 28-dropdown-menu.css) —
    used for every header tab menu. Plain links only (no children; a count badge shows on the right); the current page gets the gray selected row (no check). */
 el.className=opt.dd?"dropdown__menu nav-dropdown":"lt-menu "+(opt.cls||"");el.setAttribute("role","menu");
 const list=document.createElement("div");list.className=opt.dd?"dropdown__list":"lt-list";el.appendChild(list);
 if(opt.cap){const c=document.createElement("div");c.className="lt-cap";c.textContent=opt.cap;list.appendChild(c)}
 items.forEach(it=>{
  if(it.hr){const h=document.createElement("hr");h.className="lt-hr";list.appendChild(h);return}
  const b=document.createElement("button");
  b.type="button";b.setAttribute("role","menuitem");
  if(it.testid)b.dataset.testid=it.testid;
  if(opt.dd){b.className="dropdown__option select__option"+(it.sel?" on":"");if(it.sel)b.setAttribute("aria-current","page");
   b.innerHTML=`<span>${esc(it.label)}</span>${it.badge?`<span class="lt-badge">${it.badge}</span>`:""}`;
   b.addEventListener("click",e=>{e.stopPropagation();if(it.go)it.go()});list.appendChild(b);return}
  b.className="lt-mi"+(it.sel?" sel":"");
  b.innerHTML=`<span class="lt-l">${esc(it.label)}${it.sub?`<span class="lt-sub">${esc(it.sub)}</span>`:""}</span>${it.badge?`<span class="lt-badge">${it.badge}</span>`:""}${it.children?svg("right"):""}`;
  const openKids=()=>{if(stack[level+1]&&stack[level+1].anchor===b)return;list.querySelectorAll(".lt-mi.hot").forEach(x=>x.classList.remove("hot"));b.classList.add("hot");openMenu(level+1,b,it.children,{pos:"right",cls:opt.childCls||"nested"})};
  b.addEventListener("mouseenter",()=>{if(it.children)openKids();else{closeFrom(level+1);list.querySelectorAll(".lt-mi.hot").forEach(x=>x.classList.remove("hot"))}});
  b.addEventListener("click",e=>{e.stopPropagation();if(it.children){openKids();const f=stack[level+1]&&stack[level+1].el.querySelector(".lt-mi");if(f&&e.detail===0)f.focus()}else if(it.go)it.go()});
  list.appendChild(b);
 });
 if(opt.after)el.appendChild(opt.after);
 el.addEventListener("click",e=>e.stopPropagation());
 document.body.appendChild(el);
 place(el,anchor,opt.pos);
 if(level===0&&anchor.classList){anchor.classList.add("open");anchor.setAttribute("aria-expanded","true")}
 stack.push({el,anchor,kind:opt.cls});
 return el;
}
document.addEventListener("click",()=>{if(stack.length)closeAll()});
document.addEventListener("keydown",e=>{
 if(e.key==="Escape"&&stack.length){const top=stack[stack.length-1];closeFrom(stack.length-1);top.anchor&&top.anchor.focus&&top.anchor.focus()}
 if((e.key==="ArrowDown"||e.key==="ArrowUp")&&stack.length){const m=stack[stack.length-1].el,bs=[...m.querySelectorAll(".lt-mi,.dropdown__option")],i=bs.indexOf(document.activeElement);if(bs.length){e.preventDefault();bs[(i+(e.key==="ArrowDown"?1:-1)+bs.length)%bs.length].focus()}}
 if(e.key==="ArrowLeft"&&stack.length>1){const top=stack[stack.length-1];closeFrom(stack.length-1);top.anchor.focus()}
 if(e.key==="ArrowRight"&&stack.length&&document.activeElement&&document.activeElement.classList.contains("lt-mi"))document.activeElement.click();
});
addEventListener("resize",()=>{closeAll();fit()});
addEventListener("scroll",e=>{
 const bar=document.getElementById("ltBar");
 if(bar&&e.target instanceof Element&&bar.contains(e.target)){e.target.scrollLeft=0;return}   // focus/scrollIntoView inside the clipped tab strip: undo it, keep menus open
 if(stack.length)closeAll();
},true);

/* ---- bar ---- */
function appBtn(item,sel){
 const b=document.createElement("button");
 const has=!!(item.subs||item.perf);
 b.type="button";b.className="lt-app"+(sel?" on":"");b.dataset.testid=`nav-${item.link}-menu`;
 if(has)b.setAttribute("aria-haspopup","true"),b.setAttribute("aria-expanded","false");
 b.innerHTML=`<span>${esc(item.title)}</span>${has?svg("down","lt-chev"):""}`;
 b.addEventListener("click",e=>{
  e.stopPropagation();
  if(stack[0]&&stack[0].anchor===b){closeAll();return}
  if(!has){soon(item.title)();return}
  openMenu(0,b,subMenu(item),{dd:true});   // every header tab opens the shared dropdown (same as HR on V2)
 });
 return b;
}
function moreBtn(items){
 const b=document.createElement("button");
 b.type="button";b.className="lt-app lt-more";b.setAttribute("aria-haspopup","true");b.setAttribute("aria-expanded","false");
 b.innerHTML=`<span>More</span>${svg("down","lt-chev")}`;
 b.addEventListener("click",e=>{
  e.stopPropagation();
  if(stack[0]&&stack[0].anchor===b){closeAll();return}
  openMenu(0,b,items.map(it=>{
   const kids=(it.subs||it.perf)?subMenu(it):null;
   return {label:it.title,sel:it.link===selectedApp(),children:kids,go:kids?null:soon(it.title)};
  }),{cls:"tab ov",childCls:"tab ovsub"});
 });
 return b;
}
function settingsMenu(anchor){
 const R=role(),who=(ROLES.find(x=>x[0]===R)||ROLES[0])[2];
 const prof=document.createElement("div");prof.className="lt-prof";
 prof.innerHTML=`<button type="button" class="lt-mi" data-testid="user_logout"><span style="display:flex;align-items:center;gap:12px;flex:1 0 0;min-width:0"><span class="lt-pd"><span class="lt-pname">${esc(who)}</span><span class="lt-pmail">${esc(who.toLowerCase().replace(/\s+/g,"."))}@lumberfi-demo.com</span></span></span><span style="display:flex;padding:8px">${svg("logout")}</span></button>`;
 prof.querySelector("button").addEventListener("click",soon("Log out"));
 openMenu(0,anchor,[
  {label:"Manage",go:soon("Manage")},
  {label:"Company settings",sel:S.view==="settings",go:()=>perfGo("admin","settings"),testid:"company-settings-menu-item"},
  {label:"Admin",go:soon("Admin")}
 ],{cls:"tab",after:prof});
}
let shown=ALL_BAR.length;
function primaryCount(){return bar().length}   // start with every tab; fit() moves the overflow into "More"
function split(n){
 const B=bar();let vis=B.slice(0,n);
 const keep=B.find(x=>x.link===selectedApp());   // the current app (Performance, or HR on V2) always stays in the bar
 if(keep&&!vis.includes(keep))vis=B.slice(0,Math.max(0,n-1)).concat(keep);
 return [vis,B.filter(x=>!vis.includes(x)).concat(MORE_ONLY)];
}
function draw(n){
 const bar=document.getElementById("ltBar");if(!bar||!S)return;
 closeAll();
 const [vis,ov]=split(n),sel=selectedApp();
 bar.innerHTML=`<div class="lt-in"><div class="lt-left"><button type="button" class="lt-logo" aria-label="Lumber home">${LOGO}</button><div class="lt-items"></div></div>
  <div class="lt-right"><button type="button" class="lt-icon lt-bell" aria-label="Notifications, ${NOTIF} unread">${svg("bell")}<span class="lt-count" aria-hidden="true">${NOTIF}</span></button><button type="button" class="lt-icon" data-testid="settings-button" aria-label="Open settings menu" aria-haspopup="true">${svg("gear")}</button></div></div>`;
 const box=bar.querySelector(".lt-items");
 vis.forEach(it=>box.appendChild(appBtn(it,it.link===sel)));
 if(ov.length)box.appendChild(moreBtn(ov));
 bar.querySelector(".lt-logo").addEventListener("click",e=>{e.stopPropagation();closeAll();perfGo(role(),ROLE_HOME[role()])});
 const [bell,gear]=bar.querySelectorAll(".lt-icon");
 bell.addEventListener("click",e=>{e.stopPropagation();soon("Notifications")()});
 gear.addEventListener("click",e=>{e.stopPropagation();if(stack[0]&&stack[0].anchor===gear){closeAll();return}settingsMenu(gear)});
 shown=n;
}
function fit(){
 let n=primaryCount();draw(n);
 const over=()=>{const l=document.querySelector("#ltBar .lt-left");return l&&l.scrollWidth>l.clientWidth+1};
 while(n>1&&over()){n--;draw(n)}   // drop more items into "More" if they still don't fit
}

/* ---- hook into the prototype's render loop ---- */
const _rn=renderNav;
renderNav=function(){_rn();fit()};
window.ltCloseTopbar=closeAll;
render();
})();
