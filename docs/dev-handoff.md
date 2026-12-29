# Lumber Performance Management: Developer Handoff

Requirements for the clickable prototype (HR Admin, Payroll Admin, Worker, and Manager / Foreman views), read from the prototype code. Nothing was verified in a browser.

**How to read this document**
- **Part 1** Prototype overview, roles, Scenarios and Feature flags
- **Part 2** HR Admin flows and scenarios
- **Part 3** Payroll Admin flows and scenarios
- **Part 4** Worker flows and scenarios (phone app and foreman web view), plus section E: Manager and Foreman Performance page (V2)
- **Part 5** Shared reference: data model, statuses, Settings, notifications and audit log, cross-role flows, UI conventions
- **Part 6** Combined open questions for product and engineering

Markers: **Unconfirmed** = inferred, or present in code but not wired to behavior. **Dev note** = intent written in `public/js/dev-notes.js` that the prototype does not always implement. Later layers in `public/js/layers/` override earlier code and `app.js`; where code contradicts a note, the code is followed and the conflict is stated. Each section cites its source files.

Section numbers restart inside each part; refer to them as "Part N, section X".

---

# Part 1. Prototype overview
### 1. Prototype overview and how to run it

**What it is.** A plain-JS clickable prototype of the Performance module inside the Lumber web app (top nav), plus a phone-sized Worker app. HR admin is the primary persona. No backend: all data is in-memory (`D`), UI state in `S`.

