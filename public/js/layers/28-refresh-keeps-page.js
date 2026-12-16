/* ===== Refresh behaviour (prototype testing aid)
   · Refresh (Cmd/Ctrl + R, F5, the reload button): everything is kept. Just before the page unloads, the whole prototype state
     (D = demo data incl. cycles / questionnaires created this session, S = UI state incl. the cycle being edited, filters,
     tabs, selections, F = Scenarios › Features switches) and the scroll position are saved to sessionStorage (this tab only). After the reload the saved state
     is drawn again with the latest code, so code changes show up on top of what you had set up.
     An open employee profile panel (Resources › employee) reopens on the same employee, section, role tab, filters and scroll.
   · Hard refresh (Cmd/Ctrl + Shift + R, Cmd + Option + R, Ctrl/Shift + F5): the keypress is caught before the reload, nothing
     is saved, and the page reopens in its initial state (demo data, nothing typed, Features switches off), on the same screen
     (address hash below: role, view, cycle, tab). Page versions (V1/V2) live in localStorage and stay either way.
     A shift-click on the browser's reload button can't be detected, so it behaves like a normal refresh.
   The address hash records the current screen (role, view and the few keys that pick the page: cycle + tab, list tab,
   questionnaire, review being written, cycle being edited). It's written with replaceState, so Back isn't affected.
   A hard refresh never leaves the page or breaks the flow: scroll position, where Exit / Back returns to (cycle setup, the
   page a review was opened from) and the editor's language / preview / panel are kept (RK_NAV). A questionnaire or cycle
   draft made this session reopens as a fresh blank one on the same page; only a cycle created this session (its detail
   page needs the cycle) falls back to Review Cycles. ===== */
const RK_STORE="pmRefreshState",RK_HARD="pmHardRefresh",RK_NAV="pmHardRefreshNav";
/* hard-refresh shortcuts: flag it so pagehide doesn't save and the next load starts fresh */
addEventListener("keydown",e=>{const k=(e.key||"").toLowerCase(),mod=e.metaKey||e.ctrlKey;
 if((mod&&(e.shiftKey||e.altKey)&&k==="r")||(e.key==="F5"&&(e.ctrlKey||e.shiftKey))){try{sessionStorage.setItem(RK_HARD,"1")}catch(_){}}},true);
/* JSON with Sets, Maps and Dates kept (S.sel is a Set); functions are dropped */
const rkPack=o=>JSON.stringify(o,function(k,v){const raw=this[k];
 if(raw instanceof Set)return {__rk:"Set",v:[...raw]};if(raw instanceof Map)return {__rk:"Map",v:[...raw]};if(raw instanceof Date)return {__rk:"Date",v:raw.toISOString()};
 return typeof v==="function"?undefined:v});
const rkUnpack=t=>JSON.parse(t,(k,v)=>v&&v.__rk==="Set"?new Set(v.v):v&&v.__rk==="Map"?new Map(v.v):v&&v.__rk==="Date"?new Date(v.v):v);
function rkSave(){let hard=false;try{hard=sessionStorage.getItem(RK_HARD)==="1"}catch(_){}
 try{if(hard){sessionStorage.removeItem(RK_STORE);sessionStorage.setItem(RK_NAV,JSON.stringify(rkNavSnap()));return}
  const sc=document.querySelector(".editor__main .reviewer-table__scroll"),pm=document.querySelector("#layer .ep-main");
  /* employee profile panel open: reopen it on the same employee + section, scrolled to the same place */
  const prof=document.querySelector("#layer .ep")&&S.prE!=null?{eid:S.prE,tab:S.prTab,y:pm?pm.scrollTop:0}:null;
  sessionStorage.setItem(RK_STORE,rkPack({D,S,F:window.FEATURES||null,y:scrollY,tableX:sc?sc.scrollLeft:0,hash:location.hash,prof}))}catch(e){console.warn("Couldn't keep state for refresh",e)}}
addEventListener("pagehide",rkSave);
/* hard refresh: no data is kept, only where you are and how you got there (scroll, the page Exit / Back returns to,
   the questionnaire editor's language / preview / panel, the review form's Review Details panel) */
function rkNavSnap(){const b=S.bld||{};
 return {y:scrollY,wrFrom:S.wrFrom||null,wrPanel:S.wrPanel,returnTo:S.returnTo||null,
  bld:S.view==="builder"?{lang:b.lang,setLang:b.setLang,preview:b.preview,device:b.device,panel:b.panel}:null}}
/* on a plain reload, put the saved state back; returns true when it did */
function rkRestoreState(){let t=null,hard=false;
 try{hard=sessionStorage.getItem(RK_HARD)==="1";sessionStorage.removeItem(RK_HARD);t=sessionStorage.getItem(RK_STORE);sessionStorage.removeItem(RK_STORE)}catch(_){return false}
 const nav0=(performance.getEntriesByType&&performance.getEntriesByType("navigation")[0])||{};
 if(hard||!t||nav0.type!=="reload")return false;
 try{const o=rkUnpack(t);if(!o.D||!o.S)return false;D=o.D;S=o.S;if(o.F)window.FEATURES=Object.assign(window.FEATURES||{},o.F);render();
  if(o.prof&&typeof openProfile==="function"&&E(o.prof.eid)){openProfile(o.prof.eid,o.prof.tab);
   const dbg=document.querySelector("#layer .dbg.ep-enter");if(dbg)dbg.classList.remove("ep-enter");   /* no slide-in after a refresh */
   const pm=document.querySelector("#layer .ep-main");if(pm)requestAnimationFrame(()=>{pm.scrollTop=o.prof.y||0})}
  requestAnimationFrame(()=>{scrollTo(0,o.y||0);const sc=document.querySelector(".editor__main .reviewer-table__scroll");if(sc&&o.tableX){sc.scrollLeft=o.tableX;sc.classList.toggle("is-scrolled",sc.scrollLeft>0)}});
  return true}catch(e){console.warn("Couldn't restore state after refresh; opening the page fresh",e);return false}}
