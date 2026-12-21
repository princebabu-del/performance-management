/* ===== Worker app: "Nominate peers" task in My tasks.
   The worker picks coworkers (up to the cycle's peer limit) to review them; the picks go to the admin for approval
   and land on the worker's Q4 review as pending peers (ap:"pending"), so they show up in the admin's My Tasks. ===== */
Object.assign(WX.EN,{nomT:"Nominate peers",nomSub:"Pick coworkers to review your work",nomInfo:n=>`You can nominate up to ${n} peer${n>1?"s":""}. HR approves your picks before they get the review.`,nomAdded:(a,n)=>`${a} of ${n} added`,nomSel:"Your nominations",nomFind:"Coworkers",nomSearch:"Search peers",nomAdd:"Add",nomRemove:"Remove",nomFull:"Limit reached. Remove someone to add another.",nomEmpty:"No coworkers match your search.",nomSend:"Submit for Approval",nomSent:"Sent for approval",nomSentOn:d=>`Submitted on ${d}`,nomWait:"Awaiting Approval",nomOk:"Approved",nomNo:"Not approved"});
Object.assign(WX.ES,{nomT:"Nominar compañeros",nomSub:"Elija compañeros que evalúen su trabajo",nomInfo:n=>`Puede nominar hasta ${n} compañero${n>1?"s":""}. RR. HH. aprueba sus nominaciones antes de que reciban la evaluación.`,nomAdded:(a,n)=>`${a} de ${n} agregados`,nomSel:"Sus nominaciones",nomFind:"Compañeros",nomSearch:"Buscar compañeros",nomAdd:"Agregar",nomRemove:"Quitar",nomFull:"Llegó al límite. Quite a alguien para agregar a otro.",nomEmpty:"Ningún compañero coincide con su búsqueda.",nomSend:"Enviar a aprobación",nomSent:"Enviado para aprobación",nomSentOn:d=>`Presentado el ${d}`,nomWait:"Esperando aprobación",nomOk:"Aprobado",nomNo:"No aprobado"});

D.wnom=D.wnom||null;   // {on, names} once sent
function wnState(){const a=WA();return a.nom=a.nom||{picks:[],q:""}}
function wnPacket(){const m=EN("Miguel Torres");return m&&D.packets.find(p=>p.cid==="c1"&&p.eid===m.id)}
/* Peer limit comes from the cycle's reviewer settings ("Peers · up to N"); 3 when the cycle doesn't set one */
function wnMax(){const c=C("c1"),x=c&&typeof csRx==="function"?csRx(c):null;return x&&x.peerMode==="count"&&x.peerMax>=1?x.peerMax:3}
/* Coworkers Miguel can nominate: active field staff other than himself and his foreman */
function wnPeople(){const m=EN("Miguel Torres");return D.emps.filter(e=>e.type==="Field"&&e.status!=="Terminated"&&e.id!==m.id&&e.name!==m.mgr)}

const _wnItems=wItems;
wItems=function(){const list=_wnItems(),es=WA().lang==="ES";
 const nom={id:"nom",t:WX.EN.nomT+": Q4 2026 Check-in",tes:WX.ES.nomT+": Registro Q4 2026",sub:`Up to ${wnMax()} peers`,ses:`Hasta ${wnMax()} compañeros`,tpl:{sections:[]},done:D.wnom?{on:D.wnom.on,ans:{}}:null};
 return [nom,...list]};

const _wnGo=wGo;
wGo=function(scr,item){if(scr==="form"&&item==="nom"){const a=WA();a.item="nom";a.scr="nominate";if(!D.wnom)a.nom={picks:[],q:""};render();const b=document.querySelector(".wa-body");if(b)b.scrollTop=0;const q=document.getElementById("wnQ");if(q)q.focus({preventScroll:true});return}return _wnGo(scr,item)};

function wnRender(focus){const b=document.querySelector(".wa-body"),y=b?b.scrollTop:0,was=[...document.querySelectorAll(".nominate .wa-bar i")].map(i=>i.style.width);render();const n=document.querySelector(".wa-body");if(n){n.scrollTop=y;wnScroll(n)}wnPlace();
 /* the screen re-renders on every pick, so each new progress bar is animated from its old width to its new one: left to right when it grows, back to the left when it shrinks (ease out) */
 document.querySelectorAll(".nominate .wa-bar i").forEach((i,k)=>{const to=i.style.width;if(was[k]==null||was[k]===to||!i.animate)return;i.animate([{width:was[k]},{width:to}],{duration:500,easing:"cubic-bezier(.16,1,.3,1)"})});
 if(focus){const i=document.getElementById("wnQ");if(i){i.focus();i.setSelectionRange(i.value.length,i.value.length)}}}
