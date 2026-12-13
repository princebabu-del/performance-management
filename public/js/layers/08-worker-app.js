/* ===== Worker side: Lumber mobile app look. Hamburger → Performance Reviews → list → form; completed reviews always viewable ===== */
ROLE_NAV.worker=[["checkin","Worker app"]];
const PEERQ=[Q("Does Jose work safely?","¿Jose trabaja con seguridad?","Single select",{o:[["Always","Siempre"],["Most of the time","Casi siempre"],["Needs reminders","Necesita recordatorios"]]}),
 Q("Does Jose help the crew?","¿Jose ayuda a la cuadrilla?","Single select",{o:[["Yes, a lot","Sí, mucho"],["Sometimes","A veces"],["Not much","Poco"]]}),
 Q("How well does Jose work with the crew?","¿Qué tan bien trabaja Jose con la cuadrilla?","Numeric scale",{low:true}),
 Q("Can you count on Jose when plans change?","¿Puede contar con Jose cuando cambian los planes?","Numeric scale"),
 Q("Anything else?","¿Algo más?","Paragraph",{req:false})];
const WX={EN:{menu:"Menu",docs:"Documents",tasks:"My Tasks",courses:"My Courses",perf:"Performance Reviews",perfMenu:"Performance",settings:"Settings",sub:"Complete your reviews to stay on track.",done:"Completed",submit:"Submit",draft:"Save",drafted:"Draft saved",req:"Required",todo:"To do",past:"Completed reviews",res:"Your results",ack:"Acknowledge",acked:"Acknowledged",note:"Type or hold the mic to talk",work:"Work Time",brk:"Break Time",tc:"Time Card",cin:"Clock In",cout:"Clock Out"},
 ES:{menu:"Menú",docs:"Documentos",tasks:"Mis tareas",courses:"Mis cursos",perf:"Evaluaciones",perfMenu:"Desempeño",settings:"Ajustes",sub:"Complete sus evaluaciones a tiempo.",done:"Completadas",submit:"Enviar",draft:"Guardar",drafted:"Borrador guardado",req:"Obligatorio",todo:"Pendientes",past:"Evaluaciones completadas",res:"Sus resultados",ack:"Confirmar recibido",acked:"Recibido",note:"Escriba o mantenga el micrófono",work:"Tiempo de trabajo",brk:"Descanso",tc:"Tarjeta de tiempo",cin:"Entrada",cout:"Salida"}};
