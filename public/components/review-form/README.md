# Review form

The standard look of a review form while it is **answered** or **previewed**. Every screen that shows a form to fill in uses this, so a form looks the same wherever someone meets it.

| Where | Who | Built by |
|---|---|---|
| Review Form editor › Preview › Web | Admin checking a form | `qeWebPreview` (`33-questionnaire-editor.js`) |
| New Review Cycle › Preview | Admin picking a form for a cycle | same `qeWebPreview` / `qePhone` (`37-cycle-form-preview.js`) |
| Review-taking screen (web) | Admin / manager writing a review | `rwForm` (`36-review-write-editor.js`) |
| Worker app | Worker answering in the Lumber app | `formBody` in `.wa-form` (`08-worker-app.js`) |
| Review Form editor › Preview › Mobile App | Admin checking the app view | `qePhone` (`.wa-form` inside the phone mockup) |

Styles: `src/styles/34-review-form.css` (loaded last, so it wins over older per-screen rules). Editing a form (the Review Form editor's **Edit** mode) is a different layout: question cards with a top bar, answer type, Required and a menu. Don't use the card layout for answering or previewing.

## Web

```
┌ sheet (white, 1px #EAECF0, 12px corners, up to 1200px) ─────────────────────────────┐
│  40px                                                                                │
│  Form name                                   32/600 #000                             │
│  Description (only when written)             14/400 #344054, 4px under               │
│  40px                                                                                │
├──────────────────────────────── 1px #EAECF0, full width ─────────────────────────────┤
│  40px                                                                                │
│  Module name                       0/2 completed     20/600 #000 · 14/400 #344054    │
│  Module description (only when written)              14/400 #344054                  │
│                                                                                      │
│  1. Question text *                                  16/500 #101828, * same colour   │
│  [ answer options / field ]                          flush left                      │
│  Help text                                           14/400 #667085                  │
│                                                       24px between questions         │
│  2. Question text *                                                                  │
│  …                                                                                   │
├──────────────────────────────── 1px #EAECF0, full width ─────────────────────────────┤
│  next module …                                                                       │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

- **Sheet**: no side padding of its own. The header and each module are padded blocks (40px; 24px × 16px under 700px wide), so the rules between them run the sheet's full width.
- **Header**: form name, then the description only when one is written. Banners (submitted, errors) follow inside the header.
- **Dividers**: one under the header, one between each pair of modules.
- **Module header**: name on the left, a count on the right. **answered / total** ("0/2 completed", "0/2 completadas") everywhere — the review-taking screen and every preview — updating as answers come in.
- **Spacing**: 24px between the module header and its first question, and 24px between questions.
- **Questions**: no card, no "QUESTION n" bar. The number leads the question text and counts 1…N through the whole form. Required questions end with a `*` in the same colour as the question text (not red).
- **Answer options**: scale levels show their number over the label; single select / multi-select options show a radio circle / checkbox square before the text (no numbering). The picked option turns blue.
- **Order inside a question**: question, answer options or field, help text, then data notes and the low-rating "Why this rating?" box when it applies.
- **Needs attention** (Submit with answers missing): the question text turns red (#B42318) and the message shows under it.
- **Optional text** (form description, module description, help) is left out entirely when empty: no placeholder, no gap.
- **Long text** (names, descriptions, questions) wraps, breaking long words if it has to.
- **Language**: English or Spanish as chosen; anything without Spanish falls back to English.

### Cards (previews, default)

Scenarios › Review Form editor › **Cards** (default) splits the sheet in the previews (Review Form editor › Preview › Web, and the review cycle preview panel: New Review Cycle and the cycle details' questionnaire eye buttons): no white sheet, no rules. The header and each module are their own white card (1px #EAECF0, 12px corners, 40px in), 4px apart on the grey canvas, up to 1200px wide with a 44px gutter each side (same width as the Edit cards; the cycle preview panel drops the gutter). Inside a module nothing changes. **Sheet** keeps the single sheet above. The review-taking screen always uses the sheet. Class: `.review-sheet--cards`.

## Mobile (Lumber app)

- Answer options stack **vertically** as full-width rows: scale levels show number and label on one line ("1  Needs improvement"), single / multi-select choices one per row.
- Rows: 1px #E3E5E8, 10px corners, 12px × 14px in, 8px apart; the picked row turns blue.
- Required questions end with a `*` in the question's own colour, as on the web.

## Preview behaviour

- Preview answers are dummy: you can pick and type to try the form, counts react, nothing is saved. Going back to Edit clears them.