function wnAdd(name){const s=wnState();if(s.picks.length>=wnMax()||s.picks.includes(name))return;s.picks.push(name);s.q="";wnRender(s.picks.length<wnMax())}
function wnRemove(name){const s=wnState();s.picks=s.picks.filter(n=>n!==name);wnRender()}
function wnSearch(v){wnState().q=v;wnRender(true)}
function wnSend(){const s=wnState(),es=WA().lang==="ES";if(!s.picks.length)return;
 const p=wnPacket(),auto=typeof csRx==="function"&&csRx(C("c1")).peerAuto;
 if(p){p.peers=p.peers||[];s.picks.forEach((n,i)=>{if(!p.peers.some(r=>(r.by||r.name)===n))p.peers.push(auto||i===1?{by:n,st:"Not started"}:{by:n,st:"Not started",ap:"pending"})})   /* demo: the 2nd pick arrives already approved so the green Approved badge shows next to Awaiting Approval */;
  log(p,`Nominated ${s.picks.length} peer${s.picks.length>1?"s":""} from the Lumber app: ${s.picks.join(", ")}`,"g","Miguel Torres")}
 D.wnom={on:"11/03/2026",names:[...s.picks]};
 WA().scr="list";render();toast(es?"Enviado a RR. HH. para aprobación.":"Nominations sent to HR for approval.")}
/* After sending: each pick shows its approval status, read from the packet (rejected = removed from it) */
function wnStatus(name){const p=wnPacket(),r=p&&(p.peers||[]).find(x=>(x.by||x.name)===name);return !r?"no":r.ap==="pending"?"wait":"ok"}

