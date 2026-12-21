/**
 * InputField: single-line text input with label, hint and error
 * ==============================================================
 *
 * The standard text field (cycle name, section title, email, numbers without a stepper).
 * Also exports `FormField`, the label / hint / error wrapper reused by SelectField,
 * NumberStepper and any other control that sits under a question.
 *
 *   Cycle name *                                 ← label 14/500 #101828, 8px above the control
 *   ┌──────────────────────────────────────────┐
 *   │ Q4 2026 performance review               │ ← 40px, 1px #D0D5DD, 8px radius, 12px sides
 *   └──────────────────────────────────────────┘
 *   Shown to reviewers in emails.                ← hint 14/400 #667085, 6px below
 *
 * This file is the spec and a typed React reference. The prototype is plain JS: the field is
 * `.field` > `.field__label` + `.input` (src/styles/15-focused-editor.css, 16-reviewers-setup.css,
 * 22-section-rows.css). If you change a value here, change it in the CSS too.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ANATOMY
 * ─────────────────────────────────────────────────────────────────────────────
 *   .field                      flex column, 8px gap, full width
 *   ├ label.field__label        Inter 14/500, line height 1.4, -0.28px tracking, #101828
 *   │ └ .required-mark          "*" 2px after the text, same colour (required fields only)
 *   ├ .input-wrap               the control box (only needed with a leading / trailing icon)
 *   │ ├ .input__icon            optional 20px icon, #667085, 12px in, 8px before the text
 *   │ ├ input.input             the text
 *   │ └ .input__suffix          optional unit ("%", "days"), 14/20 regular #667085, 12px in
 *   ├ p.field__hint             optional help text: Inter 14/400, line height 1.4, #667085
 *   └ p.field__error            error text (replaces the hint): Inter 14/400, #DC2626, role="alert"
 *   .field__count               optional character count "n/max" at the right end of the label row
 *                               (.field__label-row): Inter 14/400, line height 1.4, #667085, tabular numbers
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * SIZES
 * ─────────────────────────────────────────────────────────────────────────────
 *   Size   Height  Padding (sides)  Text      Use for
 *   ─────  ──────  ───────────────  ────────  ─────────────────────────────────────────────
 *   sm     36px    12px             14/20 400  Table cells (reviewer table, inline edits)
 *   md     40px    12px             14/20 400  Panels, dialogs, filters
 *   lg     40px    12px             14/20 400  Page forms, editor fields (default)
 *
 *   Heights include the 1px border. Radius 8px in every size. Width fills the container unless
 *   the value is short (numbers, dates): then size it to the content (80–160px).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * STATES
 * ─────────────────────────────────────────────────────────────────────────────
 *   State        Background  Border    Text      Notes
 *   ───────────  ──────────  ────────  ────────  ──────────────────────────────────────────
 *   Empty        #FFFFFF     #D0D5DD   #98A2B3   Placeholder "Enter <field name>" (see PLACEHOLDER TEXT)
 *   Filled       #FFFFFF     #D0D5DD   #101828
 *   Hover        #FFFFFF     #98A2B3   —         Not applied while focused or disabled
 *   Focus        #FFFFFF     #2970FF   —         + 0 0 0 4px rgba(41,112,255,.16) ring whenever active (click, tap,
 *                                                typing, keyboard). No outline (see FOCUS)
 *   Error        #FFFFFF     #DC2626   —         Focus ring turns 0 0 0 4px rgba(220,38,38,.16).
 *                                                aria-invalid="true", message in .field__error
 *   Disabled     #F9FAFB     #D0D5DD   #98A2B3   cursor not-allowed, no hover
 *   Read-only    #F9FAFB     #EAECF0   #344054   Selectable text, no focus ring
 *
 *   FILLED TEXT IS ALWAYS PRIMARY (#101828, --text-primary) on every field: boxed inputs, textareas,
 *   selects (incl. table pagination), date fields, date-range filters, search bars, number steppers
 *   and inline fields typed straight on a page (questionnaire title, description, module name).
 *   The words placed beside a field in a row ("Repeats", "months after end date", "occurrences") are
 *   secondary #344054. Never #000, rgba(0,0,0,.87) or the old --ink. Placeholder and disabled are
 *   #98A2B3. Base rule: src/styles/01-base.css (input, select, textarea → var(--text-primary)).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * FOCUS (every field: input, textarea, select, multi-select, date range, stepper)
 * ─────────────────────────────────────────────────────────────────────────────
 *   State                         Border    Ring
 *   ────────────────────────────  ────────  ──────────────────────────────────────────────
 *   Active (focused or open,      #2970FF   0 0 0 4px rgba(41,112,255,.16)
 *   by click, tap or keyboard)
 *   Active, error                 #DC2626   0 0 0 4px rgba(220,38,38,.16)
 *
 *   - The ring shows for as long as the field is active, however focus arrived: clicked, tapped,
 *     typed in, tabbed to, or open (select, multi-select, date range). It goes on blur / close.
 *   - Search bars get the same blue border + ring (../search-bar).
 *   - Prototype (V2): src/styles/30-listing-v2.css ("every field … shows the 4px focus ring").
 *     V1 still shows the ring from the keyboard only (22-section-rows.css, html.is-keyboard).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * PLACEHOLDER TEXT
 * ─────────────────────────────────────────────────────────────────────────────
 *   A normal input field's placeholder is a short prompt: "Enter <field name>", sentence case,
 *   no full stop. Never an example value ("e.g. …"): examples read like a pre-filled answer.
 *
 *     Do:     placeholder="Enter cycle name"
 *     Do:     placeholder="Enter questionnaire name"
 *     Don't:  placeholder="e.g. Q4 2026 performance review"   ← example value, looks pre-filled
 *     Don't:  placeholder="Cycle name"                        ← the label alone, reads as a value
 *     Don't:  placeholder="Enter Cycle Name."                 ← title case and a full stop
 *
 *   - Placeholder colour is always #98A2B3 (Gray/400), at full opacity, on every kind of field: boxed inputs,
 *     textareas, inline fields typed straight on a page (e.g. the review form sheet) and option boxes.
 *     Never darker, even where the surrounding text is #344054.
 *   - The placeholder is never the only label: it disappears on typing. Keep the <label>.
 *   - Never put instructions or rules in the placeholder ("Max 100 characters"). Use the hint.
 *   - Exceptions:
 *       · Search fields use "Search <things>" (see ../search-bar).
 *       · Formatted values whose shape is the point show the format itself: "name@company.com",
 *         "(555) 555-0142".
 *       · Spanish fields use "Type it in Spanish".
 *       · Textareas may use a short prompt ("Shown under the question").
 *       · Select fields (single and multi) use just "Select" (see ../select-field).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * CHARACTER COUNT
 * ─────────────────────────────────────────────────────────────────────────────
 *   Fields with a maxlength that people fill with free text (names, descriptions) show "n/max"
 *   in the label row, right-aligned on the label's line, updated on every keystroke ("12/100").
 *   A label-row action (Translate with AI) sits before it, 12px apart. Set the same `maxLength`
 *   on the control so typing stops at the limit.
 *   Prototype: .field__count (src/styles/29-questionnaire-editor.css, questionnaire editor V2).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * BEHAVIOUR & ACCESSIBILITY
 * ─────────────────────────────────────────────────────────────────────────────
 *   - Every input has a visible label (<label for>). Without one (table cells), pass
 *     `aria-label`, e.g. the column name + row name.
 *   - Hint and error are linked with aria-describedby. Only one shows at a time; error wins.
 *   - Validate on blur or on submit, not on every keystroke. Clear the error once the value is valid.
 *   - Required: show "*" after the label and set `required`. Don't mark optional fields.
 *   - Dates are never <input type="date">: use the datepicker (../datepicker) and MM/DD/YYYY.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * USAGE (prototype, plain HTML)
 * ─────────────────────────────────────────────────────────────────────────────
 *   <div class="field">
 *     <label class="field__label" for="cyc-name">Cycle name<span class="required-mark">*</span></label>
 *     <input id="cyc-name" class="input" placeholder="Enter cycle name" aria-describedby="cyc-name-hint">
 *     <p class="field__hint" id="cyc-name-hint">Shown to reviewers in emails.</p>
 *   </div>
 */

