# Tooltip

A short dark label shown on hover or keyboard focus: names icon-only buttons ("Remove", "Edit") or explains a disabled control in a few words. The default has the pointer at the **bottom center** (bubble above the element).

## Files

| File | What it is |
| --- | --- |
| `Tooltip.tsx` | **The spec.** Anatomy, all pointer variations, timing, accessibility, tokens, plus a typed React `Tooltip`, a static `TooltipBubble` and a `TooltipStates` gallery |
| `tooltip.js` | Runtime: any element with `data-tip` gets the tooltip. No function call needed |
| `tooltip.css` | Styles. Keep in sync with `TOOLTIP_TOKENS` in `Tooltip.tsx` |

Both runtime files are linked from `index.html`.

## Usage

```html
<button aria-label="Edit cycle" data-tip="Edit">…</button>
<button aria-label="Clear repeats" data-tip="Remove" data-tip-delay="300">…</button>
<th data-tip="Share of the overall score" data-tip-pos="bottom">Weightage</th>
<span data-tip="Saved 2 min ago" data-tip-arrow="none">…</span>
```

| Attribute | What it does |
| --- | --- |
| `data-tip` | The text. Required |
| `data-tip-dot` | Optional 8×8 color circle before the `data-tip-sub` line (or before the text when there's no sub line), e.g. `data-tip-dot="#175CD3"` for a chart bar's color |
| `data-tip-sub` | Optional second line under the text, muted (#D0D5DD, weight 400). E.g. `data-tip="6 reviews (100%)" data-tip-sub="Meets expectations (3.0 – 3.9)"` |
| `data-tip-list` | JSON array `[{"t":"Overdue reviews","s":"3 reviewees"}]`. Turns the tooltip into the **light card** (Figma Blockers 4584:38427): `data-tip` is the gray title, each item is a red 8px dot + label (`t`, 14 medium #101828) + caption (`s`, 12 medium #667085). White, 1px #D0D5DD border, 16px padding, 12px between rows, pointer on the left (use `data-tip-pos="right"`). Hover only. Used by the needs-attention dots in Review Cycles › Active and the Participants table |
| `data-tip-rows` | JSON array `[{"t":"Submitted","v":"4","c":"#75E0A7"}]`. Keeps the **dark bubble** and shows a vertical legend: per row a color dot (`c`, optional) + name (`t`) on the left and a value (`v`) on the right (12/18 medium white, 4px between rows, 16px between name and value, min width 180px). Pointer as usual (default bottom center). `data-tip` is still required (screen-reader text). |
| `data-tip-pos` | Where the bubble sits. The pointer is on the opposite side. `top` (default, pointer bottom center), `top-start` (bottom left), `top-end` (bottom right), `bottom` (pointer top center), `bottom-start` (top left), `bottom-end` (top right), `left` (pointer right), `right` (pointer left) |
| `data-tip-arrow="none"` | No pointer |
| `data-tip-delay` | Milliseconds to wait on hover before showing. Keyboard focus shows it at once |

The tooltip hides as soon as the pointer leaves the element. It also hides on mousedown, scroll, Escape, window blur, or when the element is re-rendered away. `top` and `bottom` flip when there's no room. Icon-only buttons still need an `aria-label`.


## Truncated table text (automatic)

In any table (`table`, `[role=table]`, `.reviewer-table`, `.col-ghost`) a cell or element whose text is cut off with an ellipsis (or a line clamp) shows its full text on hover, bubble above with the pointer at bottom center. `tooltip.js` sets `data-tip` on hover only while the text is actually truncated, so no per-table markup is needed. An element with its own `data-tip` keeps it.
