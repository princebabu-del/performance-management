/* ===== Worker app (mobile only): "Review details" bottom sheet on the review form.
   Same content as the web Review Details sidebar (At a glance · Self-evaluation · Additional notes · Credentials, built by V.write in
   36-review-write-editor.js), shown in a bottom sheet. The reviewee name is plain text here (no profile link). Admin / payroll never see this. ===== */
Object.assign(WX.EN,{rdBtn:"Review details",rdTitle:"Review details",rdClose:"Close"});
Object.assign(WX.ES,{rdBtn:"Detalles de la evaluación",rdTitle:"Detalles de la evaluación",rdClose:"Cerrar"});

/* the packet this item is about: the reviewee's (peer review → who, else Miguel), in the item's cycle when there is one */
function wrsPacket(it){const e=EN(it.who||"Miguel Torres");if(!e)return null;
 const mine=D.packets.filter(p=>p.eid===e.id);
 return mine.find(p=>{const c=cycOf(p);return c&&it.cy&&c.name===it.cy})||mine.find(p=>p.cid==="c1")||mine[0]||null}

/* The panel body, built from the web Review Details pieces (rwRows · rwSelfCard · rwCredsCard · rwCredsLast, 36-review-write-editor.js) —
   no admin page involved. The base cards below are the same ones V.write starts from; those functions then reshape them.
   S.wr is only pointed at the packet while they run (rwSelfCard reads it), then put back. The reviewee name is plain text (no link). */
function wrsBody(it){const p=wrsPacket(it);if(!p)return "";
 const e=E(p.eid),c=cycOf(p),keep=S.wr;let h="";
 try{S.wr={pid:p.id,kind:"mgr"};
  const due=(((c.phases||[]).find(ph=>/manager/i.test(ph.n))||{}).e||"Oct 30"),d=(typeof cdDesc==="function"?cdDesc(c)||"":"").trim();
  const base=`<aside class="stack ctxp"><div class="card"><div class="hd"><h3>At a glance</h3><span class="dim sm">From Lumber</span></div><div class="bd kv"></div></div>
   <div class="card"><div class="hd"><h3>Certifications</h3></div><div class="bd"></div></div>
   <div class="card"><div class="hd"><h3>Self-evaluation</h3></div><div class="bd sm"></div></div>
   ${d?`<div class="card"><div class="hd"><h3>Additional notes</h3><span class="dim sm">From HR</span></div><div class="bd sm" style="white-space:pre-line;line-height:1.5">${esc(d)}</div></div>`:""}</aside>`;
  h=rwCredsLast(rwCredsCard(rwSelfCard(rwRows(base,e,{c,due,submitted:false}),p,e,c,false),e))}
 catch(err){console.error("Review details sheet:",err)}
 finally{S.wr=keep}
 const doc=new DOMParser().parseFromString(`<div>${h}</div>`,"text/html");
 doc.querySelectorAll(".glance-person").forEach(b=>{const s=doc.createElement("span");s.className="glance-person glance-person--static";
  const a=b.querySelector(".avatar"),n=b.querySelector(".glance-person__name");
  if(a)s.appendChild(a);if(n){const t=doc.createElement("span");t.className="glance-person__name";t.textContent=n.textContent;s.appendChild(t)}
  b.replaceWith(s)});
 return doc.body.firstElementChild.innerHTML}

function wrsOpen(){const a=WA();a.sheet=true;waRender()}
function wrsClose(){const a=WA();a.sheet=false;waRender()}
function wrsSheet(it){const x=`<svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>`;
 return `<div class="wa-sheet__scrim" onclick="wrsClose()"></div>
 <div class="wa-sheet" role="dialog" aria-modal="true" aria-label="${L("rdTitle")}">
  <div class="wa-sheet__head"><h2>${L("rdTitle")}</h2><button type="button" class="wa-sheet__x" aria-label="${L("rdClose")}" onclick="wrsClose()">${x}</button></div>
  <div class="wa-sheet__body review-details__body">${wrsBody(it)}</div>
 </div>`}

/* form header gets the button; the sheet sits over the screen when open. Only the review form (not completed-results-only screens) */
const _wrsForm=wForm;
wForm=function(loading){const h=_wrsForm(loading),a=WA(),it=wItems().find(x=>x.id===a.item);
 if(!it||loading||!/class="wa-scroll wa-body"/.test(h)||!wrsPacket(it))return h;
 const bar=`<div class="wa-detailsbar"><button type="button" class="lb-btn lb-btn--secondary lb-btn--sm wa-detailsbar__btn" onclick="wrsOpen()"><span class="lb-btn__label">${L("rdBtn")}</span></button></div>`;
 let out=h.replace('<div class="wa-scroll wa-body">',bar+'<div class="wa-scroll wa-body">');
 if(a.sheet)out=out.replace(/<\/div>\s*$/,wrsSheet(it)+"</div>");
 return out};
/* leaving the form closes the sheet */
const _wrsGo=wGo;
wGo=function(scr,item){WA().sheet=false;return _wrsGo(scr,item)};
/* sheet open → the phone gets .wa--sheet so the status bar dims with the rest of the screen */
const _wrsPhone=workerPhone;
workerPhone=function(){const h=_wrsPhone(),a=WA();return a.sheet&&!["home","menu","list","loading","nominate"].includes(a.scr)?h.replace('class="phone2 wa','class="phone2 wa wa--sheet'):h};
