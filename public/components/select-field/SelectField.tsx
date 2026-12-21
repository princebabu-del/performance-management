/**
 * SelectField: the closed dropdown field (label + trigger + hint / error)
 * =======================================================================
 *
 * The field people click to open a dropdown. This file covers the field only: label, trigger,
 * value, placeholder, chevron, clear button, sizes and states. The menu that opens (options,
 * search, secondary text, scrolling, keyboard) is specified in:
 *   - ../single-select/SingleSelect.tsx   one value
 *   - ../multi-select/MultiSelect.tsx     several values (chips in the field)
 *
 *   Review type *                                ← label 14/500 #101828 (FormField)
 *   ┌──────────────────────────────────────────┐
 *   │ Annual review                        × ⌄ │ ← 40px, 1px #D0D5DD, 8px radius
 *   └──────────────────────────────────────────┘
 *   Decides which questionnaire is used.         ← hint 14/400 #667085
 *
 * This file is the spec and a typed React reference. In the prototype the trigger is
 * `button.select__trigger.input.input--select` rendered by `fcSel()` (public/js/layers/30-single-select.js),
 * styled by src/styles/15-focused-editor.css + 25-single-select.css. Keep the values in sync.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ANATOMY
 * ─────────────────────────────────────────────────────────────────────────────
 *   .field                                 FormField from ../input-field/InputField.tsx
 *   ├ label.field__label
 *   ├ .select                              position: relative
 *   │ ├ button.select__trigger             aria-haspopup="listbox", aria-expanded
 *   │ │ ├ .select__icon                    optional 20px leading icon / avatar, 8px gap
 *   │ │ └ span.select__value               value or placeholder, one line, ellipsed
 *   │ ├ button.clearable__button           optional ×, 16px x-circle, 40px from the right
 *   │ └ (chevron)                          20px chevron-down.svg (chevron-up.svg while open), 12px from the right, #667085
 *   └ p.field__hint / p.field__error
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * SIZES (same box as InputField)
 * ─────────────────────────────────────────────────────────────────────────────
 *   Size   Height  Padding left / right   Text      Chevron position
 *   ─────  ──────  ─────────────────────  ────────  ────────────────
 *   sm     36px    12px / 40px            14/20 400  right 12px
 *   md     40px    12px / 40px            14/20 400  right 12px
 *   lg     40px    12px / 40px            14/20 400  right 12px (default)
 *
 *   Right padding keeps the value clear of the chevron; add 24px more when clearable.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * STATES
 * ─────────────────────────────────────────────────────────────────────────────
 *   State        Background  Border    Text      Notes
 *   ───────────  ──────────  ────────  ────────  ──────────────────────────────────────────
 *   Empty        #FFFFFF     #D0D5DD   #98A2B3   Placeholder "Select" (always just "Select", see PLACEHOLDER)
 *   Filled       #FFFFFF     #D0D5DD   #101828
 *   Hover        #FFFFFF     #98A2B3   —
 *   Open         #FFFFFF     #2970FF   —         aria-expanded="true", chevron flips up (chevron-up.svg), + 4px ring
 *                                                0 0 0 4px rgba(41,112,255,.16), however it was opened
 *   Focus        #FFFFFF     #2970FF   —         + 0 0 0 4px rgba(41,112,255,.16), by click, tap or keyboard
 *                                                (see FOCUS in ../input-field/InputField.tsx)
 *   Error        #FFFFFF     #DC2626   —         aria-invalid="true", message in .field__error
 *   Disabled     #F9FAFB     #D0D5DD   #98A2B3   chevron #D0D5DD, not-allowed, no clear button
 *   Clearable    —           —         —         × shown on hover / focus-within once there's a
 *                                                value. #98A2B3 → #667085 on hover, tooltip "Remove"
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * PLACEHOLDER
 * ─────────────────────────────────────────────────────────────────────────────
 *   Every empty select field, single or multi, shows just "Select". Nothing after it.
 *
 *     Do:     "Select"
 *     Don't:  "Select an option", "Select a role", "Select one or more reviewers", "Choose…"
 *
 *   - The label already says what to pick, so the placeholder doesn't repeat it.
 *   - Disabled because it depends on another field? Still "Select". Say why in the hint.
 *   - The search box inside the menu is separate: it keeps "Search" (or "Search <things>").
 *   - Prototype: pass `ph:"Select"` to fcSel(); multi-selects render
 *     <span class="multiselect__placeholder">Select</span>.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * BEHAVIOUR & ACCESSIBILITY
 * ─────────────────────────────────────────────────────────────────────────────
 *   - The trigger is a <button>, never a native <select> (the menu needs custom rows).
 *   - Label it with the question (aria-labelledby = label id + value id) so screen readers read
 *     "Review type, Annual review".
 *   - Enter / Space / ↓ open the menu; see SingleSelect for keys inside the menu.
 *   - Clearing returns the field to the placeholder and keeps focus on the trigger.
 */

import * as React from "react";
import { FormField, type InputSize } from "../input-field/InputField";

/* ───────────── Tokens (keep in sync with the CSS) ───────────── */

