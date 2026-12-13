/* ===== Worker app: "About me" tab — reviews others wrote about the worker (manager + contributing foremen).
   A review only shows once HR shares it (Shared / Acknowledged / Disputed, or the cycle is closed).
   While a cycle is still running, it shows as a locked row with the date results are shared. ===== */
Object.assign(WX.EN,{tTodo:"To-do",tMe:"For me",meSub:"Reviews your foreman wrote about you. They show up here after HR shares them.",fromF:"From your foreman",contrib:"Other foremen you worked with",byArea:"By area",overall:"Overall rating",ackNote:"Acknowledging means you saw it, not that you agree.",ask:"Questions? Talk to HR",notYet:"Results shared",newR:"New",view:"See Your Foreman's Review",empty:"No reviews about you yet."});
Object.assign(WX.ES,{tTodo:"Pendientes",tMe:"Para mí",meSub:"Evaluaciones que su capataz escribió sobre usted. Aparecen aquí cuando RR. HH. las comparte.",fromF:"De su capataz",contrib:"Otros capataces con los que trabajó",byArea:"Por área",overall:"Calificación general",ackNote:"Confirmar significa que la vio, no que esté de acuerdo.",ask:"¿Preguntas? Hable con RR. HH.",notYet:"Resultados el",newR:"Nueva",view:"Ver la evaluación de su capataz",empty:"Aún no hay evaluaciones sobre usted."});

const WR_VISIBLE=["Shared","Acknowledged","Disputed","Closed"];
const WR_AREAS=[["Trade skill","Habilidad del oficio"],["Safety","Seguridad"],["Quality and rework","Calidad y retrabajo"],["Attendance and reliability","Asistencia y confiabilidad"],["Teamwork","Trabajo en equipo"]];
const WR_LEVELS_ES=["Necesita mejorar","En desarrollo","Cumple expectativas","Supera expectativas","Sobresaliente"];
/* Demo content per cycle: area scores + comments (EN/ES), overall comment, share date, contributor note */
const WR_DATA={
 c2:{on:"10/06/2026",self:"q3",areas:[[4,"Clean cuts on valleys, fewer callbacks than last quarter.","Cortes limpios en los valles, menos regresos que el trimestre pasado."],[3,"Harness not clipped once on the east slope (Oct 12). We talked it through.","Una vez no enganchó el arnés en la pendiente este (12 oct). Lo hablamos."],[4,"",""],[4,"On time 58 of 60 days · 486 hrs this period","A tiempo 58 de 60 días · 486 h en el periodo"],[5,"Helps apprentices without being asked.","Ayuda a los aprendices sin que se lo pidan."]],
  c:["Steady quarter. Good tie-off habits. Ready to start boom lift training.","Trimestre estable. Buenos hábitos de amarre. Listo para empezar la capacitación de boom lift."],
  contrib:{by:"Tom Hayes",hrs:120,site:"Riverside Medical Center",c:["Worked 3 weeks on Riverside. Careful around the medical staff, kept the area clean.","Trabajó 3 semanas en Riverside. Cuidadoso con el personal médico, mantuvo el área limpia."]}},
 c6:{on:"08/10/2026",self:"q2",areas:[[4,"Solid on tear-offs.","Sólido en los desmontes."],[4,"",""],[3,"Some rework on flashing at Maple Ridge.","Algo de retrabajo en los tapajuntas en Maple Ridge."],[5,"Never missed a day.","No faltó ningún día."],[4,"",""]],
  c:["Reliable and on time. Keep coaching the new apprentices.","Confiable y puntual. Siga entrenando a los nuevos aprendices."]}};

function wrMe(){return EN("Miguel Torres")}
function wrPk(cid){const m=wrMe();return D.packets.find(p=>p.cid===cid&&p.eid===m.id)}
const wrShared=p=>p&&p.exc!=="Removed"&&(WR_VISIBLE.includes(p.st)||C(p.cid).status==="Closed")&&(p.adj||p.rating);
const wrAcked=p=>p.st==="Acknowledged"||C(p.cid).status==="Closed"||(p.cid==="c2"&&D.wack);
const wrTitle=(cid,es)=>{const n=C(cid).name.split(" ").slice(0,2).join(" ");return es?"Registro "+n:n+" Check-in"};