function WA(){return S.wa=S.wa||{scr:"home",item:null,ans:{},lang:"EN",clock:false}}
D.wdone=D.wdone||{};D.wdraft=D.wdraft||{};   /* answers typed so far per review, kept as you go so leaving and coming back resumes */
/* Same questionnaire object the admin edits in the builder, so changes there show up here */
const wT1=()=>({sections:(T("t1")||{}).sections||TPLQ.t1});
const wPeer=(first="Jose")=>JSON.parse(JSON.stringify({sections:[{n:"Working with Jose",nes:"Trabajando con Jose",qs:PEERQ}]}).replace(/Jose/g,first));
function wItems(){const m=EN("Miguel Torres"),pk=c=>D.packets.find(p=>p.cid===c&&p.eid===m.id);const p1=pk("c1"),q3=pk("c2"),q2=pk("c6");
 const done=id=>D.wdone[id];
 return [
  {id:"q4",cy:"Q4 2026 Check-in",cyes:"Registro Q4 2026",t:"Q4 2026 Check-in",tes:"Registro Q4 2026",sub:"Self Review",ses:"Autoevaluación",due:(((C("c1").phases||[]).find(ph=>/self/i.test(ph.n))||{}).e||"Oct 12")+", 2026",over:true,tpl:wT1(),done:done("q4")||(p1&&p1.self.st==="Submitted"?{on:"Nov 3, 2026",ans:{}}:null)},
  {id:"peer",cy:"Q4 2026 Check-in",cyes:"Registro Q4 2026",who:"Jose Ramirez",t:"Peer review: Jose Ramirez",tes:"Evaluación de compañero: Jose Ramirez",sub:"Anonymous · 5 questions",ses:"Anónima · 5 preguntas",due:"Nov 5, 2026",tpl:wPeer(),done:done("peer")},
  {id:"peer2",cy:"Q4 2026 Check-in",cyes:"Registro Q4 2026",who:"Carlos Mendez",t:"Peer review: Carlos Mendez",tes:"Evaluación de compañero: Carlos Mendez",sub:"Anonymous · 5 questions",ses:"Anónima · 5 preguntas",due:"Nov 17, 2026",tpl:wPeer("Carlos"),done:done("peer2")},
  {id:"q3",cy:"Q3 2026 Check-in",cyes:"Registro Q3 2026",t:"Q3 2026 Check-in",tes:"Registro Q3 2026",sub:"Self Review",ses:"Autoevaluación",tpl:wT1(),done:{on:"Oct 2, 2026",ans:{"0_0":"0","0_1":"1","0_2":["1"],"0_3":"Need more harnesses on Riverside."}},res:q3&&q3.st==="Shared"?{r:q3.rating,by:q3.mgr.by,c:"Steady quarter. Good tie-off habits. Ready to start boom lift training.",ack:D.wack}:null},
  {id:"q2",cy:"Q2 2026 Check-in",cyes:"Registro Q2 2026",t:"Q2 2026 Check-in",tes:"Registro Q2 2026",sub:"Self Review",ses:"Autoevaluación",tpl:wT1(),done:{on:"Jul 3, 2026",ans:{"0_0":"1","0_1":"0","0_2":["0"]}},res:q2?{r:q2.rating,by:q2.mgr.by,c:"Reliable and on time. Keep coaching the new apprentices.",ack:true}:null}]}
const wTodo=()=>wItems().filter(i=>!i.done);
function wGo(scr,item){const a=WA();if(scr==="form"){a._snap=null;a.item=item;a.ans=JSON.parse(JSON.stringify(D.wdraft[item]||{}));a.err=new Set();a.scr="loading";render();setTimeout(()=>{if(WA().scr==="loading"){WA().scr="form";render()}},700);return}a.scr=scr;render()}
/* Answers use the admin form keys ("section_question"), read straight from the rendered form */
function waCollect(){const f=document.getElementById("waForm"),a=WA();if(!f||!a.item)return;const it=wItems().find(x=>x.id===a.item);if(it&&!it.done){readForm(f,it.tpl,a.ans);const c=document.getElementById("certack");if(c)a.ans.certack=c.checked;D.wdraft[it.id]=JSON.parse(JSON.stringify(a.ans))}}
function waRender(skip){if(!skip)waCollect();const sc=document.querySelector(".wa-body"),y=sc?sc.scrollTop:0;render();const n=document.querySelector(".wa-body");if(n)n.scrollTop=y}
function waChange(){const a=WA();if(a.err&&a.err.size){waCollect();const it=wItems().find(x=>x.id===a.item);a.err=waErrors(it,a.ans)}waRender()}
function waErrors(it,ans){const err=new Set();it.tpl.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{const k=si+"_"+qi,v=ans[k];
  if(q.req&&(v===undefined||v===""||v===false||(Array.isArray(v)&&!v.length)))err.add(k);
  if(q.low&&v&&+v<=2&&!(ans["c"+k]||"").trim())err.add(k)}));if(wAckNeeded(it)&&!ans.certack)err.add("cert");return err}