export const SELECT_FIELD_TOKENS = {
  radius: 8,
  size: {
    sm: { height: 36, paddingLeft: 12, paddingRight: 40, fontSize: 14, lineHeight: 20, chevronRight: 12 },
    md: { height: 40, paddingLeft: 12, paddingRight: 40, fontSize: 14, lineHeight: 20, chevronRight: 12 },
    lg: { height: 40, paddingLeft: 12, paddingRight: 40, fontSize: 14, lineHeight: 20, chevronRight: 12 },
  },
  chevron: { size: 20, color: "#667085", disabledColor: "#D0D5DD" },
  clear: { size: 16, hit: 20, right: 40, color: "#98A2B3", hoverColor: "#667085", extraPadding: 24 },
  state: {
    empty:    { bg: "#FFFFFF", border: "#D0D5DD", color: "#98A2B3" },
    filled:   { bg: "#FFFFFF", border: "#D0D5DD", color: "#101828" },
    hover:    { border: "#98A2B3" },
    open:     { border: "#2970FF" },
    focus:    { border: "#2970FF", ring: "0 0 0 4px rgba(41,112,255,.16)" },
    error:    { border: "#DC2626", ring: "0 0 0 4px rgba(220,38,38,.16)" },
    disabled: { bg: "#F9FAFB", border: "#D0D5DD", color: "#98A2B3" },
  },
} as const;

/* ───────────── SelectField ───────────── */

export interface SelectFieldProps {
  id: string;
  label?: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  /** Text of the chosen option. Empty → placeholder. */
  value?: string;
  placeholder?: string;
  size?: InputSize;
  iconLeading?: React.ReactNode;
  open?: boolean;
  disabled?: boolean;
  /** Shows the × once there's a value. */
  clearable?: boolean;
  onOpenChange?: (open: boolean) => void;
  onClear?: () => void;
  /** The menu (SingleSelect / MultiSelect menu), rendered while open. */
  children?: React.ReactNode;
}

export function SelectField({
  id,
  label,
  hint,
  error,
  required,
  value,
  placeholder = "Select",
  size = "lg",
  iconLeading,
  open = false,
  disabled,
  clearable,
  onOpenChange,
  onClear,
  children,
}: SelectFieldProps) {
  const empty = !value;
  const showClear = clearable && !empty && !disabled;
  return (
    <FormField id={id} label={label} hint={hint} error={error} required={required}>
      {(describedBy) => (
        <div className={`select${showClear ? " clearable" : ""}`}>
          <button
            id={id}
            type="button"
            className={[
              "select__trigger input input--select",
              size !== "lg" && `input--${size}`,
              empty && "empty",
              error && "is-invalid",
            ].filter(Boolean).join(" ")}
            aria-haspopup="listbox"
            aria-expanded={open}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            disabled={disabled}
            onClick={() => onOpenChange?.(!open)}
          >
            {iconLeading && <span className="select__icon" aria-hidden="true">{iconLeading}</span>}
            <span className="select__value">{empty ? placeholder : value}</span>
          </button>
          {showClear && (
            <button type="button" className="clearable__button" aria-label="Remove" data-tip="Remove" data-tip-delay="300" onClick={onClear}>
              <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true">
                <path fill="currentColor" fillRule="evenodd" clipRule="evenodd" d="M10.0007 0.833984C4.93804 0.833984 0.833984 4.93804 0.833984 10.0007C0.833984 15.0633 4.93804 19.1673 10.0007 19.1673C15.0633 19.1673 19.1673 15.0633 19.1673 10.0007C19.1673 4.93804 15.0633 0.833984 10.0007 0.833984ZM13.0899 6.9114C13.4153 7.23683 13.4153 7.76447 13.0899 8.08991L11.1792 10.0007L13.0899 11.9114C13.4153 12.2368 13.4153 12.7645 13.0899 13.0899C12.7645 13.4153 12.2368 13.4153 11.9114 13.0899L10.0007 11.1792L8.08991 13.0899C7.76447 13.4153 7.23683 13.4153 6.9114 13.0899C6.58596 12.7645 6.58596 12.2368 6.9114 11.9114L8.82214 10.0007L6.9114 8.08991C6.58596 7.76447 6.58596 7.23683 6.9114 6.9114C7.23683 6.58596 7.76447 6.58596 8.08991 6.9114L10.0007 8.82214L11.9114 6.9114C12.2368 6.58596 12.7645 6.58596 13.0899 6.9114Z" />
              </svg>
            </button>
          )}
          {open && children}
        </div>
      )}
    </FormField>
  );
}

/* ───────────── State gallery ───────────── */

/** Every size and state of the closed field, for review and visual QA. */
export function SelectFieldStates() {
  return (
    <div style={{ display: "grid", gap: 24, maxWidth: 480, fontFamily: "Inter, sans-serif" }}>
      <SelectField id="sf-empty" label="Empty" />
      <SelectField id="sf-filled" label="Filled, required, with hint" required value="Annual review" hint="Decides which questionnaire is used." />
      <SelectField id="sf-clear" label="Clearable (hover to see ×)" value="Worker" clearable />
      <SelectField id="sf-open" label="Open" value="Worker" open />
      <SelectField id="sf-error" label="Error" error="Pick who is going to be reviewed." />
      <SelectField id="sf-disabled" label="Disabled" value="Quarterly" disabled />
      <SelectField id="sf-md" label="Size md (40px)" size="md" />
      <SelectField id="sf-sm" label="Size sm (36px)" size="sm" value="Start date" />
    </div>
  );
}

export default SelectField;