import * as React from "react";

/* ───────────── Tokens (keep in sync with the CSS) ───────────── */

export const FIELD_TOKENS = {
  gap: 8,
  messageGap: 6,
  label: { size: 14, weight: 600, lineHeight: 1.4, letterSpacing: -0.28, color: "#101828" },
  hint: { size: 14, weight: 400, lineHeight: 1.4, color: "#667085" },
  error: { size: 14, weight: 400, lineHeight: 1.4, color: "#DC2626" },
} as const;

export const INPUT_TOKENS = {
  radius: 8,
  iconSize: 20,
  iconGap: 8,
  size: {
    sm: { height: 36, paddingX: 12, fontSize: 14, lineHeight: 20 },
    md: { height: 40, paddingX: 12, fontSize: 14, lineHeight: 20 },
    lg: { height: 40, paddingX: 12, fontSize: 14, lineHeight: 20 },
  },
  font: { family: "Inter", weight: 400 },
  state: {
    default:  { bg: "#FFFFFF", border: "#D0D5DD", color: "#101828", placeholder: "#98A2B3", icon: "#667085" },
    hover:    { border: "#98A2B3" },
    focus:    { border: "#2970FF", ring: "0 0 0 4px rgba(41,112,255,.16)" },
    error:    { border: "#DC2626", ring: "0 0 0 4px rgba(220,38,38,.16)" },
    disabled: { bg: "#F9FAFB", border: "#D0D5DD", color: "#98A2B3" },
    readOnly: { bg: "#F9FAFB", border: "#EAECF0", color: "#344054" },
  },
} as const;