const wnX=`<svg class="ph" viewBox="0 0 256 256" width="16" height="16" fill="currentColor"><path transform="scale(12.8)" d="M15 5L5 15M5 5L15 15" fill="none" stroke="currentColor" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const wnPlus=`<svg class="ph" viewBox="0 0 256 256" width="16" height="16" fill="currentColor"><path transform="scale(12.8)" d="M9.99935 4.16602V15.8327M4.16602 9.99935H15.8327" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const wnGlass=`<svg class="ph" viewBox="0 0 256 256" width="20" height="20" fill="currentColor"><path transform="scale(12.8)" d="M17.5 17.5L13.875 13.875M15.8333 9.16667C15.8333 12.8486 12.8486 15.8333 9.16667 15.8333C5.48477 15.8333 2.5 12.8486 2.5 9.16667C2.5 5.48477 5.48477 2.5 9.16667 2.5C12.8486 2.5 15.8333 5.48477 15.8333 9.16667Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function wNominate(){const a=WA(),es=a.lang==="ES",it=wItems().find(x=>x.id==="nom"),max=wnMax(),s=wnState(),sent=D.wnom;
 const picks=sent?sent.names:s.picks,full=picks.length>=max;
 const who=e=>`${av(e.name,36)}<span class="grow nominee__text"><b>${esc(e.name)}</b><span class="wa-sub">${esc(e.title||"")}</span></span>`;
 const chipFor=n=>{const st=wnStatus(n);return `<span class="wa-chip ${st==="ok"?"g":st==="no"?"r":"y"}">${L(st==="ok"?"nomOk":st==="no"?"nomNo":"nomWait")}</span>`};
 const rows=picks.map(n=>{const e=EN(n)||{name:n,title:"",crew:null};return `<div class="nominee">${who(e)}${chipFor(n)}</div>`}).join("");
 const chips=picks.map(n=>`<span class="chip"><span class="chip__label">${esc(n)}</span><button type="button" class="chip__remove" aria-label="${L("nomRemove")} ${esc(n)}" onclick="wnRemove('${esc(n).replace(/'/g,"\\'")}')"><img src="/assets/icons/x-close-badge.svg" width="20" height="20" alt=""></button></span>`).join("");
 const sel=sent?rows:(chips?`<div class="nominate__chips">${chips}</div>`:"");
 const q=s.q.trim().toLowerCase(),pool=wnPeople().filter(e=>!picks.includes(e.name)&&(!q||e.name.toLowerCase().split(" ").some(w=>w.startsWith(q))));
 const menu=full?`<div class="nominate__menu-empty">${L("nomFull")}</div>`:pool.length?pool.map(e=>`<div class="nominee nominee--option" role="option" onmousedown="event.preventDefault()" onclick="wnAdd('${esc(e.name).replace(/'/g,"\\'")}')">${who(e)}</div>`).join(""):`<div class="nominate__menu-empty">${L("nomEmpty")}</div>`;
 const find=sent?sel:`<div class="nominate__field${q?" is-open":""}"><label class="nominate__search">${wnGlass}<input id="wnQ" type="search" placeholder="${L("nomSearch")}" value="${esc(s.q)}" oninput="wnSearch(this.value)" autocomplete="off"${full?" disabled":""} role="combobox" aria-expanded="true">${q?`<button type="button" class="nominate__clear" aria-label="Clear" onmousedown="event.preventDefault()" onclick="wnSearch('')"><span class="clearable__icon" aria-hidden="true"></span></button>`:""}</label></div>
  ${sel}${full?`<div class="nominate__note">${L("nomFull")}</div>`:""}`;
 const prog=`<span>${L("nomAdded")(picks.length,max)}</span><div class="wa-bar"><i style="width:${pct(picks.length,max)}%"></i></div>`;
 return `<div class="wa-page"><div class="wa-scroll wa-body nominate" onscroll="wnScroll(this)">
  <div class="wa-fbar"><button class="wa-back" aria-label="Back" onclick="wGo('list')">${back}</button><div class="nominate__mini" aria-hidden="true"><div class="nominate__mini-title">${esc(es?it.tes:it.t)}</div><div class="wa-prog">${prog}</div></div></div>
  <div class="nominate__head"><h1>${esc(es?it.tes:it.t)}</h1><p class="nominate__desc">${L("nomInfo")(max)}</p><div class="wa-prog nominate__prog">${prog}</div>${sent?`<p class="nominate__sent">${L("nomSentOn")(sent.on)}</p>`:chip(it)}</div>
  <div class="nominate__list">
  ${find}
  </div>
 </div>
 ${sent?"":`<div class="nominate__menu" role="listbox">${menu}</div>`}
 ${sent?"":`<div class="wa-foot"><button class="wa-submit" ${picks.length?"":"disabled"} onclick="wnSend()">${L("nomSend")}</button></div>`}</div>`}

/* Scrolled past the progress bar in the header: show it next to the back button in the sticky top bar */
/* the suggestions float over the screen (outside the scrolling list): they start under the search field and end just above the keyboard */
function wnPlace(){const f=document.querySelector(".nominate__field"),m=document.querySelector(".nominate__menu"),pg=m&&m.closest(".wa-page");if(!f||!pg)return;
 const r=pg.getBoundingClientRect(),k=r.height/pg.offsetHeight||1;m.style.setProperty("--wn-top",((f.getBoundingClientRect().bottom-r.top)/k+4)+"px")}
document.addEventListener("focusin",e=>{if(e.target&&e.target.id==="wnQ"){wnPlace();setTimeout(wnPlace,100);setTimeout(wnPlace,400)}});
function wnScroll(el){wnPlace();const p=el.querySelector(".nominate__prog"),b=el.querySelector(".wa-fbar");if(!p||!b)return;wrsEdges(el);
 b.classList.toggle("is-scrolled",p.getBoundingClientRect().bottom<=b.getBoundingClientRect().bottom)}

const _wnPhone=workerPhone;
workerPhone=function(){const a=WA();if(a.scr!=="nominate")return _wnPhone();
 return `<div class="pm-device"><span class="pm-key act"></span><span class="pm-key vup"></span><span class="pm-key vdn"></span><span class="pm-key pwr"></span>
 <div class="phone2 wa"><span class="pm-island" aria-hidden="true"></span><div class="sbar">${PM_SBAR}</div><div class="wa-screen">${wNominate()}</div><span class="pm-home" aria-hidden="true"></span></div></div>`};
render();
