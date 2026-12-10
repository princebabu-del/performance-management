/* ===== Review Cycles and Questionnaires tables: "Columns" opens an anchored dropdown (not a modal).
   One row per column: drag handle · checkbox · name. Checking applies at once. Locked columns (Cycle Name) are checked,
   greyed and can't move. Drag a row by its handle to reorder (or focus the handle and press ↑/↓).
   Sits 4px under the button; the button shows a grey focus ring while open. Closes on outside click, Escape, or leaving the page. ===== */
/* per-page column model: the column list, its current order, the visible columns, and where they're kept in S */
/* (Drafts tabs have their own column set, kept under their own keys) */
const COLV={cycles:{cols:()=>clCols(),order:()=>clOrder(),on:()=>clColsOn(),onKey:()=>clDraftTab()?"cycColsD":"cycCols",orderKey:()=>clDraftTab()?"cycOrderD":"cycOrder"},
 templates:{cols:()=>tplCols(),order:()=>tplOrder(),on:()=>tplColsOn(),onKey:()=>tplDraftTab()?"tplColsD":"tplCols",orderKey:()=>tplDraftTab()?"tplOrderD":"tplOrder"}};
const colV=()=>{const v=COLV[S.view];return v?{...v,onKey:v.onKey(),orderKey:v.orderKey()}:null};
const _colMenuDd=colMenu;
colMenu=function(e){if(!colV())return _colMenuDd(e);if(e)e.stopPropagation();S.colOpen=!S.colOpen;S.menu=null;colSync(true)};
const colBtn=()=>document.querySelector('.tools button[onclick^="colMenu"]');
/* Reset is active only when this tab's columns or order differ from the defaults */
function colChanged(){const V_=colV();if(!V_)return false;const cols=V_.cols(),on=V_.on().map(x=>x.k).sort().join(),def=cols.filter(x=>x.lock||!x.off).map(x=>x.k).sort().join();
 return on!==def||V_.order().join()!==cols.map(x=>x.k).join()}
function colRows(){const V_=colV(),on=V_.on().map(x=>x.k);
 return V_.order().map(k=>{const x=V_.cols().find(c=>c.k===k),lk=!!x.lock,ck=lk||on.includes(k);
  /* pinned columns: just the name (no drag handle, no checkbox) */
  return lk?`<div class="col-row lk" data-k="${k}"><span class="col-l">${esc(x.l)}</span></div>`:`<div class="col-row" data-k="${k}" draggable="true">
   ${ic("drag","col-h").replace(' aria-hidden="true"',` tabindex="0" role="button" aria-label="Reorder ${esc(x.l)}. Use up and down arrow keys" onkeydown="colKey(event,'${k}')"`)}
   <input type="checkbox" class="checkbox col-cb" id="colCb-${k}" ${ck?"checked":""} onchange="colToggle('${k}',this.checked)"><label class="col-l" for="colCb-${k}">${esc(x.l)}</label></div>`}).join("")
  +`<div class="col-foot"><button type="button" class="lb-btn lb-btn--tertiary lb-btn--sm" onclick="colReset()" ${colChanged()?"":"disabled"}><span class="lb-btn__label">Reset</span></button></div>`}
/* draw = rebuild the list (open / reorder); otherwise only keep the open state and position in sync after a page render */
function colSync(draw){const b=colBtn();let p=document.getElementById("colPop");
 if(!S.colOpen||!colV()||!b){if(p)p.remove();S.colOpen=false;if(b){b.classList.remove("col-open");b.setAttribute("aria-expanded","false")}return}
 b.classList.add("col-open");b.setAttribute("aria-haspopup","true");b.setAttribute("aria-expanded","true");b.setAttribute("aria-controls","colPop");
 if(!p){p=document.createElement("div");p.id="colPop";p.className="col-pop";p.setAttribute("role","group");p.setAttribute("aria-label","Show and order columns");document.body.appendChild(p);draw=true;colDnD(p)}
 if(draw)p.innerHTML=colRows();
 const rb=p.querySelector(".col-foot button");if(rb)rb.disabled=!colChanged();
 const r=b.getBoundingClientRect(),w=p.offsetWidth,h=p.offsetHeight;
 let top=r.bottom+4;if(top+h>innerHeight-8&&r.top-h-4>8)top=r.top-h-4;
 p.style.top=top+"px";p.style.left=Math.max(8,Math.min(r.left,innerWidth-w-8))+"px"}
