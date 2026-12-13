# Prototype Decisions

Standing rules for the Performance Management prototype. Read before making changes; don't ask the user to repeat any of these. Dates in brackets are when the rule was set.

## 1. How to work

| Rule | Detail |
|---|---|
| **No browser checks** | Never run vite/Playwright/headless browser to verify unless the user explicitly asks ("do a thorough check", "verify in browser"). Do a syntax check if useful, report what changed, and say it wasn't checked in the browser. [11/22, 11/23] |
| **Never auto-open the browser** | Don't `open` the prototype after edits. The user refreshes manually. [11/22] |
| **`pc` = push** | Commit all working-tree changes and push to `origin/main` (github.com/princebabu-del/performance-management). Vercel auto-deploys to https://performance-management-snowy.vercel.app. Write a descriptive message from the diff, end with the Co-Authored-By line, confirm Vercel status is success. If nothing changed, say so. |
| **Move = position only** | "Show X after Y" / reorder / move changes position only. Never change width, column span or size. If the new spot can't hold the width, ask first. [12/02] |
| **Reuse components** | Before building any UI, check `public/components/` and how existing screens call it (including page-level overrides like `cd-tabs` for tabs). Use as-is; never hand-style a lookalike. Only add layout CSS around it. [12/08] |
| **Figma = match everything** | A Figma link + listed specs: the list is a minimum. Copy every visual property (type, colors, borders, radii, shadows, checkbox/button/tab/badge, nav). Keep only content (labels, columns, data, which buttons exist). Explicit user specs override Figma (e.g. 32px side margins, gray selected-tab stroke). [11/22] |

## 2. Design system

### Typography & color
- **Font: Inter** everywhere. Never switch to the system font (SF Pro), even when matching the PTO prototype. Small letter-shape differences are intended. [11/19]
- **Gray text tokens** (`src/styles/01-base.css`): primary `--text-primary` #101828 · secondary `--text-secondary` #344054 · tertiary `--text-tertiary` #667085 (descriptions/help text) · inverse `--text-inverse` #FFFFFF. Use these instead of other grays (#475467, #6B7280, var(--mute)). [11/23]
- **PTO prototype = layout reference** for New Review Cycle cards: `/Users/princebabu/Documents/Lumber/PTO Policy Config/leave-policy-prototype.html`, the `body[data-v="5"]` rules (`.v5card`, `.v5field`, `#v5-details .v5field` 280px label | 36px gap | answer, `.v5lbl`, `.v5desc`, `.v5inp`). Read exact values from the file; don't estimate. Applied via `src/styles/22-section-rows.css` + `public/js/layers/27-section-rows.js`.
- In-setting field labels match the setting title color.

### Controls
- Buttons and fields (input, select, multi-select, search, stepper, textarea): **14px text / 20px line-height** in every size. No 16px text. [12/02]
- Default height **40px**; `sm` stays **36px** (reviewer-table cells, sm buttons); icon-only buttons **40×40**; segmented track 40px. Padding-based buttons: 9px vertical.
- **Checkbox** next to a 14px label = **20×20** (`.checkbox`, 1.5px border, 6px radius). 16px `.checkbox.sm` only when there's no visible label. [12/02]
- **Segmented track** uses shared #F2F4F7 fill everywhere. Selected tab stroke is blue (gray stroke where the user specified it).
- Tabs: Title Case labels; V2 tabs carry the shared count badge.
- Success dialog returns to the list on close. Confirm dialog is the shared new one. Mobile dialogs become bottom sheets. Banner icons are filled.

### Dates
- **Always MM/DD/YYYY.** Use the shared `dateField()` in `public/components/datepicker/datepicker.js` (stored ISO, shown MM/DD/YYYY). Never `<input type="date">`. [11/04]

### Icons
- **Phosphor regular everywhere** (`@phosphor-icons/core`, 256 viewBox, filled shapes `fill=currentColor`, no stroke; inline svg class `ph` or `ic()` in app.js). [11/30]
- Only two exceptions (from Figma): **kebab** = dots-vertical 885:1472 (`/assets/icons/dots-vertical.svg`, `IC_KEBAB`), **remove/trash** = trash-04 822:780 (`/assets/icons/trash-04.svg`).
- Don't add Untitled UI / Lucide / Material paths.

### Tooltips
- Always the shared component: `data-tip="…"` (+ `data-tip-pos`, `data-tip-arrow="none"`, `data-tip-delay`). Default = bubble above, pointer bottom center. Hides as soon as hover ends.
- Field clear (×) buttons: `data-tip="Remove" data-tip-delay="300"`. Never native `title=""` for new UI. Spec: `public/components/tooltip/Tooltip.tsx`, `tooltip.js`, `tooltip.css`. [11/23]

## 3. Code conventions

