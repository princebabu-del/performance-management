/* ===== Edit a scheduled / active / paused cycle in the focused editor ("Edit Review Cycle").
   Opened from More › Edit (top of the menu) or a section's Edit button on the Settings tab, which scrolls to that section.
   Live edits don't go through drafts: the header shows Cancel / Save, and Save writes back to the cycle and returns to Settings. ===== */
function cycEdit(cid,sec){const c=C(cid);if(!c)return;
 if(c.status==="Draft"){editDraft(cid)}
 else{
  const pat=Object.keys(PATTERNS).find(k=>k===c.pattern)||"Quarterly crew check-in";
  const w=c.wz?JSON.parse(JSON.stringify(c.wz)):newWz(pat,cid);
  Object.assign(w,{id:cid,name:c.name,saved:true,editing:true,live:true,errs:{},limited:cycLimited(c)});
  if(!c.wz){const[s,e]=cycDates(c);if(s&&e)Object.assign(w,{start:fromISO(s),end:fromISO(e),opens:s,datesSet:true});
   w.recur=c.recurring||"";if(c.rating)w.rating=c.rating}
  w.rx=JSON.parse(JSON.stringify(csRx(c)));w.desc=cdDesc(c);
  FC_TYPE_KEYS.forEach(k=>{if(c[k]!=null)w[k]=fcCopy(c[k])});
  S.wz=w;nav("wizard");w._live=liveSnap(w)}
 /* Overview cards (Cycle Details, Reviewee, Reviewers, Overall Rating, Auto-assign) → the same editor section */
 if(sec!==undefined)setTimeout(()=>fcFocusSec(FC_CARD_SEC[sec]??sec),150)}
/* Overview › section Edit: scroll the editor to that section, then flash a blue border on it
   (fades in, holds 500ms, fades out). The flash waits for the scroll to finish so it's seen where the eye lands. */
function fcFocusSec(sec){const el=fcSecEl(sec);if(!el)return;if(sec>0&&document.activeElement&&document.activeElement.id==="wName")document.activeElement.blur();   // opened at another section: don't leave the cursor in Cycle namefcMark(sec);fcLock=Date.now()+1200;
 const top=Math.max(0,el.getBoundingClientRect().top+scrollY-(parseFloat(getComputedStyle(el).scrollMarginTop)||0));
 const flash=()=>{const c=fcSecEl(sec);if(!c)return;c.classList.add("is-flash");setTimeout(()=>{const d=fcSecEl(sec);if(d)d.classList.remove("is-flash")},500+200)};
 if(Math.abs(scrollY-top)<2)return flash();
 let done=false;const go=()=>{if(done)return;done=true;removeEventListener("scrollend",go);flash()};
 addEventListener("scrollend",go,{once:true});setTimeout(go,900);   // fallback where scrollend isn't supported
 window.scrollTo({top,behavior:"smooth"})}
/* Active / paused cycles have already started, so only the reviewers' setup can change: the reviewee form (Self), which reviewer roles are in, weightage, questionnaires,
   due dates and visibility. Everything else (Cycle Details, who is reviewed, Additional Options, edits after submission, rating format, Review Guidance) is shown but locked.
   Scheduled cycles stay fully editable. */
function cycLimited(c){return !!c&&(c.status==="Active"||c.status==="Paused")}
function fcLockAll(el){if(!el)return;el.setAttribute("inert","");el.classList.add("is-locked")}
function fcLimitApply(){const w=W();if(S.view!=="wizard"||!w||!w.limited)return;const main=document.querySelector(".editor__main");if(!main)return;
 const keep='#rxRevs,#rxSelfVis,#rxResults,.reviewer-table';
 main.querySelectorAll("section.section").forEach(sec=>{const id=sec.id;
  if(id==="cycle-details"||id==="guidance"){fcLockAll(sec);return}
  sec.querySelectorAll(".setting").forEach(st=>{if(!st.querySelector(keep)&&!st.closest(".reviewer-table"))fcLockAll(st)});
  if(id==="participants")sec.querySelectorAll(".more-options__wrap,.more-options,#rxMoreList").forEach(fcLockAll);
  if(id==="evaluation"){const f=sec.querySelector("#rxFmt");if(f){const l=f.closest(".setting-list");if(l){fcLockAll(l);const n=l.nextElementSibling;if(n)fcLockAll(n)}}}})
 if(!main.querySelector(".edit-limit-note"))main.insertAdjacentHTML("afterbegin",`<div class="edit-limit-note">${fcInfo(`This cycle has started. You can edit the reviewee form, reviewer roles, weightage, due dates and visibility. Everything else is locked.`)}</div>`)}
const _renderLimit=render;render=function(...a){const r=_renderLimit(...a);fcLimitApply();return r};
/* upcoming occurrences of the same recurring cycle: not started yet (Scheduled / Draft), same pattern and repeat setting, starting after this one */
function cycUpcoming(c){if(!c||!cycIsRecurring(c))return[];return D.cycles.filter(o=>o.id!==c.id&&["Scheduled","Draft"].includes(o.status)&&o.pattern===c.pattern&&o.recurring===c.recurring&&(!c.startISO||!o.startISO||o.startISO>c.startISO))}
/* unsaved-change check for Cancel (leaves out the snapshot itself) */
const liveSnap=w=>{const{_live,...r}=w;return fcSnap(r)};
/* header: Exit + Save instead of Save as Draft / Create */
const _vwzLive=V.wizard;V.wizard=()=>{const h=_vwzLive(),w=W();if(!w||!w.live)return h;
 return h.replace('onclick="fcExit()"','onclick="fcLiveCancel()"')
  .replace(/<div class="editor__actions">[\s\S]*?<\/div>/,`<div class="editor__actions"><button type="button" class="lb-btn lb-btn--primary" onclick="fcCreate()">Save Changes</button></div>`)};