export type InputSize = keyof typeof INPUT_TOKENS.size;

/* ───────────── FormField (label + control + hint / error) ───────────── */

export interface FormFieldProps {
  /** id of the control, so the label can point at it. */
  id: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  /** Replaces the hint and marks the field invalid. */
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  /** Receives the ids to put on the control's aria-describedby. */
  children: (describedBy: string | undefined) => React.ReactNode;
}

export function FormField({ id, label, hint, error, required, className, children }: FormFieldProps) {
  const msgId = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={`field${className ? ` ${className}` : ""}`}>
      {label && (
        <label className="field__label" htmlFor={id}>
          {label}
          {required && <span className="required-mark" aria-hidden="true">*</span>}
        </label>
      )}
      {children(msgId)}
      {error ? (
        <p className="field__error" id={msgId} role="alert">{error}</p>
      ) : hint ? (
        <p className="field__hint" id={msgId}>{hint}</p>
      ) : null}
    </div>
  );
}

/* ───────────── InputField ───────────── */

export interface InputFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  id: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  /** Default "lg" (40px). */
  size?: InputSize;
  /** 20px icon before the text (mail, link, user). */
  iconLeading?: React.ReactNode;
  /** Unit after the text ("%", "days"). */
  suffix?: React.ReactNode;
}

export const InputField = React.forwardRef<HTMLInputElement, InputFieldProps>(function InputField(
  { id, label, hint, error, size = "lg", iconLeading, suffix, required, className, type = "text", ...rest },
  ref,
) {
  return (
    <FormField id={id} label={label} hint={hint} error={error} required={required} className={className}>
      {(describedBy) => {
        const input = (
          <input
            ref={ref}
            id={id}
            type={type}
            className={`input${size !== "lg" ? ` input--${size}` : ""}${error ? " is-invalid" : ""}`}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            {...rest}
          />
        );
        if (!iconLeading && !suffix) return input;
        return (
          <div className={`input-wrap${size !== "lg" ? ` input-wrap--${size}` : ""}`}>
            {iconLeading && <span className="input__icon" aria-hidden="true">{iconLeading}</span>}
            {input}
            {suffix && <span className="input__suffix">{suffix}</span>}
          </div>
        );
      }}
    </FormField>
  );
});

/* ───────────── State gallery ───────────── */

const MailIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.67" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1.667 5.833 8.47 10.6c.55.385.826.578 1.126.652.265.066.542.066.807 0 .3-.074.575-.267 1.126-.652l6.804-4.767M5.667 16.667h8.666c1.4 0 2.1 0 2.635-.273a2.5 2.5 0 0 0 1.093-1.092c.272-.535.272-1.235.272-2.635V7.333c0-1.4 0-2.1-.272-2.635a2.5 2.5 0 0 0-1.093-1.092c-.535-.273-1.235-.273-2.635-.273H5.667c-1.4 0-2.1 0-2.635.273a2.5 2.5 0 0 0-1.093 1.092c-.272.535-.272 1.235-.272 2.635v5.334c0 1.4 0 2.1.272 2.635a2.5 2.5 0 0 0 1.093 1.092c.535.273 1.235.273 2.635.273Z" />
  </svg>
);

/** Every size and state, for review and visual QA. Hover and focus are live. */
export function InputFieldStates() {
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 480, fontFamily: "Inter, sans-serif" }}>
      <InputField id="s-empty" label="Empty" placeholder="Enter cycle name" />
      <InputField id="s-filled" label="Filled, required, with hint" required defaultValue="Q4 2026 performance review" hint="Shown to reviewers in emails." />
      <InputField id="s-icon" label="Leading icon" iconLeading={<MailIcon />} placeholder="name@company.com" />
      <InputField id="s-suffix" label="Suffix" defaultValue="30" suffix="days" />
      <InputField id="s-error" label="Error" defaultValue="Q4" error="Use at least 3 characters." />
      <InputField id="s-disabled" label="Disabled" defaultValue="Locked after publishing" disabled />
      <InputField id="s-readonly" label="Read-only" defaultValue="CYC-2026-04" readOnly />
      <InputField id="s-md" label="Size md (40px)" size="md" placeholder="Panel field" />
      <InputField id="s-sm" aria-label="Size sm (36px), no visible label" size="sm" placeholder="Table cell" />
    </div>
  );
}

export default InputField;