/* Reviewing someone else (peer review): confirm their credentials were looked at, last thing in the form, like the web review (36-review-write-editor.js) */
function wAckNeeded(it){return !!(it&&it.who&&!it.done)}
function wAck(it,ans,ro,a){
 if(ro){if(!(it&&it.who&&ans&&ans.certack))return "";   /* submitted: the confirmation stays visible, ticked, read-only, light blue */
  const es=a.lang==="ES",first=esc(it.who.split(" ")[0]);
  return `<div class="wa-ack wa-ack--done"><label class="check-option"><input class="checkbox" type="checkbox" checked disabled><span class="check-option__text"><span class="check-option__title">${es?`Revisé las credenciales de ${first}.`:`I've reviewed ${first}'s credentials.`}</span></span></label></div>`}
 if(!wAckNeeded(it))return "";const es=a.lang==="ES",first=esc(it.who.split(" ")[0]),bad=a.err&&a.err.has("cert");
 return `<div class="wa-ack${bad?" qerr":""}"><label class="check-option"><input class="checkbox" type="checkbox" id="certack" ${ans.certack?"checked":""} onchange="waChange()"><span class="check-option__text"><span class="check-option__title">${es?`Revisé las credenciales de ${first}.`:`I've reviewed ${first}'s credentials.`}</span>${bad?`<span class="error-text">${es?"Confirme que revisó sus credenciales para enviar.":"Confirm you've reviewed their credentials to submit."}</span>`:""}</span></label></div>`}
/* Save → "Saving…" (disabled) → "Saved" (disabled) until an answer changes, like Save as Draft on the web editor */
var WA_SAVING=false;const WA_SAVE_MS=1200;
function wDraftSync(){const b=document.querySelector(".wa-foot:not(.wa-foot--note) .wa-draft"),a=WA();if(!b||!a.item)return;const es=a.lang==="ES";
 if(WA_SAVING){b.textContent=es?"Guardando…":"Saving…";b.classList.add("is-saved");b.disabled=true;b.setAttribute("aria-busy","true");return}
 const clean=a._snap!=null&&a._snap===JSON.stringify(a.ans);b.removeAttribute("aria-busy");
 b.textContent=clean?(es?"Guardado":"Saved"):L("draft");b.classList.toggle("is-saved",clean);b.disabled=clean}
function wDraft(){if(WA_SAVING)return;waCollect();WA_SAVING=true;wDraftSync();
 setTimeout(()=>{WA_SAVING=false;const a=WA();waCollect();a._snap=JSON.stringify(a.ans);wDraftSync()},WA_SAVE_MS)}
var _renderWd=render;render=function(...x){const r=_renderWd(...x);wDraftSync();return r};
function wSubmit(){waCollect();const a=WA(),it=wItems().find(x=>x.id===a.item);a.err=waErrors(it,a.ans);
 if(a.err.size){waRender();const f=document.querySelector(".wa-body .qerr");if(f)f.scrollIntoView({block:"center",behavior:"smooth"});toast(a.lang==="ES"?"Responda las preguntas obligatorias.":`${a.err.size} question${a.err.size>1?"s":""} to finish before submitting.`);return}
 a.scr="saving";render();setTimeout(()=>{delete D.wdraft[it.id];D.wdone[it.id]={on:"Nov 3, 2026",ans:JSON.parse(JSON.stringify(a.ans))};
  if(it.id==="q4"){const m=EN("Miguel Torres"),p=D.packets.find(p=>p.cid==="c1"&&p.eid===m.id);if(p){p.self.st="Submitted";p.ans=p.ans||{};p.ans.self=JSON.parse(JSON.stringify(a.ans));if(p.exc==="Overdue")p.exc=null;log(p,"Self check-in submitted from the Lumber app","g","Miguel Torres")}}
  a.scr="done";a.doneItem=it.id;render()},700)}