/* Reviews about Miguel: shared ones first (newest first), then cycles still running (locked) */
function wReceived(){const out=[];
 ["c2","c6"].forEach(cid=>{const p=wrPk(cid);if(!wrShared(p))return;
  const d=WR_DATA[cid];
  /* Q3: Miguel also worked 120 hrs under Tom Hayes, so a contributing-foreman note comes with it */
  if(d.contrib&&!p.contrib.some(x=>x.by===d.contrib.by))p.contrib.push({by:d.contrib.by,st:"Submitted",hrs:d.contrib.hrs});
  out.push({p,cid,d,r:p.adj||p.rating,by:p.mgr.by,ack:wrAcked(p)})});
 const live=D.packets.filter(p=>p.eid===wrMe().id&&C(p.cid).status==="Active"&&!wrShared(p)&&p.exc!=="Removed"&&p.mgr.st!=="Abandoned");
 live.forEach(p=>{const sh=(C(p.cid).phases||[]).find(ph=>/share/i.test(ph.n));out.push({p,cid:p.cid,locked:true,when:sh?cdMDY(sh.s,C(p.cid)):"after HR review"})});
 return out}
/* Status of the foreman's review as the worker sees it: Submitted once HR shares it (only then can it be opened) */
function wrStatus(x){if(!x.locked)return "sub";return x.p.mgr.st==="Not started"?"ns":"ip"}
const wrUnacked=()=>wReceived().filter(x=>!x.locked&&!x.ack).length;

function wrStars(r){return `<span class="wa-stars" aria-label="${r} of 5">${"★".repeat(r)}<span class="off">${"★".repeat(5-r)}</span></span>`}
function wrLevel(r){return WA().lang==="ES"?WR_LEVELS_ES[r-1]:D.settings.levels[r-1]}

/* Tabs = the admin segmented control (public/components/button-group, variant segmented), stretched full width */
function wrTabs(bare){const a=WA(),n=wrUnacked();
 const g=btnGroup([{id:"todo",label:L("tTodo"),count:wItems().filter(i=>!i.done).length||null},{id:"me",label:L("tMe"),count:n||null}],{active:a.tab,label:L("perf"),variant:"segmented",cls:"wa-seg",onSelect:k=>`WA().tab='${k}';render()`});
 return bare?g:`<div class="wa-tabs">${g}</div>`}

function wrList(){const a=WA(),es=a.lang==="ES",items=wReceived();
 const ST={ns:["Not Started","Sin empezar",""],ip:["In Progress","En progreso","b"],sub:["Submitted","Enviada","g"]};
 const row=x=>{const st=wrStatus(x),lab=ST[st],by=x.locked?x.p.mgr.by:x.by;
  const meta=`<span class="wa-meta"><span>${es?"De":"From"} ${esc(by)}</span><span class="wa-meta__dot">·</span><span class="wa-chip ${lab[2]}">${es?lab[1]:lab[0]}</span></span>`;
  return st==="sub"
   ?`<button class="wa-task" onclick="wrOpen('${x.cid}')">${cdScoreBadge(x.r,"Rating","wa-rbadge")}<span class="grow"><b>${esc(wrTitle(x.cid,es))}</b>${meta}</span>${chev}</button>`
   :`<div class="wa-task locked" aria-disabled="true"><span class="wa-ck wa-ck--slot" aria-hidden="true"></span><span class="grow"><b>${esc(wrTitle(x.cid,es))}</b>${meta}</span></div>`};
 return `<div class="wa-scroll">${items.length?items.map(row).join(""):`<div class="wa-empty">${L("empty")}</div>`}</div>`}

/* Performance Reviews screen: tabs for "My tasks" (existing list) and "About me" */
const _wList=wList;
wList=function(){const a=WA();a.tab=a.tab||"todo";
 const html=_wList();
 if(a.tab==="todo")return html.replace(`<div class="wa-intro">`,`<div class="wa-intro wa-intro--tabs">${wrTabs(true)}`);
 const hdr=html.slice(0,html.indexOf(`<div class="wa-intro">`));
 return `${hdr}${wrTabs()}${wrList()}</div>`};

function wrOpen(cid){const a=WA();a.res=cid;a.scr="result";render();const b=document.querySelector(".wa-body");if(b)b.scrollTop=0}
function wrAck(cid){const p=wrPk(cid),es=WA().lang==="ES";if(!p)return;
 if(p.st!=="Acknowledged"&&C(p.cid).status!=="Closed"){p.prev=p.st;p.st="Acknowledged";log(p,"Acknowledged from the Lumber app","g","Miguel Torres")}
 if(cid==="c2")D.wack=true;
 toast(es?"Confirmado. Gracias, Miguel.":"Acknowledged. This means you saw it, not that you agree.");render()}

