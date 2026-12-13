/* ===== Snackbar (Figma: Exploration — Lumber Web App · 883:1337)
   snackbar({title, text?, actions?, duration?}) — success alert, top right; slides in, slides out after 10s.
     title    short headline (HTML string, escape user data yourself)
     text     optional supporting line
     actions  [{label, onClick}] shown after the built-in "Dismiss" (e.g. View changes)
     duration ms before it slides out (default 10000)
     host     optional element to show it in (e.g. the mobile phone screen): sits at the bottom of that element and slides up
   One at a time: a new snackbar replaces the one on screen. See Snackbar.tsx. ===== */
let _snackTimer,_snackActions=[];
function snackbarClose(){
 clearTimeout(_snackTimer);
 const el=document.getElementById("lbSnackbar");if(!el)return;
 el.classList.add("is-leaving");
 setTimeout(()=>{if(el.parentNode)el.remove()},240)}
function snackbarAct(i){const a=_snackActions[i];snackbarClose();if(a&&a.onClick)a.onClick()}
function snackbar(o){
 clearTimeout(_snackTimer);
 const old=document.getElementById("lbSnackbar");if(old)old.remove();
 _snackActions=o.actions||[];
 const acts=`<button class="lb-snackbar__action lb-snackbar__action--muted" onclick="snackbarClose()">Dismiss</button>`+
  _snackActions.map((a,i)=>`<button class="lb-snackbar__action" onclick="snackbarAct(${i})">${a.label}</button>`).join("");
 const el=document.createElement("div");
 el.id="lbSnackbar";el.className="lb-snackbar"+(o.host?" lb-snackbar--bottom":"");el.setAttribute("role","status");
 el.innerHTML=`<span class="lb-snackbar__icon"><img src="/assets/check-circle-success-20.svg" alt=""></span>`+
  `<div class="lb-snackbar__content"><div class="lb-snackbar__text"><div class="lb-snackbar__title">${o.title}</div>${o.text?`<div class="lb-snackbar__desc">${o.text}</div>`:""}</div>`+
  `<div class="lb-snackbar__actions">${acts}</div></div>`+
  `<button class="lb-snackbar__close" onclick="snackbarClose()" aria-label="Close"><img src="/assets/x-close-20-success.svg" width="20" height="20" alt=""></button>`;
 (o.host||document.body).appendChild(el);
 _snackTimer=setTimeout(snackbarClose,o.duration||10000)}
