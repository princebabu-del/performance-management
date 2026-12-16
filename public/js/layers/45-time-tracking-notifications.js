/* ===== Settings > Time Tracking > Notification Configuration. One accordion, one row per area. Each notification has an in-app toggle (first) and, when it is on,
   Email and SMS toggles under it. Time Off and Performance have rows; the other areas are the existing time tracking ones and stay unchanged.
   Performance sits second to last (before Document). Draft lives in S.ncDraft; Save copies it to D.settings.notif, Cancel drops it. Styles: src/styles/44-notification-config.css ===== */
function ncGroups(){return [
 {id:"probation",t:"Probation Period",d:"Notifications for probation milestones."},
 {id:"geofence",t:"Geofence Violation and Location",d:"Notifications related to Geofence"},
 {id:"timesheet",t:"Timesheet Lifecycle",d:"Notifications related to Timesheet"},
 {id:"timeoff",t:"Time Off",d:"Notifications related to Time Off",items:[
  ["toRequested","Time Off Requested","Triggered when a worker submits a new time off request, including the requested dates and leave type. Allows managers to review and respond quickly to avoid scheduling gaps.",1,[1,0]],
  ["toApproved","Time Off Request Approved","Sent to the worker once a manager approves their time off request. Confirms the leave is officially recorded so the worker can make personal plans with confidence.",1,[0,0]],
  ["toRejected","Time Off Request Rejected","Notifies the worker that their time off request has been declined, giving them the opportunity to discuss alternative dates or arrangements with their manager.",1,[0,0]],
  ["toAuto","Time Off Auto-Approved","Fired when a time off request is both created and immediately approved through an automated rule — such as a pre-approved leave type or self-approval policy. Confirms the leave without requiring manual intervention.",1,[0,0]],
  ["toCancelled","Time Off Request Cancelled","Sent when a previously approved or pending time off request is cancelled, either by the worker or an administrator. Updates all relevant parties so schedules can be adjusted accordingly.",1,[0,0]],
  ["toCreated","Time Off Request Created","A lightweight notification fired the moment a time off request is created in the system, before any approval action is taken. Useful for teams that want immediate awareness of incoming requests.",0,[0,0]]]},
 {id:"overtime",t:"Overtime and Break",d:"Notifications for overtime and admin-controlled rest or meal breaks."},
 {id:"forms",t:"Forms",d:"Notifications related to forms."},
 {id:"safety",t:"Safety / incident",d:"Notifications for safety or incident reports, such as injury reports."},
 {id:"messaging",t:"Messaging",d:"Notifications for new messages."},
 {id:"task",t:"Task Assignment",d:"Notifications when workers are assigned or unassigned from scheduler tasks."},
 {id:"onboarding",t:"Onboarding documents",d:"Notifications when onboarding documents are nearing or past expiration."},
 {id:"performance",t:"Performance",d:"Notifications for review cycles, reviews and results.",items:[
  ["pfCycleStarted","Review Cycle Started","Sent to every reviewee and reviewer when a review cycle starts, with the cycle name and due date. Scheduled cycles notify on their start date.",1,[1,1]],
  ["pfReviewAssigned","Review Assigned","Sent to a reviewer when a review is assigned to them, including when an admin adds them to a reviewee later. Lets them open the review and start right away.",1,[1,1]],
  ["pfSelfReady","Self Review Ready","Sent to an employee when their Self Review opens. Includes the due date and the link to the form.",1,[1,1]],
  ["pfNomRequest","Peer Nomination Requested","Sent to a reviewee when they are asked to nominate peers who will review them. Includes the number of peers to pick and the deadline.",1,[0,0]],
  ["pfNomApproval","Peer Nomination Needs Approval","Sent to the admin or reporting manager when a reviewee nominates a peer and the nomination is waiting for approval.",1,[0,0]],
  ["pfNomDecision","Peer Nomination Approved or Rejected","Sent to the reviewee when a nominated peer is approved or rejected, so they can pick a replacement if needed.",1,[0,0]],
  ["pfReminder","Review Due Reminder","Sent before the due date to anyone with an open review. Also sent when an admin or manager sends a reminder from the cycle. A reviewer can be reminded once every 10 days.",1,[1,1]],
  ["pfOverdue","Review Overdue","Sent to the reviewer and their manager when a review passes its due date without being submitted, so it can be followed up.",1,[1,0]],
  ["pfSubmitted","Review Submitted","Sent to the admin or reporting manager when a reviewer submits a review, including Self Reviews. Useful when reviews need to be checked as they come in.",0,[0,0]],
  ["pfReopened","Review Reopened","Sent to the reviewer when a submitted review is reopened for changes, with the reason. They are notified again when it is closed.",1,[1,0]],
  ["pfExtended","Cycle Due Date Extended","Sent to everyone in the cycle when an admin extends a phase, with the new end date.",1,[0,0]],
  ["pfResults","Results Ready","Sent to an employee when their review results are shared. Asks them to confirm they received them.",1,[1,1]]]},
 {id:"document",t:"Document",d:"Notifications related to documents."}]}