function wResultOld(){const a=WA(),es=a.lang==="ES",x=wReceived().find(i=>i.cid===a.res&&!i.locked);
 if(!x){a.scr="list";return wList()}
 const d=x.d,tr=(en,sp)=>es&&sp?sp:en;
 const areas=d.areas.map((ar,i)=>`<div class="wa-area"><div class="wa-area-h"><b>${WR_AREAS[i][es?1:0]}</b><span class="wa-pill">${ar[0]} · ${esc(wrLevel(ar[0]))}</span></div>${ar[1]?`<p>${esc(tr(ar[1],ar[2]))}</p>`:""}</div>`).join("");
 const cn=d.contrib&&x.p.contrib.find(c=>c.by===d.contrib.by&&c.st==="Submitted");
 return `<div class="wa-page"><div class="wa-fh"><div class="row" style="justify-content:space-between"><button class="wa-back" aria-label="Back" onclick="wGo('list')">${back}</button>${langT()}</div>
  <h1>${esc(wrTitle(x.cid,es))}</h1><div class="wa-sub2">${es?"Evaluación de":"Review from"} ${esc(x.by)} · ${es?"compartida":"shared"} ${d.on}</div>${x.ack?`<span class="wa-chip g">✓ ${L("acked")}</span>`:`<span class="wa-chip b">${L("newR")}</span>`}</div>
 <div class="wa-scroll wa-body">
  <div class="wa-res"><div class="wa-rh">${L("overall")}</div><div class="wa-big">${wrStars(x.r)}<b>${esc(wrLevel(x.r))}</b></div>
   <div class="wa-sub">${L("fromF")} · ${esc(x.by)}</div><p>“${esc(tr(d.c[0],d.c[1]))}”</p></div>
  <div class="wa-sec flush">${L("byArea")}</div>${areas}
  ${cn?`<div class="wa-sec flush">${L("contrib")}</div><div class="wa-res"><div class="wa-sub" style="margin-top:0"><b style="color:#111827">${esc(cn.by)}</b> · ${cn.hrs} ${es?"h juntos":"hrs together"} · ${esc(d.contrib.site)}</div><p>“${esc(tr(d.contrib.c[0],d.contrib.c[1]))}”</p></div>`:""}
  ${d.self?`<button class="wa-link" onclick="wGo('form','${d.self}')">${es?"Ver su autoevaluación":"See Your Self Review"} ${chev}</button>`:""}
  <button class="wa-link" onclick="toast('${es?"Mensaje enviado a RR. HH.":"Message sent to HR. They will reach out."}')">${L("ask")} ${chev}</button>
 </div>
 ${x.ack?"":`<div class="wa-foot"><div class="wa-sub" style="text-align:center;margin:0 0 8px">${L("ackNote")}</div><button class="wa-submit" onclick="wrAck('${x.cid}')">${L("ack")}</button></div>`}</div>`}

/* New design (default): the review form screen itself. The review is handed to wForm as a completed item (read-only answers), so the header, slim top bar,
   form block and question styling are exactly the mobile review screen; this only swaps the "Self" meta for who wrote it, adds the rating card above the
   form and keeps the Acknowledge footer. Scenarios › "Old received review screen" brings back the previous stars + area list (wResultOld). */