function colClose(focus){if(!S.colOpen)return;S.colOpen=false;colSync();if(focus){const b=colBtn();if(b)b.focus()}}
/* column choices + order are kept in localStorage (survive closing the tab / restarting); loaded once per page load, in render below */
const COL_KEYS=["cycCols","cycOrder","cycColsD","cycOrderD","tplCols","tplOrder","tplColsD","tplOrderD"],COL_STORE="pmColumnPrefs";
function colPrefsSave(){try{const o={};COL_KEYS.forEach(k=>{if(Array.isArray(S[k]))o[k]=S[k]});localStorage.setItem(COL_STORE,JSON.stringify(o))}catch(_){}}
function colPrefsLoad(){if(S._colPrefs)return;S._colPrefs=1;try{const o=JSON.parse(localStorage.getItem(COL_STORE)||"{}");COL_KEYS.forEach(k=>{if(Array.isArray(o[k])&&!Array.isArray(S[k]))S[k]=o[k]})}catch(_){}
 /* one-time: Review Cycles got "Created By" on by default, so add it to column choices saved before that */
 try{if(localStorage.getItem(COL_STORE+"V")!=="2"){["cycCols","cycColsD"].forEach(k=>{if(Array.isArray(S[k])&&!S[k].includes("createdBy"))S[k]=[...S[k],"createdBy"]});localStorage.setItem(COL_STORE+"V","2");colPrefsSave()}}catch(_){}}
/* Reset: this table goes back to its default columns and order (every tab of it) */
function colReset(){const pre=S.view==="templates"?"tpl":"cyc";COL_KEYS.filter(k=>k.startsWith(pre)).forEach(k=>delete S[k]);S._archK=null;colPrefsSave();render();colSync(true)}
function colToggle(k,v){const V_=colV();V_.on();const cur=S[V_.onKey];S[V_.onKey]=v?[...new Set([...cur,k])]:cur.filter(x=>x!==k);colPrefsSave();render()}
function colMove(k,to){const V_=colV(),ord=V_.order(),o=ord.filter(x=>!V_.cols().find(c=>c.k===x).lock),lock=ord.length-o.length,i=o.indexOf(k);
 to=Math.max(0,Math.min(o.length-1,to-lock));if(i<0||i===to)return false;o.splice(i,1);o.splice(to,0,k);S[V_.orderKey]=o;colPrefsSave();render();colSync(true);return true}
function colKey(e,k){if(e.key!=="ArrowUp"&&e.key!=="ArrowDown")return;e.preventDefault();const i=colV().order().indexOf(k);
 if(colMove(k,i+(e.key==="ArrowUp"?-1:1))){const h=document.querySelector(`#colPop .col-row[data-k="${k}"] .col-h`);if(h)h.focus()}}