**Run it** (README.md): Node 20+, `npm install`, `npm run dev` (http://localhost:5173), `npm run build` (-> `dist/`), `npm run preview`. Deployed: push to `main` auto-deploys to Vercel (DECISIONS.md section 1).

**Structure.**
- `index.html` loads CSS (`src/styles/main.css` imports files in order) and plain scripts, no modules, one global scope.
- `public/js/app.js`: core. Demo data `D` (`seed()`), state `S`, helpers, original V1-V5 views.
- `public/js/layers/01..44-*.js`: feature layers, loaded in numeric order, each overriding earlier functions.
- `public/js/scenarios.js`: Scenarios panel (role/state/version/feature flags). `public/js/dev-notes.js`: per-screen "Dev notes" panel. `public/js/topnav.js`: top nav.
- `public/components/*`: shared UI components (section 7.3). `.tsx` files in there are spec/reference only and never load; the `.js`/`.css` are what run.

**Demo clock.** `const TODAY="Oct 14, 2026"` (`app.js:67`). Many rules compare to this fixed date (overdue, reopen window, reminder cooldown). `createCycle` (`layers/12-create-then-assign.js:20`) hard-codes the Scheduled-vs-Active cut-off at start date `> 2026-11-03` **[prototype shortcut, not a product rule; the real rule is start date in future = Scheduled]**.

**Proto bar (bottom, black).** Two buttons: **Scenarios** (`scenarios.js`, shortcut Cmd/Ctrl + `/`) and **Dev notes** (`dev-notes.js`, Cmd/Ctrl + `.`). Esc closes. The two panels never stay open together.

**Standalone worker app.** Add `?app` to the URL (e.g. `/?app`): only the mobile app shows, no web header, no role switching; on a real phone the device frame and fake keyboard are dropped (`layers/43-worker-standalone.js`).

**Refresh behavior** (DECISIONS.md section 4, `layers/28-refresh-keeps-page.js`). Cmd+R keeps page, `D`, `S` and the Features flags (sessionStorage). Cmd+Shift+R stays on the same page/flow but resets data and turns Features off. Prototype-only; not a product requirement.

#### 1.1 Roles (Scenarios > User)

Defined in `scenarios.js` (`USERS`), nav in `app.js:1838` (`ROLE_NAV`/`ROLE_OK`), payroll in `layers/24-payroll-viewer.js`.

| Role | Persona in demo | Selectable now? | What they see |
|---|---|---|---|
| Admin (HR admin) | Rachel Kim | Yes (default) | Performance header tabs: **My Tasks** (default) or full Overview, **Review Cycles**, **Review Forms** (V1 calls them Questionnaires); cycle detail; settings; employees |
| Payroll admin | Priya Shah | Yes | V2: **My Tasks** (reviews she gives) + **Review Cycles** (view only: no Add, no kebab, no bulk selection, no Drafts tab, Results column). Cycle detail: Overview + Participants only, read-only; sees status and final results, never written comments (dev note). `ROLE_OK.payroll=["cycles","cycle"]` |
| Worker | Miguel Torres | Yes | Phone-style Worker app: tabs **To-do** and **For me** |
| Manager (superintendent) | Dana Whitfield | Yes | V2: Performance header with tabs **My Tasks** (enabled, default) · Overview · Crews · Outlier Check (the last three **locked**). Details: Part 4, section E |
| Foreman | Luis Delgado | Yes | V2: Performance header with tabs **My Tasks** (enabled, default) · Overview · Crew Review · All My Reviews (the last three **locked**). Details: Part 4, section E |

Manager and Foreman are now selectable, but only their **My Tasks** tab is enabled; every other Performance tab is locked (disabled) for them. The pages behind the locked tabs are older field views (`layers/07`, `25`, `app.js`) and are **[Unconfirmed] whether they are in scope**. The Scenarios header comment (written before this change) still lists only Admin, Payroll admin, Worker, V2, Empty, Filled, White, Cards, My Tasks as pickable.

#### 1.2 Scenarios panel (`scenarios.js`)

| Group | Options | Notes |
|---|---|---|
| User | Admin, Manager, Foreman, Worker, Payroll admin | All selectable. Manager and Foreman show only My Tasks enabled (other tabs locked) |
| State | **Empty** (brand-new company: no cycles/packets, only starter forms) / **Filled** (default seed) | Empty only for Admin (`init(newCo)` in `app.js:226`) |
| Performance page | V1 / **V2** | V1 locked. **V2 is default**; only a saved V1 choice keeps V1. V2 renames Questionnaire -> Review Form (DECISIONS.md section 5). Version switch is `PAGE_VER` / `setPageVer` in `layers/34-listing-v2.js` |
| New Review Cycle page (V2 only) | **White** (default, sections split by dividers, Additional Options menu) / Cards (grey page, card per section) | Cards locked in list but the header says "Cards" is pickable for the Review Form editor; treat White as the build target |
| Review Form editor (V2 only) | **Cards** (default) / Sheet | Sheet locked. Dev note: "Cards vs Sheet is a prototype toggle only. Build Cards." |
| Overview tab (V2 only) | **My Tasks** (default, tasks only) / Overview (stats, My Tasks, Cycles, Recent Questionnaires) | Overview locked |
| Self Review (only on the review-taking screen) | Empty / Submitted, hidden / Submitted | Demo-only toggle (`S.rwSelf`) for the three Self Review visibility states |
| Features | see below | all locked except Rated review success |
| Reset Demo | button | calls `resetDemo()` |

#### 1.3 Features flags (`window.FEATURES`)

Built-but-hidden features. Defaults set in `scenarios.js`; flag list in `FLAGS`. **All are off by default; all except `ratedSuccess` are locked off in the UI**, so a developer should treat "off" as the shipped behavior unless product says otherwise.

| Flag | Default | Locked | When ON it enables | Code refs |
|---|---|---|---|---|
| `outlier` | off | yes | Review Details > **Outlier check** tab (cycles with calibration on); legacy Outlier Check / "ratings to check" attention items stay for field roles | `layers/17-cycle-detail-layout.js:40`, `app.js:1976-1993` |
| `audit` | off | yes | Review Details > **Audit Log** tab. **Note:** the separate **View Activity** kebab drawer (`layers/44`) is NOT behind this flag and is live for every non-Draft cycle | `FEATURES.audit` referenced once; see section 5.2 |
| `starters` | off | yes | Create Review Form first asks to pick a **starter** (starters are copied into a new Draft, never edited). Off = opens a blank form | `app.js:1120` |
| `pause` | off | yes | **Pause Cycle** in the cycle kebab and bulk bar (Active cycles) and the Paused state / **Resume Cycle** | `app.js:602`, `layers/20-cycles-bulk.js:18` |
| `project` | off | yes | **Project Completion Review** cycle type: Review Type option in New Review Cycle and the Review Type filter | `layers/38-project-review-flag.js` |
| `sigUpload` | off | yes | E-signature answer gets an **Upload** tab (PNG/JPG, max 2 MB) beside Type / Draw | `app.js:1576` |
| `stars` | off | yes | Rating format **Stars (1-5)** in the Rating System filter, the cycle's Rating format, and the Rating Scale in Settings (the Settings format switch only shows when on) | `app.js:1486`, 8 refs |
| `extendPhase` | off | yes | Cycle kebab > **Extend a Phase** (Active General Review cycles only) | `app.js:602`, `layers/19-extend-period.js` |
| `rejectReason` | off | yes | Rejecting a peer nomination first asks for a required reason. Off: rejected nominations are dropped and no reason is kept | `layers/17-cycle-detail-layout.js:124` |
| `oldReceived` | off | yes, forced off on load | Worker app > For me > open a received review: ON = earlier stars + area list (kept for history), OFF = rating card + read-only review form | `layers/26-worker-received-reviews.js:89` |
| `ratedSuccess` | **on** | **no** | Worker app > Review Submitted screen: ON = score hero for a rated review, OFF = check mark (unrated review) | `layers/41-worker-review-sheet.js:122`, `layers/36:328` |

---


---

# Part 2. HR Admin

Source: prototype in `public/js/app.js` (core) plus `public/js/layers/NN-*.js` (later layers override earlier ones). All paths below are relative to `public/js/` unless stated. Behavior was read from code only; nothing was run in a browser. Anything not confirmed is marked **Unconfirmed**.

### 0. Conventions and global rules

- **Default version is "V2"** (`layers/34-listing-v2.js`: `perfV2()`; only a saved V1 choice in Scenarios keeps V1). This document describes V2. V1 differences are noted only where they still matter.
- **V2 naming**: every "Questionnaire" string is rewritten at render time to "Review Form" (`layers/35-review-form-name.js`, `rfText`). Strings below are shown in their V2 form. Source strings still say "questionnaire".
- **Dates** are always MM/DD/YYYY (`dateField()`, `components/datepicker`). Timestamps in lists are `MM/DD/YYYY HH:MM AM/PM`.
- **Prototype "today"** is `TODAY = "Oct 14, 2026"` (`app.js:67`). Seeded admin user names differ by layer: "Rachel Kim" (`ADMIN_ME`, layer 06 and created-by columns) and "Anshika R." (`CA_USER` in layer 44, activity feed strings). See Open Questions.
- **Role**: HR admin is `S.role === "admin"` (default). Allowed views: `home, cycles, cycle, wizard, templates, builder, settings, users, write` (`ROLE_OK.admin`, `app.js:1840` + layer 06). Other roles (payroll, foreman, superintendent, worker) are out of scope here.
- **Shared feedback patterns**: `toast(msg, undo?)` (4.2 s, 7 s with Undo), `snackbar({title,text})` (10 s, has Dismiss), `successDialog` (layer 12), `confirmDialog` (layer 31), `cycleActionDialog` / `reasonModal` (`app.js:323-346`). A required "Reason" field shows `Add a reason. It's saved to the audit trail.` when empty.
- **Feature flags** (Scenarios > Features, `scenarios.js:13-18`) all default **off**: `outlier` (Outlier check tab), `audit` (Audit Log tab), `starters`, `pause`, `project` (Project Completion Review), `sigUpload`, `stars`, `extendPhase`, `rejectReason`. Items gated by them are called out as "(flag)".
- **Pagination** on every table: 25 / 50 / 100 per page (`app.js:468`).

---

### 1. Navigation and screen map

Source: `topnav.js`, `app.js:1837-1860`, `layers/34-listing-v2.js:33-48`.

| Entry | Destination |
|---|---|
| Top nav > HR > **Performance** (V2: plain link, no submenu) | Performance page, tab bar: **My Tasks** (view `home`) / **Review Cycles** (`cycles`) / **Review Forms** (`templates`) |
| Gear menu > **Company settings** (`topnav.js:177`) | Settings page (`settings`), **HR** tab (Performance settings are the last sections) |
| Review Cycles row click (non-draft) | Review Details page (`cycle`), tabs Overview / Participants / Linked Cycles (+ flagged tabs) |
| Review Cycles row click (draft) / "Continue Setup" | New Review Cycle editor (`wizard`) |
| Review Forms row click / Add Form | Review Form editor (`builder`) |
| Participant name link (Review Details), My Tasks name link | Employee profile slide-over, Performance tab |
| My Tasks "Start Review" / "Continue" | Full-page review writer (`write`) |

Tab badges (`perfTabCount`): My Tasks = open task count (`myTaskCount`), Review Cycles = cycles across Active + Scheduled + Reopened + Drafts + Archive, Review Forms = forms across Published + Favourites + Drafts + Archive.

Scenarios-only variants (not product behavior, but they change what renders): Performance page V1/V2; New Review Cycle page "White" (default) vs "Cards"; Review Form editor "Cards" (default) vs "Sheet"; Overview "tasks" (default, tab named My Tasks) vs "full" (stats + cards, see 2.2).

---

### 2. Home: My Tasks (and optional full Overview)

Source: `layers/06-admin-dashboard.js` (tasks, dialogs), `layers/34-listing-v2.js:50-55`.

#### 2.1 My Tasks tab (default)
Entry: Performance > My Tasks. Shows one card "My Tasks" (`adminTasksCard`).

Task kinds, in this fixed order (`mtTasks`):

| Kind | Source rule | Row copy | Action |
|---|---|---|---|
| Overdue reviews (`remind`) | One bulk row per open cycle (Active/Paused/Scheduled) that has packets with `exc==="Overdue"` | `N Self Review(s) is/are overdue` ; meta: cycle . reviewee role . `Due MM/DD/YYYY` or `Multiple due dates` . `Reminded today` | `Remind` / `Remind All` / `Remind Again` opens the bulk reminder dialog (2.4) |
| Missing reviewers (`assign`) | Packet in an open cycle whose manager phase is not done and a reviewer role is missing (`cdRevs(...).missing`) | `Missing {role} for {employee link}` ; meta: cycle . `Due ...` | `Assign Reviewer` (2.5) |
| Peer nominations to approve (`nominee`) | Peer with `ap==="pending"` in an open cycle (V2 only, cycle not `peerAuto`) | `Approve {peer} as a peer reviewer` ; meta `Nominated by {reviewee}` . cycle | `Reject` (tertiary), `Approve` |
| Reviews to give (`review`) | Reviews owed by `ADMIN_ME`: peer reviews (not pending approval) then manager reviews, sorted by due date | label = reviewee link ; meta: reviewee role . cycle . `Due ...`; in-progress shows 20px donut + `N%` | `Start Review` or `Continue` |

Behavior:
- Filter chips (segmented, sm): `All` + one chip per kind that has tasks: `Overdue`, `Missing reviewer`, `Peer nominations`, `My reviews`, each with count. A chip with zero tasks falls back to All (`S.mtFilter`).
- Subheaders per kind with count: `Overdue reviews`, `Missing reviewers`, `Peer nominations to approve`, `Reviews to give`.
- Each group shows 5 rows; `Show N More` / `Show Less` toggles (`MT_PAGE = 5`).
- Reviewee names are link buttons that open the employee profile on the Performance tab filtered to that cycle.
- Reject: removes the nomination immediately (no reason) with toast `{name}'s nomination rejected.` and Undo. With flag `rejectReason` (off, locked) a "Reject Nomination?" dialog with required Reason appears first (`layers/17:120-126`).
- Approve: peer becomes `Not started`; toast `{name} approved. They can now review {reviewee}.`

Scenarios:
- Happy path: tasks list as above.
- Empty: illustration + heading `You're all caught up` + `Reviews you owe and issues that need you will show up here.` Scenarios > State "Empty" (new company): `mtTasks` returns `[]`.
- Edge: a filter chip disappears when its last task is cleared; Overdue bulk row switches to `Remind Again` after a send (`remindedAt`).
- Permissions: HR admin only. Payroll admin gets a separate My Tasks with reviews only (`prHome`), out of scope.

#### 2.2 Full Overview (Scenarios "full" only)
`V.home` in layer 06: six stat cards (Active Cycles `NN/NN`, Scheduled Cycles, Draft Cycles, Closed Cycles, Review Forms, Review Completion Rate with `X of Y . N overdue`), My Tasks card, "Cycles" card (Active/Closed toggle + View All, rows open Review Details), "Recent Questionnaires" card (5 most recently used). Header split button "New Review Cycle" / "Add Questionnaire". **Unconfirmed** whether this variant ships.

#### 2.3 Remaining dashboard items
`attention()` (layer 06 lines 53-63) still builds red/amber items (no manager reviewer, overdue Self Reviews, workers without contact, reopen requests) but on V2 it only feeds the nav badge; no V2 screen renders them. **Unconfirmed** whether these alerts are in scope for V2.

#### 2.4 Bulk Remind dialog (from "Overdue reviews" row)
Title `Send Reminders`; desc `Their Self Reviews in {cycle} are overdue.`; Recipients chips `(N)`; editable Message (default template, `Reset` link); hint `{First name} and {Due date} are filled in for each person. Edits apply to this reminder only.` Confirm `Send Reminder(s)` is disabled while the message is blank. Result toast `Reminder sent to {names}.`

#### 2.5 Assign Reviewer dialog (shared: My Tasks, Review Details rows, employee profile)
Title `Assign Reviewer`; desc `Pick the reviewers who will review {name} in {cycle}. They're notified right away.` Field label = role; search `Search people` (prefix match on name, `No people found` when empty); picks become removable chips. Manager roles accept one person (replaces), other roles allow many. `Assign` disabled until a pick. Suggested order: the crew foreman first, then managers, then A-Z. Result: toast `{names} assigned as {role} reviewer for {reviewee}.`; audit event `revassigned`.

---

### 3. Review Cycles listing

Source: `layers/34-listing-v2.js:95-131`, `layers/12-create-then-assign.js:110-190`, `layers/20-cycles-bulk.js`, `layers/21-columns-dropdown.js`, `layers/31-listing-filters.js`, `app.js:595-640` (menu).

Entry: Performance > Review Cycles. Title "Performance" + tab bar, then toolbar, then table card.

#### 3.1 Tabs (segmented control with counts)
| Tab | Rule |
|---|---|
| Active | status Active or Paused, not reopened |
| Scheduled | status Scheduled |
| Reopened | Active/Paused and `reopened` set (leaves Active while reopened) |
| Drafts | status Draft |
| Archive | status Closed (includes Cancelled) |

An unknown `cycTab` falls back to Active. Note: `fcExit`/`fcExitSave` navigate with `cycTab:"Draft"` (singular), which is not a V2 tab id, so they land on Active (see Open Questions).

#### 3.2 Toolbar
Left: tab control and, when rows are selected, the bulk bar (`N selected` . actions . clear X; overflowing actions collapse into `More`). Right: Search (`Search cycle`, clear X, Esc clears), `Filters` (funnel icon + count badge of applied options), `Columns`, and `Add Cycle` primary button (hidden on Archive). When a tab has zero cycles, Search/Filters/Columns are hidden and only the empty state shows.

#### 3.3 Columns (Columns dropdown, `layers/21`)
Drag-handle reorder (or focus handle + Up/Down), checkbox per column, Reset (enabled only when changed). Choices persist in `localStorage` (`pmColumnPrefs`). Cycle Name is locked first and pinned. Column widths are resizable (min 80 px, name 320 px) and shared across listing tables.

Non-draft tabs: Cycle Name . Review Type . Cycle Period . Repeats (hidden by default) . Reviewee . Reviewers . Rating . Created By . Created On (hidden by default). Archive tab adds Status (Closed / Cancelled), Archived By, Archived On (hidden by default). Drafts tab: Cycle Name . Review Type . Last Modified By . Last Modified On (hidden by default).

Cell rules:
- Reviewee on Active/Scheduled/Archive/Reopened reads `{role} ({N})`, N = people in cycle (Scheduled shows expected headcount: 24, or 14 for c5; prototype data).
- Reviewers: first role then gray `+N` badge (click/hover lists the rest). Roles are Reporting Manager, Peer nominees, Self Review, or the picked manager roles.
- Cycle Period for non-General types shows the schedule window text (`Start date - end of probation`, etc.). Secondary line `Starts in N days` (Scheduled) / `Ends in N days` (Active/Paused) only when within 15 days; `Starts today` / `Ends today` at 0.
- Repeats: `Every month / 3 months / 6 months / year`, `No repeat` for New Hire/Project; recurring cycle on its final run shows `Last occurrence` underneath.
- Created By / Last Modified By / Archived By render a 32px avatar + name. Archived By is `-` for auto-closed cycles.
- Truncated text shows full value in the shared tooltip on hover.
- A needs-attention dot column appears on Active and Reopened tabs (8x8 red dot, click/tap opens the Blockers tooltip, see 6.3).

#### 3.4 Filters drawer (right drawer, 640 px, categories left / options right)
Each category has its own `Reset`, footer has `Reset All` and `Apply`. Apply closes the drawer, resets to page 1, toast `Filters applied.` Categories by tab:
- Drafts: Review Type, Last Modified By, Last Modified On.
- Archive: Review Type, Cycle Period, Repeats, Reviewee, Rating, Created By, Created On, Status.
- Others: Review Type, Cycle Period, Repeats, Reviewee, Rating, Created By, Created On.
Date categories use a From/To range calendar (type MM/DD/YYYY or pick; month/year pickers). "Project Completion Review" appears under Review Type only with the `project` flag. "Stars (1-5)" only with `stars` flag.

#### 3.5 Row actions
- Row click: draft opens the editor; others open Review Details (Overview).
- Primary button: Draft = `Continue Setup`; Scheduled/Active/Paused (not reopened, not closed) = icon button `Assign Review Cycle` (user-plus) which opens the Assign drawer (4.1 in section 7.1). Closed and Reopened rows have no primary button.
- Kebab (`More Options`), built by `cycMenuItems` (`app.js:598-609`):

| Cycle state | Items (in order); danger items after divider |
|---|---|
| Scheduled | Edit . View Activity ; **Cancel Cycle** |
| Active | Edit . Send Reminders . Extend a Phase (flag `extendPhase`, General Review only) . Pause Cycle (flag `pause`) . View Activity ; **Close Cycle** . **Cancel Cycle** (not for New Hire cycles) |
| Paused | Edit . Resume Cycle . View Activity ; **Close Cycle** . **Cancel Cycle** |
| Reopened (Active + reopened) | Send Reminders . View Activity ; **Close Cycle** (no Edit, no Cancel) |
| Closed (not cancelled) | Reopen Cycle (disabled with reason tooltip when not allowed) . View Activity |
| Cancelled | View Activity only |
| Draft | **Delete** only |

Reopen Cycle disabled tooltips (`layers/15:28-33`): `Reopening is turned off for this cycle.` / `You don't have permission to reopen cycles.` / `The reopen window ended on MM/DD/YYYY.` Enabled tooltip: `You can reopen this cycle until MM/DD/YYYY.` (none when "Anytime").

#### 3.6 Bulk actions (`layers/20-cycles-bulk.js`; select via row checkboxes, header select-all with indeterminate state)
| Tab | Actions |
|---|---|
| Active, Reopened | `Send Reminders` (for Active cycles in selection), `Pause` (flag), `Resume` (Paused ones) |
| Scheduled | `Cancel Cycle` (danger) |
| Drafts | `Delete` (danger) |
| Archive | none |

- Send Reminders: no dialog; toast `Reminders sent for N cycle(s). Only people with an open review are reminded.`
- Pause: reason dialog `Pause N cycle(s)?`, affected banner `N reviews pause. Reminders stop. Drafts are kept.`, desc `Reviewers can't edit while a cycle is paused.`, confirm `Pause` (danger); toast `N cycle(s) paused.` with Undo.
- Resume: immediate; toast `N cycle(s) resumed.`
- Cancel (Scheduled): reason dialog `Cancel N cycle(s)?`, desc `These cycles won't start. No one has been sent a review yet.`, confirm `Cancel Cycle`; toast `N cycle(s) cancelled.` (activity feed entry, no per-cycle audit event, see Open Questions).
- Delete drafts: delete dialog (6.1). Titles `Delete draft` / `Delete N drafts`, desc `Are you sure you want to delete the review cycle draft <b>{name}</b>?` / `... these <b>N review cycle drafts</b>?`, note `Note that it will be permanently deleted.` / `... they will be permanently deleted.` Confirm `Delete`; toast `Draft deleted.` / `N drafts deleted.` with Undo.

#### 3.6a Empty states (V2, `CL_V2_EMPTY`)
- Active: `No active review cycles` / `Cycles in progress show up here, so you can track completion and nudge reviewers. Add a cycle to get started.`
- Scheduled: `No scheduled review cycles` / `Cycles with a future start date wait here, then move to Active on the day they start.`
- Reopened: `No reopened review cycles` / `Cycles you reopen from the Archive show up here until they are closed again.`
- Drafts: `No draft review cycles` / `Cycles you save before launching show up here, so you can pick up setup where you left off.`
- Archive: `No archived review cycles` / `Closed and cancelled cycles move here with their results and ratings, ready to look back on.`
- Search with no hits: illustration `No results found` / `No entries match your current search. Try a different search term.` + `Clear Search` link. Filters with no hits: `No review cycles match your filters` / `Try changing or resetting the filters to see more in {tab}.`

#### 3.7 Edge cases
- A just-reopened cycle is moved to the top of the Reopened tab and outlined in blue for ~700 ms (`S.cycFlash`).
- Selection is cleared on tab change.
- Sorting: every column header except checkbox/actions sorts (`lsTh`); default sort order **Unconfirmed**.
- Permission: all actions available to HR admin; Reopen additionally requires the role be in company setting "Who can reopen it?" (Admin and HR Admin are locked in).

---

### 4. New Review Cycle (create)

Source: `layers/13-focused-cycle-editor.js` (Cycle Details, repeats, period), `layers/14-reviewee-reviewers.js` (rest + validation `fcCreate` at line 594), `layers/29-cycle-summary.js` (summary rail), `layers/31-listing-filters.js:~240` (confirm + rated-form check), `layers/12-create-then-assign.js:17-44` (`createCycle`), `layers/18-cycle-description.js`, `layers/38-project-review-flag.js`.

#### 4.1 Entry and layout
- Entry: Review Cycles > `Add Cycle` (`startCycle()` opens a blank editor directly; no pattern picker in the current build), Drafts row > `Continue Setup`.
- Full-page editor, top nav hidden. Header: `Exit` link | divider | title | `Save as Draft` + `Create Cycle`. Title is the cycle name once typed, else `New Review Cycle` (`Edit Review Cycle` when editing). Saved drafts show a `Draft` badge after the title (V2).
- Left section nav: `Cycle Details`, `Participants`, then `Evaluation & Scoring` and `Review Guidance` (the last two only appear after a reviewee role is chosen; they animate in). Click scrolls; the active item follows scroll. A red 8px dot marks a section containing an inline error.
- Right rail: **Cycle Summary** (plain-language sentences rebuilt on every change) and a caution card (4.9).
- Cursor starts in `Cycle name`.
- Defaults for a new cycle (`startCycle`): name empty, Review type General Review, period empty, no recurrence, Rating format `No rating`, reviewee empty, Self Review off, peer nomination off, eligibility criteria off, cycle reopening off.

#### 4.2 Section: Cycle Details
| Field | Rules |
|---|---|
| **Cycle name*** | Text, max 100, placeholder `Enter cycle name`. Required: `Enter a cycle name`. Clears error on typing; also updates header title live. |
| **Review type*** | Single select: General Review (default), New Hire Review, Project Completion Review (flag `project`; a cycle already of that type keeps it). Changing type to non-General clears Repeats and related errors. |
| **Cycle period*** (General Review only) | One range field `MM/DD/YYYY - MM/DD/YYYY`, two-month range calendar (click start then end; hover preview; footer shows range and `N days`; `Cancel` / `Apply`, Apply disabled until both picked). `x` clears. Error `Select a cycle period`. No min/max date rule found. |
| **Review schedule*** (New Hire Review only) | Radio: `At the end of probation` (default) or `At regular intervals`. Interval: `Every [1-12] months till [end of probation period / specific period from start date / no end date]`; "specific period" adds `[1-36] months after the start date`. Errors: `Enter a number of months from 1 to 12`; `Enter 1 to 36 months after the start date`; `The period must be at least as long as the interval`. Switching to "At regular intervals" starts the number empty with focus. New Hire has no cycle period, no Repeats, no reopen. |
| Project Completion Review | No Cycle period / Repeats / Review schedule field shown (`fcProbation` renders only for New Hire). `projTillN` validation code exists but is unreachable. **Unconfirmed** intended schedule UI. |

Additional options (V2 White editor default): `Additional Options` link button (menu) at the bottom of Cycle Details lists the settings not yet added, General Review only:
- **Recurring cycles**: row appears with a trash `Remove`. Description `This can't be edited once the second cycle starts.` Fields: `Repeats [Every month / Every 3 months / Every 6 months / Every year]` (clearable), then `[Up to | Unlimited]` (default Unlimited) and for Up to: `[1-24] occurrences` (blocks `- + e E . ,` keys; 0 or less snaps to 1). Error `Enter 1 to 24 occurrences`. An info banner explains the schedule: `This cycle repeats every N, until you turn off Repeats` or `, for N cycles in total. Here's when they run:` then a numbered list of up to 5 date ranges (`1st: ... (Current)`), `, and so on` when more. If the next cycle starts on or before this one ends, a yellow warning banner is used with `Please Note: Each cycle starts before the previous one ends, so they'll overlap.` With 1 occurrence: `This cycle runs {range}. With 1 occurrence, it doesn't repeat.`
- **Reopen cycle**: checkbox label `Allow reopening after the end date`; nested `[Up to | Anytime]` (default Up to once ticked; months starts empty with focus) `[1-24] months after end date`. Error `Enter 1 to 24 months`. Not available for New Hire / Project types. Who may reopen is a company setting (section 12), not in the cycle.
- (Cards editor variant shows Repeats and Reopen inline instead of in the menu.)

#### 4.3 Section: Participants
| Field | Rules |
|---|---|
| **Which projects should be included?*** (Project Completion only) | Radio `All projects` / `Specific projects` (then a project multi-select). Errors `Select which projects to include`, `Select at least one project`. |
| **Who is going to be reviewed?*** | Single select, options high to low: HR Manager, Branch Manager, Department Manager, Project Manager, Crew Manager, Foreman, Worker. Error `Select who is going to be reviewed`. Choosing it reveals the rest of the form (reviewers row, Evaluation & Scoring, Review Guidance). Changing it prunes reviewer roles that are no longer valid. |
| **Who should review them?*** | Multi-select (chips in pick order, `+N` badge when overflowing). Menu: `Self Review`, `Reporting Manager`, divider, HR Manager, Branch Manager, Department Manager, Project Manager, Crew Manager, Foreman, Worker. `Worker` hidden when reviewee is Worker; the option equal to the reviewee role shows `Same role`. Error `Pick at least one reviewer, or include a Self Review`. **Self Review** is stored as `rx.self` and is a reviewer option, not a separate setting. |

Additional options (menu, Participants): 
- **Peer nomination**: description `Reviewees suggest their peers, and an admin or reporting manager approves or rejects them.` Fields: `[Specific count | Unlimited]`; for Specific count `[1-50] peers` (starts at 1, 0 snaps to 1, empty becomes 1 on blur). Error `Enter 1 to 50 peers, or choose Unlimited`. Turning off keeps the last values for this session. Not available for Project Completion.
- **Eligibility criteria**: description `Add all reviewees or only those in specific groups automatically.` Radio `All {role}s` / `Only {role}s from specific groups`. Groups: `[Category] [values multi-select] [trash]`, categories Department, Branch, Project, Crew, Job title, Trade, Employee type (a category can be used once; `Add Criteria` hidden when all used; first group's trash disabled when only one). Groups after the first are joined by an `AND`/`OR` tertiary dropdown (one choice for all). `Exclude` multi-select lists matched employees. Info banner `N employees will be added when the cycle starts ...` Error `Pick a category and at least one value for each group, or remove the empty group`. Not for Project Completion. **Unconfirmed**: whether eligible employees are actually added at start; `createCycle` does not create reviews and the success dialog tells the admin to assign people manually.
- Each added option has a trash `Remove` that returns it to the menu.

#### 4.4 Section: Evaluation & Scoring
**Reviewer table** (question `How should each reviewer review them?*`): one row per selected reviewer in stable order (roles low to high, then `Peer nominees`, then `Self Review`).

| Column | Rules |
|---|---|
| Reviewer | Name. |
| Wgt. (%) | Number 0-100 (clamped), stepper. Default split evenly once rows change and until the admin types a value (`wSet`), remainder to first rows (e.g. 34/33/33). Total shown with `Total Weightage:` and `Split Evenly` link (disabled when already even). Total must be 100: `Weightage must add up to 100%. It's N% now.` |
| Questionnaire (Review Form) | Required per row, starts empty (`Select`). Picker 320 px: search `Search questionnaires`, `Apply to all reviewers` checkbox (when >1 row), list of forms that are not Archived/Draft with `N questions . Preview`, footer `Add Questionnaire` (opens the Review Form editor, then returns and auto-selects the new form). Error `Select a questionnaire for {rows}` (V2 text: "review form"). Preview opens the form-preview side panel with `Use This Form` (see 10.6). |
| Due Date (optional) | `[1-365] days [after assignment | after cycle starts | before cycle ends]`, dropdown has `Apply to all reviewers`. Resolved date shown as tooltip `Due MM/DD/YYYY` when determinable. For General Review the count must be shorter than the cycle length: `Due date(s) for {rows} must fall within the cycle period (N days)`. |
| View Self Review | Only when Self Review is a reviewer. Checkbox per row (default checked except Worker); N/A for the Self row. |
| Visible to Reviewee | Checkbox per row (default checked). Header tooltip `The reviewee can view this reviewer's review`. Disabled + unchecked with tooltip `Reviewee view reviews is set to Never` when results = Never. |
| Anonymous | Checkbox, default checked for `Peers` and `Worker`; only enabled when Visible to Reviewee is checked. |

Other fields:
- **Reviewers view Self Review*** (only when Self Review on): select `After the reviewer submits` / `While the reviewer is reviewing` / `After the cycle ends`; description `When reviewers can read the reviewee's Self Review.` Default from company default (`After reviewer submits`).
- **Reviewee view reviews***: `After the cycle closes` (default) / `As soon as their reviews are in` / `Never`; description `When reviewees can see their reviewers' reviews.`
- **Editing submissions**: checkbox `Allow edits after submission`; description `Reviewers can edit their submission until the due date, or the cycle end if there's no due date. Only the latest version counts.` Default off. Also covers the Self Review.
- Info banner: `If an employee doesn't have one of the assigned reviewers, that reviewer's weightage is distributed evenly among their remaining reviewers.`
- **Overall Rating > Rating format***: `Numbers (1-5)` or `No rating` (`Stars (1-5)` only with `stars` flag). Below it: scale list (level names from Settings) or banner `Employees see the written feedback only, without a score.`
- Column widths in the table are draggable per layout and kept for the session; horizontal scroll is preserved across re-renders.

#### 4.5 Section: Review Guidance
- **Additional notes**: optional textarea, max 500 chars (counter `n/500`), placeholder `Enter focus areas, rating guidance or anything that affected this period.`; description `Shown to reviewers while they complete the review.` Shown to reviewers on their review form ("Additional notes . From HR" card).
- **Credentials**: checkbox `Include credentials in review`; description `Show reviewee's licenses and certifications on the review.` Default off.

#### 4.6 Reminders
There is **no reminders section** in the current editor (the older `rem`, `escalate` fields exist in `newWz` data but have no UI). Reminder behavior in the admin flows is manual: Send Reminders (cycle / participant), 10-day per-reviewer cooldown (6.4), and message templates in Settings (section 12). **Unconfirmed**: whether automatic reminders/escalation are required.

#### 4.7 Save as Draft and Exit
- `Save as Draft`: button shows `Saving...` (disabled, 1.2 s) then `Saved` (disabled) until anything changes. No validation. Saving creates/updates a Draft cycle (stamps Last Modified By "Rachel Kim" and time).
- `Exit`: if nothing changed since last save, leaves. Otherwise dialog (icon X): title `Are you sure you want to exit?`; desc `You can save this review cycle as a draft which will show up in the **Drafts** tab of **Review Cycles.**`; buttons `Exit Without Saving` (secondary), `Save & Exit` (primary, toast `Draft saved.`). Esc or X or backdrop closes the dialog and stays.
- A never-saved cycle discarded via Exit Without Saving clears the working copy.

#### 4.8 Create (validation then confirmation)
Steps:
1. Click `Create Cycle` (`fcCreate`). All inline errors in 4.2-4.4 are evaluated together. If any: page re-renders with red fields, scrolls/focuses the first, toast `Fix N item(s) first.`, nothing else happens.
2. Rated-cycle check (`cdUnratedRows`): if Rating format is not `No rating` and any selected review form has no scale/rating question, dialog (warning icon) title `Review forms need a rating question`; desc `This is a rated cycle, so each review form must include at least one question that contributes to the overall rating. Update the following form to continue.`; list of forms (`N questions . {reviewer}`); single secondary button `Keep Editing` (no confirm button).
3. Confirmation dialog (check icon): title `Are you sure you want to create?`; desc `Once created, this review cycle shows up in Review Cycles and you can start assigning employees to it.`; buttons `Keep Editing` / `Create Cycle`.
4. `createCycle`: status = `Scheduled` if General Review and start is empty or after `2026-11-03`, otherwise `Active` (hard-coded in `layers/12:20`); New Hire / Project cycles are `Rolling` and `Active`. Feed entry `{name} created . no one assigned yet`.
5. Success dialog (480 px): title `Review Cycle Created`; text `<b>{name}</b> has been created successfully. Feel free to assign employees to it.`; buttons `Assign Employees` (secondary, opens Assign drawer, section 7.1) and `Done`. Closing it any way goes to Review Cycles on tab Scheduled or Active with the new row highlighted.

#### 4.9 Cycle Summary and caution card (`layers/29`)
Summary lines (bold deciding words) cover: type and period (or `The cycle period isn't set yet.`), repeats (`Repeats every month with the same setup, N cycles in total` / `with no end` / `Runs once; it doesn't repeat.`), reopening (`Can be reopened up to N months after the end date.` / `any time` / `Can't be reopened after the end date.`), projects, `{Role}s are reviewed.`, `Self Review is on/off.`, `Auto-assigns ...` / `People are added manually.`, peer nomination (`Employees nominate up to N peers, approved by their manager.` / `Peer nomination is off.`), `Reviewed by {Reviewer N%}, ...`, Self Review visibility, results visibility, `Submissions can be edited until they're due.` / `can't be edited once sent.`, overall rating, credentials. Lines after the reviewee role only show once a role is picked.
Caution card, title `Read this before creating` (`... before saving` when editing a live cycle):
- `Recurrence can't be edited once the second cycle starts.` (only when Recurring is set)
- `Edits after creation apply only to reviews that haven't started. Submitted reviews keep the setup they were written with.` (live edit: `These changes apply only to reviews that haven't started. ...`)
- `For bigger changes later, we recommend creating a new review cycle instead.` (live edit: `For bigger changes, we recommend ...`)

---

### 5. Editing a live or scheduled cycle

Source: `layers/16-edit-cycle.js`, `layers/15:187-194` (Edit buttons), `app.js:595-609` (lock rule).

Entry: kebab > `Edit` (Scheduled, Active, Paused; not Closed, not Reopened), or the pencil `Edit` button on any Overview settings card (opens the editor scrolled to that section with a 500 ms blue flash on the section). Draft cycles use the draft path (4.1) instead.

Editor differences: header title `Edit Review Cycle` (or cycle name); only a `Save Changes` primary button (no Save as Draft); `Exit` becomes Cancel logic.
- **Scheduled**: fully editable.
- **Active / Paused** ("limited"): banner `This cycle has started. You can edit the reviewee form, reviewer roles, weightage, due dates and visibility. Everything else is locked.` Locked (inert + `is-locked`): all of Cycle Details, Review Guidance, Additional Options, Who is going to be reviewed, Editing submissions, Rating format. Editable: reviewer roles field, reviewer table, `Reviewers view Self Review`, `Reviewee view reviews`.

Steps:
1. Change fields; Save Changes runs the same validation as 4.8 step 1.
2. **Exit with unsaved edits** dialog: title `Are you sure you want to exit?`; desc `Your edits to this review cycle haven't been saved. Discarding them keeps the cycle as it was.`; buttons `Keep Editing` / `Discard Changes`. No edits: leaves immediately back to the cycle's Overview.
3. Save dialog (warning icon, `createCycle` override) title `Save changes to {active|scheduled|paused} cycle?`. Desc: `This cycle is {status} with <b>N employees</b>. Saving these changes will update the current cycle[ and all upcoming scheduled cycles]. Changes to review forms will also reopen submitted reviews for resubmission.` The bracketed text and the radio only appear when the cycle is recurring and has upcoming (Scheduled/Draft) occurrences with the same pattern and repeat rule (`cycUpcoming`). Radio group `This is a recurring cycle. Apply these changes to:` `Only this cycle` (default) / `This cycle and all upcoming recurring cycles` (no counts). Buttons `Keep Editing` / `Save Changes`.
4. Rating-question variant: if the cycle is rated and a selected form has no rated question the same dialog is titled `Review forms need a rating question` with the same copy as 4.8 step 2, the offending forms listed and only `Keep Editing`. No remove option.
5. Result (`fcLiveSave`): writes name, recurrence, rating, reviewer setup, notes; General Review also updates start/end/period. With "all upcoming": only `revs, self, rows, selfVis, results, wSet` copy to each upcoming cycle (they keep their own dates/names/other settings). Audit event `edited`; feed entry `{name} settings updated[ . applied to N upcoming cycle(s)]`; returns to Overview; toast `Changes saved. Logged in the activity log.` or `Changes saved and applied to N upcoming cycle(s).`

Edge cases: the claim "changes to review forms reopen submitted reviews" is copy only; no code actually reopens reviews (**Unconfirmed**). The "Apply to" choice for the Review Form publish dialog (10.5) is likewise not read.
Permissions: Closed, Archived and Reopened cycles are locked (`cycLocked`): no Edit menu item and no per-card Edit buttons.

---

### 6. Review Details (cycle detail)

Source: `layers/17-cycle-detail-layout.js`, `layers/15-cycle-settings-kv.js`, `layers/34:259-315`, `layers/29`.

#### 6.1 Header and tabs
- `Back` link, type tile (General / New Hire / Project icon), cycle name + status pill (`Paused`, or `Reopened` for reopened cycles, else status), secondary line: `{reviewee role} . {type} . {period or schedule} . Created by {name} on MM/DD/YYYY`.
- Actions (right): `Resume` (only Paused), kebab (same menu as 3.5), `Assign` primary (hidden for Closed, Archived, Draft, Reopened). Sticky name bar appears when scrolled.
- Tabs: `Overview`, `Participants (N, excludes removed)`, `Linked Cycles (N)` (only recurring cycles that have other occurrences), `Outlier check` (flag, calibration cycles), `Audit Log` (flag). Unknown tab falls back to Overview.

#### 6.2 Overview tab
- **Reviewer Summary**: one 320 px card per reviewer role in the cycle (carousel with prev/next buttons when overflowing): role name, arrow, `N% Submitted`, stacked status bar (Not Started, In Progress, Overdue, Pending Approval, Missing Reviewer, Submitted; tooltip with counts), `N reviewers . Due MM/DD/YYYY` or `No due date`. Click sets the Participants filter "Pending Reviews = that role" and opens Participants. No roles: empty state `No reviewers yet`.
- **Rating Summary** card: bar chart of final/average scores by level (ranges `1.0 - 1.9` ... `5.0`), subtitle `N reviews rated . M not submitted yet`; bars are buttons that open Participants filtered to that range; empty `No ratings yet. The chart fills in as reviews are submitted.` Unrated cycles: empty state `No rating for this cycle` + `No overall rating for this cycle. Reviewers only answer the questionnaire, and employees see the written feedback without a score.`
- **Settings cards** (bento, 2 columns; one column when narrow): Cycle Details, Participants, Evaluation & Scoring, Review Guidance, mirroring the editor sections as key/value rows (CS_EMPTY `-` when not set). Notable rows: `Recurring cycles` with `View Cycles` link (dialog `Repeating cycles`: `{name} repeats {rule} with the same setup.`, ordered list of 5 runs + `and so on`, overlap warning, `Close`); `Reopen cycle` (`Not allowed` / `Any time after the end date` / `Up to N month(s) after the end date`); `Peer nomination` text includes `. Auto-approved` / `. Needs approval` (V2, driven by `peerAuto`, see Open Questions); weightage donut + legend; Questionnaire list with eye (opens preview); Additional notes clamped to 3 lines with More/Less. Edit buttons hidden when locked.

#### 6.3 Participants tab (employees table)
Toolbar: segmented `All`, `Needs attention` (badge turns yellow when selected), `Removed`; bulk bar; right side `Reset` (when filters applied), `Search participants` (reviewee or any reviewer name), `Filters`, `Export` (stub: snackbar `Participants exported`).
Filters drawer categories: Crew, Department, Branch, Reviewer (roles then names), Rating (score ranges + `No rating`), Status (statuses present in this cycle). `Pending Reviews` is set only by the Reviewer Summary cards.

Table: one expandable group per reviewee (chevron . attention dot . avatar + name link + employee code . reviewer count . questionnaire count . overall Due Date . Rating (rated cycles only) . Status `Completed` / `In progress` / `Removed` / `Cancelled` / `Not started` (Scheduled cycle)). Expanding shows one row per reviewer: role/name (or `Not assigned`), form name with eye `Preview Form`, due (`-` once submitted; `No due date`; `(Last day)`, `(1 day)`... up to 3 days left in yellow), rating, status pill + `On MM/DD/YYYY` submitted date + progress donut for in-progress reviews. Sortable headers (Reviewee, Reviewer, Questionnaire, Due Date, Rating, Status), resizable columns.
Flat lists (Needs attention, Removed) show one row per qualifying review, naming the reviewee.

**Needs attention** = only three blockers (`cdAttnIssues`): peer nomination awaiting approval, overdue review (status Overdue or past due date and not submitted), no reviewer assigned. All three are red. Dot tooltip title `Blockers` lists each with `N reviewees` (row-level: area `Reviewers` / `Reviews`); each entry opens Participants > Needs attention narrowed to that blocker with a removable chip (`Overdue reviews`, `Peer nomination awaiting approval`, `No reviewer assigned`). Cancelled cycles never flag.
The spec in DECISIONS.md mentions an **Overdue** tab; the code defines an Overdue list (`CD_FLAT`) but the segmented control only offers All / Needs attention / Removed (see Open Questions).

Reviewee group kebab: `View Employee Profile`, `Send Reminder for All` (disabled with tooltip during cooldown; hidden for Closed/Scheduled cycles), `View Review` (only if exactly one submitted), `Reopen` (reopened cycles with submitted reviews), `Remove` (danger; not for Closed). Removed group: `Add Back`.
Reviewer row: `Send Reminder` (open reviews), `View Review` (submitted) / `View Last Review` (reopened, not yet resubmitted), `Reopen` (reopened cycles), `Remove` (danger; not on Closed cycles). Row buttons: `Assign` (missing reviewer, opens 2.5), `Approve` / `Reject` icon buttons with tooltips (pending peer). Clicking a submitted row opens the read-only review drawer (10.6).
Bulk bar (`cdBulkBar`): `Send Reminder` (hidden for Closed/Scheduled), `Share Results` (only participants in status Approved), `Reopen` (reopened cycles), `Remove`; Removed tab: `Add Back`.

Empty states: `No participants yet` / `Employees assigned to this cycle show up here, so you can track their reviews.`; per-segment: Needs attention `Nothing needs attention` / `Participants with overdue reviews, missing reviewers or pending approvals show up here.`; Removed `Nothing removed` / `Participants and reviewers you remove from this cycle show up here, and you can add them back.`; search `No participants match "{q}"`; filters `No participants match your filters`.

#### 6.4 Participant-level dialogs
- **Remove from cycle** (`actRemove`): reason dialog, title `Remove from cycle . {name or N people}`, desc `Feedback already submitted is kept. You can restore them while the cycle is open.`, banner `N review(s) removed . M reviewer(s) stop getting reminders`, confirm `Remove` (danger). Toast `Removed {name} from the cycle.` with Undo.
- **Remove a reviewer**: title `Remove {name} as {role}` (Reviewee row: `self-evaluator`); desc `{reviewee}'s review continues without this reviewer. Feedback already submitted is kept.`; reason required; confirm `Remove` (danger); toast `{name} removed from {reviewee}'s review.` with Undo. Their weight is shared by the others. For a missing-role row `Remove` skips that role (no dialog), toast `{role} removed from {reviewee}'s review.` with Undo. Removed reviewers appear under Removed with `Add Back`.
- **Reminder cooldown** (`CD_REM_DAYS = 10`): a reviewer already reminded about a review cannot be reminded again for 10 days. Disabled item tooltip: `Reminders can be sent once every 10 days so reviewers aren't flooded. You can remind again on MM/DD/YYYY.` Bulk skip toast `Everyone selected was reminded in the last 10 days.` Single send toast `Reminder sent to {name}.`
- **Reopen reviews** (Reopened cycles only): reason dialog `Reopen {name}'s review` / `Reopen {name}'s reviews` / `Reopen reviews for N reviewees`; desc `{name} can edit and resubmit their {Self Review|review} of {reviewee}. They're notified when it's reopened.` / `All submitted reviews for ... will be reopened. Participants will be notified and they can resubmit.` Extra `Due date` block: per reviewer role `[N] days after assignment` (default = the role's configured "after assignment" days else 7; min 1) with live date preview; confirm `Reopen Review`; snackbar `Review reopened` / `Reviews reopened`. Rows move to status `Reopened`. `No submitted reviews to reopen.` toast when none.

#### 6.5 Cycle-level actions (kebab / Review Details)
| Action | Dialog | Result |
|---|---|---|
| Send Reminders | `Send reminders` / `Only people with an open review are reminded. Field workers get a text; office staff get app and email.` Radios: `Everyone with an open review . N people`, `Overdue only`, `Managers only`. Confirm `Send Reminders`. | Toast `Reminders sent.` Starts the 10-day cooldown for everyone it reached. The selected radio is not read by the code (**Unconfirmed**). |
| Extend a Phase (flag `extendPhase`, General Review) | Reason dialog `Extend a phase`; desc `Pick a new end date. The start date can't change. Everyone in the cycle gets the new date. To extend for specific people, select them in Reviewees.` Field `Cycle Period*` shows locked start and range calendar; only days after the current end are selectable; error `Pick an end date after MM/DD/YYYY.` Confirm `Extend`. | Toast `Extended to MM/DD/YYYY. Reviewers notified of the new date.` Not audited. |
| Pause Cycle (flag `pause`) | Reason dialog `Pause {name}`; banner `N reviews pause. Reminders stop. Drafts are kept.`; desc `Reviewers can't edit while paused.`; checkbox `Shift due dates by the length of the pause when I resume` (not read); confirm `Pause Cycle` (danger). | Status Paused; toast `Cycle paused.` + Undo. Resume: toast `Cycle resumed. Due dates shifted by 0 days.` |
| Close Cycle | Danger dialog (icon prohibit): title `Close Cycle?`; desc `Closing <b>{name}</b> for <b>{period}</b> locks submitted reviews. Reviews can still be reopened within the 1-year window.[ Other occurrences of this recurring cycle will keep running as scheduled.]` (period text omitted for New Hire); required `Reason`; banner `N review(s) is/are still open. They'll be marked abandoned and everyone in the cycle is notified.` or success banner `All reviews are in.`; buttons `Keep Cycle` / `Close Cycle`. | Open reviews become `Abandoned`; status Closed; toast `{name} closed. N reviews marked abandoned.`; audit `closed` (`reopenclosed` for a reopened cycle). |
| Cancel Cycle | Danger dialog (icon x-circle): title `Cancel Cycle?`; desc `Cancelling <b>{name}</b> for <b>{period}</b> will cancel all its reviews and the cycle can't be reopened. Future cycles will continue as scheduled unless you also cancel them.`; required Reason; checkbox `Also cancel all future occurrences` (recurring only); warning/gray banner with open review count; buttons `Keep Cycle` / `Cancel Cycle`. | Status Closed with `closed = "Cancelled Oct 14"`, reviews `Cancelled`; toast `Cycle cancelled.`; audit `cancelled`. Unavailable for New Hire cycles and Reopened cycles (menu rule). |
| Delete (draft) | Delete dialog (6.1 copy in 3.6). | Draft removed permanently, Undo in toast. (Draft titles in code also offer an older `Delete draft?` reasonModal in `app.js`; layer 31 overrides it.) |
| Reopen Cycle (Closed, not cancelled) | Reason dialog `Reopen Cycle?`; desc `Reopening <b>{name}</b> for <b>{period}</b> will allow selected participants to reopen and resubmit their reviews. They'll be notified when the cycle is reopened.`; confirm `Reopen Cycle`. | Status Active + `reopened {on, reason}`; lands on Reopened tab, cycle first and outlined; snackbar `Cycle reopened` / `{name} reopened.`; audit `reopened`. Allowed only when the cycle's Reopen setting is on, the role is in "Who can reopen", and today <= end date + N months (or Anytime). |
| View Activity | 480 px right drawer (7.2). | |

#### 6.6 Linked Cycles tab
Table of every occurrence of the same recurring cycle (matched by name with quarter/year stripped and the same repeat rule): Cycle Name . Cycle Period . Participants . Status . kebab (same menu items as the listing). Newest first; the current cycle row is highlighted; row opens that cycle. Sortable.

#### 6.7 Assign (header) and related
`Assign` header button and the list row icon open the same Assign drawer (section 7.1).

---

### 7. Assigning people and audit log

#### 7.1 Assign Review Cycle drawer
Source: `layers/11-assign-workers-modal.js`, `layers/12:193-208`.
Entry: Review Cycles row icon, Review Details `Assign`, success dialog `Assign Employees`.
Right drawer (640 px) title `Assign Review Cycle`, subtitle `{cycle name} . {reviewee role}`.
1. Filter buttons: Crew, Department, Class, Job Title (first four), `More` reveals Union Status, Branch, Project, Workplace. Each opens a searchable multi-select with `Select All`; with picks it becomes a pill `Crew (2) x`.
2. Segmented `All (n)` / `Selected (n)`; search `Search {role}s` with clear.
3. List with `Select all (n)` / `Unselect all (n)` (indeterminate when partial) and rows (checkbox, avatar, name, `code . title`).
4. Footer `Cancel` / `Next` (`Next` disabled until at least one person selected). Despite the label, `Next` saves immediately.
Result: for each newly selected person a review is created (`Not started`; reviewer matched via cycle setup or the person's manager); deselected current members are marked Removed; audit events `assigned` / `unassigned` (`N person/people`); toast `N person/people assigned. Review links sent.` (Scheduled cycles: `. Review links go out on {start}`). If any assigned person lacks a manager for a picked role, dialog `N people need a reviewer` (table Employee / Missing / Reviewer select) with `Fix Later` (toast `Saved. Fix the missing reviewers from the cycle page.`) and `Use Branch Manager for All` (toast `Their branch manager will review them.`).
Empty copy: `No workers match these filters.` / `No one selected yet.`; search no hits uses the shared `No results found` state.
Pool: employees who are not managers, or are Foremen (`amPool`); it is **not** filtered by the cycle's reviewee role (**Unconfirmed**).
Defect to resolve: the drawer's `sel` set always starts empty (`openAssign` ignores `cfg.sel`), so re-opening it on a cycle that already has people and saving marks everyone not re-selected as Removed. See Open Questions.

#### 7.2 View Activity (audit log drawer)
Source: `layers/44-cycle-audit-log.js` (shell shared with `layers/40-version-history.js`).
Entry: kebab > `View Activity` on any non-draft cycle. Opens a 480 px right side drawer titled `Activity` (page stays usable), under the top nav; close X (tooltip `Close`). Newest first, grouped by month header (`Sep 2026`). Each item: event title, optional note (reason, count text), stamp `MM/DD/YYYY HH:MM AM/PM . {avatar} {user}`.
Event types (`CA_KINDS`):

| kind | Title | Note | Emitted by |
|---|---|---|---|
| `created` | Cycle created | - | Derived for all cycles (21 days before start); no explicit write |
| `edited` | Cycle edited | - | Live-cycle save (5) |
| `closed` | Cycle closed | reason | Close Cycle |
| `reopened` | Cycle reopened | reason | Reopen Cycle |
| `reopenclosed` | Reopened cycle closed | reason | Close on a reopened cycle |
| `cancelled` | Cycle cancelled | reason | Cancel Cycle (single) |
| `assigned` | Reviewees assigned | `N person/people` | Assign drawer |
| `unassigned` | Reviewees removed | `N person/people` | Assign drawer |
| `revassigned` | Reviewer assigned | `{names} as {role} reviewer for {reviewee}` | Assign Reviewer dialog |
| `revchanged` | Reviewer changed | - | **Defined but never emitted** |

Cycles that predate the log get Created, Closed/Cancelled, Reopened and participant entries derived from their own fields. User is hard-coded `CA_USER = "Anshika R."`. Not audited: extend, pause/resume, bulk cancel, participant Remove/Add Back/Reopen, reminders. No empty state (a cycle always shows at least Created). The Review Details `Audit Log` tab (flag `audit`, off) is a separate older per-review feed with an `Export` stub (toast `Audit log exported.`).

---

### 8. Linked data on Review Details: Outlier check / calibration (flag, hidden)
`Outlier check` tab appears only with flag `outlier` on and `c.calib` true; it renders `outlierPanel(c.id)` (`app.js:1980-1986`), the "One pass before results are shared" outlier workflow. Off by default; not documented further. **Unconfirmed** whether calibration is in V2 scope. Per-review actions `Start calibration`, `Open calibration`, `Approve this review`, `Send back to manager`, `Share with employee`, `Recall to correct`, `Resolve dispute` exist in `nextStep()` (`app.js:288-316`) and surface only in the V1 review drawer (`openPacket`) and the participant bulk `Share Results`.

---

### 9. Employee profile (Performance tab)

Source: `layers/23-employee-profile-panel.js`, `layers/09-employee-profile.js`, `layers/17:440-519`.
Entry: employee name link in Review Details tables or My Tasks (`openProfile(eid,'Performance & Skills', cid)`). Opens as a right slide-over dialog (closes with backdrop click, Esc).
- Header: photo, name, `code . role (Worker/Foreman/Office)`, history icon button (stub toast `Profile audit log opens here.`), status select Enabled/Disabled.
- Left nav (admin sees all): Employee Info, Projects, Cost Codes, Paystubs, Pay Rates, Benefits, Deductions, Reimbursements, Assignments, Credentials, Documents, **Performance**, Roles & Permissions, Attendance Exceptions, Awards. Only Employee Info (form with required `*` fields: First/Last name, Date of Birth, Job Title, Hire/Start Date, Role), Projects, Credentials, Assignments and Performance have content; the rest show `No {tab} on file.` Cancel/Save footer appears after any edit in Employee Info (Save toast `Saved.`). Employee Info fields do not persist (**Unconfirmed**).
- **Performance tab** order:
  1. **Overall Rating** card: level name (company scale), `Average across N shared review cycle(s)`, hero badge (one decimal; color by rounded level). Empty: `No rating yet` / `Shows here once a review cycle's results are shared`. When it scrolls away a sticky mini bar repeats it.
  2. Toolbar: segmented `As Reviewee (n)` / `As Reviewer (n)`; search (`Search cycles` / `Search cycles or people`, clear X).
  3. Status tiles (buttons, `All cycles`, `Active`, `Scheduled`, `Closed`, counts for the selected role).
  4. Cycle cards (collapsed by default; chevron expands; opened from a cycle, that card is expanded and the search is pre-filled with the cycle name). Card header: rating badge (closed cycles with a score) or type tile, name, `type . period/schedule`, status pill (`In Progress`, `Closed`...). Review rows (As Reviewee): reviewer name, `role . form . Due MM/DD/YYYY`, progress ring, actions `Assign Reviewer`, `Approve`/`Reject` icons, `Remind` icon (during cooldown replaced by gray `Reminded` badge with the 10-day tooltip), `View Review` with the review's rating value. Closed/archived cycles keep only `View Review`. `Results` row is not shown here; `View results` (final results dialog, admin only) exists in the drawer card.
  5. As Reviewer: one section per cycle in which the person reviews others, one row per reviewee.
- Empty states: `{First} isn't in any review cycle`, `{First} isn't reviewing anyone`, `No {active|scheduled|closed} cycles` + `... Try the other cards to see more.`, `No cycles match "{q}"`.
- Permissions: HR admin sees everyone; foremen see only their crew (`Performance details are private`).

---

### 10. Review Forms (templates) and editor

Source: `layers/34-listing-v2.js:173-221`, `layers/33-questionnaire-editor.js`, `layers/36`, `layers/37-cycle-form-preview.js`, `layers/40-version-history.js`, `app.js:1060-1200`.

#### 10.1 Listing
Tabs: `Published` (`Starter` instead when Empty scenario and starter forms exist), `Favourites`, `Drafts`, `Archive`. Toolbar as cycles: Search `Search form`, Filters, Columns, `Add Form` (hidden on Archive).
Columns: Form Name (locked) . Questions (gray count badge; click tooltip `Questions` with Rated / Not Rated counts) . Languages . Used in Review Cycles (first cycle + `+N` badge, click lists the rest) . Created By . Created On (hidden); Archive adds Archived By, Archived On (hidden); Drafts: Form Name . Last Modified By . Last Modified On (hidden).
Filters: Languages, Used in Review Cycles, Created By, Created On (+ Archived By/On on Archive; Drafts: Last Modified By/On).
Row actions: star toggle `Add to Favourites` / `Remove from Favourites` (not for Draft/Archived); Draft: `Continue Setup`; kebab: Published `Edit`, `Archive`; Archive `Republish`; Draft `Delete`.
Bulk (`tplBulkActs`): Published `Add to favourites`, `Archive` (only if all selected are Published); Favourites `Remove from favourites`, `Archive`; Drafts `Delete`; Archive `Republish`.
Empty copy: `No published review forms` / `Published forms show up here, ready to pick when you set up a review cycle.`; `No starter review forms`; `No favourites yet` / `Star the forms you use most and they'll show up here for quick access.`; `No draft review forms` / `Forms you save before publishing show up here, so you can finish them later.`; `No archived review forms` / `Forms you archive move here. Past reviews stay intact, and you can enable a form again anytime.`

Dialogs:
- Archive (row): title `Are you sure you want to archive?`; desc `Once archived, the template can't be used in new review cycles.[ Cycles already using it aren't affected.]`; note `You can still view it in the **Archive** tab of **Review Forms** and enable it again at any time.`; buttons `Cancel` / `Archive`. Toast `{name} archived. Cycles using it keep working.` + Undo. Bulk archive uses the same dialog with "the form / these forms" wording and toast `N review form(s) archived. Cycles using it keep working.`
- Delete draft (row): delete dialog `Delete review form`, `Are you sure you want to delete the review form draft <b>{name}</b>?`, note `Note that it will be permanently deleted.`, toast `Review form deleted.` + Undo. Bulk delete (V2 list) uses a reason-style dialog `Delete draft?` / `Delete N drafts?`, `{name} will be permanently deleted.` / `These drafts will be permanently deleted.`, confirm `Delete Draft(s)` (inconsistent with the row, see Open Questions).
- Republish (Archive): opens the editor on that form; it stays archived until republished (no Save as Draft on archived forms).
- Add Form with flag `starters` (off): modal `Create questionnaire` with starter cards (Field worker Self Review, Foreman crew review, 90-day new hire, Peer review, Upward review, Office employee) and `Blank questionnaire`; off opens a blank form directly.
- Add to favourites bulk toast `N review form(s) added to / removed from favourites.` with Undo.

#### 10.2 Editor layout
Header: `Exit` | title (`New Review Form` while name is empty; `Draft` badge for saved drafts) | Version History clock button (published forms only) | `Edit` / `Preview` segmented | `Save as Draft` (hidden for Active and Archived forms) | primary `Publish` / `Publish Changes` (Active) / `Republish` (Archived). Body: grey canvas with module cards (default "Cards" layout; "Sheet" variant is a Scenarios option) and a 560 px right settings panel (Review Form Settings, or Module Settings, or Question Settings). A gear icon button (`Review Form Settings`) reopens the panel when closed. The cursor starts in the form name.
Exit: no unsaved-changes prompt (goes straight to the list, or back to the cycle editor when opened from `Add Questionnaire`); a blank name is replaced by `New Review Form`.
Save as Draft: `Saving...` 1.2 s then `Saved` (same pattern as cycles).

#### 10.3 Content model and field rules (V2)
- Form: Name* (max 200, placeholder `Enter form name`, counter), Description (max 500, optional), Languages (multi-select, English always on and locked, `Español` optional; hint `Add Español to write the form in Spanish too.`).
- Modules (sections): `Add Module` (appends `Module N`; also inserts between modules), rename (max 200), description, duplicate (`{name} (copy)`), move up/down, drag to reorder, delete. Standard modules (Safety, Quality and rework, Attendance and reliability, Leadership) exist in code (`QE_STANDARD`); whether V2 exposes them is **Unconfirmed**.
- Questions per module: `Add Question` menu of types `Numeric scale` (1-5 scale with level names), `Single select`, `Multi-select`, `Short text` (shown "Short answer"), `Paragraph`, `Number`, `Date` (shown "Date picker"), `Checkbox`, `E-signature`. (`Star rating`, `Named-level scale`, `Attachment` exist in `QE_TYPES` but are not in the menu `QT`.) E-signature upload tab only with flag `sigUpload`.
- Question: text* (max 200; starts empty, placeholder `Enter question`), helper text (max 300), Required checkbox, for scales `Require a comment on ratings of 2 or lower`, options for selects (minimum 2, `Add Option`, delete, V2 options start empty), scale levels from Settings > Rating Scale (editable per question in the settings panel), layout field for box types, placeholder for Short text/Paragraph. Drag the grip or Move Up/Down to reorder; duplicate; delete.
- Validation on Publish (`qeErrors`, V2): `Enter a form name`; `Add at least one question`; per question `Enter a question`; per select/scale `Enter text for every option` / `Enter a label for every level`. Result: toast `Fix N item(s) first.`, editor switches to Edit/English, scrolls to first error; sidebar module rows show an error dot (`Has errors`).

#### 10.4 Translation (EN / ES)
- Turn on Español in Review Form Settings > Languages. Content groups (form, module, question) then show `English` / `Español` segmented control and, in Español, a `Translate with AI` link button translating every field in that group that has English text (prototype calls the public MyMemory API; success toast `Translated by AI. Check it before publishing.`, failure toast `Couldn't translate right now. Try again or type the Spanish.`).
- AI text is tagged `AI translation . Check` until the admin edits the field or marks it checked.
- Removing Español hides the Spanish text; adding it back on an already-published form clears all Spanish and restores default scale labels (before first publish everything typed is kept).
- Canvas (Edit) has no language switch on V2; Preview has English / Español (with a warning count badge of missing Spanish) and Web / Mobile App.
- Publish with unchecked AI text: dialog `Check AI translations first` / `N Spanish text(s) was/were translated by AI and haven't been checked. Spanish speakers see exactly what's written, so check each one before publishing.` Buttons `Review Translations` (goes to Español, Edit) / `Publish Anyway`.
- No rule forces Spanish to be complete before publishing (older copy: `Some questions have no Spanish text yet; Spanish speakers will see English for those.`).

#### 10.5 Preview and Publish
- Preview toggle: if there are unsaved changes, dialog (warning icon) title `You have unsaved changes`; desc `Save your changes before previewing, or discard them and preview the last saved version.`; buttons `Discard & Preview` / `Save & Preview`.
- Publish new/draft form: after validation and AI check, confirm dialog `Are you sure you want to publish?` / `Once published, this review form becomes available to use in your review cycles.` (`Keep Editing` / `Publish`), then success dialog `Review Form Published` / `<b>{name}</b> has been published successfully. You can now use it in your review cycles.` Closing returns to Review Forms (Published tab) or to the cycle editor that opened it (and selects the form for that reviewer row).
- Publish Changes on an Active form used by Active/Scheduled cycles: warning dialog `Publish changes?` / `Publishing these changes will create a new version of this form. Reviews already in progress will keep the version they started with.` with radio `Apply these changes to:` `Reviews not started` (default) / `New or upcoming cycles only`; buttons `Cancel` / `Publish Changes`. The radio value is not read (**Unconfirmed**). Active form not in use, or Republish: modal `Publish {name}?` `It becomes available in cycle setup.` with `Cancel` / `Publish`; toast `Published v{N}.`

#### 10.6 Form preview panel (from the cycle editor, Review Details, listings)
`previewTpl` / `wzPvOpen`: right slide-in panel (backdrop click, X, Esc closes) titled with the form name, sub `N questions . Available in English & Español`, same toolbar and Web/Mobile preview as the editor; answers are dummy. `Use This Form` shows only when opened from a reviewer row picker. Read-only review view (`wzPvView`) for submitted reviews shows `{role} . {reviewer}` and the submitted answers.

#### 10.7 Version history (published forms)
Clock button opens a 480 px side panel `Version History`; versions grouped by month, newest first; selecting one shows that version read-only in the preview; view-only (no restore/compare). Prototype data is derived: a published form has 5 versions, others 1 (button hidden when only one). Real version storage is **Unconfirmed**.

---

### 11. HR admin writing a review (My Tasks)
Source: `layers/36-review-write-editor.js`.
Entry: My Tasks `Start Review` / `Continue`. Full-page writer: header `Exit`, name (+ Draft/Submitted), `Save as Draft`, `Submit Review`; right 440 px Review Details panel (reviewee at a glance, credentials, Self Review, Additional notes). Exit with changes: `Are you sure you want to exit?` / `You can save this review as a draft and pick up where you left off from **My Tasks.**` Submit with nothing missing: `Are you sure you want to submit?` (`Keep Reviewing` / `Submit`); desc `Once submitted, <b>{name}</b>'s {review} is shared with the review cycle.` + edit note `You can still edit it until the {due date|cycle end date}.` Missing required answers (or rating <= 2 without comment, or certification acknowledgment) go straight to the error state. Success: `Review Submitted` with rating hero (`{name}'s review for <b>{cycle}</b> has been submitted.`) or the shared success dialog when unrated. Closing returns to the origin page. Edit note is always shown (`RW_EDIT_ALWAYS = true`).

---

### 12. Settings (company)
Source: `app.js:1455-1500` (`V.settings`), `layers/14:506-525`, `layers/15:19-31`, CSS `02-lumber-production.css` (end of file).
Entry: gear menu > Company settings. Left nav lists Time Tracking, Expenses, Payroll, Onboarding, General ledger, **HR** (the only live tab, opens by default), Company Info, API Integration, Form I-9, Org Chart; Payroll, Onboarding, General ledger and API Integration show a chevron; the others toast `{name} settings are unchanged.` There is **no separate Performance tab**: Performance settings live inside HR. The nav is sticky (`top:72px`, below the top bar) while the page scrolls; at 1100px and narrower it becomes a horizontal strip and is not sticky.
HR page ("Manage your team members and their account permissions here."). Sections in order, each a two-column row (title + description left, controls right):
1. **Employee Communication** > `Messaging`: one accordion grouped by uppercase subheaders **RESOURCES** (Active Users Message, open by default), **EMPLOYEE ONBOARDING**, **EMPLOYEE TERMINATION**, **LEARNING**, then **PERFORMANCE** (new): `Review to Complete`, `Self Review Ready`, `Reminder`, `Results Ready`, each with variable chips (`{cycleName}`, `{employeeName}`, `{link}`, `{dueDate}`), editable textarea, checkboxes `Include greetings in the message` / `Set to default message`. Below: `Edit SMS Template` and `Edit Email Template` role pickers. No save handler; EN/ES described in copy. **Unconfirmed** persistence.
2. **HR Settings**, **Job Titles** (table, kebab per row, `Add Job Title`), **Users**, **Employee Profile Information** (8 checkboxes), **HR Onboarding** (5 role pickers + Company Logo Usage), **Form I-9 Automation**, **Document Management**: **static copies of the existing HR page** for context. Controls toast `This HR setting is unchanged.`; nothing persists. Not part of the performance scope.
3. **Performance Rating Scale**: 5 level-name inputs next to the level badge (Numbers 1-5; Stars tab only with `stars` flag). Saves on change, toast `Rating scale saved.` Used by every cycle and form.
4. **Performance Cycle Reopening**: `Who can reopen it?` multi-select (shared multi-select, same bordered field as the HR role pickers): Admin and HR Admin are locked (always included, cannot be removed; tooltip `{role}s can always reopen a cycle`); optional HR Manager, Reporting Manager, Crew Manager, Project Manager, Department Manager, Branch Manager. Each change toasts `Saved. Applies to all cycles.` Only the roles `Admin` (HR admin session) and `HR Manager` map to a signed-in role in code (`CS_ROLE_NAME`); manager roles have no matching prototype user (**Unconfirmed**).
Old per-cycle defaults (`selfVis`, `results`) moved into each cycle (editor Evaluation & Scoring); `D.settings` keeps them only as the starting value.

---

### 13. Other admin surfaces present but not part of V2 Performance
- `users` view (Resources, `app.js:1777`) reachable from the nav "Resources" item; not Performance. **Unconfirmed** scope.
- `V.auto` (Automatic Reviews) is hidden (`app.js:1837` note) and not in `ROLE_OK.admin`.
- Goals, Feedback & Notes, Corrective action, Reports (`NAV`, `app.js:429`) are earlier-version nav items not present in `ROLE_NAV.admin`.
- Scenarios panel (bottom bar) and dev notes are prototype tools, not product.

---

### 14. Open questions and ambiguities

1. **Exit navigation target**: `fcExit` / `fcExitSave` / `fcExitDiscard` pass `cycTab:"Draft"`, but the V2 tab id is `Drafts`; the list falls back to Active. Intended behavior is presumably Drafts.
2. **Create status threshold**: `createCycle` decides Scheduled vs Active by comparing start to hard-coded `2026-11-03`, while prototype today is `Oct 14, 2026`. What should "today" be in production (start date after today = Scheduled; today = Active)?
3. **Assign drawer re-save removes existing people** (selection set starts empty; existing members are not pre-selected or hidden). Confirm intended: pre-select current members? Next button label is "Next" but saves.
4. **Assign pool** is not filtered by the cycle's reviewee role; confirm whether it should be (and whether eligible employees from "Eligibility criteria" are auto-added at start).
5. **Eligibility criteria** auto-add behavior, and **peer auto-approval** (`peerAuto`): the Overview shows "Auto-approved / Needs approval" and the worker app reads it, but the editor has no control for it. Also peer approval is described as "admin or reporting manager" (field description) vs "approved by their manager" (summary).
6. **Overdue tab** on Participants: DECISIONS.md describes a red-badge Overdue tab; code only shows All / Needs attention / Removed (Overdue is a hidden list definition).
7. **Reminders**: no automatic reminder/escalation rules in the editor; `Send reminders` dialog's radio choice (everyone / overdue only / managers only) is not used; pause's "shift due dates" checkbox and publish's "Apply these changes to" radio are not read. Should these be functional?
8. **Live-edit copy claim** that "Changes to review forms will also reopen submitted reviews for resubmission" is not implemented in the prototype.
9. **User identity**: audit log user "Anshika R." vs created-by "Rachel Kim". Use the signed-in admin in production.
10. **Audit coverage**: `revchanged` is defined but never written; extend, pause/resume, bulk cancel, participant remove/restore/reopen are not audited. Which events are required? The older `Audit Log` tab (flag) vs the View Activity drawer: keep both?
11. **Copy inconsistencies**: row Archive dialog says "template" while the bulk one says "form"; row delete (dialog) vs bulk delete (reason dialog) for forms; editor "Reviewers view Self Review" options use older wording (`After the cycle ends`) while the cycle Overview V2 wording uses `Before writing their review` / `After submitting their review`; reviewer Due Date copy `after cycle starts` option exists in editor and Overview.
12. **Project Completion Review**: no schedule field in the editor; hidden unless flag; confirm intended fields and behavior.
13. **Reopen permissions**: Settings lists manager roles that can reopen, but only Admin/HR Manager map to prototype users; where does a manager reopen from?
14. **Review Form specifics**: standard modules in V2, version storage and restore, whether Spanish must be complete to publish, MyMemory API vs real AI service, Attachment/Star types excluded from the menu.
15. **Settings > Employee Communication** and Employee Info edits have no persistence; confirm scope.
16. **Column default sort order** and default tab after Scenarios "Empty" state are not defined in code.
17. **V1 vs V2**: V1 (`Add Review Cycle` button, old wizard remnants, Closed tab, pattern picker) is only reachable via Scenarios; confirm V1 is out of scope.

---

# Part 3. Payroll Admin


Sources (all under `public/js/` unless noted): `layers/24-payroll-viewer.js` (core), `layers/34-listing-v2.js` (V2 My Tasks + Review Cycles), `layers/36-review-write-editor.js`, `layers/06-admin-dashboard.js` (shared My Tasks rows), `layers/17-cycle-detail-layout.js` (shared cycle detail), `layers/12-create-then-assign.js`, `scenarios.js`, `topnav.js`, `dev-notes.js`, `app.js` (settings seed line 220, reopen modal line ~408), `src/styles/20-payroll-viewer.css`, `DECISIONS.md` line 65.
Later layers override earlier ones; V2 is the default (`PAGE_VER.cycles==="v2"`, layer 34).

### 1. Role summary
Persona: **Priya Shah, payroll admin**. Two jobs in the prototype:
1. **View-only** access to review cycles: cycle status and final results, nothing else (24 header comment).
2. **Reviewer** on V2: she is asked to give peer reviews and sees them in My Tasks (34 `prTasks`, 24 `PR_ME`).
DECISIONS.md: "Payroll admin V2 = My Tasks + view-only Review Cycles."
Dev note (`dev-notes.js:78`): "Sees status and final results, never individual written comments." (See Open Questions: enforcement not verified.)

### 2. Entry / switching
- Prototype only: Scenarios menu (floating button bottom-left, Cmd/Ctrl+/) > user "Payroll admin — Priya Shah · view-only cycle status and results" (`scenarios.js:9`); also the top-nav role list (`topnav.js:41`).
- Switching calls `setRole("payroll")`: clears open layers, navigates to role home, toast "Viewing as Priya Shah, payroll admin (view only)." (24:39-42).
- Role home: V2 -> My Tasks (`home`); V1 -> Review Cycles (34:38).
- Production role assignment/authentication: **Unconfirmed / not prototyped.**
- Allowed views (route guard `ROLE_OK`): `cycles`, `cycle`, plus `home`, `write` on V2 (24:10, 34:37). Any other view redirects to role home (app.js:1854). Not allowed: wizard (New Review Cycle), templates/Questionnaires, builder, settings, users, crews, check-in.
- V1/V2 switch (Scenarios > Performance page) changes payroll nav; V1 option is locked in the prototype menu (`scenarios.js` LOCKED), so V2 is the intended design.

### 3. Navigation
- V2: Performance lives under the **HR** top-nav menu as a plain link (`topnav.js`). Page header "Performance" with two tabs: **My Tasks** (count badge = open tasks) and **Review Cycles** (count badge = cycles across Active + Scheduled + Archive) (34 `PERF_TABS_PR`, `perfTabCount`).
- V1: only "Review Cycles" (24:8).
- No Overview stats, no Questionnaires tab, no Settings.

### 4. Flow A — My Tasks (V2)
Entry: role home, or Performance > My Tasks.
Steps:
1. Page shows card "My Tasks" with review rows only (no subheader; single task kind) — `prHome`, `mtGroup(T,"review","")`.
2. Tasks = reviews assigned to Priya in cycles whose status is Active or Paused, where she is the manager reviewer (`p.mgr.by`) or a peer (`p.peers[].by`) and the review is not Submitted; pending-approval peer nominations are excluded. Removed participants excluded (34 `prTasks`).
3. Sorted by due date (phase end of manager or peer/self phase), then reviewee name.
4. Reviewee names are plain text (no profile link; payroll has no employee profiles) (34 `mtName`).
5. Row action: **Start Review** (not started) or **Continue** (in progress, with progress bar) -> opens review writer (`openWrite`, layer 36; `rwOn` allows role payroll on V2). Writer identity = Priya (`rwMe`).
Result: she submits peer/manager reviews like an admin reviewer. Submit mechanics are shared with the admin writer (not payroll-specific; see layer 36).
Seed data: three peer reviews in "2026 Annual Review — Office" (David Chen In progress, Megan Ross and Ben Turner Not started) (24 `prTasksSeed`).
Scenarios:
- Empty (new company, `S.newCo`): `prTasks()` returns []; card shows empty state "You're all caught up — Reviews you're asked to give show up here."
- No tasks left: same empty state.
- V1: no My Tasks; `V.home` redirects to Review Cycles.
- Task badge counts only open tasks; tab count updates accordingly.

### 5. Flow B — Review Cycles list (view only)
Entry: Performance > Review Cycles (V2: `cyclesPayrollV2`, 34:133-153; V1: `V.cycles` in 24:44-60).
Steps:
1. Header + segmented status control: **Active** (includes Paused), **Scheduled**, **Archive** (Closed + Cancelled; V1 label "Closed"). Count per tab. Draft and Reopened tabs are NOT shown.
2. Search by cycle name (live filter). Shared filter logic `lsFilterRows("cycles")` is applied if present; whether payroll gets a Filters button in V2 toolbar: **Unconfirmed** (toolbar built with `lsV2Tools`, no payroll-specific filter UI).
3. Table: same columns as HR admin (user-chosen via `clColsOn()`, sortable `lsTh`), no checkbox column, no status dot, no actions column; the name column is the pinned first column. Extra last column **Results**: "N of M" (final reviews of live participants) with "final" suffix when all are final; "—" if no participants.
4. Click or Enter on a row opens Review Details (Overview tab).
Result: read-only listing. No Add Cycle, no bulk bar, no Assign, no kebab menu, no Continue Setup, no Reopen.
Scenarios:
- Empty tab: empty state copy `CL_PR_EMPTY` (Active "No active review cycles…", Scheduled "No scheduled review cycles…", Archive "No archived review cycles…"). Whole-company empty (no cycles at all): `tabEmpty` variant of `lsV2Empty`.
- Search with no match: shared empty state.
- Pagination footer shown above 25 rows (shared `pgFoot`).
- Draft cycles are hidden and a direct link to one redirects to list (24:64).
- HR-admin dev note: "Same table, view only: no kebab, no Add button, no bulk selection." (`dev-notes.js:30`).

### 6. Flow C — Review Details (view only)
Entry: row click, or direct cycle nav.
Steps:
1. Header: type tile, name, status badge, subline (reviewee, type, period, created by/on). Header actions hidden: Assign, kebab (More), Resume, Reopen (CSS `.ro-payroll .cd-acts{display:none}`, `20-payroll-viewer.css`).
2. Tabs limited to **Overview** and **Participants** (24:62 filters `cd-tabs`). Other tab keys (Audit Log, Linked Cycles, Outlier check, etc.) fall back to Overview (24:64).
3. **Overview**: the shared admin Overview (summary + settings cards, `cdOverview`) with all card Edit buttons hidden (`.ro-payroll .cs-edit{display:none}`). Which cards appear/what data is exposed: **Unconfirmed** (shared markup, not payroll-filtered in code read).
4. **Participants**: custom read-only table (24:68-83), see below.
Participants table:
- Toolbar: segmented quick filter **All / Not Started / In Progress / Completed** (with counts), search "Search participants" (by reviewee name), **Export** button.
- Columns: **Reviewee** (avatar, name, title · crew), **Reviewers** (count; hover tooltip lists reviewer names), **Status** pill, **Final Result**.
- Sorted by name A-Z; paginated (`pk` per cycle+filter); removed participants excluded.
- Reviewers count = assigned reviewers excluding self/reviewee role, missing and pending-approval slots.
- Status (derived, 3-step): **Completed** once the review is final (state in DONE list or Disputed/Recalled); **Not Started** if no assigned review has started; else **In progress**.
- Final Result: rating number + level name from `D.settings.levels` (calibrated rating `adj` if present, else `rating`); a "Calibrated" chip (tooltip "Calibrated from X") when adjusted. Shows "Pending" if not final; "No rating" if final but unrated.
- Export: prototype only fires toast "Results exported for <cycle>." — file format/columns **Unconfirmed / not prototyped**.
Scenarios: empty (no participants / no search match) shows empty states ("No participants here" / "No participants match “…”"); closed, scheduled, paused cycles all viewable.

### 7. "Status and final results" visibility setting
- Seeded as `D.settings.payrollView:"Status and final results"` (`app.js:220`). It is **never read or rendered** anywhere else in code; `POLS` (the settings list) is empty. So there is **no UI, no options list, and no behavior switch** in the prototype.
- Behavior actually hard-coded: payroll sees status + final result (calibrated rating) only. Any alternative options (e.g. status only / none): **Unconfirmed, not prototyped**. Treat the setting as intended-but-not-prototyped; PM must define options and where it lives (company Performance settings, V.settings in app.js:1456 area).
- Related, separate settings: `reopenBy:["Admin","HR Admin"]` (who may reopen; Payroll admin not in default) and `results:"After cycle closes"` (reviewee visibility). Payroll visibility timing relative to these (e.g., can payroll see results before cycle close / before sharing?) is **Unconfirmed**: code shows final results as soon as a review is approved/done (`prFinal`), regardless of share phase.

### 8. Notifications
- Only prototyped mention: Reopen a review modal (`actReopen`, app.js:~408) has "Notify when it's closed again" with checkboxes Employee (checked), Manager (checked), **Payroll admin (unchecked by default)**. Per-review reopen, HR/Admin action. Whether the notification is actually sent/handled: not prototyped (checkboxes unused by `onOk`).
- Cycle-level reopen notifying payroll (layers for Reopened tab / reopen due dates and reminder rules): payroll recipient **Unconfirmed**; grep found no payroll reference in those layers.
- Review-to-complete / reminders to payroll admin for her My Tasks reviews: **Unconfirmed**. Notification channel/in-app inbox for payroll: **not prototyped**.

### 9. Differences from HR admin
| Area | HR admin | Payroll admin |
|---|---|---|
| Nav | Overview/My Tasks, Review Cycles, Questionnaires, Settings, Users | My Tasks (V2), Review Cycles only |
| Cycle list tabs | Active, Scheduled, Drafts, Reopened, Archive | Active, Scheduled, Archive |
| Create/Assign/Edit/Pause/Resume/Reopen/Cancel/extend | Yes | No (hidden) |
| Bulk select, row kebab, status dot | Yes | No |
| Results column | No | Yes ("N of M final") |
| Cycle detail tabs | Overview, Participants, Linked, Audit Log, etc. | Overview, Participants only |
| Participants table | Full: reviewers per type, actions, kebabs, export | Reviewee, Reviewers (count), Status (3-step), Final Result, Export |
| Written comments | Yes | Not shown in the viewer (dev note) |
| Employee profiles | Linked | Plain text names |
| My Tasks task kinds | Several (subheaders) | Reviews only |
| Review writing | Yes | Yes, own assigned reviews only |

### 10. Permissions matrix (prototype behavior)
| Capability | HR admin | Payroll admin | Worker |
|---|---|---|---|
| View cycle list / details | Yes | Yes (no Drafts) | No |
| View participant status | Yes | Yes | No |
| View final results | Yes | Yes (rating + calibrated flag) | Own only (received reviews, layer 26) |
| View written comments | Yes | No (intended per dev note; not code-enforced, Unconfirmed) | Own received only |
| Create/edit/assign/reopen cycles | Yes | No | No |
| Manage review forms / settings / users | Yes | No | No |
| Write reviews assigned to them | Yes | Yes (V2) | Yes (phone sheet, layer 41; payroll never sees this) |
| Export | Yes | Export (toast only) | No |
Manager/foreman/superintendent roles are out of scope here (menu-locked).

### 11. Intended but not prototyped / gaps
- Real visibility setting UI and options (section 7).
- Export file output.
- Payroll notification delivery.
- Filters/Columns on payroll Review Cycles V2 toolbar (partially inherited, unverified).
- Access to payroll-specific data (pay impact of ratings) — nothing in code; do not assume.
- V1 payroll flow exists but V1 is locked in the scenario menu.

### 12. Open questions
1. What are the options of "Payroll admin sees" setting, where does it live, and who edits it?
2. Does "final results" mean only after calibration/sharing, or as soon as approved (prototype)? Should it respect "Results visible after cycle closes"?
3. Is payroll allowed to see written comments anywhere (Overview cards, cycle details)? Enforcement needed server-side.
4. What does Export contain (columns, format, scope: current filter vs. all)?
5. Should payroll be a notification recipient for reopen/close events, and is the unchecked default correct?
6. Can payroll admin also be a manager reviewer, and are their reviews subject to the same reminder/due-date rules?
7. Does payroll see cycles scoped by audience/location, or all company cycles?

---

# Part 4. Worker views


Scope: (A) the Lumber mobile worker app (phone), (B) the foreman "My Reviews" web view.
Source paths are under `public/js/` (layers override earlier ones; latest wins). Anything not proven by code is marked **Unconfirmed**.
This is a prototype: all data is in-memory demo data (`D`, `S`). "Today" is fixed at Tue 11/03/2026 (`wSoon`, `wHome`). Dates display MM/DD/YYYY (`wMDY`, 08-worker-app.js).

---
### A. Worker mobile app

#### A1. Entry and shell
- **Entry points**: (1) normal site, role "Worker app" (`ROLE_NAV.worker`, `ROLE_HOME.worker="checkin"`, app.js:1839; `V.checkin` renders only the phone, 08); (2) standalone `/?app` (43-worker-standalone.js): adds `body.appmode`, forces `S.role="worker"`, `S.view="checkin"`, hides web header and role switching.
- **Phone frame**: iPhone-style mockup (`workerPhone`: side keys, Dynamic Island, status bar 9:41, home indicator). Per the 43 comment, on a real phone the frame, fake status bar and on-screen keyboard are dropped so the app fills the screen. Mechanism is in CSS (src/styles/10-worker-app.css, not read): **Unconfirmed**.
- **Persona**: hard-coded worker Miguel Torres; foreman Luis Delgado (08, 26, 39). Real app: current signed-in worker (**Unconfirmed** how identity is supplied).
- **Screens** (`WA().scr`): `home` (dark; Work Time / Break Time / Time Card / Clock In-Out, bell with red dot when open tasks exist) · `menu` (Documents, My Tasks, My Courses, Performance + open-task badge, Settings) · `list` · `loading` (700 ms spinner) · `form` · `saving` (700 ms) · `done` · `nominate` · `result`. Only the Performance menu row and the bell go to the review list; Documents / My Tasks / My Courses / Settings / Time Card just toast (out of scope for this module). Clock In/Out is a local toggle only.
- **Language**: EN/ES. Page-level `WA().lang`; strings in `WX.EN/WX.ES`. EN/ES segmented switch on the form top bar (not shown on submitted forms or received reviews).
- **Refresh / deep link** (28-refresh-keeps-page.js): hash records `ws` (screen), `wi` (item), `wr` (received review cid), `wl` (language). Cmd+R keeps state; hard refresh reopens the same screen with nothing typed (form reopens blank; nominate reopens empty unless already sent). Prototype testing aid, not a product requirement.
- **Screen transitions** (42): list to form / nominate / result pushes in from right, back pushes out. Loading to form and re-renders do not animate.

#### A2. Performance Reviews list and tabs
- **Entry**: menu > Performance, or bell. Header "Performance Reviews" with back to home.
- **Tabs** (26-worker-received-reviews.js `wrTabs`, shared segmented `btnGroup`): **To-do** (count = open items, hidden if 0) and **For me** (count = every review about the worker, incl. locked; hidden if 0). Default tab "todo".
- **Progress strip** (To-do tab): `done/total Completed` + bar, counted over all items including done ones (08 `wList`).
- **Ordering**: To-do tab lists open items first, then completed items (done rows show a green check). Nominate peers is always first in the list (39 `wItems`).
- **Row**: leading status icon, bold title (cycle name), meta line `Due/Overdue/Submitted date • who-or-subtext`, chevron. Rows have a pressed state.

##### Task kinds in the To-do list (demo data, `wItems`, 08 + 39)
| Kind | Title / meta | Form | Notes |
|---|---|---|---|
| Nominate peers | "Nominate peers: Q4 2026 Check-in", sub "Up to N peers" | Own screen (A4) | N from cycle peer limit |
| Self Review | cycle name, "Self" | Template `t1` (same object admin edits) | Wording is "Self Review" (renamed from Self-evaluation, DECISIONS.md) |
| Peer review | cycle name, "For <person>", "Anonymous · 5 questions" | 5 fixed questions (`PEERQ`) | Anonymous; credentials-ack checkbox required |
| Manager review | **Not in the worker app.** Written by foreman on the web (section B). | | The worker only sees the result under "For me". |

Real data model for which tasks appear, who the peers are, due dates: **Unconfirmed** (all hard-coded in `wItems`: q4 Self due from cycle phase "self" or "Oct 12, 2026" and `over:true`; peer Jose due 11/05/2026; peer Carlos due 11/17/2026; q3 and q2 Self already submitted).

##### Row states
| State | Condition | Icon | Meta text |
|---|---|---|---|
| Not started / due | not done, no draft, not overdue, not soon | empty gray circle | "Due MM/DD/YYYY" (gray) |
| Draft (in progress) | draft answers exist (`wPct>0`) | progress ring (% of questions answered, green arc from 12 o'clock) | still shows due text |
| Due soon | due 0 to 2 days from 11/03/2026 (`wSoon`) | amber alert-triangle | "Due ..." in yellow |
| Overdue | `it.over` | red alert-circle | "Overdue MM/DD/YYYY" (red) |
| Submitted | `it.done` | green check | "Submitted MM/DD/YYYY" |
- Overdue has priority only after "soon" in code order (soon checked first, then over). Overdue is a hard-coded flag, not computed from today: rule for real data **Unconfirmed**.
- Overdue items remain openable and submittable; submitting a Self Review that was overdue clears the packet's `Overdue` exception (08 `wSubmit`).

#### A3. Review form (Self Review / Peer review)
**Entry**: tap a row. Spanish-capable forms first show the language sheet (below). Submitted rows open read-only.
**Layout** (08 `wForm`, 41 override):
- Slim sticky top bar: back, form/cycle title (appears once the big heading scrolls away), EN/ES switch (hidden when submitted). Bar stroke shows only after scroll (`wrsEdges`).
- Scrolling header: h1 = cycle name; meta line `Self` or reviewee name • `Anonymous` (peer) • due badge, or `Submitted MM/DD/YYYY`.
- "Review Details" secondary button (only if a packet is found) opens a bottom sheet (A3.4).
- Error banner when validation failed: "N question(s) need attention before you can submit. They're marked in red below." (ES variant exists).
- Form block: form name + template description (EN/ES), then modules/sections with questions.
- Footer (not shown when submitted): `Save` (secondary) + `Submit` (primary). Footer stroke shows when more content below.

**Steps**
1. Tap task row. Spinner ~700 ms, then form. Draft answers from `D.wdraft[item]` prefill.
2. If template offers both EN and ES and item not done: bottom sheet "Select a language for review" (radio English / Español, button "Start Review") appears ~760 ms after the page opens. Close X leaves the page open in the current language; Start Review sets language. (41 `wrsBoth`, `wGo`)
3. Answer questions. Answers are read from the DOM into `WA().ans` and `D.wdraft` on every input.
4. Optional: Save (A3.2). Required: Submit (A3.3).

**Question types** (`QT`, app.js:1125, rendered by `field`/`formBody`; the worker app uses `formBody`, mode web): Numeric scale (1 to 5 with level names from settings), Single select, Multi-select, Short text, Paragraph, Number, Date, Checkbox, E-signature. Also handled in readForm: Star rating, Named-level scale (used by received review). Per-question: required `*`, help text, EN/ES text, "Only: <cond>" tag. Exact mobile rendering of Date/Number/Attachment fields: **Unconfirmed** (`field()` not read).
- **No voice/mic answers** (DECISIONS.md:67). `WX.*.note` ("Type or hold the mic") exists in strings but its use is **Unconfirmed**; treat as removed.
- **E-signature**: inline field with Type / Draw / Upload tabs (PNG or JPG, max 2 MB; Clear, View, Remove). Typed = name text; drawn/uploaded = image data URL stored as the answer (app.js:1540+). Is it required? Only if the question has `req`. The default Self template ends with a required "Sign to confirm these are your answers" (app.js:1485). Template used by `t1` may differ (admin-editable): **Unconfirmed**.

**Validation on Submit** (`waErrors`, 08)
- A question is in error if `req` and answer is empty / false / empty array.
- Low-rating rule: if question has `low` and rating <= 2, an "Explain your rating" textarea appears and is required (error "Add a reason for this rating."). On the worker's own Self Review the "employee will see this" hint is omitted (`self:true`).
- Peer reviews only: "I've reviewed <First>'s credentials." checkbox must be checked (error "Confirm you've reviewed their credentials to submit."). Not shown on Self Review.
- Conditional questions (`cond`) are NOT excluded from validation in the worker app code (the web foreman form skips them for non-Lead/Foreman). Whether that is intended: **Unconfirmed**.
- On failure: no submit, errors marked, auto-scroll to first error, toast "N question(s) to finish before submitting." (ES: "Responda las preguntas obligatorias."). After the first failure, errors re-evaluate live on each change (`waChange`).

**A3.2 Save as Draft** (button label "Save"; DECISIONS says "Save as Draft")
- Click: label "Saving..." (disabled, busy) for 1.2 s, then "Saved" (disabled) until any answer changes, then "Save" again (`wDraft`, `wDraftSync`).
- Draft persisted in `D.wdraft[id]`; no required-field validation. A saved draft shows the progress ring in the list. Server persistence, autosave: **Unconfirmed** (no autosave in the worker app code; the "draft saves automatically" text is foreman web only).
- Leaving the form via back keeps whatever was typed in `D.wdraft` (collected on every input), without pressing Save. Product intent: **Unconfirmed**.

**A3.3 Submit**
1. Validate (above). 2. No confirm dialog in the worker app. 3. Screen "saving" (button shows "..."), 700 ms. 4. Writes `D.wdone[id]` with date "Nov 3, 2026" (fixed demo), clears draft. 5. Self Review q4 additionally sets the packet `self.st="Submitted"`, stores answers on the packet, clears Overdue exception, logs "Self check-in submitted from the Lumber app". 6. Shows Success screen (A6).
- Submitted forms are read-only: answers shown disabled; peer credentials confirmation stays visible ticked; no footer; no language switch. No edit-after-submit in the worker app (the cycle setting "Allow edits after submission" is not honored here: **Unconfirmed**).
- Reopen for resubmission: **no worker-side handling found** (no "reopened" state in 08/26/39/41). Admin reopen exists elsewhere (reopen tab, DECISIONS/ea66cb9 commit) but how a reopened worker task appears on the phone is **Unconfirmed**.

**A3.4 "Review Details" bottom sheet** (41-worker-review-sheet.js)
- Opens from the "Review Details" button; slides up with scrim, X to close; header "Review details: <Reviewee name>". Header/footer strokes appear only when body overflows.
- Content = the web Review Details panel built by `rwRows/rwSelfCard/rwCredsCard/rwCredsLast` (At a glance, Self Review summary, Additional notes "From HR" = cycle description, Credentials). Reviewee name plain text (no profile link), tooltips removed.
- For the worker's own Self Review the packet is Miguel's own; for a peer review it is the reviewee's packet. What a peer may see of the reviewee (privacy): **Unconfirmed**.
- Self Review card visibility follows cycle "Reviewers view Self Review" (`selfVis`: Hidden until cycle end / After reviewer submits / During review) as built by `rwSelfCard`; exact output for a worker looking at the reviewee: **Unconfirmed**.
- Not shown on home, menu, list, loading, nominate screens.

#### A4. Nominate peers
**Entry**: first row of the To-do list ("Nominate peers: Q4 2026 Check-in", sub "Up to N peers"); opens `nominate` screen directly (no loading), search field auto-focuses (39 `wGo`).
**Rules**
- Limit N = cycle reviewer setting "Peers up to N" (`csRx(c).peerMode==="count"&&peerMax`), default **3** if not set (`wnMax`). Cycle used is hard-coded c1.
- Candidate pool (`wnPeople`): Field employees, not Terminated, not self, not own foreman. Already-picked people are excluded from suggestions.
- Search: prefix match on any word of the name (`startsWith`), case-insensitive; placeholder "Search peers". Clear (x) button when text present.
**Steps**
1. Open screen. Header shows title, helper text "You can nominate up to N peer(s). HR approves your picks before they get the review.", progress "X of N added" with bar (animated), due/chip.
2. Focus search. A floating suggestions dropdown (outside the scroll area, positioned under the field, ends above the keyboard) lists coworkers: avatar, name, title. Tap a row to add (text clears, search stays focused if room left).
3. Picks appear as removable chips (x icon with accessible "Remove <name>").
4. When picks = N: field disabled, dropdown shows "Limit reached. Remove someone to add another.", note shown under chips. Remove a chip to re-enable.
5. Empty search result: "No coworkers match your search."
6. When scrolled, a mini top bar shows title + progress next to back.
7. "Submit for Approval" (disabled until at least 1 pick). Click: picks are added to the worker's c1 packet as pending peers (`ap:"pending"`, or `Not started` without `ap` if the cycle has `peerAuto`), audit log "Nominated N peers from the Lumber app: ...", `D.wnom={on:"11/03/2026",names}`, back to list, toast "Nominations sent to HR for approval." (ES provided).
**After submit**: reopening shows read-only list, "Submitted on 11/03/2026", per-person status chip: Awaiting Approval (yellow) / Approved (green) / Not approved (red; person removed from packet by admin). Row on the list becomes done (green check). No editing after sending.
- Demo quirk: the 2nd pick is auto-approved to show the green chip (`i===1`). Not product behavior.
- Minimum of 1 pick: enforced by disabled button. Minimum required by cycle: **Unconfirmed**.
- Approval flow (HR approve/reject, notifying worker): handled in admin app; worker only reads status from the packet.
- Nominating when cycle peer review is off, or when nomination window closed: **Unconfirmed** (not handled).

#### A5. Received reviews ("For me" tab)
**Entry**: Performance Reviews > "For me" tab (26). Intro text key `meSub` exists but is not rendered in the list code (**Unconfirmed**).
**List rows**
- Shared reviews first (newest first), then running cycles as locked rows.
- Submitted/shared row: score badge (shared `cdScoreBadge(rating)`) in leading slot, title "Q3 2026 Check-in" (ES "Registro Q3 2026"), meta `Submitted MM/DD/YYYY • <manager name>`, chevron, tappable.
- Locked rows (cycle Active, not shared): not tappable, `aria-disabled`; meta = `Not Started` or `In Progress` • manager name; in progress shows a progress ring from the manager's review progress; not started shows an empty circle. The worker sees the *manager review status*, not content.
- Empty: "No reviews about you yet."
**Visibility rules** (`wrShared`, `WR_VISIBLE`): a review is openable only if the packet is not `Removed`, AND (packet status is Shared / Acknowledged / Disputed, OR the cycle is Closed), AND has a rating (`adj` or `rating`). Otherwise hidden/locked as above.
- Hidden entirely (not even locked) if packet is Removed or the manager review is Abandoned, or cycle not Active.
- The admin setting "Results shared: After cycle closes" (`D.settings.results`, "Share results" phase date) is NOT read by the worker app; visibility is derived only from packet status/cycle status. Mapping of other settings (anonymity, what content is shared, "include ratings/comments/goals/certs" `incl`) to the worker view: **Unconfirmed**.
- The old locked-row copy "Results shared <date>" (`notYet`, `when`) is computed but not displayed in the current row markup: **Unconfirmed** intent.
**Open a review** (`wResult`, default design; old stars/area screen behind `FEATURES.oldReceived`, locked off in scenarios.js)
1. Tap row, push-in. 2. Screen is the review form screen, read-only: top bar back (no EN/ES switch), h1 cycle title, meta `<Manager> • Submitted MM/DD/YYYY • [Acknowledged chip]`. 3. Rating hero card (`wzPvRating`: score, level name) above form block titled "Manager Review". 4. Modules "Overall" (Overall comments paragraph) and "By area" (5 named-level scale rows: Trade skill, Safety, Quality and rework, Attendance and reliability, Teamwork; each with optional comment). 5. Review Details button removed.
- Ack: if not acknowledged, footer shows secondary "Acknowledge" and note "Acknowledging means you saw it, not that you agree." Tap sets packet st `Acknowledged`, log "Acknowledged from the Lumber app", snackbar (shared component) "Acknowledged / This means you saw it, not that you agree." Acknowledged or Closed-cycle reviews show a green "Acknowledged" chip and no footer.
- Required ack setting (`ack:true` in cycle wizard default) is not enforced to block anything; **Unconfirmed** whether ack is optional in real app.
- Contributing foreman notes (Q3, Tom Hayes): added to the packet data but only rendered by the old screen (`wResultOld`); the default screen does not show them. **Unconfirmed** whether the worker should see contributor notes.
- Disputed state: included as visible, but no dispute entry point or state badge on the phone: **Unconfirmed**.
- Self Review (submitted) screen: inline results card is removed; if the cycle's review is shared, the rating card shows at top of the Self Review (26 `wForm` override).

#### A6. Success screens (41 `wDone`)
- Shown after Submit of Self Review or peer review. Layout: X (top left) and Close button go back to list; "Next Review" primary button goes to the next not-done non-nominate item (hidden when none, Close then fills the row).
- Copy: title "Review Submitted" (ES "Evaluación enviada"). Self: "Your review for <cycle> has been submitted. Your manager will review it soon." Peer: "Your anonymous review of <Name> for <cycle> has been submitted. Thanks for your feedback."
- Rated card (average of Numeric scale / Star rating answers 1 to 5, rounded; level name from settings): shown only when the form has such answers and `FEATURES.ratedSuccess!==false`. Peer review also shows it (because it has numeric answers); whether a peer's score should be revealed to the reviewer: **Unconfirmed**.
- Nominate peers submit does NOT use this screen (back to list + toast).
- Received-review acknowledge uses a snackbar, not this screen.

#### A7. On-screen keyboard (42-worker-keyboard.js)
- Prototype-only iOS-style QWERTY keyboard drawn at the bottom of the phone screen; appears (CSS `:has`) while a text input/textarea in the phone is focused; keys insert into the focused field; return = newline in textarea, blur in single-line input; backspace; shift and 123 are decorative. Page above shrinks; the focused field scrolls into view (center, smooth). Re-render while typing keeps keyboard still (no replay).
- Excluded inputs: checkbox, radio, button, submit, file, range, color.
- Real device: native keyboard; frame keyboard dropped in `?app` on a real phone (comment only). Requirements for a native build: field must stay visible above keyboard; floating nominee dropdown must end above keyboard.

#### A8. Cross-cutting
- Tooltips are removed on mobile (touch).
- Back from the form always returns to the list (`wGo('list')`) and closes any open sheet.
- EN/ES applies to titles, sub-text, form text, banners, success screens, snackbars, nominate screen. Form content languages depend on template `langs`; a template offered in one language skips the language sheet.
- Accessibility labels exist for back, close, remove chip, language group (radiogroup), progress ring (`aria-label` "N% complete"), error banner `live`.

---
### B. Foreman "My Reviews" (web)
Entry: top bar "Viewing as" switch > Foreman (`setRole('foreman')`, app.js:1849) toast "Viewing as Luis Delgado, foreman of Roofing Crew A." Foreman nav (ROLE_NAV, app.js:1838): "Crew Review", "All My Reviews" (`myreviews`); allowed views: crew, myreviews, write, users (`ROLE_OK`). Home for foreman is `crew` (not myreviews); the foreman Crew Review batch screen is covered in another handoff section: **out of this document's scope** (not read).

#### B1. My Reviews list (app.js:1670, override app.js:2032 changes subtitle)
- Heading "My Reviews"; subtitle (final): "Crew reviews are faster in Crew Review. Use this list for detailed reviews (office staff, PIPs) and history."
- Primary button "Start Next Review" (only when there are to-dos) opens first to-do.
- Tabs (shared `tabBar`): **To do** (count) and **Submitted** (count), default To do. State kept in `S.mrTab` and hash key `mrTab`.
- To-do summary card (To do tab, when any): "Q4 2026 Field Crew Check-in, N reviews to write · due Oct 30 · about 5 minutes each" + progress bar "x/y done" (c1 only; due date hard-coded "Oct 30").
- Search "Search your crew" (by employee name).
- Table columns: Employee (avatar, name link to profile Performance tab, title - crew), Review (Manager review / Other foreman's notes), Cycle, Self Review (Submitted / Off / Not yet), Status (Submitted / Draft n/N / Not started), Due ("Oct 30", or "-" when submitted), action button (Start review / Continue / View). Row click opens the review.
- Item set (`myItems`): packets not Removed in cycles with status Active, Closed or Paused where the foreman is the manager reviewer, or a contributing foreman (hours-weighted rule, 40+ hrs: README/app.js:787). To-do = not Submitted/Abandoned AND cycle active with the manager phase current (`mgrOpen`). Paused-cycle items appear in Submitted tab only if submitted.
- Empty: To do "You're all caught up / New reviews show up here and in your notifications."; Submitted "Nothing submitted yet".
- Pagination footer (`pgFoot`).

#### B2. Writing a review (web, `V.write`, app.js:1698)
Foreman/supers use this regular page. The newer full-page V2 editor (36-review-write-editor.js) is **admin/payroll only** (`rwOn`), not foremen.
1. Breadcrumb "My Reviews > <Employee>"; header name + pill (Submitted / Draft); sub "Manager review | Other foreman's notes · <cycle> · due Oct 30 / submitted". "n of N to do" pager with prev/next when more than 1 to-do. "View Profile" button.
2. Form (template `t2`/`t6` for manager, `t3` for contributing foreman notes; `tplOf`) via `formBody`. Right panel: At a glance (title, crew, hired, hours, job sites, attendance, last review), Certifications, Self Review card (see visibility below).
3. Certification ack (`certack`): checkbox "I've reviewed <First>'s credentials." rendered only when the reviewee has an **expired** cert, but `wrSubmit` always requires `certack` (adds error "cert" even when the checkbox is not rendered). Likely prototype bug: **Unconfirmed** intent.
4. Footer: "n of N answered · draft saves automatically", **Save Draft** (sets mgr/contributor status In progress, log, toast "Draft saved. Pick up where you left off any time."), **Submit review** (label "Save changes" once submitted).
5. Submit validation: required questions, low-rating reason (<=2), credentials ack; conditional questions `cond` skipped unless title matches Lead/Foreman. Errors: banner "N item(s) need(s) attention before you can submit", scroll to first, toast.
6. On success: manager review sets `mgr.st=Submitted`, rating = last-section first-question if numeric else average of scale answers; if the worker's Self Review is Submitted/Off packet status becomes "Manager submitted" and exception cleared; else "Manager in progress". Contributor: its row Submitted. Audit logs. Goes to the next to-do with toast "Submitted <First>'s review. Next: <Name>." or to My Reviews > Submitted with toast "Submitted. You're all caught up." No confirm dialog on this page (the V2 admin editor has one).
- Self Review visibility to the foreman (`selfVis`: "During review" / "After reviewer submits" / "Hidden until cycle end"), from cycle settings with fallback to `D.settings.selfVis` (default "After reviewer submits"): card shows "View Self Review" if visible; otherwise explains it is hidden. If worker has not submitted: "<First> hasn't submitted a Self Review yet. You can still write your review." If cycle excludes Self: "This cycle doesn't include a Self Review."
- Submitted + editable: "Submitted. You can still edit until the phase closes on Oct 30." (editable until phase closes; date hard-coded).
- Locked after calibration/share: if submitted AND (cycle Closed, packet in a done state, or status In calibration / Disputed / Recalled) the form is read-only with note "Submitted. Ratings were calibrated and shared, so changes go through HR." and "Request Reopen" (modal: reason required placeholder "Enter reason"; HR decides; "If approved, only you are asked to edit, and the employee hears about it when the review is closed again."; sends `D.reopenReqs`, toast "Request sent to HR."). This is the **reopened for resubmission** path for foremen. Reopen approval UI is admin side.
- Overdue handling for foreman reviews: no overdue badge on this list; due is hard-coded "Oct 30": **Unconfirmed**.

---
### C. Data/behavior notes a developer must replace (prototype stubs)
- Fixed "today" 11/03/2026; fixed demo user; hard-coded task list (`wItems`); hard-coded received-review content (`WR_DATA`) and area names (Trade skill, Safety, Quality and rework, Attendance and reliability, Teamwork).
- "Submitted on" dates are fixed strings ("Nov 3, 2026" / "11/03/2026").
- Peer questions are hard-coded ("Does Jose work safely?" etc.) rather than template `t4` (the form title/description use `t4` if it exists).
- No network, no autosave, no notifications (bell/dot only counts open tasks).

### D. Open questions (Unconfirmed items summary)
1. Overdue rule: computed from due date vs today, or flag from cycle? What happens to overdue tasks after cycle close?
2. Reopened tasks on the phone: how are they shown (state, due date per role, resubmission label)?
3. Is "Save" autosaved? Should leaving the form without Save keep answers?
4. Should the worker app confirm before Submit (admin editor does)? Can a worker edit after submit ("Allow edits after submission")?
5. Should conditional (`cond`) questions be skipped in worker validation?
6. Peer review: show the rating card on success; show what of the reviewee's packet in Review Details?
7. Received reviews: which admin settings gate visibility (Results "After cycle closes", share phase date, included content); show "Results shared <date>" on locked rows; show contributing-foreman notes; dispute from phone?
8. Is acknowledging required? Is the worker notified when results are shared?
9. Nominate peers: minimum picks, deadline, behavior when peers setting is "auto-approve" (`peerAuto`), re-nomination after "Not approved".
10. E-signature on worker forms: required? Drawn/uploaded on touch devices?
11. Foreman web: should foremen get the V2 full-page editor and submit confirm dialog; certack required only when an expired cert exists?
12. Worker identity/entry in real app (`?app` is a prototype switch), real-device keyboard handling.

### E. Manager (superintendent) and Foreman: Performance page (V2)

Sources: `layers/34-listing-v2.js` (tabs, My Tasks, lock), `layers/06-admin-dashboard.js` (shared My Tasks card and rows), `topnav.js` (HR menu), `layers/07`, `25` and `app.js` (the pages behind the locked tabs).
Personas: **Dana Whitfield** (manager / superintendent, role `super`) and **Luis Delgado** (foreman, role `foreman`). Both follow the HR admin's Performance layout on V2 (`PAGE_VER.cycles==="v2"`).

#### E1. Navigation
- V2: Performance leaves the top bar and sits under **HR** as a plain link (`topnav.js`, `v2Nav` includes `perfMgrV2()`). Role home = **My Tasks** (`ROLE_HOME.super="stasks"`, `ROLE_HOME.foreman="ftasks"`).
- Page header "Performance" with the same tab bar as the HR admin (`perfTabs`, class `perf-tabs`, body class `perf-head`):

| Role | Tabs (in order) | Views |
|---|---|---|
| Manager | **My Tasks** · Overview · Crews · Outlier Check | `stasks`, `shome`, `crews`, `outliers` |
| Foreman | **My Tasks** · Overview · Crew Review · All My Reviews | `ftasks`, `fhome`, `crew`, `myreviews` |

- Tab badges: My Tasks = open task count (`mgrTasks().length`); Outlier Check (manager) = ratings still to check; Crew Review (foreman) = open crew rows (`crewTodo()`). Other tabs have no badge.
- A page's own title and subtitle are dropped under the Performance header (the tab names the page). Page actions stay on the right of the header (Crew Review: Table / One at a Time; All My Reviews: Start Next Review). A page's own tab row (All My Reviews: To do / Submitted) stays in the page body, not the header. The manager's "Outlier check" shortcut button on Crews is removed (it is a tab).
- V1 (locked in Scenarios): the old Performance dropdown, with **My Tasks** added as the first item.

#### E2. Tab lock (what is enabled now)
- **Only My Tasks is enabled.** Every other tab is rendered disabled (`perfTabLocked(id)` in layer 34: true for any tab except the first, when the role is manager or foreman on V2). Count badges still show.
- Route guard: if a locked view is reached any other way (the foreman's **Rate Crew** button, a refresh on a saved view, an old hash link), the render redirects to My Tasks.
- To unlock a tab, change `perfTabLocked`. Admin and payroll are not affected.
- The pages behind the locked tabs are the older field views (Overview `V.shome` / `V.fhome`; Crews, Outlier Check; Crew Review; All My Reviews). Their behavior is in Part 4 section B for the foreman and is otherwise **[Unconfirmed]**.

#### E3. My Tasks (both roles)
Same card as the HR admin's (`adminTasksCard(null, tasks)`, `.tasks-card`, max width 900 px, centred): heading "My Tasks", filter chips (All + one per task kind that has tasks), grouped rows with a subheader and count per kind, first 5 per kind with **Show N More / Show Less**, empty state "You're all caught up" ("Reviews you're asked to give show up here.").
Task source `mgrTasks()` (layer 34). Task kinds, in display order:

| Kind | Chip / subheader | Who | Row | Action |
|---|---|---|---|---|
| `crew` | Crew reviews | Foreman only | One bulk row: `N crew review(s) to give`; meta: cycle name . `Due {manager phase end}`. Present only while crew rows (`crewRows()`) are not Submitted | **Rate Crew** -> `nav('crew')` (see E2: Crew Review is locked, so this lands on My Tasks) |
| `nominee` | Peer nominations | Both | `Approve {peer} as a peer reviewer`; meta: `Nominated by {reviewee}` . cycle. Peer nominations pending approval (`cdPeerPending`) on packets in open cycles (Active, Paused, Scheduled) where the role is the packet's manager reviewer (`p.mgr.by`) | **Reject** / **Approve** (shared `cdPeerReject` / `cdPeerApprove`) |
| `review` | My reviews | Both | Reviewee link . reviewee role . cycle . `Due {date}`; avatar lead; progress ring when In progress. Manager: manager reviews they own that are not Submitted in Active/Paused cycles. Foreman: `myTodos()` outside the crew batch cycle `c1` (manager reviews and borrowed-worker notes) | **Start Review** / **Continue** -> `openWrite` (the older writer page; the V2 full-page editor is admin/payroll only) |

- Sort: nominations first (in packet order), then reviews by due date, then reviewee name. Due date = manager phase end (`phaseEnd`).
- Reviewee names link to the employee profile (Performance tab) as on the admin's card.
- Chips follow the admin's rules: a filter with no tasks is hidden; a filter left empty falls back to All.
- No "Overdue reminders" or "Missing reviewer" kinds for these roles (HR admin only).

#### E4. Scenarios
- Switching role: Scenarios > User > Manager / Foreman, or the top-nav role list. Navigates to My Tasks.
- Empty (new company): HR admin only (`init(newCo)`); not defined for these roles.
- No tasks: empty state above; tab badge shows 0.
- Brand-new tasks after a review is submitted: badge and list update on the next render.

#### E5. Open questions
1. Which of the locked tabs ship first, and with which data (Overview stats, Crews, Outlier Check, Crew Review, All My Reviews)?
2. Peer nomination approver for these roles: the packet's manager reviewer only (code), or any manager in the reviewee's chain / the crew's foreman? (Also Part 6 question 9.)
3. The foreman's **Rate Crew** row opens a locked page. Hide the row until Crew Review is enabled, or keep it?
4. Should managers and foremen get the V2 full-page review editor, or keep the older writer (Part 4 question 11)?

---

# Part 5. Shared reference

### 2. Glossary and data model

Data lives in `D = seed()` (`app.js:71-225`). Fields below are as seeded; later layers add fields at runtime (noted). Statuses are stored as free strings.

#### 2.1 Glossary

| Term | Meaning in this prototype |
|---|---|
| **Review cycle** (`D.cycles[]`) | A time-boxed (or rolling) round of reviews for a defined set of reviewees. Has a type (General Review, New Hire/Probation, Project Completion), a period, reviewer roles with weights and forms, a rating format, and optional recurrence and reopening. |
| **Recurring cycle** | A **series of separate cycles** of the same kind, each its own row with own participants/results/status, not one cycle that resets. Repeat: Every month / 3 / 6 months / year, then **Up to N (1-24, includes this cycle) or Unlimited**. [Dev note] Only the next cycle is created, only when its creation date is within 6 months of the current cycle's start; scheduled idempotent job; month-end starts stay on month end. The UI preview list is a projection, not created records. |
| **Reviewee** | The employee being reviewed. Selected by cycle's **reviewee role** (Worker, Foreman, Crew Manager, Project Manager, Department Manager, Branch Manager, HR Manager) and **Eligibility criteria** (crew, trade, job site, employee type...; AND within a category, OR between values; live match count). Project Completion cycles take reviewees from the chosen projects. |
| **Reviewer** | Person who writes a review about a reviewee. Roles (`RX_REV_ROLES`, `layers/14`): the reviewee role list plus **Reporting Manager** (the manager on the reviewee's profile, reviewer-only), plus **Peers** and **Self Review**. A reviewer with no person assigned = **Missing reviewer** (blocker). |
| **Review / packet** (`D.packets[]`) | One reviewee's review inside one cycle: holds the self review, manager review, contributors, peers, rating, history. Code calls it "packet"; UI calls it a review / participant row. |
| **Self Review** | The reviewee reviews themselves; a reviewer option, not a separate cycle. Renamed from "Self-evaluation". Visibility to reviewers: per cycle (section 4). |
| **Peer / nomination** | The reviewee nominates coworkers (up to a limit) to review them; HR (or the manager) approves unless the cycle auto-approves. Peer feedback can be anonymous. |
| **Review Form / Template / Questionnaire** (`D.templates[]`) | The form a reviewer answers. V2 calls it Review Form; V1 Questionnaire. Has modules (sections) and questions, EN and optional ES, versions. |
| **Starter** | A ready-made form copied into a new Draft (flag `starters`). New companies (Empty state) see only starters. |
| **Calibration / Outlier check** | Optional pass flagging ratings far from the crew norm before results are shared (`c.calib`). Hidden behind flag `outlier`. |
| **Blocker / Needs attention** | Only three count: peer nomination awaiting approval, overdue review (overdue status or past due date), no reviewer assigned (DECISIONS.md section 5). |
| **Reopen** | Two meanings: (a) reopen a **closed cycle** (cycle goes Active again, shows under the **Reopened** tab); (b) reopen **individual submitted reviews** for resubmission (per-role due date). |
| **Share results / Results phase** | When the reviewee (and payroll admin) can see final results. |
| **Overall rating** | Weighted average of reviewer ratings per the cycle's weightage, rounded per scale. Only shown once all required reviews are submitted ([Dev note]; `cdRateAll` in `layers/17`). |

#### 2.2 Cycle (`D.cycles[]`)

Seeded fields (`app.js:105-125`): `id, name, pattern, status, period (string), aud, tpls[] (form ids), types[] (Self/Manager/Contributor/Peer), rating, model, calib, ack, approval, anon, recurring, auto, phases[], todayPos, closed, autoClosed, lastOcc, ctype, desc, draftStep`.

Runtime/editor fields added by layers (the editor state is authoritative; seed cycles get an equivalent built by `csSeedRx`, `layers/15:10`):
- `startISO`, `endISO` (ISO; `period` is derived text), `createdISO`, `wz` (saved editor state), `reopened {on, reason}`, `audit[] {kind, by, ts, note}`, `closed` (text; "Cancelled ..." marks a cancelled cycle).
- `rx` (reviewers model, `layers/14-reviewee-reviewers.js:15`): `reviewee` (role), `revs[]` (reviewer roles), `self`, `peers`, `peerMode` ("count"|"any"), `peerMax` (1-50), `peerAuto` (auto-approve nominations), `rows{role: {tpl, w (weight %), due fields (dueRef "assign"|..., dueN), seeSelf, revSees, anon}}`, `selfVis`, `results`, `revEdit{on}`, `selfEdit{on}`, `reopen` (bool), `reopenWin` ("period"|"any"), `reopenMonths` (1-24), `creds`, `fb`/notes (500 chars max, optional).
- Per-cycle phases: `phases[] {n, s, e, st}` with `st` in `"done" | "cur" | ""`. Phase names seen: Nominations, Self Review / Self + peer, Manager review, Calibration, Share results. Phases are in order, no overlap; Due Date optional.
- Type helper: `clType(c)` -> General Review | New Hire Review (probation) | Project Completion Review (`layers/12:53`). New Hire and Project cycles have no period, cannot be reopened, cannot be extended; Project cycles have no peer nomination and no eligibility criteria.
- Rating formats: `RATING_FMT` (`layers/02`): "Numeric 1-5 with definitions" (UI label "Numbers (1-5)"), "Stars" (flag), "No rating". Seed also has legacy `rating:"Named levels"` and `"1-5 with definitions"`.
- `model` (legacy nomination model): "HR pre-maps", "Lumber manager", "Employee nominates, manager approves". `approval` (approve before sharing), `ack` (employee acknowledges receipt), `anon` (min responses; see section 4), `auto` (auto-enroll text).

#### 2.3 Review / packet (`D.packets[]`)

`id, cid, eid, st, exc, prev, due, self{st}, mgr{st, by}, contrib[{by, st, hrs}], peers[{by, st, ap}], rating, adj, adjReason, ver, noReviewer, hist[{t, who, txt, c}], dispute{by,on,due,text,owner}, reopen{by,editors,notify,reason}`. Runtime: `rem{reviewerKey: ISO}` (reminder cooldown), `revDue{"role|name": date}` (reopened due date), `removedRevs`, `extra{role: []}`, `ans{}` (answers), `subOn`, `remindedAt`.
- `exc` (exception) is orthogonal to `st`: `"Overdue" | "Removed" | null`.
- `peers[].ap === "pending"` = nomination waiting for approval.
- `hist[].c` color codes: b (info), g (success), a (warning/amber), r (red), n (neutral).

#### 2.4 Employee (`D.emps[]`)

`id, name, code, type ("Field"|"Office"), title, trade, dept, crew, site, sites[], mgr (name), hire, phone (bool), email (bool), lang ("EN"|"ES"), union, hrs, certs[{n, s: active|expired|expiring, d: MM/DD/YYYY}], status, isMgr, rehire`. Companion: `D.crews[{id,name,fm,trade}]`, `D.sites[]`. **Source of truth is Lumber** (employees, crews, job sites, trades, certifications): Performance reads them, never edits [Dev note]. Manager comes from crew foreman or HR mapping; multiple managers allowed.

#### 2.5 Review form (`D.templates[]`) and questions

Template: `id, name, desc, descEs, type (Self|Manager|Contributor|Peer|Upward|Self + Manager), aud, q (question count), min (minutes), langs["EN","ES"], status ("Active"|"Draft"|"Archived"|"Starter"), ver, used[cycle ids], upd, starter, fav, sections[{n, nes, qs[]}]`.
Question (`Q()`, `app.js:~1127`): `t, es, type, req (default true), help, hes, cond (default "Everyone"), low (low-is-good flag), data, o (options [en, es])`.
Question types (`QT`, `app.js:1125`): Numeric scale, Single select, Multi-select, Short text, Paragraph, Number, Date, Checkbox, E-signature. [Dev note] also lists rating / yes-no; the code list above is authoritative **[Unconfirmed against `layers/33` UI; builder may expose a different subset]**.
Rules (Dev notes, builder/forms): Draft cannot be assigned to a cycle; only Active forms in the cycle picker; each publish = new version (Version History only for published forms, read-only, no restore yet); running cycles keep the version they started with; archiving blocked when used by an Active/Scheduled cycle; Spanish complete only when name, description and every question are filled; **Translate with AI fills missing Spanish only, never overwrites**; every form needs a name, one module and one question to publish; a rated cycle needs at least one rated question per form (dialog "Review forms need a rating question").

#### 2.6 Other seed collections

`D.goals[]` (id, eid|crew, title, cat, lvl Individual/Crew/Project, due, prog, st On track/At risk/Not started/Completed), `D.notes[]` (praise/concern etc. with visibility Employee-visible / Manager-only / HR-only), `D.cas[]` (write-ups and improvement plans), `D.rehire[]`, `D.reopenReqs[{pid, by, on, reason}]` (foreman asks HR to reopen a review), `D.activity[]` (feed), `D.checklist[]`. These belong to older V1-V4 areas (employee profile Performance tab, crew review). **[Unconfirmed] whether in scope for handoff.**
Worker-app extras: `D.wdone` / `D.wdraft` (submitted / draft answers per review id), `D.wnom` (nomination sent), `S.wa` (worker UI state, language).
`D.settings`: see section 4.

---

### 3. Status models and transitions

"Who" below is as the prototype implements it. The prototype has no permission engine beyond role nav (`ROLE_OK`) and the reopen-roles setting; actors named "HR admin" mean the Admin persona.

#### 3.1 Cycle status

Stored `c.status`. Tabs in Review Cycles V2 (`layers/34-listing-v2.js:97`): **Active** (Active/Paused, not reopened), **Scheduled**, **Reopened** (Active/Paused with `c.reopened`), **Drafts**, **Archive** (= `Closed`, includes cancelled). A fifth stored value `Archived` exists (deleted drafts, 30 days then removed) but has no tab.

| From | To | Trigger | Who | Notes / conditions |
|---|---|---|---|---|
| (none) | Draft | Save as Draft in New Review Cycle (needs only a name); exiting with edits keeps a draft | HR admin | Draft opens editor ("Continue Setup"). Leaving with edits asks Discard / Save |
| Draft | Scheduled / Active | Create Cycle (validates all; `createCycle`, `layers/12:17`) | HR admin | Start date in future -> Scheduled, else Active. Dev note: past dates allowed only for Draft. New Hire/Project cycles start Active. Success dialog "Review Cycle Created" -> Assign Employees; closing returns to list |
| Draft | Archived | Delete (kebab) | HR admin | "Moved to Archived for 30 days, then deleted" |
| Scheduled | Active | Start date reached | System | **[Unconfirmed in code: prototype never auto-transitions]**; dev note and empty-state copy say it happens on the start day |
| Scheduled | Closed (Cancelled) | Cancel Cycle, with reason | HR admin | Scheduled cycles show no Send Reminder; Remove participant still works |
| Active | Paused | Pause Cycle (flag `pause`) | HR admin | Reminders stop, drafts kept, reviewers can't edit; optional "shift due dates by the pause length" |
| Paused | Active | Resume Cycle | HR admin | |
| Active / Paused | Closed | Close Cycle, with reason | HR admin | Dialog counts open reviews; they are marked **Abandoned**, everyone notified; submitted reviews lock. Logged `closed` (or `reopenclosed` if it was reopened) |
| Active / Paused | Closed (Cancelled) | Cancel Cycle, with reason | HR admin | Not offered for New Hire cycles or a cycle that was reopened. All non-finished reviews -> Cancelled; optional "Also cancel all future occurrences" (recurring). Cancelled cycle can't be reopened. Logged `cancelled` |
| Closed | Active (shown as Reopened) | Reopen Cycle, with reason | Role in company "Who can reopen" (default Admin, HR Admin) | Allowed only if cycle's Reopen setting is on, role permitted, and today inside window (Anytime, or up to N months after end date). Otherwise item disabled with tooltip: "Reopening is turned off for this cycle." / "You don't have permission to reopen cycles." / "The reopen window ended on MM/DD/YYYY." Lands on Reopened tab, row briefly outlined. Logged `reopened` |
| Reopened (Active) | Closed | Close Cycle again | HR admin | Logged `reopenclosed` |
| Closed | Archived | cycArchive | HR admin | **[Unconfirmed UI entry point]** (function exists) |
| Archived | Closed | Restore | HR admin | |
| Active / Scheduled / Paused | same | Edit (blocked when Closed/Archived/reopened: `cycLocked`) | HR admin | Save on a live cycle opens "Save changes to active cycle?" (see section 6.3) |

Header pill: reopened Active cycle displays "Reopened". Also: closing a cycle states "Reviews can still be reopened within the 1-year window" (hard-coded text `app.js:631`; conflicts with per-cycle reopen window, **[Unconfirmed which is intended]**).

#### 3.2 Review (packet) status

**Legacy / V1 flow** (`D.packets[].st`, `PILL` map `app.js:286`): Not started, In progress, Submitted (self done), Manager in progress, Manager submitted, In calibration, Approved, Shared, Acknowledged, Disputed, Recalled, Reopened, Closed, Abandoned, Cancelled; exception `exc`: Overdue, Removed.

| From | To | Trigger | Who |
|---|---|---|---|
| Not started | In progress | Reviewer opens and saves/answers | Reviewee / reviewer |
| In progress | Submitted / Manager submitted | Submit (validates required questions and signature; Save as Draft doesn't validate) | Reviewer |
| Manager submitted | In calibration | Calibration phase (if `c.calib`) | System |
| Manager submitted / In calibration | Approved | Approve (ratings locked) | HR admin |
| Approved / Manager submitted / Abandoned | Shared | Share (SMS to employee) | HR admin |
| Shared | Acknowledged | Employee acknowledges receipt (means "I saw it", not agreement) | Employee (worker app) |
| Shared / Acknowledged | Disputed | Employee flags a dispute (`D.settings.disputeDays` = 5 in seed, **[Unconfirmed: unused]**) | Employee |
| Shared | Recalled | Recall with reason | HR admin |
| Acknowledged / Closed | Reopened | Reopen with reason, editors, who to notify | HR admin (or on a foreman's request via `D.reopenReqs`) |
| any open | Abandoned | Cycle closed with review still open | System |
| any not finished | Cancelled | Cycle cancelled | System |
| any | exc=Removed | Remove from cycle (needs reason; kept in audit trail, excluded from progress); restore returns to `prev` | HR admin |
| any open | exc=Overdue | Past due date | System **[seeded in prototype; Dev note says overdue = the day after due date]** |

**V2 Participants view** (`layers/17-cycle-detail-layout.js`) shows per-reviewer status, not the packet status. Row labels (title-cased): **Not Started, In Progress, Submitted, Pending Approval, Missing Reviewer, Overdue, Reopened**, plus Approved/Shared/Acknowledged/Closed/Disputed/Recalled/Abandoned (`CD_REV_DONE` = Submitted, Approved, Shared, Acknowledged, Closed, Manager submitted count as done). Attention (yellow) set: Pending approval, No reviewer, Disputed, Recalled, Reopened, Abandoned. Cycle detail status tabs/chips: Not Started, In Progress, Overdue, Pending Approval, Missing Reviewer, Submitted.

**Reopening an individual review** (`cdReopenGo`): HR admin selects submitted reviews (single, or all of a reviewee's, or several reviewees), gives a reason, sets **Due date per reviewer role = N days after assignment** (default = that role's configured "after assignment" days, else 7; min 1). Status -> Reopened, reviewer notified, 10-day reminder cooldown starts, per-review due stored in `p.revDue`. Reviewers may edit only while "Allow edits after submission" is on, until due date (or cycle end if no due date) **[Dev note: only an admin can reopen after submit]**.

**Edit-after-submit**: a save of a live cycle that changes review forms "will also reopen submitted reviews for resubmission".

#### 3.3 Nomination status (peer nomination)

Worker side (`layers/39-worker-peer-nominations.js`): worker picks up to the cycle limit (`wnMax()` = `rx.peerMax` when `peerMode==="count"`, else 3), taps **Submit for Approval**. Labels: Awaiting Approval / Approved / Not approved. Admin side: `peers[].ap="pending"` -> My Tasks row "Approve X as a peer reviewer" (Reject | Approve).

| From | To | Trigger | Who |
|---|---|---|---|
| (none) | Pending approval | Worker submits picks | Worker (reviewee) |
| (none) | Approved | `rx.peerAuto` is on ("Auto-approved") | System |
| Pending | Approved (peer review Not started) | Approve | HR admin (My Tasks or cycle Participants); [Dev note: "manager" in model "Employee nominates, manager approves"] |
| Pending | Rejected (dropped) | Reject (undo in snackbar toast; reason only with flag `rejectReason`) | HR admin |
| Pending | Auto-approved | After N days of no action | System, `D.settings.nomEsc` = "Auto-approve after 3 days" **[Unconfirmed: seed only, no logic found]** |

Rules: nomination deadline must be before the peer review phase starts (dev note). Peer limit "Specific count (1-50)" or "Unlimited". Peers must be from the allowed pool (worker app: active field staff other than self and own foreman). Pending nominations count as a blocker.

#### 3.4 Worker task status (Worker app, `layers/08`, `41`)

Tasks: review to write (Self Review, peer review), **Nominate peers**. States by due date: gray "Due MM/DD/YYYY"; due within 3 days and not done = yellow badge, same text; after due date red "Overdue MM/DD/YYYY"; done = plain "Completed MM/DD/YYYY", circle check. Draft survives app close and device change; Submit locks the review.

#### 3.5 HR admin My Tasks kinds (`layers/06-admin-dashboard.js`)

Ordered most urgent first, one flat list: **remind** (overdue reviews, one bulk row per cycle) -> **assign** (missing reviewer role in an Active/Paused/Scheduled cycle whose manager phase isn't done) -> **nominee** (pending peer approval) -> **review** (reviews the admin owes, with progress ring for In progress). Filters: Overdue, Missing reviewer, Peer nominations, My reviews. Tab badge = open task count. Payroll admin's My Tasks has only review rows.

---

### 4. Company Settings

Page: **Settings > HR** (`V.settings`, `app.js:1455`; HR is the only live tab, other nav items toast "unchanged"). Performance settings are sections inside HR, after Document Management, named **Performance Rating Scale** and **Performance Cycle Reopening**; performance messages sit in HR's Employee Communication under a **PERFORMANCE** subheader. Saved changes apply to new cycles; live cycles are changed from each cycle's Settings tab.

#### 4.1 What the Settings page actually exposes today

| Setting | Options | Default | Affects | Source |
|---|---|---|---|---|
| **Performance Rating Scale** | Names for the 5 levels; one list per format: Numbers (1-5) `levels`, Stars (1-5) `starLevels` (format switch only when flag `stars` on). Shown in the shared table (`.cd-card > .tw > table.tbl.cd-tbl`, same as the cycle Participants table): Numeric Scale · English · Español | Needs improvement / Developing / Meets expectations / Exceeds expectations / Outstanding (ES in `LV_ES`: Necesita mejorar, En desarrollo, Cumple expectativas, Supera expectativas, Sobresaliente) | Every cycle and form that rates (Rating card "What employees see", worker rating badge). [Dev note] changing it never rewrites past ratings; closed cycles keep the scale they ran with | `app.js:1486`, `D.settings.levels/starLevels` |
| **Performance Cycle Reopening: Who can reopen it?** | Multi-select from Admin, HR Admin, HR Manager, Reporting/Crew/Project/Department/Branch Manager (no Foreman/Worker). **Admin and HR Admin are locked on** | Admin, HR Admin | Which viewers can use **Reopen Cycle** (role mapping: admin -> "Admin", hr -> "HR Manager" via `CS_ROLE_NAME`). Saved toast: "Saved. Applies to all cycles." | `layers/14:511-535`, `layers/15:19` |
| **Employee Communication > Performance** (SMS/email templates, EN and ES) | 4 editable messages (under the PERFORMANCE subheader of HR's Messaging list) with `{cycleName} {employeeName} {link} {dueDate}` variables; "Include greetings", "Set to default message" checkboxes | see below | Messages sent to reviewers/employees | `app.js:1460` (`MSG`) |

Message templates (defaults): **Review to Complete** ("Your {cycleName} review for {employeeName} is ready. Open: {link} . Due {dueDate}"), **Self Review Ready**, **Reminder** ("Reminder: your {cycleName} review is due {dueDate}. Open: {link}"), **Results Ready** ("...Please confirm you received them: {link}"). Edits are UI-only in the prototype (no save wiring) **[Unconfirmed]**.

#### 4.2 Settings that moved to the cycle (per cycle, not company)

`DECISIONS.md` and `layers/14:250-262`: **Reviewer sees Self Review** (`rx.selfVis`: During review / After reviewer submits / Hidden until cycle end; V2 shows only the first two as "Before writing their review" / "After submitting their review") and **Reviewee sees results** (`rx.results`: After the cycle closes / As soon as their reviews are in ("As each review is submitted" in V2) / Never) are **now per-cycle**, initialised from `D.settings.selfVis`/`results` for new/old cycles. Per-reviewer-row checkboxes: **View Self Review**, **Visible to reviewee**, **Keep anonymous** (only enabled when visible to reviewee; all disabled when results = Never). Also per cycle: Allow edits after submission (reviewers and Self Review; open until due date or cycle end), Reopen cycle (Up to N months or Anytime), Rating format, Credentials, Additional notes. **This contradicts `dev-notes.js` "settings" which still lists Self Review visibility / Results visibility as company settings; follow the layers.**

#### 4.3 Seeded in `D.settings` but not exposed or enforced in current UI **[Unconfirmed, ask product]**

| Key | Seed value | Intended meaning (from dev-notes / seed) | Code usage found |
|---|---|---|---|
| `reopen` | "1 year" | Company reopen window (text in close dialog) | none; per-cycle `rx.reopenMonths` is what runs |
| `anonMin` | 3 | Anonymous feedback shown only when at least N responses exist (default 3), else hidden | cycle seed `anon:3`; legacy wizard input at `app.js:1008`; no enforcement in V2 |
| `nomEsc` | "Auto-approve after 3 days" | Peer nomination escalation: manager doesn't approve in N days -> auto-approve | none |
| `payrollView` | "Status and final results" | What payroll admin sees | none; implemented as a role (`layers/24`) |
| `certOn`, `certWin` | true, 90 | Certifications "Expiring" window (days), default 90 | none; employee certs carry fixed `s` status |
| `editAfter` | true | Allow edits after submission | per-cycle `rx.revEdit` is used |
| `extra` | "HR pre-maps" | How extra reviewers are mapped | cycle `model` |
| `past` | "Last cycle, score only" | Prior-cycle info shown to reviewers | used by profile/worker UI as text |
| `delegate` | "Allowed, HR is told" | Reviewer delegation | none |
| `disputeDays` | 5 | Days to resolve a dispute | none |
| `scale` | "1-5 with definitions" | Rating scale format | superseded by `levels` + cycle rating |
| `selfOn` | true | Self Review on/off | none |
| `notifs[]` | 7 rules (section 5.1) | Notification rules table with on/off | none, display only |

Scope notes ([Dev note]): "Changes apply to new cycles only; running cycles keep the values they started with." A cycle can override rating format and reopen window; everything else inherited. Payroll admin: status + final results, never individual written comments.

---

### 5. Notifications, reminders, audit log

#### 5.1 Notification rules (seed `D.settings.notifs`, `app.js:223`; display data, not enforced)

| Notification | To | When | Default | Channels |
|---|---|---|---|---|
| Review to complete | Reviewer | When assigned or phase opens | on | SMS, App, Email |
| Deadline reminder | Reviewers with open reviews | 3 days before and on due date | on | SMS, App, Email |
| Overdue escalation | Reviewer's manager, then HR | 1 day after due date | on | App, Email |
| Nomination action needed | Employee / approving manager | When nominations open or are submitted | on | SMS, App, Email |
| Results ready | Employee | When review is shared | on | SMS, App, Email |
| Reopen request or dispute | HR owner | Immediately | on | App, Email |
| Review updated | People ticked at reopen or recall | When review is closed again or re-shared | on | SMS, App, Email |

Channel rule (cycle remind dialog, `app.js:616`): **field workers get a text; office staff get app and email**. Review links go by SMS (seed history: "Self Review sent by SMS", Spanish when `lang==="ES"`). Workers with neither phone nor email are flagged "can't be reached" (Needs attention item, `layers/06:62`).

Legacy wizard reminder options (`app.js:1433`): days 7 / 3 / 1 / 0 before due, plus "Escalate overdue reviews". `layers/05` removed the Timeline step: "Reminders and overdue escalation follow your company settings". **[Unconfirmed]** whether per-cycle reminder days survive in V2; no per-cycle reminder control found in the focused editor.

#### 5.2 Manual reminders (rules in code)

- **Cycle kebab / bulk > Send Reminders** (Active cycles only; `cycRemind`): dialog "Only people with an open review are reminded." Radio: Everyone with an open review (N) / Overdue only (N) / Managers only (N).
- **Per-review Send Reminder** (cycle detail kebab/row, `cdRemind`, `layers/17`): shown for every open review (not Scheduled/Closed cycles). **Cooldown 10 days per reviewer per review** (`CD_REM_DAYS=10`): button disabled, tooltip "Reminders can be sent once every 10 days so reviewers aren't flooded. You can remind again on MM/DD/YYYY." Reopening a review starts the cooldown. Bulk reminder skips anyone cooling down; toast "Everyone selected was reminded in the last 10 days."
- **My Tasks bulk remind** (overdue Self Reviews, `layers/06:207`): editable message with `{First name}` and `{Due date}` merged per person; recipients as chips; edits apply to that reminder only; button changes to "Remind Again" afterward.
- Pause stops reminders.

#### 5.3 Audit log / Activity (`layers/44-cycle-audit-log.js`)

UI: cycle kebab > **View Activity** (any non-Draft cycle; **not behind flag `audit`**) opens a 480 px right drawer (same shell as Version History), newest first, grouped by month. Row = event title, optional note, `MM/DD/YYYY HH:MM AM|PM`, actor avatar + name. Store: `c.audit = [{kind, by, ts, note}]`, written by `cycAuditLog(c, kind, note)`. Actor is hard-coded `CA_USER="Anshika R."` in the prototype (real build: signed-in user).

| Event kind | Title | Written when | Note |
|---|---|---|---|
| `created` | Cycle created | Derived for cycles without a log (start date minus 21 days) **[Unconfirmed: creation is not actively logged in `createCycle`]** | |
| `edited` | Cycle edited | Save in Edit cycle (`layers/16:77`) | none |
| `closed` | Cycle closed | Close Cycle (`app.js:634`) | reason |
| `reopened` | Cycle reopened | Reopen Cycle (`layers/15:36`) | reason |
| `reopenclosed` | Reopened cycle closed | Close on a reopened cycle | reason |
| `cancelled` | Cycle cancelled | Cancel Cycle (`app.js:641`) | reason |
| `assigned` | Reviewees assigned | Assign people (`layers/12:199`) | "N people" |
| `unassigned` | Reviewees removed | Remove people | "N people" |
| `revassigned` | Reviewer assigned | Assign reviewer (My Tasks `layers/06:205`, `actFixReviewer`) | "X as ROLE reviewer for NAME" |
| `revchanged` | Reviewer changed | Change reviewer with reason (`app.js:365`) | "NAME: old -> new" |

Not logged to the audit drawer (go to per-review history `p.hist` or the home activity feed `D.activity` only): Send reminders, extend phase, pause/resume, individual review reopen/recall/dispute, nomination approve/reject. **[Unconfirmed] whether these should also hit the cycle audit log.** Review-level history (`p.hist`) shows in the review packet with colored dots. Review Form has a separate **Version History** (`layers/40`).

---

### 6. Cross-role end-to-end flows

#### 6.1 Happy path (General Review, recurring quarterly)

1. **Setup forms (Admin).** Review Forms > create/publish Active forms per reviewer type (Self, Manager, Peer...), EN + ES. Drafts can't be assigned.
2. **Create cycle (Admin).** Review Cycles > Add Cycle > New Review Cycle (full-page editor, hides top nav). Sections: Cycle Details (name, type, period, Repeats via Additional Options, Cycle reopening, Rating), Reviewee (role + Eligibility criteria), Reviewers (reviewer table: weightage must total **100%** or error; form per reviewer; due date "N days After assignment / Before end date"; View Self Review; Visible to reviewee; Anonymous; Peer nomination count + approval mode; Allow edits after submission; Reviewer sees Self Review; Reviewee sees results), Overall Rating, Review Guidance (Additional notes 500 chars, credentials). If someone lacks a reviewer for a role, that weight is split evenly across their other reviewers. Overlap warning (yellow) for repeating cycles that overlap. **Create Cycle** -> Scheduled (future start) or Active; success dialog "Review Cycle Created" -> Assign Employees. Cycle Draft saves anytime.
3. **Assign participants (Admin).** Assign Employees (modal) or eligibility criteria auto-enroll; audit logs `assigned`. New hires can be auto-enrolled (cycle `auto`, e.g. "after 30 days"). People can be added late while Active (current phase, short due date).
4. **Launch.** On start, reviewers get "Review to complete" (SMS for field, app/email for office) with a link. Workers open the Worker app.
5. **Peer nomination (Worker -> Admin).** If peers enabled: worker gets "Nominate peers" task, picks up to limit, Submit for Approval. Admin My Tasks shows "Approve X as a peer reviewer"; approve -> peer gets the review; reject -> dropped. Auto-approve if `peerAuto`.
6. **Submissions.** Worker: Self Review in the Worker app (To-do tab; language sheet if form is EN+ES; **Save** draft, **Submit**; success screen rated/unrated; no voice answers). Managers/foremen/peers/HR admin/payroll admin write their reviews from My Tasks (full-page editor). Admin's review form shows reviewee at a glance (hours, job sites, last-cycle rating, certifications: read-only from Lumber) and the Self Review per visibility rule. Required questions block Submit not Save; past due doesn't lock the form, it only marks overdue.
7. **Monitor (Admin).** Review Details: Overview (Cycle Summary, caution card for blockers, stage progress), Participants (collapsible group per reviewee, per-reviewer status, filters, Needs Attention / Overdue tabs, Blockers tooltip with 3 blocker types). Actions: Send reminder (10-day cooldown), Assign/Change reviewer, Remove/Restore participant (reason), Reopen review, Extend phase (flag), Pause (flag), Edit cycle.
8. **Close (Admin).** Close Cycle with reason; open reviews -> Abandoned; participants notified; cycle moves to Archive. Optional outlier check before sharing (flag).
9. **Results (all).** Rating = weighted average per cycle weights. Reviewee sees results per cycle's "Reviewee sees results" rule: After cycle closes / as each review is submitted / Never; per-reviewer "Visible to reviewee" and "Anonymous". Worker app **For me** tab shows received reviews only once shared (locked row with share date before); employee can Acknowledge (receipt, not agreement). Payroll admin sees status and final results only.
10. **Reopen (Admin).** Closed -> **Reopen Cycle** if allowed (section 3.1); selected reviews reopened with per-role due dates; Reopened tab; closing again logs `reopenclosed`. Recurring: next cycle auto-created per rule in section 2.1.
11. **Cancel.** Cancel Cycle (reason; optional cancel all future occurrences); cancelled cycles keep finished reviews, open ones become Cancelled, no reopen.

#### 6.2 Role matrix (prototype)

| Action | Admin | Payroll admin | Worker | Foreman/Manager (legacy) |
|---|---|---|---|---|
| Create/edit/close/cancel cycles, forms | Yes | No | No | No |
| Reopen closed cycle | If in "Who can reopen" | No | No | If in setting (legacy roles) |
| View cycle status, results | Yes | Yes (no comments) | Own only | Own crew |
| Give reviews | Yes (My Tasks) | Yes (peer/manager reviews assigned to her) | Self + peers | Crew reviews |
| Approve peer nominations | Yes | No | Nominate only | n/a |
| Acknowledge results | No | No | Yes | n/a |

#### 6.3 Editing a live cycle (`layers/16-edit-cycle.js`, DECISIONS.md)

Save opens **Save changes to active cycle?**. One-time: "This cycle is active with N employees. Saving these changes will update the current cycle. Changes to review forms will also reopen submitted reviews for resubmission." Recurring with upcoming cycles: "...the current cycle and all upcoming scheduled cycles." Radio **Apply these changes to** (Only this cycle / This cycle and all upcoming recurring cycles; no count) only for recurring cycles with upcoming cycles. A rated cycle with a form lacking a rated question: blocking "Review forms need a rating question" with a single Keep Editing button. The repeat setting can't be edited once the second cycle starts [Dev note]. Closed/Archived/reopened cycles are not editable (`cycLocked`). Review cycles cannot be duplicated (forms can).

---

### 7. Global UI conventions

#### 7.1 Standing rules (DECISIONS.md)

- **Dates: always MM/DD/YYYY.** Use shared `dateField()` (`public/components/datepicker/datepicker.js`; value stored ISO `YYYY-MM-DD`, shown MM/DD/YYYY). Never native `<input type="date">`. Audit stamps: `MM/DD/YYYY HH:MM AM|PM`. (Note: some seed strings like "Oct 14, 2026" are legacy display text; new UI uses MM/DD/YYYY.)
- **Language EN/ES.** Shared EN/ES segmented switch; remembered per user (worker). Forms carry EN + optional ES; Review Form editor language bar (English / Espanol / Both) with **Translate with AI** (fills only missing Spanish). Worker app strings in `WX.EN`/`WX.ES`. A **Select a language** bottom sheet appears only for a form whose template has both EN and ES, only while not completed; the sheet's own text follows the app language from Settings, not the tapped option; chosen language applies after Start Review.
- **Dialogs -> bottom sheets on mobile** (DECISIONS.md section 2). In the prototype this is implemented in the Worker app sheets (`src/styles/40-worker-review-sheet.css`); the web dialogs (`confirm-dialog`) have no mobile bottom-sheet CSS found **[Unconfirmed for web admin]**.
- **Dialogs.** Confirm dialog is the shared new one (`cycleActionDialog`, `reasonModal`, `successDialog`). Destructive actions ask a required Reason (logged). Success dialog closes back to the list. Exit with unsaved edits asks Discard / Save.
- **Banners.** `banner(type, html, opts)` types info, warning, error, gray, success; icons are filled. Use warning for needs-attention-not-blocking, error for blockers on save/launch. See `public/components/banners/README.md`.
- **Snackbar vs toast.** Shared **snackbar** (`snackbar({title, text, actions, duration})`, top-right, auto-dismiss 10 s, built-in Dismiss) for success confirmations (e.g. "Cycle reopened", "Review reopened"). Legacy `toast(msg, undo)` bottom toast (4.2 s, 7 s with Undo) is still used for quick feedback and undo (reject nomination, archive).
- **Tooltips.** Always the shared `data-tip` component (`public/components/tooltip`): `data-tip`, `data-tip-pos`, `data-tip-arrow="none"`, `data-tip-delay`, `data-tip-sub`, `data-tip-dot`. Default bubble above, pointer bottom center; hides when hover ends; clear (x) buttons `data-tip="Remove" data-tip-delay="300"`. Never native `title=""` for new UI. Disabled actions explain why via tooltip (reopen, reminder cooldown).
- **Tabs / segmented.** `tabBar()` + `cd-tabs` page override for tabs, Title Case labels, shared count badge (neutral gray; yellow when selected on Needs Attention; red on Overdue). `btnGroup()` for segmented control (track #F2F4F7, selected stroke blue).
- **Tables.** Pagination footer only above 25 rows (25/50/100). Column choices per user, per list (Drafts separate), with Reset enabled only when different from default; first column pinned. Row dots (`.rdot`) and Blockers dot are 8x8 px.
- **Typography/controls.** Inter only; text tokens primary #101828, secondary #344054, tertiary #667085, inverse #FFF (`src/styles/01-base.css`). Buttons and fields 14px/20px; height 40 (sm 36); icon buttons 40x40; checkbox next to a 14px label 20x20 (16x16 `.sm` only with no label).
- **Icons.** Phosphor regular, `fill=currentColor`; exceptions: kebab (dots-vertical) and trash (trash-04) from Figma.
- **Code conventions** (prototype-only, listed for context): BEM class names (`editor__header`, `button--primary`, `is-*` states), no cryptic prefixes; `.tsx` specs synced by hand with CSS; layers must not add top-level `const` below the first `render()` (TDZ).

#### 7.2 Layout reference

PTO Policy Config prototype (`/Users/princebabu/Documents/Lumber/PTO Policy Config/leave-policy-prototype.html`, `body[data-v="5"]`) is the layout reference for New Review Cycle cards (`#v5-details .v5field` 280px label | 36px gap | answer). Applied in `src/styles/22-section-rows.css` + `layers/27-section-rows.js`. Figma links in component READMEs are the visual source of truth; "match everything, change only content".

#### 7.3 Shared components (`public/components/`)

| Component | Purpose |
|---|---|
| `action-menu` | List of actions behind a kebab/More/split button (Edit, Duplicate, Delete, Close cycle...); same metrics as the select dropdown |
| `banners` | Inline feedback banners: info / warning / error / gray / success via `banner()` |
| `button` | Text buttons (primary, secondary, tertiary, link in gray and blue) and icon-only versions; one hierarchy for all screens |
| `button-group` | Segmented control / button group (`btnGroup()`), with optional count badge and tone |
| `checkbox` | On / off / mixed checkbox with label and optional description |
| `datepicker` | `dateField()` MM/DD/YYYY date field and calendar popup (ISO stored) |
| `input-field` | Single-line text input with label, hint, error; exports `FormField` wrapper reused by select/stepper |
| `multi-select` | Menu spec for multi-pick dropdowns (reviewers, projects, criteria values, who can reopen), chips with +N overflow |
| `number-stepper` | Number input with stacked increase/decrease inside the right edge (peer count, due-date days, weightage %) |
| `radio` | Pick one of 2-5 options, group or standalone |
| `review-form` | Standard look of a review form when answered or previewed (web, worker mobile, preview) |
| `search-bar` | List filter-as-you-type search for toolbars and cycle detail |
| `select-field` | Closed dropdown field: label, trigger, value/placeholder, clear x, sizes, states |
| `single-select` | Menu spec for single-choice dropdowns (selected row #F2F4F7 with blue check) |
| `snackbar` | Top-right success alert with Dismiss and optional actions (`snackbar()`) |
| `tabs` | Page tabs `tabBar()` with count badges |
| `toggle` | On/off switch for settings that apply immediately |
| `tooltip` | `data-tip` hover/focus tooltip bubble |

Other shared UI in layers (not in `components/`): top nav (`public/js/topnav.js`, ported from `reference/TopNav.tsx`), side drawer (480 px right panel for Version History, Activity, Scenarios, Dev notes), `cycleActionDialog` / `reasonModal` / `successDialog` dialogs, `avatar` (`av()`), status `pill()`.

---


---

# Part 6. Combined open questions

Cross-cutting questions are below. Role-specific questions are at the end of Parts 2, 3 and 4 (HR Admin section 14, Payroll Admin section 12, Worker section D).

1. Manager/superintendent and Foreman now have an enabled My Tasks tab (Part 4, section E). Are their other tabs (Overview, Crews, Outlier Check, Crew Review, All My Reviews) and the other older field views (goals, notes, write-ups, rehire, check-in) in scope?
2. Which settings from the seed `D.settings` (anonymity minimum, nomination escalation days, certifications window, dispute days, delegation, edit-after, notification on/off table) become real company Settings? Only Rating Scale, Who can reopen and message templates are wired today.
3. Close dialog says reviews can be reopened "within the 1-year window" while the cycle has its own reopen window (Up to N months / Anytime). Which wins?
4. Scheduled -> Active on start date and "overdue = day after due date" are described but not implemented; confirm exact rules and time zone.
5. Reminder cadence: automatic reminders (3 days before and on due date, overdue escalation after 1 day, to manager then HR) exist only as seed text; per-cycle reminder days were removed in the editor. Confirm.
6. Should reminders, nomination approve/reject, pause/resume, extend phase, and individual review reopen be written to the cycle Activity log?
7. Does the web admin need bottom-sheet dialogs on mobile, or only the Worker app?
8. Legacy review lifecycle (In calibration -> Approved -> Shared -> Acknowledged / Disputed / Recalled) vs the V2 per-reviewer statuses: which is the backend status model?
9. Peer nomination approver: HR admin (code) vs manager (cycle model "Employee nominates, manager approves")?
10. Flags: are `audit`, `outlier`, `pause`, `project`, `extendPhase`, `stars`, `sigUpload`, `starters`, `rejectReason` future scope (assume yes)?
