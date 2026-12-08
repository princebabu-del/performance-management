/**
 * ButtonGroup: segmented control with count badges
 * ================================================
 *
 * Switches between filtered views of the same list, inside a card or toolbar
 * (Overview › Cycles "Active / Closed", Cycle detail › Employees "All / Needs attention / …").
 * Use page Tabs (../tabs) for page-level navigation under a header; use this inside content.
 *
 *   ┌────────────┬──────────────────────┬────────────────┐
 *   │ All  (23)  │ Needs attention  (7) │ In progress (16)│   ← 1px #D1D5DB border, 8px radius
 *   └────────────┴──────────────────────┴────────────────┘     1px dividers between buttons
 *     selected: #EFF4FF fill, #2563EB text
 *
 * This file is the spec and a typed React reference. The prototype itself is plain JS:
 * `btnGroup()` in ./buttonGroup.js renders the same markup and class names, styled by ./button-group.css.
 * If you change a value here, change it in button-group.css too.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * ANATOMY
 * ─────────────────────────────────────────────────────────────────────────────
 *   .lb-bgrp              role="group"   inline-flex, 1px border, 8px radius, clips children
 *   └ .lb-bgrp__btn       <button>       40px tall (size "lg" is 40px too), 0 × 16px padding, 8px gap to badge
 *
 *   Segmented variant (variant="segmented"): gray track, selected button raised in white. Two sizes:
 *     lg (default; "md" renders the same)  Figma Employee-Onboarding 9768:54864 · track colours: Exploration – Lumber Web App 899:811
 *        track   40px, #F2F4F7 fill (Gray/100), 1px #D0D5DD inside stroke (Gray/300, inset shadow: takes no space), 8px radius, 2px in, 2px gap (every page, no overrides)
 *        button  36px (fills the track), 0 × 12px, 6px radius, 8px badge gap, 14/600 #344054
 *        badge   the shared count badge (see BADGE)
 *     sm  Figma Exploration – Lumber Web App 892:19935. Used for the questionnaire preview's device + language switchers.
 *        track   28px without badges, 32px with (from content), #F2F4F7 fill, 1px #D0D5DD (same colours as lg), 4px radius, 1px in, no gap, centred
 *        button  4px × 12px, 2px radius, 4px badge gap, label 12/600 lh 16px -0.24px #344054
 *        badge   20px tall, 1px × 8px, 1px #EAECF0, 16px radius, #F9FAFB, 12/500 lh 16px -0.24px #344054,
 *                max 100px; on the selected button the neutral badge turns subtle blue (#EFF4FF, #D1E0FF border, #155EEF text)
 *     Selected (both): #FFFFFF with shadow sm (0 1px 3px rgba(16,24,40,.1), 0 1px 2px rgba(16,24,40,.06)),
 *              label in primary text #101828; neutral badge subtle blue.
 *     ├ .lb-bgrp__label                  Inter 14/20, weight 500
 *     └ .lb-bgrp__badge                  optional count pill
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * BUTTON STATES
 * ─────────────────────────────────────────────────────────────────────────────
 *   State      Background  Text      Cursor        Notes
 *   ─────────  ──────────  ────────  ────────────  ─────────────────────────────────────
 *   Default    #FFFFFF     #374151   pointer
 *   Hover      #F9FAFB     #111827   pointer       Not applied to selected or disabled
 *   Selected   #EFF4FF     #2563EB   default       aria-pressed="true"
 *   Focus      unchanged   unchanged —             2px #2563EB outline, -2px offset (keyboard only)
 *   Disabled   #FFFFFF     #9CA3AF   not-allowed   Badge at 60% opacity
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * BADGE
 * ─────────────────────────────────────────────────────────────────────────────
 *   Same badge as Tabs (tab count badge): same size, tones and selected look, in the bordered and large segmented
 *   controls. Small segmented uses its own badge size (see ANATOMY › sm).
 *   20px tall (1px border + 1px × 8px padding + 16px line), 16px radius, 12/500 Inter, line height 16px, tabular figures,
 *   max 100px wide (longer text ends in …).
 *
 *   Tone                Background  Border    Text      Use for
 *   ──────────────────  ──────────  ────────  ────────  ──────────────────────────────────────────
 *   neutral             #F9FAFB     #EAECF0   #344054   Item counts (default)
 *   neutral, selected   #EFF4FF     #D1E0FF   #155EEF   Count on the selected button (subtle blue)
 *   info                #EFF4FF     #D1E0FF   #155EEF   New or unread items worth noticing
 *   warning             #FFFAEB     #FEDF89   #B54708   Needs attention: items someone should look at
 *   danger              #FEF3F2     #FECDCA   #B42318   Errors / blocked items
 *
 *   Rules
 *   - `count` left out → no badge. `0` → badge shows "0".
 *   - Counts above `max` (default 99) show as "99+".
 *   - Tone stays the same when the button is selected (except neutral, see above).
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * BEHAVIOUR & ACCESSIBILITY
 * ─────────────────────────────────────────────────────────────────────────────
 *   - Exactly one button is selected (aria-pressed="true"). Clicking it again does nothing.
 *   - Every button is in the Tab order (it's a group of toggle buttons, not a tablist).
 *   - Give the group an aria-label ("Show cycles", "Show employees").
 *   - Scrolls sideways instead of wrapping when it doesn't fit.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * USAGE (prototype, plain JS)
 * ─────────────────────────────────────────────────────────────────────────────
 *   btnGroup(
 *     [{ id: "All", label: "All", count: 23 },
 *      { id: "Needs attention", label: "Needs attention", count: 7, tone: "warning" },
 *      { id: "Done", label: "Done", count: 0 }],
 *     { active: S.quick, label: "Show employees",
 *       onSelect: id => `S.quick='${id}';render()` });
 */

