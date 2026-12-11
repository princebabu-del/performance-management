/* Worker app: iOS-style on-screen keyboard. It sits at the bottom of the phone screen and shows (CSS :has) while any text field or
   textarea inside it has focus; its keys type into that field. */
const PM_KB_SHIFT='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 4 3 13h5v6h8v-6h5z"/></svg>';
const PM_KB_DEL='<svg width="22" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 5h11v14H9L2 12z"/><path d="m12 9 5 6m0-6-5 6"/></svg>';
function wkbKeyboard(){const b=(c,cls,label)=>`<button type="button" class="wa-kb__key${cls}" tabindex="-1" onmousedown="event.preventDefault()" onclick="wkbType('${c}')">${label}</button>`;
 const row=t=>t.split("").map(c=>b(c,"",c)).join("");
 return `<div class="wa-kb${wkbField(document.activeElement)?" wa-kb--still":""}" aria-hidden="true"><div class="wa-kb__row">${row("qwertyuiop")}</div><div class="wa-kb__row wa-kb__row--mid">${row("asdfghjkl")}</div>
 <div class="wa-kb__row"><span class="wa-kb__key wa-kb__key--fn wa-kb__key--wide">${PM_KB_SHIFT}</span>${row("zxcvbnm")}${b("⌫"," wa-kb__key--fn wa-kb__key--wide",PM_KB_DEL)}</div>
 <div class="wa-kb__row"><span class="wa-kb__key wa-kb__key--fn wa-kb__key--123">123</span>${b(" "," wa-kb__key--space","space")}${b("↵"," wa-kb__key--fn wa-kb__key--go","return")}</div></div>`}
function wkbField(el){return el&&(el.tagName==="TEXTAREA"||(el.tagName==="INPUT"&&!/^(checkbox|radio|button|submit|file|range|color)$/.test(el.type)))?el:null}
function wkbType(c){const el=wkbField(document.activeElement);if(!el)return;
 if(c==="↵"&&el.tagName!=="TEXTAREA"){el.blur();return}
 const ch=c==="↵"?"\n":c;let s=el.selectionStart,e=el.selectionEnd;
 try{if(s==null){el.value=c==="⌫"?el.value.slice(0,-1):el.value+ch}
  else if(c==="⌫"){if(s===e&&s>0)s--;el.setRangeText("",s,e,"end")}
  else el.setRangeText(ch,s,e,"end")}catch(x){el.value+=ch}
 el.dispatchEvent(new Event("input",{bubbles:true}))}
/* a re-render while a field is focused (typing in the search, removing a pick) keeps the open keyboard still: no slide-up replay */
/* the phone gets the keyboard as the last child of its screen, so the page above shrinks when it appears */
const _wkbPhone=workerPhone;
workerPhone=function(){return _wkbPhone().replace('</div><span class="pm-home"',wkbKeyboard()+'</div><span class="pm-home"')};
/* a field that gets focus is scrolled into view above the keyboard */
document.addEventListener("focusin",e=>{const el=wkbField(e.target);if(el&&el.closest(".wa-screen"))setTimeout(()=>{if(document.activeElement===el)el.scrollIntoView({block:"center",behavior:"smooth"})},60)});
/* Screen transitions: the task list → a review form / peer nomination / received review pushes in from the right, and back pushes it out to the right.
   Only a change between those two levels animates (loading → form, re-renders while typing and everything else stay still). */
let wnavPrev=null;
function wnavLevel(scr){return ["loading","form","nominate","result"].includes(scr)?1:scr==="list"?0:-1}
const _renderNav=render;
render=function(...a){const sc=document.querySelector(".wa-screen"),old=sc&&sc.querySelector(":scope>.wa-page"),oldH=old?old.offsetHeight:0;
 const r=_renderNav(...a);let cur=null;try{cur=document.querySelector(".wa-screen")?WA().scr:null}catch(x){}
 const from=wnavLevel(wnavPrev),to=wnavLevel(cur);wnavPrev=cur;
 const ns=document.querySelector(".wa-screen"),nw=ns&&ns.querySelector(":scope>.wa-page");
 if(old&&nw&&from>=0&&to>=0&&from!==to){
  const ghost=old.cloneNode(true);ghost.style.height=oldH+"px";ghost.style.overflow="hidden";ghost.setAttribute("aria-hidden","true");
  const fwd=to>from;ghost.classList.add(fwd?"wa-nav-under":"wa-nav-out");nw.classList.add(fwd?"wa-nav-in":"wa-nav-back");
  ns.appendChild(ghost);const done=()=>{ghost.remove();nw.classList.remove("wa-nav-in","wa-nav-back")};ghost.addEventListener("animationend",done,{once:true});setTimeout(done,800)}
 return r};
try{wnavPrev=WA().scr}catch(x){}
render();
