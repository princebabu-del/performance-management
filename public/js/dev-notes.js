/* ================= Dev notes: button in the bottom bar (next to Scenarios) + dropdown =================
   Behaviour notes for developers, written per screen. The panel shows only the notes for the screen that's open now.
   Shortcut: ⌘/Ctrl + . toggles it; Esc closes it.
   To add a note: push [title, text] into the screen's list in NOTES below. Plain text only (it's escaped).
   Screen detection lives in devPage(): S.view (+ S.tab / S.cycTab / S.role). */
(function(){
/* ---- notes: [title, text] ---- */
const NOTES={
 tasks:{label:"Overview / My Tasks",items:[
  ["What it lists","Only tasks assigned to the signed-in user: reviews to write, peer nominations to approve, results to acknowledge. Not company-wide."],
  ["Task kinds","Grouped by kind (Self Review, manager review, peer review, nomination approval). Each row has avatar, name, cycle, due date and progress."],
  ["Overdue","A task is overdue the day after its due date. Overdue rows show the filled overdue icon and sort to the top."],
  ["Tab badge","The My Tasks tab count is the number of open tasks. It drops as soon as a review is submitted."],
  ["Click a row","Opens the review form for that person (full-page editor), not a modal. Save as Draft keeps the task open."],
  ["Empty","No open tasks: friendly empty state, no table."]
 ]},
 cycles:{label:"Review Cycles",items:[
  ["Status tabs","Active · Scheduled · Drafts · Archive, each with a count badge. The count is all cycles in that status, ignoring search and filters. Paused cycles live under Active with a Paused pill."],
  ["Pagination","Footer only when the active tab has more than 25 cycles. Default 25 per page, options 25 / 50 / 100."],
  ["Recurring cycles","A recurring cycle is a series of separate cycles of the same kind, not one cycle that resets. Each occurrence is its own row, with its own participants, results and status."],
  ["When the next cycle is created","The next cycle is created only when its creation date is within 6 months of the cycle's start date. Do not pre-create the whole series. Run this as a scheduled job and make it safe to re-run (no duplicates)."],
  ["Repeats column","Shows No repeat, Every month, Every 3 months, Every 6 months or Every year. On the final cycle of a series (Up to N reached) mark it as the last cycle. Unlimited series never show it. The column is hidden by default and added from Columns."],
  ["Columns menu and Reset","Each person's column choices (which columns are on, and their order) are saved per user and kept across refreshes. The Drafts tab keeps its own choices, separate from the other tabs. The first column (name) is pinned: no drag handle, no checkbox. Reset sits at the bottom of the menu and is enabled only when the choices differ from the default (a column turned on or off, or the order changed). Clicking Reset deletes the saved choices for this whole list (Review Cycles, including the Drafts tab's), so the default columns and order come back, and the menu stays open. Review Forms has its own saved choices and its own Reset; resetting one list never touches the other."],
  ["Editing a series","The repeat setting can't be edited once the second cycle starts. Show it read-only with the reason."],
  ["Row click","Draft opens the New Review Cycle editor. Every other status opens Review Details."],
  ["Row actions (kebab)","Active: Send reminders, Extend a phase (General Review only; hidden behind the Extend a phase feature switch, off), Edit. Scheduled: Edit, Cancel cycle. Draft: Delete (moves to Archive). Review cycles can't be duplicated; duplicating is only available for review forms."],
  ["Bulk actions","Selecting rows swaps the toolbar for bulk actions. Only actions valid for every selected status are enabled."],
  ["Search + filters","Search matches cycle name. Filters: Status, Pattern, Cycle type, Repeats, Audience. Filter and search combine with AND."],
  ["Needs attention","Cycles with problems (missing reviewers, unapproved nominations, overdue phases) show an attention item with a tooltip saying why."],
  ["Payroll admin","Same table, view only: no kebab, no Add button, no bulk selection."]
 ]},
 forms:{label:"Review Forms",items:[
  ["Status tabs","Active · Favorites · Drafts · Archive (a new company also sees Starter). Count badge per tab."],
  ["Pagination","Footer only above 25 forms, same rules as Review Cycles."],
  ["Naming","V2 calls them Review Forms; V1 still says Questionnaires. Same data, same endpoints."],
  ["Publishing","A Draft can't be assigned to a cycle. Only Active forms appear in the cycle's form picker."],
  ["Used in cycles","The 'used' count is the number of cycles using the form. A form in use by an Active cycle can be edited, but the cycle keeps the version it started with."],
  ["Versions","Every publish creates a new version. Version History exists only for published forms."],
  ["Favorites","Star toggles favorite per user, not per company."],
  ["Archive","Archiving is blocked for forms used by an Active or Scheduled cycle. Show which cycles block it."],
  ["Languages","A form has English and optionally Spanish. Spanish name, description and every question must be filled before Spanish is considered complete."],
  ["Starters","Starter forms are copies. Picking one creates a new Draft; the starter itself is never edited. Behind a feature flag."]
 ]},
 wizard:{label:"New Review Cycle",items:[
  ["Autosave","Nothing is saved until the user clicks Save as Draft or Create. Leaving with edits asks Discard / Save."],
  ["Cycle types","General Review (default) or Project Completion Review (behind a flag). Project cycles have no cycle period and can't be extended."],
  ["Cycle period","Start date and end date. End can't be before start. Dates in the past are allowed only for a Draft."],
  ["Recurring cycles","Repeats: Every month, 3 months, 6 months, every year. Then Up to N occurrences (1–24, includes this cycle) or Unlimited. The note under the field lists the next cycles, up to 5, then 'and so on'."],
  ["Recurring: creation rule","Only the next cycle is created, and only when its creation date is within 6 months of the cycle's start date. The preview list is a projection, not created records."],
  ["Month-end dates","Dec 31 repeats to Jan 31 then Feb 28/29: a month-end start stays on the month end."],
  ["Overlap warning","If a repeated cycle overlaps another, show the yellow warning banner and ask the user to confirm before saving."],
  ["Eligibility criteria","Replaces 'Auto-assign cycle'. Criteria (crew, trade, job site, employee type...) combine with AND within a category, OR between values. Count of matched employees updates live."],
  ["Reviewers","Self Review is a reviewer option. Weightage across reviewer types must add up to 100%, error if not. Peers: Specific count (1–50) or Unlimited; nominations Needs approval or Auto-approved."],
  ["Peer nomination","Shown above/with Eligibility only when Peer is on. Nomination deadline must be before the peer review phase starts."],
  ["Phases","Self, Manager, Share results. Each phase has start and due date, in order, no overlap. Due Date is optional."],
  ["Reopen cycle","Optional under Additional Options. Up to N months after end date, or Anytime. Who can reopen is a company setting, not set here."],
  ["Rating","Rating format comes from the company Rating Scale in Settings unless the cycle overrides it. Stars is hidden behind a flag."],
  ["Create vs Draft","Create validates everything and moves the cycle to Scheduled (start in the future) or Active (start today or earlier). Save as Draft needs only a name."],
  ["Review form picker","Only Active forms. One form per reviewer type per audience."],
  ["Editing a live cycle","Save opens 'Save changes to active cycle?'. One-time cycle: 'Saving these changes will update the current cycle.' Recurring cycle with upcoming cycles: '...the current cycle and all upcoming scheduled cycles.' Both add: 'Changes to review forms will also reopen submitted reviews for resubmission.'"],
  ["Apply to recurring cycles","The radio group 'Apply these changes to: Only this cycle / This cycle and all upcoming recurring cycles' shows only for a recurring cycle that still has upcoming cycles. One-time cycles save straight to the current cycle, no radio group."],
  ["Rated cycle, form without a rated question","Blocks saving and creating. Dialog 'Review forms need a rating question' lists the forms; the only button is Keep Editing (secondary). Every form needs at least one question that counts toward the overall rating."],
  ["Additional Notes","Optional, 500 characters max, plain text."]
 ]},
 cycle:{label:"Review Details",items:[
  ["Tabs","Overview and Participants. Participants badge = employees in the cycle, removed ones not counted. Outlier check and Audit Log are behind flags."],
  ["Cycle Summary","Name, type, period, audience, Recurring cycles, Reopen cycle. Recurring row links to the series and says whether this is the last cycle."],
  ["Caution card","Appears under Cycle Summary when something blocks progress (unapproved peers, missing managers). Each item links to the fix."],
  ["Sticky name bar","The cycle name bar sticks to the top on scroll. Breadcrumb goes back to Review Cycles with the previous tab and filters kept."],
  ["Progress","Completion is submitted reviews divided by required reviews, per reviewer type. Removed participants are excluded from both."],
  ["Participants table","Filters: status, crew, manager, reviewer type. Pagination footer above 25 rows. Sort by name by default."],
  ["Remove participant","Removing keeps submitted reviews in the audit trail but excludes the person from progress. Needs a reason."],
  ["Add participants late","Allowed while the cycle is Active. New people start in the current phase, with a short due date."],
  ["Reminders","Send reminders goes only to people with outstanding reviews. Show who will get it and let the admin confirm."],
  ["Extend a phase","General Review cycles only. New date must be after today and can't overlap the next phase."],
  ["Reopen","Possible only if company setting allows it, the role may reopen, and today is inside the reopen window."],
  ["Results visibility","Results are shared only in the Share results phase, or after cycle close, per the company setting."],
  ["Payroll admin","Sees status and final results, never individual written comments."]
 ]},
 builder:{label:"Review Form editor",items:[
  ["Modes","Edit and Preview in the header. Preview is read-only and shows exactly what the reviewer sees. Switching with edits asks Discard & Preview or Save."],
  ["Structure","A form has modules; each module has questions. Standard modules (e.g. Overall rating, Signature) can be added once only."],
  ["Question types","Short text, long text, rating, multiple choice, checkbox, yes/no, e-signature. Rating uses the company Rating Scale."],
  ["Required","Required questions block Submit for the reviewer, not Save as Draft."],
  ["E-signature","Typed or drawn. Upload (PNG/JPG, 2 MB max) is behind a flag. Stored as an image with timestamp and user."],
  ["Languages","EN / ES switch in the language bar. Translate with AI fills missing Spanish only, never overwrites existing Spanish text. Show a count of untranslated questions."],
  ["Reorder","Drag modules and questions; keyboard alternative via the move menu."],
  ["Version History","Only for published forms. Header clock button opens a 480px side panel with versions newest first; header buttons slide away. Selecting a version shows it read-only. No restore yet."],
  ["Publishing","Save publishes a new version if the form is Active. Cycles already running keep their version."],
  ["Validation","Form needs a name, at least one module and one question to be published. Draft needs only a name."],
  ["Layout option","Cards vs Sheet is a prototype toggle only. Build Cards."]
 ]},
 write:{label:"Writing a review",items:[
  ["Who sees it","The reviewer only. Save as Draft is visible only to them until Submit."],
  ["Save","Keeps answers, does not validate required questions. The task stays open and shows Draft."],
  ["Submit","Validates required questions and the signature. After Submit the review is read-only. Only an admin can reopen it, inside the reopen window."],
  ["Self Review","Shown in Review Details on the right. Three states: not submitted, submitted but hidden (opens after the reviewer submits), submitted and visible. Respect the cycle's visibility setting."],
  ["Reviewee at a glance","Hours, job sites, last cycle rating, certifications. Data is read-only from Lumber, never editable here."],
  ["Autosave","Prototype has none. Dev: autosave answers every few seconds and on blur, with a Saved indicator."],
  ["Rating","Overall rating appears once submitted. Calculated as the weighted average of reviewer ratings, rounded per the rating scale."],
  ["Due date","Past due does not lock the form; it only marks the task overdue."]
 ]},
 users:{label:"Employees / Resources",items:[
  ["Source of truth","Employees, crews, job sites, trades and certifications come from Lumber. Performance reads them; it does not create or edit them."],
  ["Employee profile","Opens as a side panel with a Performance tab: metric cards, past ratings, goals. Panel reopens on the same employee after refresh."],
  ["Manager mapping","A reviewee's manager comes from the crew's foreman, or from an HR mapping. Multiple managers are allowed."],
  ["Certifications","Expired, Expiring (within the configured window, default 90 days), All valid."],
  ["Pagination","Footer only above 25 employees."]
 ]},
 settings:{label:"Settings > HR (Performance)",items:[
  ["Where it lives","Performance settings are part of Settings > HR, after Document Management. There is no separate Performance tab. The side nav stays pinned below the top bar while the page scrolls."],
  ["Performance Rating Scale","Level names for 1–5 (and Stars when that format is on). Changing a name does not rewrite past ratings; closed cycles keep the scale they ran with."],
  ["Performance Cycle Reopening","Roles that can reopen a closed cycle. Admin and HR Admin are always included and can't be removed. A cycle can only be reopened by these roles, inside the cycle's reopen window."],
  ["Employee Communication","Performance messages (Review to Complete, Self Review Ready, Reminder, Results Ready) sit in the Messaging list under a PERFORMANCE subheader, after Learning. Each opens to an Email Message and an SMS toggle (both on by default); a channel's message fields show only while its toggle is on. English and Spanish."],
  ["Set per cycle, not here","Self Review visibility, Results visibility, anonymous feedback and Peer nomination are set in each cycle (New Review Cycle > Reviewers and Review Details > Settings)."],
  ["Changes apply","New cycles only. Running cycles keep the values they started with."]
 ]},
 worker:{label:"Worker app",items:[
  ["Platform","Phone-first. Tabs: To do and For me. EN / ES switch is shared and remembered per user."],
  ["To do","Reviews to write and Nominate peers tasks. Rows show a circle check once done."],
  ["Due soon","The due date shows as a badge: gray \"Due MM/DD/YYYY\". A review that is not done and due within 3 days (today, tomorrow, day after) gets a yellow badge with the same text. After the due date the badge is red: \"Overdue MM/DD/YYYY\". Completed rows show plain \"Completed MM/DD/YYYY\" text, no badge."],
  ["Select a language sheet","Bottom sheet that asks which language to use for a review. It opens only for a form whose template has both English and Spanish set, and only while the review is not completed. Forms with one language, completed reviews and Nominate peers open straight away. The sheet's own text (heading, button) follows the app language from the worker's Settings page, not the option being tapped. The chosen option applies to the review only after Start Review."],
  ["Nominate peers","Worker picks up to the cycle's peer limit (3 if the cycle sets none). Picks go to HR for approval, then show as pending peers on the review. Add / Remove are icon buttons."],
  ["For me","Reviews received, shown only when results are shared. Rating uses the shared score badge."],
  ["Save","Next to Submit on every review. Draft survives app close and device change."],
  ["No voice answers","Typed answers only. No mic input."],
  ["Offline","Not handled in the prototype. Dev: queue drafts and submit when back online."]
 ]},
 checkin:{label:"Check-in",items:[
  ["Purpose","Short, informal check-in between a manager and a worker, outside of review cycles."],
  ["Visibility","Visible to the manager and the worker only, not to HR admin unless escalated."]
 ]}
};

/* which screen is open now → key of NOTES */
function devPage(){
 /* S is a top-level let in app.js (not a window property), so read it directly */
 const st=typeof S!=="undefined"?S:null,v=(st&&st.view)||"home",role=(st&&st.role)||"admin";
 if(role==="worker")return "worker";
 if(v==="home")return "tasks";
 if(v==="cycles")return "cycles";
 if(v==="templates")return "forms";
 if(v==="wizard")return "wizard";
 if(v==="cycle")return "cycle";
 if(v==="builder")return "builder";
 if(v==="write")return "write";
 if(v==="users"||v==="crews"||v==="crew")return "users";
 if(v==="settings")return "settings";
 if(v==="checkin")return "checkin";
 return null;
}

const isMac=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent);
const KEY=(isMac?"⌘":"Ctrl")+" .";
let open=false;
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

let bar=document.getElementById("protoBar");
if(!bar){bar=document.createElement("div");bar.className="proto-bar";bar.id="protoBar";bar.setAttribute("role","toolbar");bar.setAttribute("aria-label","Prototype tools");document.body.appendChild(bar)}
const root=document.createElement("div");
root.className="proto-bar__item devnotes";
root.innerHTML=`<aside class="devnotes__panel proto-dd settings-panel" id="devnotesPanel" role="dialog" aria-modal="false" aria-labelledby="devnotesTitle" hidden></aside>
<button type="button" class="proto-bar__btn devnotes__fab" id="devnotesFab" aria-haspopup="dialog" aria-expanded="false" aria-controls="devnotesPanel" title="Notes for developers (${KEY})">
 <svg viewBox="0 0 256 256" aria-hidden="true"><path d="M69.12,94.15,28.5,128l40.62,33.85a8,8,0,1,1-10.24,12.29l-48-40a8,8,0,0,1,0-12.29l48-40a8,8,0,0,1,10.24,12.3Zm176,27.7-48-40a8,8,0,1,0-10.24,12.3L227.5,128l-40.62,33.85a8,8,0,1,0,10.24,12.29l48-40a8,8,0,0,0,0-12.29ZM162.73,32.48a8,8,0,0,0-10.25,4.79l-64,176a8,8,0,0,0,4.79,10.26A8.14,8.14,0,0,0,96,224a8,8,0,0,0,7.52-5.27l64-176A8,8,0,0,0,162.73,32.48Z"/></svg>
 <span class="proto-bar__label">Dev notes</span>
</button>`;
bar.appendChild(root);
const fab=root.querySelector("#devnotesFab"),panel=root.querySelector("#devnotesPanel");

let _shown="";
function list(items,from){
 return `<ol class="devnotes__list" start="${from}">${items.map(([t,d])=>`<li class="devnotes__note"><div class="devnotes__note-title">${esc(t)}</div><p class="devnotes__note-text">${esc(d)}</p></li>`).join("")}</ol>`;
}
function draw(){
 const k=devPage(),pg=k&&NOTES[k];_shown=String(k);
 panel.innerHTML=`<header class="settings-panel__header"><div class="side-drawer__heading"><h2 class="settings-panel__title" id="devnotesTitle">Dev notes</h2><div class="side-drawer__hint">Toggle with <kbd>${KEY}</kbd></div></div>
  <button type="button" class="lb-icon-btn lb-icon-btn--tertiary lb-icon-btn--sm" aria-label="Close dev notes" data-tip="Close" data-act="close"><span class="lb-icon-btn__icon icon-mask" style="--lb-icon:url(/assets/x-close-header-20.svg)" aria-hidden="true"></span></button></header>
 <div class="devnotes__body side-drawer__body">
  ${pg?`<section><h3 class="devnotes__section-title">This page <span class="devnotes__chip">${esc(pg.label)}</span></h3>${list(pg.items,1)}</section>`:`<section><p class="devnotes__empty">No dev notes for this screen yet.</p></section>`}
 </div>`;
}
function setOpen(v,focusFab){
 open=v;panel.hidden=!v;fab.setAttribute("aria-expanded",String(v));
 if(v){const sp=document.querySelector("#scnPanel");if(sp&&!sp.hidden)document.querySelector("#scnFab").click();draw();const b=panel.querySelector(".devnotes__body");if(b)b.scrollTop=0}
 else if(focusFab)fab.focus();
}
fab.addEventListener("click",e=>{e.stopPropagation();setOpen(!open)});
panel.addEventListener("click",e=>{e.stopPropagation();if(e.target.closest("[data-act=close]"))setOpen(false,true)});
document.addEventListener("click",e=>{if(open&&!root.contains(e.target))setOpen(false)});
document.addEventListener("keydown",e=>{
 if((e.metaKey||e.ctrlKey)&&!e.altKey&&(e.key==="."||e.code==="Period")){e.preventDefault();setOpen(!open,open);return}
 if(e.key==="Escape"&&open){e.stopImmediatePropagation();setOpen(false,true)}
},true);
/* the Scenarios menu and this one don't stay open together */
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("#scnFab")&&open)setOpen(false)},true);

/* keep the notes in step with the screen while the panel is open */
if(typeof window.render==="function"){const _r=window.render;window.render=function(){const r=_r.apply(this,arguments);if(open)draw();return r}}
/* navigation can bypass render() (e.g. opening Edit on a cycle), so also re-check the screen while the panel is open */
const _dp=()=>String(devPage());
setInterval(()=>{if(open&&_dp()!==_shown)draw()},300);
})();