import * as React from "react";

/* ───────────── Tokens (keep in sync with button-group.css) ───────────── */

export const BUTTON_GROUP_TOKENS = {
  height: { md: 40, lg: 40 },
  paddingX: 16,
  labelBadgeGap: 8,
  radius: 8,
  border: "#D1D5DB",
  font: { family: "Inter", size: 14, lineHeight: 20, weight: 500 },
  state: {
    default:  { bg: "#FFFFFF", color: "#374151" },
    hover:    { bg: "#F9FAFB", color: "#111827" },
    selected: { bg: "#EFF4FF", color: "#2563EB" },
    focus:    { outline: "2px solid #2563EB", outlineOffset: -2 },
    disabled: { bg: "#FFFFFF", color: "#9CA3AF", badgeOpacity: 0.6 },
  },
} as const;

/** Segmented variant, per size. */
export const SEGMENTED_TOKENS = {
  lg: {
    track:  { height: 40, padding: 2, gap: 2, radius: 8, bg: "#F2F4F7", border: "#D0D5DD", borderInset: true },   // inside stroke → buttons 36px
    button: { paddingY: 0, paddingX: 12, radius: 6, badgeGap: 8, font: { size: 14, weight: 600, lineHeight: 20, letterSpacing: 0 } },
  },
  sm: {
    track:  { height: "auto", padding: 1, gap: 0, radius: 4, bg: "#F2F4F7", border: "#D0D5DD" },
    button: { paddingY: 4, paddingX: 12, radius: 2, badgeGap: 4, font: { size: 12, weight: 600, lineHeight: 16, letterSpacing: -0.24 } },
    badge:  { height: 20, paddingY: 1, paddingX: 8, radius: 16, maxWidth: 100, bg: "#F9FAFB", border: "#EAECF0", color: "#344054",
              font: { size: 12, weight: 500, lineHeight: 16, letterSpacing: -0.24 } },
  },
  color: "#344054",
  selected: { bg: "#FFFFFF", color: "#101828", shadow: "0 1px 3px rgba(16,24,40,.1), 0 1px 2px rgba(16,24,40,.06)" },
} as const;

export const BUTTON_GROUP_BADGE_TOKENS = {
  height: 20,
  paddingY: 1,
  paddingX: 8,
  borderWidth: 1,
  radius: 16,
  maxWidth: 100,
  fontSize: 12,
  fontWeight: 500,
  lineHeight: 16,
  tone: {
    neutral: { bg: "#F9FAFB", border: "#EAECF0", color: "#344054", selected: { bg: "#EFF4FF", border: "#D1E0FF", color: "#155EEF" } },
    info:    { bg: "#EFF4FF", border: "#D1E0FF", color: "#155EEF" },
    warning: { bg: "#FFFAEB", border: "#FEDF89", color: "#B54708" },
    danger:  { bg: "#FEF3F2", border: "#FECDCA", color: "#B42318" },
  },
} as const;

/* ───────────── Types ───────────── */

export type ButtonGroupBadgeTone = keyof typeof BUTTON_GROUP_BADGE_TOKENS.tone;

export type ButtonGroupSize = "sm" | "md" | "lg";
/** Sizes the segmented variant offers. */
export type SegmentedSize = "sm" | "lg";

export interface ButtonGroupItem<Id extends string = string> {
  /** Stable key, passed to `onSelect`. */
  id: Id;
  /** Visible text. Keep it to one or two words. */
  label: string;
  /** Count shown in the badge. Leave it out for no badge; `0` still shows. */
  count?: number | string;
  /** Badge colour. Default "neutral". */
  tone?: ButtonGroupBadgeTone;
  /** Shown but can't be selected. */
  disabled?: boolean;
}

