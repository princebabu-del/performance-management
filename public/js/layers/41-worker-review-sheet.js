/* ===== Worker app (mobile only): "Review details" bottom sheet on the review form.
   Same content as the web Review Details sidebar (At a glance · Self Review · Additional notes · Credentials, built by V.write in
   36-review-write-editor.js), shown in a bottom sheet. The reviewee name is plain text here (no profile link). Admin / payroll never see this. ===== */
Object.assign(WX.EN,{rdBtn:"Review Details",rdTitle:"Review details",rdClose:"Close",lgTitle:"Select a language for review",lgSub:"Which language would you prefer for your review?",lgEN:"English",lgES:"Español",lgGo:"Start Review"});
Object.assign(WX.ES,{rdBtn:"Detalles de la evaluación",rdTitle:"Detalles de la evaluación",rdClose:"Cerrar",lgTitle:"Elija un idioma",lgSub:"¿En qué idioma quiere completar esta evaluación?",lgEN:"English",lgES:"Español",lgGo:"Iniciar Evaluación"});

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
   <div class="card"><div class="hd"><h3>Self Review</h3></div><div class="bd sm"></div></div>
   ${d?`<div class="card"><div class="hd"><h3>Additional notes</h3><span class="dim sm">From HR</span></div><div class="bd sm" style="white-space:pre-line;line-height:1.5">${esc(d)}</div></div>`:""}</aside>`;
  h=rwCredsLast(rwCredsCard(rwSelfCard(rwRows(base,e,{c,due,submitted:false}),p,e,c,false),e))}
 catch(err){console.error("Review details sheet:",err)}
 finally{S.wr=keep}
 const doc=new DOMParser().parseFromString(`<div>${h}</div>`,"text/html");
 doc.querySelectorAll(".hd h3").forEach(h=>{if(h.textContent.trim()==="Self Review")h.textContent="Self Review"});   /* mobile wording */
 doc.querySelectorAll("[data-tip]").forEach(n=>n.removeAttribute("data-tip"));   /* touch screen: no hover tooltips */
 doc.querySelectorAll(".glance-person").forEach(b=>{const s=doc.createElement("span");s.className="glance-person glance-person--static";
  const a=b.querySelector(".avatar"),n=b.querySelector(".glance-person__name");
  if(a)s.appendChild(a);if(n){const t=doc.createElement("span");t.className="glance-person__name";t.textContent=n.textContent;s.appendChild(t)}
  b.replaceWith(s)});
 return doc.body.firstElementChild.innerHTML}

function wrsOpen(){const a=WA();a.sheet=true;waRender()}
function wrsClose(){const a=WA();if(!a.sheet)return;   /* slides back down (scrim and status-bar dim fade) before it is removed */
 const ph=document.querySelector(".phone2"),sh=ph&&ph.querySelector(".wa-sheet");
 if(!sh){a.sheet=false;waRender();return}
 if(sh.classList.contains("wa--out"))return;
 ph.querySelectorAll(".wa-sheet,.wa-sheet__scrim").forEach(n=>n.classList.add("wa--out"));ph.classList.add("wa--out");
 setTimeout(()=>{if(WA().sheet){WA().sheet=false;waRender()}},220)}
function wrsSheet(it){const pk=wrsPacket(it),who=pk&&E(pk.eid)?E(pk.eid).name:"",x=`<svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>`;
 return `<div class="wa-sheet__scrim" onclick="wrsClose()"></div>
 <div class="wa-sheet" role="dialog" aria-modal="true" aria-label="${L("rdTitle")}">
  <div class="wa-sheet__head"><h2>${L("rdTitle")}${who?`<span class="wa-sheet__who">: ${esc(who)}</span>`:""}</h2><button type="button" class="wa-sheet__x" aria-label="${L("rdClose")}" onclick="wrsClose()">${x}</button></div>
  <div class="wa-sheet__body review-details__body" onscroll="wrsSheetEdges(this.closest('.wa-sheet'))">${wrsBody(it)}</div>
 </div>`}

/* Review form header: nothing is sticky except a slim top bar (back · form name once the big heading has scrolled away · language).
   The heading, cycle line, due chip and the Review Details button scroll with the form. The sheet sits over the screen when open. */
const _wrsForm=wForm;
wForm=function(loading){const h=_wrsForm(loading),a=WA(),it=wItems().find(x=>x.id===a.item);
 const iFh=h.indexOf('<div class="wa-fh">'),SC='<div class="wa-scroll wa-body">',iSc=h.indexOf(SC);
 if(!it||iFh<0||iSc<iFh||!/<div class="wa-sub2">/.test(h))return h;
 const tp=T(/^peer/.test(it.id)?"t4":"t1"),es=a.lang==="ES",cyc=es?it.cyes:it.cy,name=tp&&tp.name?(es&&tp.nameEs?tp.nameEs:tp.name):(es?it.tes:it.t),title=cyc||name;   /* page heading = the cycle name; the form name moves into the form block */
 let head=h.slice(iFh,iSc);head=head.slice(head.indexOf("<h1>"));   // h1 · cycle/secondary line · due chip · closing div
 head=head.replace(/<h1>[\s\S]*?<\/h1>/,`<h1>${esc(title)}</h1>`);
 /* secondary line: Name (or Self) • Anonymous (when it is) • due badge, or "Completed <date>" once it's done */
 const dot='<span class="wa-meta__dot">•</span>',anon=/^anon/i.test(it.sub||""),chipH=(head.match(/<\/div>([\s\S]*)<\/div>\s*$/)||["",""])[1].trim();
 const last=it.done?`<span>${es?"Enviada":"Submitted"} ${wMDY(it.done.on)}</span>`:chipH;
 head=`<h1>${esc(title)}</h1><div class="wa-fh__meta"><span>${it.who?esc(it.who):(es?"Propia":"Self")}</span>${anon?`<span class="wa-fh__item">${dot}<span>${es?"Anónima":"Anonymous"}</span></span>`:""}${last?`<span class="wa-fh__item">${dot}${last}</span>`:""}</div></div>`;
 const fbar=`<div class="wa-fbar"><button class="wa-back" aria-label="Back" onclick="wGo('list')">${back}</button><span class="wa-fbar__title" aria-hidden="true">${esc(title)}</span>${it.done?"":langT()}</div>`;
 const bar=loading||!wrsPacket(it)?"":`<div class="wa-detailsbar"><button type="button" class="lb-btn lb-btn--secondary lb-btn--sm wa-detailsbar__btn" onclick="wrsOpen()"><span class="lb-btn__label">${L("rdBtn")}</span></button></div>`;
 const n=a.err?a.err.size:0,note=loading||!n?"":(es?`<div class="wa-errnote">${banner("error",`<b>${n} ${n>1?"preguntas":"pregunta"}</b> ${n>1?"necesitan":"necesita"} atención antes de enviar. Están marcadas en rojo abajo.`,{live:true,icon:"alert-error-fill.svg"})}</div>`:`<div class="wa-errnote">${banner("error",`<b>${n} question${n>1?"s":""}</b> need${n>1?"":"s"} attention before you can submit. They're marked in red below.`,{live:true,icon:"alert-error-fill.svg"})}</div>`);
 let out=h.slice(0,iFh)+'<div class="wa-scroll wa-body wa-body--form" onscroll="wrsScroll(this)">'+fbar+'<div class="wa-fh wa-fh--static"><div class="wa-fh__text">'+head.replace(/<\/div>\s*$/,()=>"</div>"+bar+note+"</div>")+h.slice(iSc+SC.length);
 const dsc=((es?(tp&&(tp.descEs||tp.desc)):(tp&&tp.desc))||"").trim();   /* the form's own block above the first module: form name + description (if any) */
 if(!loading)out=out.replace('<form id="waForm"',`<div class="wa-formhead"><h2>${esc(name)}</h2>${dsc?`<p>${esc(dsc)}</p>`:""}</div><form id="waForm"`);
 if(a.sheet&&!loading&&wrsPacket(it))out=out.replace(/<\/div>\s*$/,wrsSheet(it)+"</div>");
 return out};
/* the form name shows next to the back button once the heading has scrolled under the bar */
function wrsScroll(el){wrsEdges(el);const h=el.querySelector(".wa-fh--static h1"),b=el.querySelector(".wa-fbar");if(!h||!b)return;
 b.classList.toggle("is-scrolled",h.getBoundingClientRect().bottom<=b.getBoundingClientRect().bottom)}
/* Forms offered in English and Spanish (the template's languages): opening one that isn't completed first asks which language to use,
   in a bottom sheet over the list (radio English / Español → Continue). Continue sets the language and opens the form, where the EN / ES control stays at the top. */
function wrsBoth(item){const it=wItems().find(x=>x.id===item),tp=it&&!it.done&&item!=="nom"&&T(/^peer/.test(item)?"t4":"t1");
 return !!tp&&(tp.langs||[]).includes("EN")&&(tp.langs||[]).includes("ES")}
function wrsLangSel(v){const a=WA();if(a.langPick){a.langPick.sel=v;a.langPick.shown=true;render()}}
/* closing the sheet leaves the review page open; the sheet slides back down (and the scrim fades) before it is removed */
function wrsLangClose(){const a=WA();if(!a.langPick)return;
 const ph=document.querySelector(".phone2"),sh=ph&&ph.querySelector(".wa-sheet");
 if(!sh){a.langPick=null;render();return}
 if(sh.classList.contains("wa--out"))return;
 ph.querySelectorAll(".wa-sheet,.wa-sheet__scrim").forEach(n=>n.classList.add("wa--out"));ph.classList.add("wa--out");
 setTimeout(()=>{if(WA().langPick){WA().langPick=null;render()}},220)}
function wrsLangGo(){const a=WA(),p=a.langPick;if(!p)return;a.lang=p.sel;a.langPick=null;render()}   /* the review page is already open behind the sheet */
function wrsLangSheet(){const a=WA(),p=a.langPick,es=a.lang==="ES";
 const x=`<svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>`;
 const T_=k=>WX[es?"ES":"EN"][k];
 return `<div class="wa-sheet__scrim${p.shown?" wa--still":""}" onclick="wrsLangClose()"></div>
 <div class="wa-sheet${p.shown?" wa--still":""}" role="dialog" aria-modal="true" aria-label="${T_("lgTitle")}">
  <div class="wa-sheet__head"><h2>${T_("lgTitle")}</h2><button type="button" class="wa-sheet__x" aria-label="${T_("rdClose")}" onclick="wrsLangClose()">${x}</button></div>
  <div class="wa-sheet__body wa-sheet__body--lang" onscroll="wrsSheetEdges(this.closest('.wa-sheet'))">
   <div class="answer-boxes answer-boxes--vertical" role="radiogroup" aria-label="${T_("lgTitle")}">${rwBox("radio","wrsLang","EN",p.sel==="EN",false,null,WX.EN.lgEN,"wrsLangSel('EN')")}${rwBox("radio","wrsLang","ES",p.sel==="ES",false,null,WX.EN.lgES,"wrsLangSel('ES')")}</div></div>
  <div class="wa-sheet__foot"><button type="button" class="wa-submit" onclick="wrsLangGo()">${T_("lgGo")}</button></div>
 </div>`}
/* leaving the form closes the sheets */
const _wrsGo=wGo;
wGo=function(scr,item){const a=WA();a.sheet=false;a.langPick=null;
 if(scr==="form"&&wrsBoth(item)){_wrsGo(scr,item);   /* open the review page first, then the language sheet over it */
  setTimeout(()=>{const b=WA();if(b.scr==="form"&&b.item===item&&!b.langPick){b.langPick={id:item,sel:b.lang};render()}},760);return}
 return _wrsGo(scr,item)};
/* sheet open → the phone gets .wa--sheet so the status bar dims with the rest of the screen */
const _wrsPhone=workerPhone;
workerPhone=function(){let h=_wrsPhone();const a=WA();
 if(a.langPick&&!["home","menu"].includes(a.scr))h=h.replace('class="phone2 wa','class="phone2 wa wa--sheet'+(a.langPick.shown?' wa--still':'')).replace('</div><span class="pm-home"',wrsLangSheet()+'</div><span class="pm-home"');
 else if(a.sheet&&!["home","menu","list","loading","nominate"].includes(a.scr))h=h.replace('class="phone2 wa','class="phone2 wa wa--sheet');
 return h};

/* Header and footer strokes of the bottom sheets show only when the body overflows (scrolls); otherwise they stay invisible */
/* form strokes follow the overflow: header line when content has scrolled under it, footer line while more content sits below */
function wrsEdges(el){if(!el)return;const b=el.querySelector(".wa-fbar"),f=el.parentElement&&el.parentElement.querySelector(".wa-foot");
 if(b)b.classList.toggle("has-above",el.scrollTop>0);
 if(f)f.classList.toggle("has-below",el.scrollHeight-el.scrollTop-el.clientHeight>1)}
function wrsSheetEdges(s){const b=s&&s.querySelector(".wa-sheet__body");if(!b)return;
 s.classList.toggle("wa-sheet--above",b.scrollTop>0);s.classList.toggle("wa-sheet--below",b.scrollHeight-b.scrollTop-b.clientHeight>1)}
function wrsStrokes(){document.querySelectorAll(".wa-body--form,.wa-body.nominate").forEach(wrsEdges);document.querySelectorAll(".wa-sheet").forEach(wrsSheetEdges)}
const _renderWrsStroke=render;render=function(...a){const r=_renderWrsStroke(...a);wrsStrokes();return r};

/* Review submitted: success screen (Figma "Success - No Credential"). X top left → back to the list; Close → list; Next Review → the next review still to do
   (hidden when nothing is left, Close then fills the row). Copy follows what was submitted: Self Review or an anonymous peer review. */
/* rated review: the average of its Numeric scale / Star rating answers, null when the form has none */
function wDoneRating(it){const d=D.wdone&&D.wdone[it.id],v=[];if(!d||!it.tpl||(window.FEATURES&&FEATURES.ratedSuccess===false))return null;
 it.tpl.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{if(q.type==="Numeric scale"||q.type==="Star rating"){const n=+d.ans[si+"_"+qi];if(n>=1&&n<=5)v.push(n)}}));
 return v.length?v.reduce((a,b)=>a+b,0)/v.length:null}
function wDone(){const a=WA(),it=wItems().find(x=>x.id===a.doneItem),es=a.lang==="ES";if(!it)return wList();
 const nx=wItems().find(x=>!x.done&&x.id!=="nom"&&x.id!==it.id),peer=!!it.who,cyc=esc(es?it.cyes:it.cy);
 const rt=wDoneRating(it),rr=rt?Math.round(rt):0,title=es?"Evaluación enviada":"Review Submitted";
 const body=peer?(es?`Su evaluación anónima de <b>${esc(it.who)}</b> en <b>${cyc}</b> se envió. Gracias por sus comentarios.`:`Your anonymous review of <b>${esc(it.who)}</b> for <b>${cyc}</b> has been submitted. Thanks for your feedback.`)
  :(es?`Su evaluación de <b>${cyc}</b> se envió. Su gerente la revisará pronto.`:`Your review for <b>${cyc}</b> has been submitted. Your manager will review it soon.`);
 const x=`<svg class="ph" viewBox="0 0 256 256" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M205.66,194.34a8,8,0,0,1-11.32,11.32L128,139.31,61.66,205.66a8,8,0,0,1-11.32-11.32L116.69,128,50.34,61.66A8,8,0,0,1,61.66,50.34L128,116.69l66.34-66.35a8,8,0,0,1,11.32,11.32L139.31,128Z"/></svg>`;
 const ok=`<svg class="ph" viewBox="0 0 256 256" width="36" height="36" fill="currentColor" aria-hidden="true"><path d="M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z"/></svg>`;
 const foot=`<div class="wa-foot"><button type="button" class="lb-btn lb-btn--secondary wa-draft" onclick="wGo('list')">${es?"Cerrar":"Close"}</button>${nx?`<button type="button" class="wa-submit" onclick="wGo('form','${nx.id}')">${es?"Siguiente evaluación":"Next Review"}</button>`:""}</div>`;
 const card=rt?`<div class="wa-done__card submitted-dialog__hero${rr<5?` submitted-dialog__hero--r${rr}`:""}"><div class="wa-done__hero" aria-hidden="true"><span class="submitted-dialog__rays"></span><span class="submitted-dialog__badge">${rr}</span></div><p class="wa-done__level"><b>${rr} · ${esc(wrLevel(rr))}</b>.</p></div>`:"";
 return `<div class="wa-page wa-done"><div class="wa-done__head"><button type="button" class="wa-done__x" aria-label="${es?"Cerrar":"Close"}" onclick="wGo('list')">${x}</button></div>
  <div class="wa-done__body"><span class="wa-done__icon">${ok}</span><div class="wa-done__text"><h1>${title}</h1><p>${body}</p></div>${card}</div>
  ${foot}</div>`}
