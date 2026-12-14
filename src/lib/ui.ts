// Shared class lists for the hand-made controls. Step 3 of docs/ke-hoach-v2.md swaps
// several of these for shadcn components.

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

/** Secondary action (Save, Share). */
export const btn = `inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted disabled:opacity-50 ${focus}`;

/** The one primary action per screen (Export). */
export const btnPrimary = `inline-flex h-9 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground hover:brightness-95 disabled:opacity-60 ${focus}`;

/** Icon-only button; always give it an aria-label. */
export const iconBtn = `inline-grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-40 ${focus}`;

/** Filter chip; pair with aria-pressed. */
export const chip = (on: boolean) =>
  `h-8 rounded-full px-3 text-xs font-medium ${on ? 'bg-foreground text-background' : 'bg-muted text-foreground hover:bg-accent'} ${focus}`;

export const focusRing = focus;