function wResult(){if(FEATURES.oldReceived)return wResultOld();
 const a=WA(),es=a.lang==="ES",x=wReceived().find(i=>i.cid===a.res&&!i.locked);
 if(!x){a.scr="list";return wList()}
 const d=x.d,tr=(en,sp)=>es&&sp?sp:en,ans={};
 const qs0=[{t:"Overall comments",es:"Comentarios generales",type:"Paragraph",cond:"Everyone",req:false}];ans["0_0"]=tr(d.c[0],d.c[1]);
 const qs1=[];d.areas.forEach((ar,i)=>{qs1.push({t:WR_AREAS[i][0],es:WR_AREAS[i][1],type:"Named-level scale",cond:"Everyone",req:false});ans["1_"+(qs1.length-1)]=String(ar[0]);
  if(ar[1]){qs1.push({t:"Comments on "+WR_AREAS[i][0].toLowerCase(),es:"Comentarios sobre "+WR_AREAS[i][1].toLowerCase(),type:"Paragraph",cond:"Everyone",req:false});ans["1_"+(qs1.length-1)]=tr(ar[1],ar[2])}});
 const it={id:"rcv",cy:C(x.cid).name,cyes:wrTitle(x.cid,true),t:wrTitle(x.cid,false),tes:wrTitle(x.cid,true),sub:"",ses:"",tpl:{sections:[{n:"Overall",nes:"General",qs:qs0},{n:"By area",nes:"Por área",qs:qs1}]},done:{on:d.on,ans}};
 const _items=wItems;let h;a.item="rcv";wItems=()=>[it];
 try{h=wForm(false)}finally{wItems=_items}
 const dot='<span class="wa-meta__dot">•</span>',st=x.ack?`<span class="wa-chip g">✓ ${L("acked")}</span>`:`<span class="wa-chip b">${L("newR")}</span>`;
 h=h.replace(/<div class="wa-fh__meta">[\s\S]*?<\/div>/,`<div class="wa-fh__meta"><span>${es?"De":"From"} ${esc(x.by)}</span><span class="wa-fh__item">${dot}<span>${es?"Compartida":"Shared"} ${d.on}</span></span><span class="wa-fh__item">${dot}${st}</span></div>`)
  .replace(/<div class="wa-detailsbar">[\s\S]*?<\/button><\/div>/,"")
  .replace(/<div class="wa-formhead">[\s\S]*?<\/div>/,`<div class="wa-rcard">${wzPvRating(x.r)}</div><div class="wa-formhead"><h2>${es?"Evaluación del gerente":"Manager Review"}</h2></div>`);
 const cn=d.contrib&&x.p.contrib.find(c=>c.by===d.contrib.by&&c.st==="Submitted");
 const extra=`<div class="wa-rextra">${cn?`<div class="wa-sec flush">${L("contrib")}</div><div class="wa-res"><div class="wa-sub" style="margin-top:0"><b style="color:#111827">${esc(cn.by)}</b> · ${cn.hrs} ${es?"h juntos":"hrs together"} · ${esc(d.contrib.site)}</div><p>“${esc(tr(d.contrib.c[0],d.contrib.c[1]))}”</p></div>`:""}
  ${d.self?`<button class="wa-link" onclick="wGo('form','${d.self}')">${es?"Ver su autoevaluación":"See Your Self Review"} ${chev}</button>`:""}
  <button class="wa-link" onclick="toast('${es?"Mensaje enviado a RR. HH.":"Message sent to HR. They will reach out."}')">${L("ask")} ${chev}</button></div>`;
 const foot=x.ack?"":`<div class="wa-foot wa-foot--note"><button type="button" class="lb-btn lb-btn--secondary wa-draft" onclick="wrAck('${x.cid}')">${L("ack")}</button><p class="wa-foot__note">${L("ackNote")}</p></div>`;
 const k=h.lastIndexOf('</form>');
 if(k>-1)h=h.slice(0,k+7)+extra+h.slice(k+7);
 return h.replace(/<\/div>\s*$/,foot+"</div>")}

/* Self Review screen: replace the inline results card with a link to the full review in "About me" */
const _wForm=wForm;
wForm=function(loading){const a=WA(),it=wItems().find(x=>x.id===a.item);
 let html=_wForm(loading);
 const cid=Object.keys(WR_DATA).find(k=>WR_DATA[k].self===a.item),x=cid&&wReceived().find(i=>i.cid===cid&&!i.locked);
 if(it&&it.res){const s=html.indexOf(`<div class="wa-res">`),e=html.indexOf(`<form id="waForm"`);if(s>-1&&e>s)html=html.slice(0,s)+html.slice(e)}
 if(x&&!loading)html=html.replace(`<div class="wa-scroll wa-body">`,`<div class="wa-scroll wa-body">${wzPvRating(x.r)}`);
 return html};

workerPhone=function(){const a=WA();const scr=a.scr==="home"?wHome():a.scr==="menu"?wMenu():a.scr==="list"?wList():a.scr==="result"?wResult():a.scr==="done"?wDone():wForm(a.scr==="loading");
 return `<div class="pm-device"><span class="pm-key act"></span><span class="pm-key vup"></span><span class="pm-key vdn"></span><span class="pm-key pwr"></span>
 <div class="phone2 wa ${["home","menu"].includes(a.scr)?"dark":""}"><span class="pm-island" aria-hidden="true"></span><div class="sbar">${PM_SBAR}</div><div class="wa-screen">${scr}</div><span class="pm-home" aria-hidden="true"></span></div></div>`};
render();