function ncDefaults(){const o={};ncGroups().forEach(g=>(g.items||[]).forEach(i=>{o[i[0]]={app:!!i[3],email:!!i[4][0],sms:!!i[4][1]}}));return o}
function ncSaved(){const s=D.settings;if(!s.notif)s.notif=ncDefaults();return s.notif}
function ncDraft(){if(!S.ncDraft)S.ncDraft=JSON.parse(JSON.stringify(ncSaved()));return S.ncDraft}
function ncDirty(){return S.ncDraft&&JSON.stringify(S.ncDraft)!==JSON.stringify(ncSaved())}
function ncSet(k,ch,v){ncDraft()[k][ch]=v;render()}
function ncOpen(id){S.ncOpen=S.ncOpen===id?null:id;render()}
function ncSave(){D.settings.notif=JSON.parse(JSON.stringify(ncDraft()));S.ncDraft=null;render();toast("Notification settings saved.")}
function ncCancel(){S.ncDraft=null;render()}
function ncToggle(on,call,label,extra){return `<button type="button" class="toggle${on?" is-on":""}" role="switch" aria-checked="${on}" aria-label="${esc(label)}" onclick="${call}">${extra||""}<span class="toggle__thumb" aria-hidden="true"></span></button>`}
function ncItem(i){const v=ncDraft()[i[0]];
 return `<div class="nc-item">${ncToggle(v.app,`ncSet('${i[0]}','app',${!v.app})`,i[1]+" in-app notification")}<div class="nc-item__body"><div class="nc-item__title">${esc(i[1])}</div><div class="nc-item__desc">${esc(i[2])}</div>
  ${v.app?`<div class="nc-item__channels">${[["email","Email notifications"],["sms","SMS notifications"]].map(c=>`<label class="nc-channel">${ncToggle(v[c[0]],`ncSet('${i[0]}','${c[0]}',${!v[c[0]]})`,i[1]+" "+c[1].toLowerCase())}<span>${c[1]}</span></label>`).join("")}</div>`:""}</div></div>`}
function ncSection(){
 const acc=`<div class="acc">${ncGroups().map(g=>{const open=S.ncOpen===g.id;
  return `<div class="ai ${open?"open":""}"><div class="ah" onclick="ncOpen('${g.id}')"><span class="cv"></span><div class="grow"><b>${g.t}</b><span class="d">${g.d}</span></div></div>${open?`<div class="ab">${g.items?`<div class="nc-list">${g.items.map(ncItem).join("")}</div>`:`<div class="nc-empty">These notifications are unchanged in this prototype.</div>`}</div>`:""}</div>`}).join("")}</div>`;
 const dirty=ncDirty();
 return `<div class="setsec" style="border-bottom:0"><div><h3>Notification Configuration</h3><div class="sd">Configure notification settings.</div></div><div class="set-fields">${acc}<div class="nc-foot"><button type="button" class="lb-btn lb-btn--secondary" ${dirty?"":"disabled"} onclick="ncCancel()"><span class="lb-btn__label">Cancel</span></button><button type="button" class="lb-btn lb-btn--primary" ${dirty?"":"disabled"} onclick="ncSave()"><span class="lb-btn__label">Save</span></button></div></div></div>`}
