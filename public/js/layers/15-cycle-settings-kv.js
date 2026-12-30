/* ===== Cycle detail › Settings tab, rebuilt around the focused cycle editor's sections
   (Cycle Details · Reviewee · Reviewers · Overall Rating · Auto-assign).
   Key/value rows: fixed 200px key, value 12px after it. Each section header has an Edit button that opens
   the editor (Edit Review Cycle) scrolled to that section — see 16-edit-cycle.js.
   Reads the saved editor state (c.rx, c.ctype, c.rating…); seeded cycles get an equivalent rx built from their older fields. ===== */
/* Older seeded cycles: Self → Self Review, Peer → peer nomination, Manager → the employee's manager
   (Crew Manager for field crews, Department Manager for office), Contributor → other foremen (Foreman).
   Questionnaires line up with c.types; weightage is split evenly. */
const CS_SEED_ROLE={field:{Manager:"Crew Manager",Contributor:"Foreman"},office:{Manager:"Department Manager",Contributor:"Project Manager"}};
function csSeedRx(c){const types=c.types||[],tpls=c.tpls||[],rev=clReviewee(c),map=CS_SEED_ROLE[/field|worker|new hire/i.test(c.aud||"")?"field":"office"];
 const x={reviewee:rev==="—"?"":rev,revs:[],self:types.includes("Self"),peers:types.includes("Peer"),peerMode:"count",peerMax:3,rows:{},fb:"",wSet:true,creds:false,reopen:c.status==="Closed",reopenWin:"period",reopenMonths:6,reopenBy:["Admin"]};
 types.forEach((t,i)=>{const k=t==="Self"?"Self":t==="Peer"?"Peers":map[t];if(!k)return;if(rxIsRole(k)&&!x.revs.includes(k))x.revs.push(k);x.rows[k]={tpl:tpls[i]}});
 const K=rxKeys(x),b=Math.floor(100/(K.length||1));let extra=100-b*K.length;K.forEach(k=>{x.rows[k].w=b+(extra-->0?1:0)});
 return x}
const csRx=c=>clRx(c)||csSeedRx(c);
/* Reopen a closed cycle: allowed when the cycle's "Reopen after end date" setting is on, the viewer's role is one of
   company setting "Who can reopen it?" (Settings › Performance), and today is inside the window (any time, or up to N months after the end date). */
const CS_ROLE_NAME={admin:"Admin",hr:"HR Manager"};
function cycReopenUntil(c){const x=csRx(c),e=cycDates(c)[1];if(!x.reopen||!e)return null;if(x.reopenWin==="any")return"any";
 const d=new Date(e+"T12:00:00");d.setMonth(d.getMonth()+(+x.reopenMonths||0));return d.toISOString().slice(0,10)}
/* a cancelled cycle is stored as status "Closed" with closed = "Cancelled…" (cancel launch, cancel cycle) */
function cycCancelled(c){return !!c&&c.status==="Closed"&&/^Cancelled/.test(c.closed||"")}
function cycArchStatus(c){return cycCancelled(c)?"Cancelled":"Closed"}
function cycCanReopen(c){if(!c||c.status!=="Closed"||cycCancelled(c))return false;const x=csRx(c),until=cycReopenUntil(c);
 if(!until||!setReopenBy().includes(CS_ROLE_NAME[S.role||"admin"]))return false;
 return until==="any"||toISO(TODAY)<=until}
/* why a closed cycle can't be reopened (empty = it can): shown as the tooltip on the disabled Reopen button */
function cycReopenWhy(c){if(cycCanReopen(c))return "";const x=csRx(c),until=cycReopenUntil(c);
 if(!until)return "Reopening is turned off for this cycle.";
 if(!setReopenBy().includes(CS_ROLE_NAME[S.role||"admin"]))return "You don't have permission to reopen cycles.";
 return `The reopen window ended on ${isoMDY(until)}.`}