/* drag only starts from the handle; the drop line shows above/below the row under the pointer */
function colDnD(p){let from=null,grab=false;
 p.addEventListener("pointerdown",e=>{grab=!!e.target.closest(".col-h:not(:disabled)")});
 p.addEventListener("dragstart",e=>{const r=e.target.closest(".col-row");if(!r||!grab||r.classList.contains("lk")){e.preventDefault();return}
  from=r.dataset.k;r.classList.add("drag");e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",from)});
 p.addEventListener("dragover",e=>{if(!from)return;const r=e.target.closest(".col-row");p.querySelectorAll(".bf,.af").forEach(x=>x.classList.remove("bf","af"));
  if(!r||r.classList.contains("lk")&&r.nextElementSibling&&r.nextElementSibling.classList.contains("lk"))return;
  e.preventDefault();const rc=r.getBoundingClientRect(),after=r.classList.contains("lk")||e.clientY>rc.top+rc.height/2;r.classList.add(after?"af":"bf")});
 p.addEventListener("drop",e=>{if(!from)return;e.preventDefault();const r=p.querySelector(".bf,.af");if(!r)return;
  const ord=colV().order(),k=from;let to=ord.indexOf(r.dataset.k)+(r.classList.contains("af")?1:0);if(ord.indexOf(k)<to)to--;from=null;colMove(k,to)||colSync(true)});
 p.addEventListener("dragend",()=>{from=null;p.querySelectorAll(".drag,.bf,.af").forEach(x=>x.classList.remove("drag","bf","af"))})}
const _renderCol=render;render=function(...a){colPrefsLoad();_renderCol(...a);colSync()};
document.addEventListener("click",e=>{if(S.colOpen&&!e.target.closest("#colPop")&&!e.target.closest('button[onclick^="colMenu"]'))colClose()},true);
document.addEventListener("keydown",e=>{if(S.colOpen&&e.key==="Escape"){e.stopImmediatePropagation();colClose(true)}},true);
addEventListener("resize",()=>colSync());
addEventListener("scroll",e=>{if(S.colOpen&&!(e.target instanceof Element&&e.target.closest("#colPop")))colSync()},true);

/* ===== Drag an unpinned column header left / right to reorder (same order the Columns dropdown edits).
   Pointer-based so sorting (click) and resizing (.ls-rz) keep working: a drag starts after 5px of movement and the click that follows is swallowed. ===== */
(function(){let d=null,swallow=false;
 const thOf=t=>t&&t.closest?t.closest("th.ls-th[data-k]"):null;
 const lockedKey=k=>{const V_=colV(),x=V_&&V_.cols().find(c=>c.k===k);return !x||!!x.lock};
 const clear=()=>{const g=document.getElementById("colGhost");if(g)g.remove();document.querySelectorAll("th.col-drag,th.col-bf,th.col-af").forEach(x=>x.classList.remove("col-drag","col-bf","col-af"));document.body.classList.remove("col-dragging")};
 document.addEventListener("pointerdown",e=>{if(e.button!==0||e.target.closest(".ls-rz"))return;const th=thOf(e.target);
  if(!th||!colV()||th.dataset.view!==S.view||lockedKey(th.dataset.k))return;d={k:th.dataset.k,th,x:e.clientX,off:e.clientX-th.getBoundingClientRect().left,on:false,over:null,after:false,g:null}});
 /* the column (header + visible cells) follows the pointer sideways only, held inside the table */
 const ghost=()=>{const th=d.th,tb=th.closest("table"),tw=th.closest(".tw")||tb,tr=th.getBoundingClientRect(),wr=tw.getBoundingClientRect(),br=tb.getBoundingClientRect(),i=[...th.parentElement.children].indexOf(th),g=document.createElement("div");
  g.id="colGhost";g.className="col-ghost";g.style.cssText=`width:${tr.width}px;top:${tr.top}px;max-height:${Math.max(tr.height,wr.bottom-tr.top)}px`;
  const add=(c,h,cls)=>{const x=document.createElement("div");x.className="col-ghost__c"+cls;x.style.height=h+"px";x.textContent=(c.textContent||"").trim();g.appendChild(x)};
  add(th,tr.height," col-ghost__h");tb.querySelectorAll("tbody tr").forEach(r=>{const c=r.children[i];if(c)add(c,c.getBoundingClientRect().height,"")});
  document.body.appendChild(g);d.g=g;d.lo=Math.max(wr.left,br.left);d.hi=Math.min(wr.right,br.right);d.w=tr.width};
 document.addEventListener("pointermove",e=>{if(!d)return;
  if(!d.on){if(Math.abs(e.clientX-d.x)<5)return;d.on=true;d.th.classList.add("col-drag");document.body.classList.add("col-dragging");ghost()}
  d.g.style.left=Math.max(d.lo,Math.min(e.clientX-d.off,d.hi-d.w))+"px";
  document.querySelectorAll("th.col-bf,th.col-af").forEach(x=>x.classList.remove("col-bf","col-af"));d.over=null;
  const th=[...d.th.parentElement.querySelectorAll("th.ls-th[data-k]")].find(t=>{const r=t.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<r.right});
  if(!th||th===d.th)return;const r=th.getBoundingClientRect();d.after=e.clientX>r.left+r.width/2;
  if(lockedKey(th.dataset.k)&&!d.after)return;   // nothing goes before a pinned column
  d.over=th.dataset.k;th.classList.add(d.after?"col-af":"col-bf")});
 const end=()=>{if(!d)return;const s=d;d=null;clear();if(!s.on)return;swallow=true;setTimeout(()=>swallow=false,0);
  if(!s.over)return;const ord=colV().order();let to=ord.indexOf(s.over)+(s.after?1:0);if(ord.indexOf(s.k)<to)to--;colMove(s.k,to)};
 document.addEventListener("pointerup",end);document.addEventListener("pointercancel",end);
 document.addEventListener("click",e=>{if(swallow){e.stopPropagation();e.preventDefault();swallow=false}},true)})();
