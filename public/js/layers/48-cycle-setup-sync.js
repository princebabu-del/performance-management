/* ===== One mapping between a saved review cycle and the New / Edit Review Cycle editor.
   The Review Cycles list and Overview › Settings read a cycle through clType / csRatingKey / cycDates / clRepeats / csRx
   (with fallbacks for seeded cycles that never went through the editor). Opening the editor now reads the same way, so a
   seeded New Hire Review opens as New Hire Review (not General Review), and its rating, cycle period and Repeats match.
   Saving a draft writes everything back (before, only the name was updated on an existing draft, so rating, dates and Repeats were lost). ===== */
function cycSetupLoad(c,w){if(!c||!w)return w;
 const z=c.wz||{},g=k=>c[k]!=null?c[k]:z[k];
 w.name=c.name;
 FC_TYPE_KEYS.forEach(k=>{const v=g(k);if(v!=null)w[k]=fcCopy(v)});
 w.ctype=clType(c);                                         // seeded cycles have no ctype: same inference as the list (pattern "90-day new hire" → New Hire Review)
 w.rating=csRatingKey(c.rating||z.rating||"");              // older names ("1–5 with definitions", "Named levels", "Written answers only") → editor formats
 const[s,e]=cycDates(c);
 if(w.ctype==="General Review"&&s&&e)Object.assign(w,{start:fromISO(s),end:fromISO(e),opens:s,datesSet:true});
 else if(c.wz)Object.assign(w,{start:z.start||"",end:z.end||"",opens:z.opens||"",datesSet:!!z.datesSet});   // a draft saved without a period stays empty
 w.recur=w.ctype==="General Review"?(z.recur!=null?z.recur:c.recurring||""):"";
 fcRecur(w);                                                // "Every quarter" → "Every 3 months"; anything else unknown → no repeat
 w.rx=JSON.parse(JSON.stringify(csRx(c)));
 if(typeof cdDesc==="function")w.desc=cdDesc(c);
 return w}
/* editor → cycle: the fields every page reads, plus the editor snapshot (c.wz) */
function cycSetupStore(w,c){if(!c||!w)return;
 const gen=w.ctype==="General Review",s=toISO(w.start),e=toISO(w.end);
 c.name=(w.name||"").trim()||c.name;c.ctype=w.ctype;c.rating=w.rating;
 const norm=v=>({"Every quarter":"Every 3 months"}[v]||v||"");
 if(norm(c.recurring)!==(gen?w.recur||"":""))c.recurring=gen?w.recur||"":"";   // keep the seeded spelling when it means the same (upcoming-occurrence matching uses it)
 if(gen&&s&&e)Object.assign(c,{startISO:s,endISO:e,period:`${w.start} – ${w.end}`});
 else if(gen)Object.assign(c,{startISO:"",endISO:"",period:""});
 else Object.assign(c,{startISO:"",endISO:"",period:"Rolling"});
 if(w.rx)c.rx=JSON.parse(JSON.stringify(w.rx));
 FC_TYPE_KEYS.forEach(k=>c[k]=fcCopy(w[k]));
 const keep={...w};["live","_live","_snap","editing","errs","limited"].forEach(k=>delete keep[k]);c.wz=JSON.parse(JSON.stringify(keep))}
/* open a draft */
const _editDraftSetup=editDraft;editDraft=function(cid){_editDraftSetup(cid);const c=C(cid);if(!c||!S.wz)return;cycSetupLoad(c,S.wz);render()};
/* edit a scheduled / active / paused cycle: load the same way, then retake the unsaved-changes snapshot */
const _cycEditSetup=cycEdit;cycEdit=function(cid,sec){_cycEditSetup(cid,sec);const c=C(cid),w=S.wz;if(!c||!w||!w.live||c.status==="Draft")return;
 cycSetupLoad(c,w);w._live=liveSnap(w);render()};
/* save a draft (Save as Draft, exit → Save, and the first step of Create) */
const _wzSaveSetup=wzSave;wzSave=function(...a){_wzSaveSetup(...a);const w=W(),c=w&&w.id&&C(w.id);if(!c||c.status!=="Draft"||w.live)return;cycSetupStore(w,c)};