/* tooltip on an enabled Reopen: how long the window stays open (empty when there's no end date) */
function cycReopenTip(c){const u=cycCanReopen(c)?cycReopenUntil(c):"";return u&&u!=="any"?`You can reopen this cycle until ${isoMDY(u)}.`:""}
function cycReopen(cid){const c=C(cid);if(!cycCanReopen(c))return;const until=cycReopenUntil(c);
 cycleActionDialog({reason:true,title:"Reopen Cycle?",desc:`Reopening <b>${esc(c.name)}</b> for <b>${esc(c.period)}</b> will allow selected participants to reopen and resubmit their reviews. They'll be notified when the cycle is reopened.`,confirm:"Reopen Cycle",
  onOk:r=>{cycAuditLog(c,"reopened",r);c.status="Active";c.reopened={on:TODAY,reason:r};closeModal();S.sel=new Set();S.cycFlash=null;S.cycTab="Reopened";nav("cycle",{cid:c.id,tab:"overview"});setTimeout(()=>{if(S.cycFlash===c.id){S.cycFlash=null;const t=document.querySelector("tr.is-flash");if(t)t.classList.remove("is-flash")}},700);snackbar({title:"Cycle reopened",text:`${c.name} reopened.`})}})}   /* reopened: land on the Reopened tab with the cycle first and briefly outlined in blue (S.cycFlash, 34-listing-v2.js) */
/* Notes reused from the editor so Overview says exactly what the person saw while creating the cycle:
   Repeats → fcRepeatInfo (13-focused-cycle-editor.js) · Rating System → the "What employees see" scale from rxRating (14-reviewee-reviewers.js). */
/* Repeats → "View Cycles" link under the value; it opens a centered dialog listing this cycle and the next four
   (5 in all), then "and so on". Dates come from the editor's own helpers (fcAddMonths / fcRange in 13-focused-cycle-editor.js). */
const csOrd=n=>n+(["th","st","nd","rd"][(n%100-20)%10]||["th","st","nd","rd"][n%100]||"th");
function csRuns(c,count){const n=(typeof FC_STEP==="object"&&FC_STEP[clRepeats(c)])||0,[s,e]=cycDates(c);if(!n||!s||!e)return[];
 return [...Array(count)].map((_,k)=>[fcAddMonths(s,n*k),fcAddMonths(e,n*k)])}
function csRepeatLink(c){return csRuns(c,2).length?`<button type="button" class="cs-link" onclick="csCyclesDlg('${c.id}')">View Cycles</button>`:""}
function csCyclesDlg(cid){const c=C(cid),runs=csRuns(c,5);if(!runs.length)return;const [,e]=cycDates(c),overlap=runs[1][0]<=e;
 /* same shell as the Cancel / Close cycle dialogs (cycleActionDialog, 36-confirm-dialog.css): header, body, right-aligned actions */
 const ex=$("#layer .mbg");if(ex)ex.remove();
 $("#layer").insertAdjacentHTML("beforeend",`<div class="mbg" onclick="if(event.target===this)closeModal()" onkeydown="if(event.key==='Escape')closeModal()"><div class="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="csDlgT" aria-describedby="csDlgD">
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary confirm-dialog__close" aria-label="Close" onclick="closeModal()"><span class="lb-icon-btn__icon lb-icon-btn__icon--close" aria-hidden="true"></span></button>
  <div class="confirm-dialog__header"><h2 class="confirm-dialog__title" id="csDlgT">Repeating cycles</h2><p class="confirm-dialog__description" id="csDlgD">${esc(c.name)} repeats ${esc(clRepeats(c).toLowerCase())} with the same setup.</p></div>
  <div class="confirm-dialog__body"><div class="cs-cycles${overlap?" is-overlap":""}"><ol>${runs.map((r,k)=>`<li><span>${csOrd(k+1)} cycle:</span> ${fcRange(...r)}</li>`).join("")}<li class="cs-cycles-more">and so on</li></ol>
  ${overlap?`<p class="cs-cycles-warn">Each cycle starts before the previous one ends, so they overlap.</p>`:""}</div></div>
  <div class="confirm-dialog__actions"><button type="button" class="lb-btn lb-btn--secondary" id="csDlgClose" onclick="closeModal()">Close</button></div></div></div>`);
 const b=document.getElementById("csDlgClose");if(b)b.focus()}