const RK_KEYS={cycle:["cid","tab"],cycles:["cycTab"],templates:["tplTab"],myreviews:["mrTab"],settings:["setTab"]};
/* read once now, before later scripts render the home screen and rewrite the hash */
const rkBoot=(()=>{const h=location.hash.replace(/^#\/?/,"");if(!h)return null;
 if(h==="new-review-cycle")return {view:"wizard",p:new URLSearchParams()}; // old link format
 const [view,qs]=h.split("?");return view?{view,p:new URLSearchParams(qs||"")}:null})();
let rkReady=false;

function rkHash(){
 const v=S.view||"home",p=new URLSearchParams();
 if(S.role&&S.role!=="admin")p.set("role",S.role);
 if(S.newCo)p.set("new","1");
 (RK_KEYS[v]||[]).forEach(k=>{if(S[k]!=null&&S[k]!=="")p.set(k,S[k])});
 if(v==="builder"&&S.bld)p.set("tpl",S.bld.id);
 if(v==="write"&&S.wr){p.set("pid",S.wr.pid);p.set("kind",S.wr.kind)}
 if(v==="wizard"){const w=W();if(w&&(w.editing||w.live)&&w.id)p.set("edit",w.id)}
 if(v==="checkin"&&S.wa){const a=S.wa;   /* worker app: which phone screen (a form that is loading / saving counts as the form), the form or result opened, language */
  if(a.scr&&a.scr!=="home")p.set("ws",a.scr==="loading"||a.scr==="saving"?"form":a.scr);if(a.item)p.set("wi",a.item);if(a.res)p.set("wr",a.res);if(a.lang&&a.lang!=="EN")p.set("wl",a.lang)}
 const q=p.toString();return "#/"+v+(q?"?"+q:"");
}
function rkSyncUrl(){if(!rkReady)return;const h=rkHash();if(location.hash===h)return;
 try{history.replaceState(history.state,"",location.pathname+location.search+h)}catch(e){}}
const _renderRk=render;render=function(...a){const r=_renderRk(...a);rkSyncUrl();return r};

function rkRestore(){
 let n={};try{const t=sessionStorage.getItem(RK_NAV);sessionStorage.removeItem(RK_NAV);
  const nav0=(performance.getEntriesByType&&performance.getEntriesByType("navigation")[0])||{};if(t&&nav0.type==="reload")n=JSON.parse(t)||{}}catch(_){}
 const b=rkBoot;if(!b||!V[b.view])return;const p=b.p,g=k=>p.get(k);
 if(p.get("new")==="1"&&!S.newCo)init(true);
 const role=g("role")||"admin";
 if(role!==(S.role||"admin")){if(role!=="admin"&&S.newCo)init(false);S.role=role}
 const v=b.view;
 if(v==="wizard"){const id=g("edit");
  if(id&&C(id)){(C(id).status==="Draft"?editDraft:cycEdit)(id)}else startCycle()}
 else if(v==="builder"){const id=g("tpl");
  if(n.returnTo==="wizard"&&!W())startCycle();          // questionnaire opened from cycle setup: Exit still goes back to it
  id&&T(id)&&!T(id).isNew?openBuilder(id):openBuilder(null,"");   // made this session: a fresh blank one, same page
  if(n.returnTo)S.returnTo=n.returnTo;if(n.bld&&S.bld){for(const k in n.bld)if(n.bld[k]!==undefined)S.bld[k]=n.bld[k];render()}}
 else if(v==="write"){const pid=+g("pid"),k=g("kind");if(PK(pid)&&k){openWrite(pid,k);if(n.wrFrom)S.wrFrom=n.wrFrom;if(n.wrPanel!==undefined){S.wrPanel=n.wrPanel;render()}}else nav("myreviews")}
 else if(v==="cycle"){const cid=g("cid");C(cid)?nav("cycle",{cid,tab:g("tab")||S.tab}):nav("cycles")}
 else if(v==="checkin"){nav(v,{});const a=WA(),sc=g("ws");   /* same phone screen, nothing typed (a form reopens blank) */
  if(sc&&(sc!=="form"||(g("wi")&&wItems().some(x=>x.id===g("wi"))))){a.scr=sc;a.item=g("wi")||null;if(g("wr"))a.res=g("wr");a.ans={};a.err=new Set();if(typeof wnState==="function"&&g("wi")==="nom"&&!D.wnom)a.nom={picks:[],q:""}}
  if(g("wl")==="ES")a.lang="ES";render()}
 else{const o={};(RK_KEYS[v]||[]).forEach(k=>{if(g(k))o[k]=g(k)});nav(v,o)}
 const y=n.y||0;scrollTo(0,y);if(y)requestAnimationFrame(()=>scrollTo(0,y));
}
/* after every script has loaded (later layers wrap render/nav too): a plain refresh puts the saved state back;
   otherwise (hard refresh, first visit, a link) reopen the page the address asks for, fresh */
addEventListener("DOMContentLoaded",()=>{let kept=false;try{kept=rkRestoreState()}catch(e){}
 if(!kept){try{rkRestore()}catch(e){console.warn("Couldn't restore page",e)}}rkReady=true;rkSyncUrl()});