export interface ButtonGroupProps<Id extends string = string> {
  items: ButtonGroupItem<Id>[];
  /** id of the selected button. */
  active: Id;
  onSelect: (id: Id) => void;
  /** aria-label for the group. */
  label: string;
  /** Bordered: "md" = 40px (default), "lg" = 40px (same as md; every button and field is 40px).
   *  Segmented: "lg" = 40px track (default; "md" renders the same), "sm" = 28px track (32px with badges) with 12px text on a 16px line height. */
  size?: ButtonGroupSize;
  /** "bordered" (default) or "segmented" (gray track, white raised selected button). */
  variant?: "bordered" | "segmented";
  /** Counts above this render as "max+". Default 99. */
  max?: number;
  className?: string;
}

/* ───────────── Badge ───────────── */

export function ButtonGroupBadge({
  count,
  tone = "neutral",
  max = 99,
}: {
  count: number | string;
  tone?: ButtonGroupBadgeTone;
  max?: number;
}) {
  const text = typeof count === "number" && count > max ? `${max}+` : String(count);
  return (
    <span className={`lb-bgrp__badge${tone === "neutral" ? "" : ` lb-bgrp__badge--${tone}`}`}>{text}</span>
  );
}

/* ───────────── ButtonGroup ───────────── */

export function ButtonGroup<Id extends string>({
  items,
  active,
  onSelect,
  label,
  size = "md",
  variant = "bordered",
  max = 99,
  className,
}: ButtonGroupProps<Id>) {
  return (
    <div
      className={`lb-bgrp${size === "lg" ? " lb-bgrp--lg" : size === "sm" ? " lb-bgrp--sm" : ""}${variant === "segmented" ? " lb-bgrp--segmented" : ""}${className ? ` ${className}` : ""}`}
      role="group"
      aria-label={label}
    >
      {items.map((t) => {
        const selected = t.id === active;
        return (
          <button
            key={t.id}
            type="button"
            className={`lb-bgrp__btn${selected ? " is-selected" : ""}`}
            aria-pressed={selected}
            disabled={t.disabled}
            onClick={() => !selected && onSelect(t.id)}
          >
            <span className="lb-bgrp__label">{t.label}</span>
            {t.count != null && <ButtonGroupBadge count={t.count} tone={t.tone} max={max} />}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── State gallery (one example per documented state / badge) ───────────── */

/** Every state and badge tone side by side, for review and visual QA. */
export function ButtonGroupStates() {
  const [cyc, setCyc] = React.useState<"Active" | "Closed">("Active");
  const [quick, setQuick] = React.useState("All");
  const [seg, setSeg] = React.useState("All");
  return (
    <div style={{ display: "grid", gap: 32, fontFamily: "Inter, sans-serif" }}>
      <section>
        <h4>1 · Overview › Cycles</h4>
        <ButtonGroup
          label="Show cycles"
          active={cyc}
          onSelect={setCyc}
          items={[
            { id: "Active", label: "Active", count: 3 },
            { id: "Closed", label: "Closed", count: 1 },
          ]}
        />
      </section>

      <section>
        <h4>2 · Cycle detail › Employees (size lg, warning badge)</h4>
        <ButtonGroup
          label="Show employees"
          size="lg"
          active={quick}
          onSelect={setQuick}
          items={[
            { id: "All", label: "All", count: 23 },
            { id: "Needs attention", label: "Needs attention", count: 7, tone: "warning" },
            { id: "In progress", label: "In progress", count: 16 },
            { id: "Done", label: "Done", count: 0 },
            { id: "Removed", label: "Removed", count: 1 },
          ]}
        />
      </section>

      <section>
        <h4>3 · Segmented sizes: lg (default, 40px) · sm (28px, 32px with badges)</h4>
        <div style={{ display: "grid", gap: 16, justifyItems: "start" }}>
          {(["lg", "sm"] as const).map((sz) => (
            <ButtonGroup
              key={sz}
              label={`Segmented ${sz}`}
              variant="segmented"
              size={sz}
              active={seg}
              onSelect={setSeg}
              items={[
                { id: "All", label: "All", count: 23 },
                { id: "Active", label: "Active", count: 16 },
                { id: "Past", label: "Past", count: 7 },
                { id: "Removed", label: "Removed", count: 0 },
              ]}
            />
          ))}
        </div>
      </section>

      <section>
        <h4>4 · Badges: none · neutral · info · warning · danger · overflow · disabled</h4>
        <ButtonGroup
          label="Badge tones"
          active="none"
          onSelect={() => {}}
          items={[
            { id: "none", label: "No badge" },
            { id: "neutral", label: "Neutral", count: 8 },
            { id: "info", label: "New", count: 2, tone: "info" },
            { id: "warning", label: "Attention", count: 7, tone: "warning" },
            { id: "danger", label: "Errors", count: 3, tone: "danger" },
            { id: "overflow", label: "Overflow", count: 140 },
            { id: "disabled", label: "Disabled", count: 2, disabled: true },
          ]}
        />
      </section>
    </div>
  );
}

export default ButtonGroup;
