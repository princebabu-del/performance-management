/**
 * Snackbar: success message that slides in at the top right
 * =========================================================
 *
 * Confirms a finished action that has consequences elsewhere (a cycle, reviewee or review was
 * reopened). It replaces the old black bottom toast for those messages. It pushes in from the
 * right, stays 10 seconds, then pushes back out. "Dismiss" or the X closes it early.
 *
 *   ┌───────────────────────────────────────────┐
 *   │ ◎  Cycle reopened                       ✕ │   ← title: Inter 14/20 semibold #067647 (32px right pad for the X)
 *   │    Q4 Review is open again.               │   ← supporting text: 14/20 regular #067647
 *   │    Dismiss  View changes                  │   ← actions: 14/20 semibold; Dismiss #079455, others #067647
 *   └───────────────────────────────────────────┘
 *
 * Figma: Exploration — Lumber Web App, node 883:1337 (Alert · Success · Floating)
 * https://www.figma.com/design/FyAE5wQxPLMw4HnhsM1xvS/Exploration---Lumber-Web-App?node-id=883-1337
 *
 * This file is the spec and a typed React reference. The prototype itself is plain JS:
 * ./snackbar.js exposes `snackbar({...})`, styled by ./snackbar.css. If you change a value here,
 * change it in snackbar.css / snackbar.js too.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * SPEC
 * ─────────────────────────────────────────────────────────────────────────────
 *   Container   fixed, top 24px, right 24px, width 400px (max 100% − 32px), z-index 80
 *               padding 16, gap 16, bg #F6FEF9 (Success/25), 1px border #75E0A7 (Success/300),
 *               radius 12, shadow 0 1px 2px rgba(16,24,40,.05) (Shadow/xs)
 *   Icon        20×20 Phosphor check-circle, #079455 (Success/600), with two outline rings:
 *               1.667px #079455 at 30% (inset −3.33) and 10% (inset −7.5)
 *   Content     column, gap 12: text block (gap 4) then actions row (gap 12)
 *   Close X     36×36 button, 20px Phosphor x #079455, top 7 / right 7, radius 8
 *   Motion      push in: translateX from the right, 280ms; push out: 240ms; auto-out after 10 000ms
 *   One at a time: a new snackbar replaces the one on screen.
 *
 * USAGE (prototype)
 *   snackbar({ title: "Cycle reopened", text: "Q4 Review is open again.",
 *              actions: [{ label: "View changes", onClick: () => openCycle() }] });
 */
import { useEffect, useState } from "react";

export type SnackbarAction = { label: string; onClick: () => void };

export type SnackbarProps = {
  title: string;
  text?: string;
  /** Shown after the built-in "Dismiss" */
  actions?: SnackbarAction[];
  /** ms before it slides out. Default 10000 */
  duration?: number;
  onClose: () => void;
};

export function Snackbar({ title, text, actions = [], duration = 10000, onClose }: SnackbarProps) {
  const [leaving, setLeaving] = useState(false);
  const close = () => {
    setLeaving(true);
    setTimeout(onClose, 240);
  };
  useEffect(() => {
    const t = setTimeout(close, duration);
    return () => clearTimeout(t);
  }, [duration]);

  return (
    <div className={"lb-snackbar" + (leaving ? " is-leaving" : "")} role="status">
      <span className="lb-snackbar__icon">
        <img src="/assets/check-circle-success-20.svg" alt="" />
      </span>
      <div className="lb-snackbar__content">
        <div className="lb-snackbar__text">
          <div className="lb-snackbar__title">{title}</div>
          {text && <div className="lb-snackbar__desc">{text}</div>}
        </div>
        <div className="lb-snackbar__actions">
          <button className="lb-snackbar__action lb-snackbar__action--muted" onClick={close}>Dismiss</button>
          {actions.map((a) => (
            <button key={a.label} className="lb-snackbar__action" onClick={() => { close(); a.onClick(); }}>
              {a.label}
            </button>
          ))}
        </div>
      </div>
      <button className="lb-snackbar__close" onClick={close} aria-label="Close">
        <img src="/assets/x-close-20-success.svg" width={20} height={20} alt="" />
      </button>
    </div>
  );
}
