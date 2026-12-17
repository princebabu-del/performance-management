/* ===== Review Cycle › View Activity. Kebab item opens a 480px side drawer (same shell + timeline as Review Form › Version History, 40-version-history.js):
   every activity on the cycle, newest first, grouped by month. Events: Created, Edited, Closed, Reopened, Reopen closed, Cancelled.
   c.audit = [{kind, by, ts, note}] (newest first), written by cycAuditLog() from the cycle actions. Cycles that predate the log get Created / Closed / Reopened derived
   from their own fields (cycAuditList). Styles: src/styles/43-cycle-audit-log.css ===== */
var CA_USER="Anshika R.",CA_KINDS={created:"Cycle created",edited:"Cycle edited",closed:"Cycle closed",reopened:"Cycle reopened",reopenclosed:"Reopened cycle closed",cancelled:"Cycle cancelled",assigned:"Reviewees assigned",unassigned:"Reviewees removed",revassigned:"Reviewer assigned",revchanged:"Reviewer changed"};
var CA_MON=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],CA_DAY=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
function caToday(){const t=new Date(TODAY+" 00:00"),n=new Date();t.setHours(n.getHours(),n.getMinutes());return t.getTime()}
function cycAuditLog(c,kind,note){if(!c)return;(c.audit=c.audit||[]).unshift({kind,by:CA_USER,ts:caToday(),note:note||""})}
function caWhen(s){const m=/([A-Z][a-z]{2})\s+(\d{1,2})/.exec(s||"");return m?new Date(`${m[1]} ${m[2]}, 2026 09:30`).getTime():null}
function cycAuditList(c){const a=(c.audit||[]).slice(),has=k=>a.some(e=>e.kind===k),seed=[];
 if(c.status==="Closed"&&!has("closed")&&!has("cancelled")&&!has("reopenclosed")){const cancelled=typeof cycCancelled==="function"&&cycCancelled(c);seed.push({kind:cancelled?"cancelled":"closed",by:CA_USER,ts:caWhen(c.closed)||caToday(),note:""})}
 if(c.reopened&&!has("reopened"))seed.push({kind:"reopened",by:CA_USER,ts:caWhen(c.reopened.on)||caToday(),note:c.reopened.reason||""});
 if(!has("created")){const s=c.startISO?new Date(c.startISO+"T09:00").getTime():new Date("Sep 01, 2026 09:00").getTime();seed.push({kind:"created",by:CA_USER,ts:(isNaN(s)?new Date("Sep 01, 2026 09:00").getTime():s)-21*864e5,note:""})}
 /* participants that predate the log: one entry for who is in the cycle, one for who was removed, a day after it was created */
 const made=(seed.find(e=>e.kind==="created")||a.find(e=>e.kind==="created")||{}).ts||caToday(),ps=D.packets.filter(x=>x.cid===c.id),nm=l=>l.map(x=>E(x.eid).name),who=l=>`${l.length} ${l.length===1?"person":"people"}`;
 const inC=ps.filter(x=>x.exc!=="Removed"),out=ps.filter(x=>x.exc==="Removed");
 if(!has("assigned")&&inC.length)seed.push({kind:"assigned",by:CA_USER,ts:made+864e5,note:who(inC)});
 if(!has("unassigned")&&out.length)seed.push({kind:"unassigned",by:CA_USER,ts:made+2*864e5,note:who(out)});
 return a.concat(seed).sort((x,y)=>y.ts-x.ts)}
function caGroups(list){const g=[];list.forEach(e=>{const d=new Date(e.ts),k=`${CA_MON[d.getMonth()]} ${d.getFullYear()}`,l=g[g.length-1];if(l&&l.month===k)l.items.push(e);else g.push({month:k,items:[e]})});return g}
function caStamp(ts){const d=new Date(ts),p=n=>String(n).padStart(2,"0"),h=d.getHours();return `${p(d.getMonth()+1)}/${p(d.getDate())}/${d.getFullYear()} ${p(h%12||12)}:${p(d.getMinutes())} ${h<12?"AM":"PM"}`}   /* MM/DD/YYYY HH:MM AM */
function caRow(e){return `<li class="version-history__item"><div class="version-item version-item--static"><span class="version-item__rail" aria-hidden="true"></span><span class="version-item__body">
  <span class="version-item__title">${CA_KINDS[e.kind]}</span>
  ${e.note?`<span class="version-item__note">${esc(e.note)}</span>`:""}
  <span class="version-item__stamp">${caStamp(e.ts)}<span class="cd-dot" aria-hidden="true"> · </span><span class="version-item__by">${av(e.by,24)}<span>${esc(e.by)}</span></span></span></span></div></li>`}
function cycAuditClose(){const el=document.getElementById("cycAuditPanel");if(el)el.remove()}
function cycAuditOpen(cid){const c=C(cid);if(!c)return;cycAuditClose();
 const el=document.createElement("aside");el.id="cycAuditPanel";el.className="settings-panel version-history cycle-audit side-drawer side-drawer--right";el.setAttribute("role","dialog");el.setAttribute("aria-label","Activity");
 el.innerHTML=`<header class="settings-panel__header"><div class="side-drawer__heading"><h2 class="settings-panel__title">Activity</h2></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary lb-icon-btn--sm" aria-label="Close Activity" data-tip="Close" onclick="cycAuditClose()"><span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(/assets/x-close-header-20.svg)" aria-hidden="true"></span></button></header>
  <div class="settings-panel__body side-drawer__body"><div class="version-history__sections">${caGroups(cycAuditList(c)).map(g=>`<section class="version-history__group"><h3 class="version-history__date">${g.month}</h3><ol class="version-history__list">${g.items.map(caRow).join("")}</ol></section>`).join("")}</div></div>`;
 const nav=document.getElementById("ltBar"),top=nav?Math.round(nav.getBoundingClientRect().bottom):0;   /* opens under the top nav, whatever its height */
 el.style.setProperty("--ca-top",Math.max(top,0)+"px");
 document.body.appendChild(el)}