- **BEM class names**: blocks (`form-section`, `setting`, `dropdown`, `select`, `multiselect`, `chip`, `datepicker`, `dialog`, `button`, `input`, `reviewer-table`), `__elements` (`setting__label`, `editor__header`), `--modifiers` (`button--primary`), `is-*` states. No cryptic prefixes (`fc-`, `rx-`, `v5lblwrap`), no per-element classes when a block covers it, no unused classes. Page-level parts live under `editor` (`editor__header/body/nav/main`), not bare `.header`/`.body`/`.main`. Check a name isn't already taken (e.g. `choice`, `nested`). [11/23]
- **`.tsx` specs are synced by hand**: `public/components/*.tsx` are spec/React reference only and never load. Any `.tsx` edit → update the matching CSS in the same change (and vice versa) and say which CSS changed. No Vite token plugin, no React rendering. [11/24]
- **Layer TDZ**: files in `public/js/layers/` call `render()` at load. Anything render uses must be a **function declaration** (hoisted) or sit above the first `render()` call. Never a new top-level `const`/`let` below it; `var` isn't enough. Symptom: "Cannot access X before initialization" / later code silently doesn't run. `node --check` won't catch it. [11/24, 11/29]

## 4. Refresh behavior

- **Cmd+R**: stay on the current page with everything kept (demo data, UI state, Scenarios settings incl. Features flags), redrawn with the latest code.
- **Cmd+Shift+R**: stay on the **same page and flow** (scroll, where Exit/Back goes, editor panels/language); only data/typed content resets. Never bounce to a list or the flow's start; a thing created this session reopens as a fresh blank one on the same page.
- Implemented in `public/js/layers/28-refresh-keeps-page.js` (saves D, S, FEATURES to sessionStorage; `rkHash`/`rkRestore`). **Every new view, page-picking key, or window global outside D/S must be wired into layer 28 in the same change.** [11/30]

## 5. Product decisions (current state)

- **V2 is the default page version** (only a saved V1 choice keeps V1). V2 naming: "Questionnaire" → **Review Form**.
- **New Review Cycle**: "Auto-assign cycle" renamed **Eligibility criteria** ("Add category" → **Add criteria**), placed above **Peer nomination**. "Repeats" renamed **Recurring Cycles** with **Up to / Unlimited** and a numbered schedule; Repeats column hidden by default in the listing. **Self Review** is a reviewer option. Due Date marked optional. "Editing submissions" is a checkbox.
- **Editing a live cycle**: Save opens **Save changes to active cycle?**. One-time cycle: "This cycle is active with N employees. Saving these changes will update the current cycle. Changes to review forms will also reopen submitted reviews for resubmission." Recurring cycle: same, but "...the current cycle and all upcoming scheduled cycles." The **Apply these changes to** radio group (Only this cycle / This cycle and all upcoming recurring cycles, no count) shows only for recurring cycles. A rated cycle with a form lacking a rated question shows **Review forms need a rating question** with a single secondary **Keep Editing** button (no remove option). Creating a cycle confirms with **Create Cycle**.
- **Who can reopen** lives in company **Settings** (not in the cycle setup); reopen limits use "Up to" labels. A caution card sits under Cycle Summary; needs-attention items have tooltips.
- **Needs attention / Blockers** (cycle detail table, Active-tab cycle dot): only three blockers count: **Peer nomination awaiting approval**, **Overdue reviews** (overdue status or past its due date) and **No reviewer assigned**. All three are red in the tooltip list and the table dot. While selected, the Needs Attention tab badge is yellow (warning tone) and the Overdue tab badge is red. Every table dot (`.rdot`) and the Blockers list dot is **8×8px**. Each row in the Blockers tooltip is clickable: it opens the cycle's Participants tab filtered to that blocker (Overdue reviews → Overdue tab; the others → Needs Attention tab with a removable blocker chip). [12/08]
- **Review Form editor**: card layout with shared review-form styles; language bar with **Translate with AI** button; Spanish name/description; "Questionnaire starters" feature flag; full-page admin review editor; full-screen preview from cycle setup; exit dialog; overall rating shown once submitted; e-signature field (uses the standard tabs).
- **Review Details**: Overview / Participants tabs, V2 breadcrumb. Employees tab shows a "My review tasks" note. Project Completion Review is a feature flag.
- **My Tasks (V2)**: rebuilt by task kind, rows with avatars and progress. **Payroll admin V2** = My Tasks + view-only Review Cycles. Employee profile has a Performance tab with metric cards.
- **Scenarios**: Self Review states unlocked; some options are locked.
- **Worker app**: To-do / For me tabs with circle check icons; shared score badge for ratings; received reviews use segmented tabs; **Nominate peers** task (gray avatars, employee code under names, icon add/remove, **Add** = small tertiary text button); **Save as Draft** next to Submit; pressed state on task rows; shared **EN/ES** segmented switch; **no voice/mic answers**; no logo in form headers; filled overdue icon; mobile form type matches web form.

---
_Add a new rule here whenever the user corrects something twice. Source memories: `~/.claude/projects/-Users-princebabu-Documents-Lumber-Performance-Management/memory/`._