function fcLiveBack(){const id=W().id;S.wz=null;nav("cycle",{cid:id,tab:"overview"})}
function fcLiveCancel(){wzCollect();const w=W();if(w._live===liveSnap(w))return fcLiveBack();
 const ex=$("#layer .mbg");if(ex)ex.remove();
 $("#layer").insertAdjacentHTML("beforeend",`<div class="mbg" onclick="if(event.target===this)closeModal()"><div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="fcDlgT" aria-describedby="fcDlgD">
  <div class="dialog__backdrop" aria-hidden="true"><img src="/assets/dlg-pattern.svg" width="336" height="336" alt=""></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary dialog__close" aria-label="Close" onclick="closeModal()"><span class="lb-icon-btn__icon lb-icon-btn__icon--close" aria-hidden="true"></span></button>
  <div class="dialog__header"><span class="dialog__icon" aria-hidden="true"><img src="/assets/x-close-featured.svg" width="24" height="24" alt=""></span>
   <div class="dialog__title"><h2 id="fcDlgT">Are you sure you want to exit?</h2><p id="fcDlgD">Your edits to this review cycle haven't been saved. Discarding them keeps the cycle as it was.</p></div></div>
  <div class="dialog__actions"><button type="button" class="lb-btn lb-btn--secondary" onclick="closeModal()">Keep Editing</button><button type="button" class="lb-btn lb-btn--primary" id="fcDlgSave" onclick="closeModal();fcLiveBack()">Discard Changes</button></div></div></div>`);
 $("#fcDlgSave").focus()}
/* fcCreate validates the form, then calls createCycle(): for a live edit, confirm and save onto the cycle instead */
const _createLive=createCycle;createCycle=function(...a){const w=W();if(!w||!w.live)return _createLive(...a);
 const c=C(w.id),n=D.packets.filter(p=>p.cid===c.id&&p.exc!=="Removed").length,up=cycUpcoming(c),rad=(v,t,on)=>`<label class="choice-item"><input class="radio" type="radio" name="liveApply" value="${v}" ${on?"checked":""}><span>${t}</span></label>`;
 /* rated cycle: forms without a rated question are listed here too; saving removes the reviewers using them (same check as publishing, 31-listing-filters.js) */
 const bad=typeof cdUnratedRows==="function"?cdUnratedRows(w):[],list=bad.length?`${cdUnratedList(bad)}`:"",
  apply=up.length?`<div class="field"><label class="field__label confirm-dialog__group-label">This is a recurring cycle. Apply these changes to:</label><div class="choice-list" role="radiogroup">${rad("this","Only this cycle",true)}${rad("all","This cycle and all upcoming recurring cycles",false)}</div></div>`:"";
 cycleActionDialog({icon:"warning",warn:true,title:bad.length?"Review forms need a rating question":`Save changes to ${c.status.toLowerCase()} cycle?`,
  desc:bad.length?"This is a rated cycle, so each review form must include at least one question that contributes to the overall rating. Update the following form to continue.":`This cycle is ${c.status.toLowerCase()} with <b>${n} ${n===1?"employee":"employees"}</b>. Saving these changes will update the current cycle${up.length?" and all upcoming scheduled cycles":""}. Changes to review forms will also reopen submitted reviews for resubmission.`,
  body:list+apply,confirm:bad.length?"":"Save Changes",dismiss:"Keep Editing",onOk:()=>{const r=document.querySelector("input[name=liveApply]:checked");if(bad.length)return closeModal();closeModal();fcLiveSave(r&&r.value==="all")}})};
function fcLiveSave(all){const w=W(),c=C(w.id),s=toISO(w.start),e=toISO(w.end);
 Object.assign(c,{name:w.name.trim(),recurring:w.recur||"",rating:w.rating,rx:JSON.parse(JSON.stringify(w.rx))});
 if(w.ctype==="General Review"&&s&&e)Object.assign(c,{startISO:s,endISO:e,period:`${w.start} – ${w.end}`});
 else if(w.ctype!=="General Review")Object.assign(c,{startISO:"",endISO:"",period:"Rolling"});   // New Hire / Project Completion: no cycle period
 FC_TYPE_KEYS.forEach(k=>c[k]=fcCopy(w[k]));
 const keep={...w};["live","_live","_snap","editing","errs","limited"].forEach(k=>delete keep[k]);c.wz=JSON.parse(JSON.stringify(keep));
 /* "apply to upcoming": the reviewers' setup carries over; the upcoming cycles keep their own dates, name and the rest of their settings */
 const up=all?cycUpcoming(c):[];
 up.forEach(o=>{const base=JSON.parse(JSON.stringify(csRx(o))),src=JSON.parse(JSON.stringify(w.rx));["revs","self","rows","selfVis","results","wSet"].forEach(k=>{if(src[k]!==undefined)base[k]=src[k]});o.rx=base;
  if(o.wz)o.wz.rx=JSON.parse(JSON.stringify(base))});
 cycAuditLog(c,"edited");
 D.activity.unshift({t:"Just now",txt:`${c.name} settings updated`+(up.length?` · applied to ${up.length} upcoming ${up.length===1?"cycle":"cycles"}`:""),c:"b"});
 fcLiveBack();toast(up.length?`Changes saved and applied to ${up.length} upcoming ${up.length===1?"cycle":"cycles"}.`:"Changes saved. Logged in the activity log.")}
render();