const L=k=>WX[WA().lang][k];
const chev=`<svg class="ph" width="20" height="20" viewBox="0 0 256 256" fill="currentColor"><path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z"/></svg>`;
const back=`<svg class="ph" width="22" height="22" viewBox="0 0 256 256" fill="currentColor"><path d="M165.66,202.34a8,8,0,0,1-11.32,11.32l-80-80a8,8,0,0,1,0-11.32l80-80a8,8,0,0,1,11.32,11.32L91.31,128Z"/></svg>`;
const wic={docs:'<path d="M216,72H131.31L104,44.69A15.86,15.86,0,0,0,92.69,40H40A16,16,0,0,0,24,56V200.62A15.4,15.4,0,0,0,39.38,216H216.89A15.13,15.13,0,0,0,232,200.89V88A16,16,0,0,0,216,72ZM40,56H92.69l16,16H40ZM216,200H40V88H216Z"/>',tasks:'<path d="M168,152a8,8,0,0,1-8,8H96a8,8,0,0,1,0-16h64A8,8,0,0,1,168,152Zm-8-40H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16Zm56-64V216a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V48A16,16,0,0,1,56,32H92.26a47.92,47.92,0,0,1,71.48,0H200A16,16,0,0,1,216,48ZM96,64h64a32,32,0,0,0-64,0ZM200,48H173.25A47.93,47.93,0,0,1,176,64v8a8,8,0,0,1-8,8H88a8,8,0,0,1-8-8V64a47.93,47.93,0,0,1,2.75-16H56V216H200Z"/>',courses:'<path d="M232,48H160a40,40,0,0,0-32,16A40,40,0,0,0,96,48H24a8,8,0,0,0-8,8V200a8,8,0,0,0,8,8H96a24,24,0,0,1,24,24,8,8,0,0,0,16,0,24,24,0,0,1,24-24h72a8,8,0,0,0,8-8V56A8,8,0,0,0,232,48ZM96,192H32V64H96a24,24,0,0,1,24,24V200A39.81,39.81,0,0,0,96,192Zm128,0H160a39.81,39.81,0,0,0-24,8V88a24,24,0,0,1,24-24h64Z"/>',perf:'<path d="M239.18,97.26A16.38,16.38,0,0,0,224.92,86l-59-4.76L143.14,26.15a16.36,16.36,0,0,0-30.27,0L90.11,81.23,31.08,86a16.46,16.46,0,0,0-9.37,28.86l45,38.83L53,211.75a16.38,16.38,0,0,0,24.5,17.82L128,198.49l50.53,31.08A16.4,16.4,0,0,0,203,211.75l-13.76-58.07,45-38.83A16.43,16.43,0,0,0,239.18,97.26Zm-15.34,5.47-48.7,42a8,8,0,0,0-2.56,7.91l14.88,62.8a.37.37,0,0,1-.17.48c-.18.14-.23.11-.38,0l-54.72-33.65a8,8,0,0,0-8.38,0L69.09,215.94c-.15.09-.19.12-.38,0a.37.37,0,0,1-.17-.48l14.88-62.8a8,8,0,0,0-2.56-7.91l-48.7-42c-.12-.1-.23-.19-.13-.5s.18-.27.33-.29l63.92-5.16A8,8,0,0,0,103,91.86l24.62-59.61c.08-.17.11-.25.35-.25s.27.08.35.25L153,91.86a8,8,0,0,0,6.75,4.92l63.92,5.16c.15,0,.24,0,.33.29S224,102.63,223.84,102.73Z"/>',settings:'<path d="M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,160Zm88-29.84q.06-2.16,0-4.32l14.92-18.64a8,8,0,0,0,1.48-7.06,107.21,107.21,0,0,0-10.88-26.25,8,8,0,0,0-6-3.93l-23.72-2.64q-1.48-1.56-3-3L186,40.54a8,8,0,0,0-3.94-6,107.71,107.71,0,0,0-26.25-10.87,8,8,0,0,0-7.06,1.49L130.16,40Q128,40,125.84,40L107.2,25.11a8,8,0,0,0-7.06-1.48A107.6,107.6,0,0,0,73.89,34.51a8,8,0,0,0-3.93,6L67.32,64.27q-1.56,1.49-3,3L40.54,70a8,8,0,0,0-6,3.94,107.71,107.71,0,0,0-10.87,26.25,8,8,0,0,0,1.49,7.06L40,125.84Q40,128,40,130.16L25.11,148.8a8,8,0,0,0-1.48,7.06,107.21,107.21,0,0,0,10.88,26.25,8,8,0,0,0,6,3.93l23.72,2.64q1.49,1.56,3,3L70,215.46a8,8,0,0,0,3.94,6,107.71,107.71,0,0,0,26.25,10.87,8,8,0,0,0,7.06-1.49L125.84,216q2.16.06,4.32,0l18.64,14.92a8,8,0,0,0,7.06,1.48,107.21,107.21,0,0,0,26.25-10.88,8,8,0,0,0,3.93-6l2.64-23.72q1.56-1.48,3-3L215.46,186a8,8,0,0,0,6-3.94,107.71,107.71,0,0,0,10.87-26.25,8,8,0,0,0-1.49-7.06Zm-16.1-6.5a73.93,73.93,0,0,1,0,8.68,8,8,0,0,0,1.74,5.48l14.19,17.73a91.57,91.57,0,0,1-6.23,15L187,173.11a8,8,0,0,0-5.1,2.64,74.11,74.11,0,0,1-6.14,6.14,8,8,0,0,0-2.64,5.1l-2.51,22.58a91.32,91.32,0,0,1-15,6.23l-17.74-14.19a8,8,0,0,0-5-1.75h-.48a73.93,73.93,0,0,1-8.68,0,8,8,0,0,0-5.48,1.74L100.45,215.8a91.57,91.57,0,0,1-15-6.23L82.89,187a8,8,0,0,0-2.64-5.1,74.11,74.11,0,0,1-6.14-6.14,8,8,0,0,0-5.1-2.64L46.43,170.6a91.32,91.32,0,0,1-6.23-15l14.19-17.74a8,8,0,0,0,1.74-5.48,73.93,73.93,0,0,1,0-8.68,8,8,0,0,0-1.74-5.48L40.2,100.45a91.57,91.57,0,0,1,6.23-15L69,82.89a8,8,0,0,0,5.1-2.64,74.11,74.11,0,0,1,6.14-6.14A8,8,0,0,0,82.89,69L85.4,46.43a91.32,91.32,0,0,1,15-6.23l17.74,14.19a8,8,0,0,0,5.48,1.74,73.93,73.93,0,0,1,8.68,0,8,8,0,0,0,5.48-1.74L155.55,40.2a91.57,91.57,0,0,1,15,6.23L173.11,69a8,8,0,0,0,2.64,5.1,74.11,74.11,0,0,1,6.14,6.14,8,8,0,0,0,5.1,2.64l22.58,2.51a91.32,91.32,0,0,1,6.23,15l-14.19,17.74A8,8,0,0,0,199.87,123.66Z"/>'};
const wI=k=>`<svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="#4B5563">${wic[k]}</svg>`;
function wHome(){const a=WA(),n=wTodo().length;
 return `<div class="wa-home"><div class="wa-top"><div><b>Tuesday,</b> November 3</div><div class="row" style="gap:18px"><button class="wa-ic" aria-label="Notifications" onclick="wGo('list')"><svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="#fff"><path d="M221.8,175.94C216.25,166.38,208,139.33,208,104a80,80,0,1,0-160,0c0,35.34-8.26,62.38-13.81,71.94A16,16,0,0,0,48,200H88.81a40,40,0,0,0,78.38,0H208a16,16,0,0,0,13.8-24.06ZM128,216a24,24,0,0,1-22.62-16h45.24A24,24,0,0,1,128,216Z"/></svg>${n?'<i class="wa-dot"></i>':""}</button><button class="wa-ic" aria-label="Menu" onclick="wGo('menu')"><svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="#fff"><path d="M228,128a12,12,0,0,1-12,12H40a12,12,0,0,1,0-24H216A12,12,0,0,1,228,128ZM40,76H216a12,12,0,0,0,0-24H40a12,12,0,0,0,0,24ZM216,180H40a12,12,0,0,0,0,24H216a12,12,0,0,0,0-24Z"/></svg></button></div></div>
 <div class="wa-t big"><span>0:00</span><small>${L("work")}</small></div><div class="wa-t"><span>0:00</span><small>${L("brk")}</small></div>
 <button class="wa-tc" onclick="toast('Time card')"><svg class="ph" viewBox="0 0 256 256" width="24" height="24" fill="#fff"><path d="M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32Zm0,48H48V48H72v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24Z"/></svg>${L("tc")}</button>
 <span class="grow"></span><button class="wa-clock ${a.clock?"out":""}" onclick="WA().clock=!WA().clock;render()"><svg class="ph" viewBox="0 0 256 256" width="26" height="26" fill="#000">${a.clock?'<path d="M216,56V200a16,16,0,0,1-16,16H56a16,16,0,0,1-16-16V56A16,16,0,0,1,56,40H200A16,16,0,0,1,216,56Z"/>':'<path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z"/>'}</svg>${a.clock?L("cout"):L("cin")}</button></div>`}