/* Rating scale, shared by Overview › Overall Rating and the New / Edit Review Cycle editor:
   one level per line, highest first: colored number badge (or gold stars) + level name. Plain list, no tags or banner. */
const CS_NO_RATING="No overall rating for this cycle. Reviewers only answer the questionnaire, and employees see the written feedback without a score.";
function csScale(key){
 if(key==="No rating")return `<div class="cs-scale"><span class="cs-scale-none">${CS_NO_RATING}</span></div>`;
 const star=key==="Stars",badge=i=>star?`<span class="cs-stars" aria-label="${i+1} of 5 stars">${[0,1,2,3,4].map(j=>`<span class="${j<=i?"on":""}" aria-hidden="true">${j<=i?"★":"☆"}</span>`).join("")}</span>`:`<span class="rating-badge n${i+1}">${i+1}</span>`;
 const lv=((star&&D.settings.starLevels)||D.settings.levels).map((l,i)=>[l,i]).reverse();
 return `<ul class="cs-scale">${lv.map(([l,i])=>`<li class="cs-lvl">${badge(i)}<span>${esc(l)}</span></li>`).join("")}</ul>`}
const csRatingKey=r=>r==="Stars"&&window.FEATURES&&FEATURES.stars?"Stars":/^(No rating|Written answers only)$/.test(r||"")?"No rating":"Numeric 1–5 with definitions";
/* editor › Overall Rating: same card, with the scale row in place of the blue "What employees see" banner */
rxRating=function(w){if(!RX_FMTS.some(f=>f.k===w.rating)||(w.rating==="Stars"&&!(window.FEATURES&&FEATURES.stars)))w.rating="Numeric 1–5 with definitions";
 return `<section class="section">${rxHd("Overall Rating","One overall rating format for everyone in this cycle, or no overall rating. Questionnaires can still ask their own questions.")}
  <div class="setting-list"><div class="setting">${fcQ("Rating format"+FC_REQ,{id:"rxFmtQ"})}
   ${fcSel({id:"rxFmt",value:w.rating,options:RX_FMTS.filter(o=>o.k!=="Stars"||(window.FEATURES&&FEATURES.stars)).map(o=>({v:o.k,t:RX_FMT_LBL[o.k]||o.n})),ph:"Select",pick:"rxFmtPick"})}
  </div></div><!--fc-rate-->
  ${w.rating==="No rating"?banner("info",`Employees see the written feedback only, without a score. The weightage fields in the reviewer table are disabled, since there's no overall rating to weigh.`,{cls:"rating-none"}):csScale(w.rating)}</section>`};
/* Rating format pick (same single-select dropdown as Review type / Repeats, 30-single-select.js) */
function rxFmtPick(v){if(v){W().rating=v;render()}}
/* a row is {k, v} (plain text, escaped here) or {k, html}; note = HTML shown under the value */
const csRow=(k,v,note)=>({k,v,note});
/* Overview › Rating Summary (17-cycle-detail-layout.js): the scale and how the cycle's ratings are spread across it, as one
   vertical bar chart (1 on the left … 5 on the right). Each column = one rating level: count above the bar, then underneath
   the score range it covers in the level's color (no badge box; stars first for the Stars format) + level name (that's the scale). Scores can be decimals (final / calibrated rating, else the average
   of the employee's submitted reviews, e.g. 3.7), so each level counts the scores from its whole number up to the next one:
   4.0 – 4.9 → 4 (rounded down, so nobody lands in a level they didn't fully reach); 5 is 5.0 only. Bars take their level's color (same as the range label under them), so no legend; hover / focus a bar for count and share (no bar, no tooltip);
   a screen-reader table carries the numbers. */
/* one employee's score in this cycle, unrounded (0 = not rated yet) */
function csPkScore(c,p){const fin=+(p.adj||p.rating||0);if(fin)return fin;if(typeof wzPvScore!=="function"||typeof cdRevs!=="function")return 0;
 const v=cdRevs(c,p).filter(rv=>rv.by&&CD_REV_DONE.has(rv.st)).map(rv=>{const sc=wzPvScore(p,rv.role==="Reviewee"?"self":rv.mgr?"mgr":"c",rv.by,rv.tpl);return sc?sc.r:0}).filter(r=>r>=1&&r<=5);
 return v.length?v.reduce((a,b)=>a+b,0)/v.length:0}
/* score range each level covers (scores shown to one decimal, rounded down to the level) */
const CS_LVL_RANGE=["1.0 – 1.9","2.0 – 2.9","3.0 – 3.9","4.0 – 4.9","5.0"];
/* each level's color (rating-badge text colors; 5 = its green fill): bars, range labels and the tooltip dot. Keep in sync with .rating-dist__bar.n* / .rating-dist__range.n* */
const CS_LVL_COLOR=["#B42318","#B54708","#175CD3","#0E7090","#039855"];
function csRatingDist(c,key){
 const star=key==="Stars",names=(star&&D.settings.starLevels)||D.settings.levels;
 const live=D.packets.filter(p=>p.cid===c.id&&p.exc!=="Removed"),rated=live.map(p=>Math.round(csPkScore(c,p)*10)/10).filter(r=>r>=1&&r<=5);
 const n=[0,0,0,0,0];rated.forEach(r=>n[Math.min(5,Math.floor(r))-1]++);
 const tot=rated.length,max=Math.max(...n,1),pending=live.length-tot,pct=v=>tot?Math.round(v/tot*100):0;
 const badge=i=>star?`<span class="cs-stars" aria-hidden="true">${[0,1,2,3,4].map(j=>`<span class="${j<=i?"on":""}">${j<=i?"★":"☆"}</span>`).join("")}</span>`:"";
 const unit=v=>`${v} review${v===1?"":"s"}`;
 /* count axis: a "nice" step (1, 2, 5, 10, 20…) giving ~4 gridlines; the top gridline = the tallest possible bar. Bars and gridlines are sized in % of the plot, so the chart can grow with its card */
 const raw=max/4,mag=Math.pow(10,Math.floor(Math.log10(Math.max(raw,1)))),step=[1,2,5,10].map(m=>m*mag).find(x=>x>=raw)||mag*10;
 const top=Math.max(4,Math.ceil(max/step)*step),hPc=v=>Math.round(v/top*1000)/10;   // % of the bar area (plot height minus the 24px count line)
 const grid=Array.from({length:Math.floor(top/step)+1},(_,k)=>k*step).map(v=>`<span class="rating-dist__grid${v?"":" rating-dist__grid--zero"}" style="--h:${hPc(v)}"><span class="rating-dist__tick">${v}</span></span>`).join("");
 /* tooltip sits on the bar itself; a level with no reviews has no bar, so no tooltip (its 0 is read from the screen-reader table) */
 const cols=n.map((v,i)=>`<div class="rating-dist__col">
   ${v?`<span class="rating-dist__count">${v}</span>`:""}${v?`<span class="rating-dist__bar n${i+1}" tabindex="0" role="button" onclick="cdRatingFilter(${i})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();cdRatingFilter(${i})}" style="--h:${hPc(v)}" aria-label="${esc(`${i+1} · ${names[i]} (${CS_LVL_RANGE[i]}): ${unit(v)}, ${pct(v)}%`)}" data-tip="${esc(`${unit(v)} (${pct(v)}%)`)}" data-tip-sub="${esc(`${names[i]} (${CS_LVL_RANGE[i]})`)}" data-tip-dot="${CS_LVL_COLOR[i]}"></span>`:""}</div>`).join("");
 const axis=n.map((v,i)=>`<li class="rating-dist__lvl">${badge(i)}<span class="rating-dist__range n${i+1}">${CS_LVL_RANGE[i]}</span><span class="rating-dist__name">${esc(names[i])}</span></li>`).join("");
 return `<figure class="rating-dist">
  <figcaption class="rating-dist__summary">${tot?`${unit(tot)} rated`:"No ratings yet. The chart fills in as reviews are submitted."}${pending&&tot?` · ${pending} not submitted yet`:""}</figcaption>
  <div class="rating-dist__plot"><div class="rating-dist__grids" aria-hidden="true">${grid}</div>${cols}</div>
  <ul class="rating-dist__axis" aria-hidden="true">${axis}</ul>
  <table class="sr-only"><caption>Ratings received, by level</caption><thead><tr><th scope="col">Rating</th><th scope="col">Reviews</th><th scope="col">Share</th></tr></thead>
   <tbody>${n.map((v,i)=>`<tr><th scope="row">${i+1} · ${esc(names[i])} (${CS_LVL_RANGE[i]})</th><td>${v}</td><td>${pct(v)}%</td></tr>`).join("")}</tbody></table>
 </figure>`}
/* Sections, their order and their rows follow the New / Edit Review Cycle editor (V.wizard in 14-reviewee-reviewers.js):
   Cycle Details (name · type · review schedule, or period + repeats · cycle reopening)
   · Participants (projects · who is reviewed · Self Review · reviewers · peer nomination · auto-assign)
   · Evaluation & Scoring (reviewer table · reviewee view reviews · reviewers view Self Review · editing submissions · rating format)
   · Review Guidance (additional notes · credentials). */
function csSections(c){const x=csRx(c),type=clType(c),rev=clReviewee(c),rep=clRepeats(c),per=clPeriod(c),gen=type==="General Review",proj=type==="Project Completion Review";
 const peerN=x.peerMax||3,peerTxt=(!x.peers?"Not allowed":x.peerMode==="any"?"Unlimited":`${peerN} peer${peerN===1?"":"s"}`)+(x.peers&&rxV2()?(x.peerAuto?" · Auto-approved":" · Needs approval"):"");
 const reopen=!x.reopen?"Not allowed":`${x.reopenWin==="any"?"Any time after the end date":`Up to ${x.reopenMonths} month${x.reopenMonths>1?"s":""} after the end date`}`;
 const visT=(L,v)=>(L.find(o=>o.v===v)||{}).t||v,K=rxKeys(x);
 const details=[csRow("Cycle name",c.name),csRow("Review type",type)];
 if(gen)details.push(csRow("Cycle period",per==="—"?c.period:per),csRow("Recurring cycles",rep==="—"?"":rep,csRepeatLink(c)),csRow("Reopen cycle",reopen));
 else details.push(csRow("Review schedule",clProbSched(c)));
 const people=[...(proj?[csRow("Projects",clProjects(c))]:[]),csRow("Who is reviewed",rev),csRow("Self Review",x.self?"Allowed":"Not allowed"),
  csRow("Reviewers",K.map(rxName).join(", "))];
 if(!proj)people.push(csRow("Peer nomination",peerTxt),{k:"Eligibility criteria",html:csAutoAssign(x,rev)||"Off"});
 const evals=csReviewerRows(c,x);
 if(x.self)evals.push(csRow("Reviewers view Self Review",visT(rxSelfVisOpts(),rxSelfVisVal({selfVis:x.selfVis||D.settings.selfVis}))));
 evals.push(csRow(rxResultsLbl(),visT(rxResultsOpts(),x.results||D.settings.results)));
 if(K.length)evals.push(csRow("Editing submissions",x.revEdit&&x.revEdit.on?"Allowed until the due date, or the cycle end date if there's no due date":"Not allowed"));
 const rk=csRatingKey(c.rating||(c.wz||{}).rating||"");   // just the scale (the format's name isn't repeated)
 evals.push({k:"Rating format",html:`<div class="cs-kv-note">${csScale(rk)}</div>`});   // the ratings chart lives in Overview › Rating Summary
 const guide=[{k:"Additional notes",html:cdDescBlock(c)},csRow("Credentials",x.creds?"Shown on the review":"Not included")];
 return [["Cycle Details",details],["Participants",people],["Evaluation & Scoring",evals],["Review Guidance",guide]]}
/* Evaluation & Scoring: everything set in the editor's reviewer table, per reviewer —
   Weightage (stacked bar + legend below) · Questionnaire (each questionnaire with a View eye → side drawer, reviewers using it below) · View Self Review · Visible to Reviewee (Anonymous in brackets) · Edits after submission. */
function csDueText(c,r){r={...r};rxDueMig(r);if(r.dueN===""||r.dueN==null)return"No due date";const n=+r.dueN,d=`${n} day${n===1?"":"s"}`;
 if(r.dueRef==="start"){const s=cycDates(c)[0];if(!s)return `Due ${d} after the start date`;const t=new Date(s+"T12:00:00");t.setDate(t.getDate()+n);return `Due ${d} after the start date (${isoMDY(t.toISOString().slice(0,10))})`}
 if(r.dueRef!=="end")return `Due ${d} after assignment`;const e=cycDates(c)[1];if(!e)return `Due ${d} before the end date`;
 const t=new Date(e+"T12:00:00");t.setDate(t.getDate()-n);return `Due ${d} before the end date (${isoMDY(t.toISOString().slice(0,10))})`}
/* donut ring: 232px, inner radius 60% of the outer (Figma 969:6068); slices = [{v,col,tip}], drawn clockwise from the top */
function csDonut(sl,label){const T=sl.reduce((a,o)=>a+o.v,0)||1,R=116,r=69.6,c=118;let a0=0;
 const pt=(rad,a)=>`${(c+rad*Math.sin(a)).toFixed(2)} ${(c-rad*Math.cos(a)).toFixed(2)}`;
 const arc=(s,e)=>{const big=e-s>Math.PI?1:0;return `M${pt(R,s)}A${R} ${R} 0 ${big} 1 ${pt(R,e)}L${pt(r,e)}A${r} ${r} 0 ${big} 0 ${pt(r,s)}Z`};
 const paths=sl.map(o=>{const s=a0,e=a0+o.v/T*2*Math.PI;a0=e;
  const d=e-s>=2*Math.PI-1e-6?arc(0,Math.PI)+arc(Math.PI,2*Math.PI):arc(s,e);
  return `<path class="weight-chart__slice" d="${d}" fill="${o.col}" data-tip="${esc(o.tip)}" data-tip-dot="${o.col}"></path>`}).join("");
 return `<svg class="weight-chart__donut" viewBox="0 0 236 236" role="img" aria-label="${esc(label)}">${paths}</svg>`}
function csReviewerRows(c,x){const K=rxKeys(x);if(!K.length)return[];
 const R=K.map(k=>({k,n:rxName(k),r:rxRow(x,k)})),others=R.filter(o=>o.k!=="Self"),list=a=>a.length?esc(a.join(", ")):CS_EMPTY;
 /* Weightage (Figma 969:6067): donut on the left (a slice per reviewer, clockwise from 12 o'clock, 4px white gaps; hover a slice for its tooltip),
    legend on the right (16px swatch · reviewer · %). Under 100% the rest shows as a gray slice. */
 const CS_SERIES=["#47B2B0","#477DB2","#CCA252","#7759B2","#B26059","#CCD4E0"];
 const W=R.map(({n,r},i)=>({n,w:Math.max(0,Math.min(100,+r.w||0)),col:CS_SERIES[i%CS_SERIES.length]})),tot=W.reduce((a,o)=>a+o.w,0);
 const weight=`<div class="weight-chart">${csDonut(W.filter(o=>o.w>0).map(o=>({v:o.w,col:o.col,tip:`${o.n}: ${o.w}%`})).concat(tot<100?[{v:100-tot,col:"#F2F4F7",tip:`Unassigned: ${100-tot}%`}]:[]),`Weightage: ${W.map(o=>`${o.n} ${o.w}%`).join(", ")}, total ${tot}%`)}
  <ul class="weight-chart__legend">${W.map(o=>`<li class="weight-chart__item"><span class="weight-chart__swatch" style="background:${o.col}" aria-hidden="true"></span><span class="weight-chart__name">${esc(o.n)}</span><span class="weight-chart__value">${o.w}%</span></li>`).join("")}</ul></div>`;
 /* Questionnaire: each questionnaire once (eye opens it in the side drawer), the reviewers using it underneath */
 const tpls=[];R.forEach(({n,r})=>{const id=r.tpl||"";let g=tpls.find(g=>g.id===id);if(!g)tpls.push(g={id,t:T(id),who:[]});g.who.push(n)});
 const qs=`<div class="cs-qs">${tpls.map(g=>`<div><div class="cs-q-n">${g.t?`<span class="cs-q-n__name" onclick="previewTpl('${g.t.id}')">${esc(g.t.name)}</span><span class="hint cs-q-tip"><button type="button" class="cs-rv-eye" aria-label="View questionnaire ${esc(g.t.name)}" onclick="previewTpl('${g.t.id}')">${ic("eye")}</button><span class="hint__box" role="tooltip">View Questionnaire</span></span>`:"No questionnaire"}</div><div class="cs-q-who">${esc(g.who.join(", "))}</div></div>`).join("")}</div>`;
 const rows=[{k:"Weightage (%)",html:weight},{k:"Questionnaire",html:qs}];
 if(others.length){
  if(x.self)rows.push({k:"View Self Review",tip:"Reviewers can view the reviewee's Self Review",html:list(others.filter(o=>o.r.seeSelf).map(o=>o.n))});
  if(rxV2())rows.push({k:"Anonymous",tip:"The reviewee sees these reviews without the reviewer's name",html:list(others.filter(o=>o.r.anon).map(o=>o.n))});
  else rows.push({k:"Visible to Reviewee",tip:"The reviewee can view this reviewer's review",html:list(others.filter(o=>o.r.revSees).map(o=>o.n+(o.r.anon?" (Anonymous)":"")))});}
 return rows}
/* key info icon: outline 16px info circle (tertiary) beside the key, 4px gap; hover/focus shows the same tooltip as the
   matching reviewer-table column header (shared data-tip tooltip) */
/* label info icon: Phosphor info (fill), 16×16, tertiary */
const CS_INFO=t=>`<span class="cs-kv-info" tabindex="0" role="img" aria-label="${esc(t)}" data-tip="${esc(t)}"><svg class="ph" width="16" height="16" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M10.0007 0.833984C4.93804 0.833984 0.833984 4.93804 0.833984 10.0007C0.833984 15.0633 4.93804 19.1673 10.0007 19.1673C15.0633 19.1673 19.1673 15.0633 19.1673 10.0007C19.1673 4.93804 15.0633 0.833984 10.0007 0.833984ZM10.0007 5.83398C9.54041 5.83398 9.16732 6.20708 9.16732 6.66732C9.16732 7.12755 9.54041 7.50065 10.0007 7.50065H10.009C10.4692 7.50065 10.8423 7.12755 10.8423 6.66732C10.8423 6.20708 10.4692 5.83398 10.009 5.83398H10.0007ZM10.834 10.0007C10.834 9.54041 10.4609 9.16732 10.0007 9.16732C9.54041 9.16732 9.16732 9.54041 9.16732 10.0007V13.334C9.16732 13.7942 9.54041 14.1673 10.0007 14.1673C10.4609 14.1673 10.834 13.7942 10.834 13.334V10.0007Z" fill-rule="evenodd" clip-rule="evenodd"/></svg></span>`;
/* anything not configured shows an em dash */
const CS_EMPTY=`<span class="cs-empty" aria-label="Not set">—</span>`;
/* Auto Assign: "—" when off; otherwise who's added — all of the reviewed role, or each category with its values, one per line — then exclusions */
function csAutoAssign(x,rev){const a=x.auto;if(!a||!a.on)return"";const role=rev==="—"?"employees":rev.toLowerCase()+"s";
 const groups=a.mode==="groups"?(a.groups||[]).filter(g=>g.by&&g.vals&&g.vals.length):[];
 const ex=(a.excl||[]).map(id=>(E(id)||{}).name).filter(Boolean);
 const line=(k,v)=>`<div class="cs-aa"><span class="cs-aa-k">${esc(k)}:</span> <span>${esc(v)}</span></div>`;
 return `<div class="cs-aa-list">${a.mode==="groups"?(groups.length?groups.map(g=>line((AA_CAT[g.by]||{one:g.by}).one,g.vals.join(", "))).join("")+(groups.length>1?line("Match",a.join==="or"?"Any criteria (OR)":"All criteria (AND)"):""):CS_EMPTY):`<div>All ${esc(role)}</div>`}
  ${ex.length?line("Excluded",ex.join(", ")):""}</div>`}
/* Bento layout: two independent columns with a 16px gap both ways, so cards never leave holes whatever their height.
   The four sections alternate left/right in editor order (Cycle Details | Participants, Evaluation & Scoring | Review Guidance).
   Edit buttons open the editor at that section.
   With lead (Overview › Rating Summary, a ready-made card of the same width) the columns are:
   left = Rating Summary · Cycle Details · Participants; right = Evaluation & Scoring (next to Rating Summary) · Review Guidance.
   One column on narrow screens (--o): Rating Summary, Evaluation & Scoring, Cycle Details, Participants, Review Guidance. */
const CS_LEAD_COLS=[[0,1],[2,3]],CS_LEAD_ORD=[1,2,0,3];   // section indexes (0 Cycle Details, 1 Participants, 2 Evaluation & Scoring, 3 Review Guidance) per column, top to bottom · narrow order per section
/* Edit icon: Untitled UI edit-02, 20px (Figma "Exploration – Lumber Web App" 797:34489); stroke follows the button's text color */
const CS_EDIT_ICO='<svg class="ph cs-edit-i" width="2" height="20" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true"><path transform="scale(12.8)" d="M15.0007 8.33424L11.6673 5.0009M2.08398 17.9176L4.90429 17.6042C5.24887 17.5659 5.42115 17.5468 5.58219 17.4946C5.72506 17.4484 5.86102 17.383 5.98639 17.3004C6.1277 17.2072 6.25027 17.0846 6.49542 16.8395L17.5007 5.83424C18.4211 4.91376 18.4211 3.42138 17.5007 2.5009C16.5802 1.58043 15.0878 1.58043 14.1673 2.5009L3.16209 13.5061C2.91694 13.7513 2.79436 13.8739 2.70118 14.0152C2.61851 14.1405 2.55316 14.2765 2.50691 14.4194C2.45478 14.5804 2.43564 14.7527 2.39735 15.0973L2.08398 17.9176Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
cycSettings=function(c,ps,lead){
 const ro=cycLocked(c),cols=[[],[]];
 csSections(c).forEach(([title,rows],i)=>{
  const col=lead?CS_LEAD_COLS.findIndex(x=>x.includes(i)):i%2;cols[col][lead?CS_LEAD_COLS[col].indexOf(i):cols[col].length]=(`<section class="card cs-card" style="--o:${lead?CS_LEAD_ORD[i]:i}"><div class="hd"><h3>${title}</h3>${ro?"":`<button type="button" class="cs-edit" aria-label="Edit ${title.toLowerCase()}" data-tip="Edit" onclick="cycEdit('${c.id}',${i})">${CS_EDIT_ICO}</button>`}</div>
  <div class="cs-kv-list">${rows.length?rows.map(r=>`<div class="cs-kv"><div class="cs-kv-k">${esc(r.k)}${r.tip?CS_INFO(r.tip):""}</div><div class="cs-kv-v">${r.html!==undefined?(r.html||CS_EMPTY):(r.v==null||r.v===""||r.v==="—"?CS_EMPTY:esc(r.v))}${r.note?`<div class="cs-kv-note">${r.note}</div>`:""}</div></div>`).join("")
   :`<div class="cs-kv"><div class="cs-kv-k">${esc(title)}</div><div class="cs-kv-v">${CS_EMPTY}</div></div>`}</div></section>`)});
 if(lead)cols[0].unshift(lead);
 return `<div class="cs-bento">${cols.map(x=>`<div class="cs-col">${x.join("")}</div>`).join("")}</div>`};
render();