function wMenu(){const n=wTodo().length;const row=(k,lab,badge,fn)=>`<button class="wa-mi" onclick="${fn}">${wI(k)}<span class="grow">${lab}</span>${badge?`<i class="wa-badge">${badge}</i>`:""}${chev}</button>`;
 return `${wHome()}<div class="wa-scrim" onclick="wGo('home')"></div><div class="wa-menu"><div class="wa-mh"><button class="wa-x" onclick="wGo('home')" aria-label="Close">✕</button><b>${L("menu")}</b></div>
 ${row("docs",L("docs"),0,"toast('Documents')")}${row("tasks",L("tasks"),0,"toast('My Tasks')")}${row("courses",L("courses"),2,"toast('My Courses')")}${row("perf",L("perfMenu"),n,"wGo('list')")}
 <span class="grow"></span>${row("settings",L("settings"),0,"toast('Settings')")}</div>`}
/* "Nov 10, 2026" → "11/10/2026"; anything else (already MM/DD/YYYY) passes through */
function wMDY(d){const m=/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(d||"");if(!m)return d;const mo="JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(m[1])/3+1;return mo?`${String(mo).padStart(2,"0")}/${m[2].padStart(2,"0")}/${m[3]}`:d}
function chip(it){const es=WA().lang==="ES";if(it.done)return `<span class="wa-sub">${es?"Enviada":"Submitted"} ${wMDY(it.done.on)}</span>`;return wDue(it,es)}
/* Review rows: cycle name on top, then "Self" or "For <name>" · due / completed */
/* "Due soon" window: due within 3 days (today, tomorrow, day after) of the prototype's fixed today (Tue Nov 3, 2026) → yellow alert-triangle + "(N days)" */
function wSoon(it){if(it.done||it.over||!it.due)return 0;const t=Date.parse(it.due+" 12:00");if(isNaN(t))return 0;const n=Math.round((t-Date.parse("Nov 3, 2026 12:00"))/864e5);return n>=0&&n<=2?n+1:0}
function wDots(t){return String(t).replace(/ · /g,' <span class="wa-meta__dot">•</span> ')}
/* Due date as a badge: gray = due, yellow = due soon, red = overdue */
function wDue(it,es){if(!it.due)return "";const soon=wSoon(it);
 if(soon)return `<span class="wa-due wa-due--soon">${es?"Vence":"Due"} ${wMDY(it.due)}</span>`;
 if(it.over)return `<span class="wa-due wa-due--over">${es?"Vencida":"Overdue"} ${wMDY(it.due)}</span>`;
 return `<span class="wa-due">${es?"Vence":"Due"} ${wMDY(it.due)}</span>`}
function wMeta(it){const es=WA().lang==="ES",soon=wSoon(it),who=it.who?esc(it.who):"";
 const dd=wMDY(it.due||""),cls=soon?"wa-meta__soon":it.over?"wa-meta__over":"";
 const end=it.done?`<span>${es?"Enviada":"Submitted"} ${wMDY(it.done.on)}</span>`:it.due||it.over?`<span class="${cls}">${it.over?(es?"Vencida":"Overdue"):(es?"Vence":"Due")} ${dd}</span>`:"";
 const sub=!it.cy&&(es?it.ses:it.sub)?`<span>${wDots(es?it.ses:it.sub)}</span>`:"",rest=who?`<span>${who}</span>`:sub;   /* tasks without a cycle line (e.g. Nominate peers) keep their secondary text */
 return `<span class="wa-meta">${end}${rest&&end?`<span class="wa-meta__dot">•</span>`:""}${rest}</span>`}
/* 32px status icon in the row's 40px slot (Figma review item): green check = submitted, empty circle = due, amber triangle = due soon, red alert = overdue */
/* the 40px-tall container the 32px status circle / rating badge sits in, centered (Figma Progress Indicator) */
function wLead(h){return `<span class="wa-lead">${h}</span>`}
function wStat(it){if(it.done)return wLead('<span class="wa-ck on"></span>');const pc=wPct(it);if(pc)return wRing(pc);
 const k=wSoon(it)?"soon":it.over?"over":"";
 return wLead(`<span class="wa-stat${k?" wa-stat--"+k:""}">${k==="soon"?'<img src="/assets/icons/alert-triangle-16.svg" width="16" height="16" alt="">':k==="over"?'<img src="/assets/icons/alert-circle-16.svg" width="16" height="16" alt="">':""}</span>`)}
/* Progress ring in the row's 40px icon slot: same donut as the web My Tasks (gray track, green arc from 12 o'clock) */
function wRing(pct){const r=14,c=2*Math.PI*r;
 return `<span class="wa-ring" role="img" aria-label="${pct}% complete"><svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><circle class="wa-ring__track" cx="16" cy="16" r="${r}"/><circle class="wa-ring__arc" cx="16" cy="16" r="${r}" stroke-dasharray="${(c*pct/100).toFixed(2)} ${c.toFixed(2)}" transform="rotate(-90 16 16)"/></svg></span>`}
/* how much of a review's form is answered so far (from the saved draft) */
function wPct(it){const ans=D.wdraft[it.id]||{};let tot=0,done=0;
 it.tpl.sections.forEach((s,si)=>s.qs.forEach((q,qi)=>{tot++;const v=ans[si+"_"+qi];if(v!==undefined&&v!==""&&!(Array.isArray(v)&&!v.length))done++}));
 return tot&&done?Math.round(done/tot*100):0}
function wList(){const a=WA(),all=wItems(),todo=all.filter(i=>!i.done),done=all.filter(i=>i.done),es=a.lang==="ES";
 const row=it=>`<button class="wa-task wa-task--review" onclick="wGo('form','${it.id}')">${wStat(it)}<span class="grow"><b>${esc(es?(it.cyes||it.tes):(it.cy||it.t))}</b>${wMeta(it)}</span><span class="wa-task__icon">${chev}</span></button>`;
 return `<div class="wa-page"><div class="wa-hdr"><button class="wa-back" onclick="wGo('home')">${back}</button><h2>${L("perf")}</h2></div>
 <div class="wa-intro"><div class="wa-prog"><span><img src="/assets/icons/check-circle-broken.svg" width="16" height="16" alt="">${done.length}/${all.length} ${L("done")}</span><div class="wa-bar"><i style="width:${pct(done.length,all.length)}%"></i></div></div></div>
 <div class="wa-scroll">${todo.map(row).join("")}${done.map(row).join("")}</div></div>`}
function langT(){const a=WA();return btnGroup([{id:"EN",label:"EN"},{id:"ES",label:"ES"}],{active:a.lang==="ES"?"ES":"EN",label:"Language",variant:"segmented",size:"sm",cls:"wa-lang",onSelect:id=>`waCollect();WA().lang='${id}';waRender()`})}
function wForm(loading){const a=WA(),it=wItems().find(x=>x.id===a.item),es=a.lang==="ES",ro=!!it.done,ans=ro?it.done.ans:a.ans;
 const form=`<form id="waForm" class="wa-form" onsubmit="return false" oninput="waCollect();wDraftSync()" onchange="waCollect();wDraftSync()">${formBody(it.tpl,ans,{L:a.lang,e:EN("Miguel Torres"),ro,err:ro?new Set():(a.err||new Set()),self:true})}${wAck(it,ans,ro,a)}</form>`;
 const res=it.res?`<div class="wa-res"><div class="wa-rh">${L("res")}</div><div class="wa-stars">${"★".repeat(it.res.r)}${"☆".repeat(5-it.res.r)} <b>${D.settings.levels[it.res.r-1]}</b></div><div class="wa-sub">${esc(it.res.by)}</div><p>“${esc(it.res.c)}”</p>${it.res.ack?`<span class="wa-chip g"><img src="/assets/check-success-16.svg" width="16" height="16" alt=""> ${L("acked")}</span>`:`<button class="wa-ackb" onclick="D.wack=true;toast('${es?"Confirmado":"Acknowledged. This means you saw it, not that you agree."}');render()">${L("ack")}</button>`}</div>`:"";
 return `<div class="wa-page"><div class="wa-fh"><div class="row" style="justify-content:space-between"><button class="wa-back" onclick="wGo('list')">${back}</button>${langT()}</div><h1>${esc(es?it.tes:it.t)}</h1><div class="wa-sub2">${es?it.ses:it.sub}</div>${it.done?`<span class="wa-chip g">${es?"Enviada":"Submitted"} ${it.done.on}</span>`:chip(it)}</div>
 <div class="wa-scroll wa-body">${loading?'<div class="wa-spin"></div>':res+form}</div>
 ${ro?"":`<div class="wa-foot"><button class="lb-btn lb-btn--secondary wa-draft" onclick="wDraft()">${L("draft")}</button><button class="wa-submit" ${loading||a.scr==="saving"?"disabled":""} onclick="wSubmit()">${a.scr==="saving"?"…":L("submit")}</button></div>`}</div>`}
/* iPhone-style device mockup: side buttons, Dynamic Island, real status bar icons, home indicator */
const PM_SBAR=`<span class="pm-time">9:41</span><span class="pm-icons" aria-hidden="true">
 <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg>
 <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><path d="M8 2.6c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .8 10.4 10.4 0 0 0 .8 3.7L2 5c1.6-1.5 3.7-2.4 6-2.4Zm0 3.5c1.3 0 2.5.5 3.5 1.3l1.2-1.3A7 7 0 0 0 8 4.3a7 7 0 0 0-4.7 1.8l1.2 1.3c1-.8 2.2-1.3 3.5-1.3Zm0 3.4c.4 0 .8.1 1.1.4L8 11.2 6.9 9.9c.3-.3.7-.4 1.1-.4Z"/></svg>
 <svg width="27" height="13" viewBox="0 0 27 13" fill="none"><rect x=".5" y=".5" width="23" height="12" rx="3.5" stroke="currentColor" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="currentColor"/><path d="M25 4.5v4c.8-.3 1.3-1.1 1.3-2s-.5-1.7-1.3-2Z" fill="currentColor" opacity=".5"/></svg></span>`;
function workerPhone(){const a=WA();const scr=a.scr==="home"?wHome():a.scr==="menu"?wMenu():a.scr==="list"?wList():a.scr==="done"?wDone():wForm(a.scr==="loading");
 return `<div class="pm-device"><span class="pm-key act"></span><span class="pm-key vup"></span><span class="pm-key vdn"></span><span class="pm-key pwr"></span>
 <div class="phone2 wa ${["home","menu"].includes(a.scr)?"dark":""}"><span class="pm-island" aria-hidden="true"></span><div class="sbar">${PM_SBAR}</div><div class="wa-screen">${scr}</div><span class="pm-home" aria-hidden="true"></span></div></div>`}
/* No page header or side notes: just the phone, centred (the Lumber web bar is hidden via body.phonemode) */
V.checkin=()=>`<div class="pm-stage" aria-label="Miguel's Lumber app (phone preview)">${workerPhone()}</div>`;
render();
