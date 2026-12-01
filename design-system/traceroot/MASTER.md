# TraceRoot Design System

> **Source of truth:** `src/index.css` — the Tailwind v4 `@theme` block.
> Every colour, radius, shadow and type step in the app resolves to a token
> declared there. Never write a literal hex value in a component.

**Project:** TraceRoot (frontend-only SPA)
**Style:** Organic Biophilic + Flat Design, grounded in the Stitch "Verdant Ledger" reference
**Reference:** `_stitch_ref/stitch_traceroot_agritech_fintech_platform/verdant_ledger/DESIGN.md`

---

## Why the tokens exist

The first pass defined a palette but the components bypassed it. The codebase
carried 664 hardcoded hex literals across 56 distinct values, which is why the
farmer app, the admin console and the buyer marketplace read as three
separate products stitched together.

Every one of those literals is now a semantic token. `src/test/design-system.test.tsx`
fails the build if a literal colour reappears in application source.

---

## Colour

### Surfaces

| Token | Value | Usage |
|-------|-------|-------|
| `--color-surface` | `#f8f9ff` | Page canvas |
| `--color-surface-container-lowest` | `#ffffff` | Cards, sheets, inputs |
| `--color-surface-container-low` | `#eff4ff` | Sub-tiles, inset rows |
| `--color-surface-container` | `#e6eeff` | Grouped containers |
| `--color-surface-container-high` | `#dee9fc` | Raised panels |
| `--color-on-surface` | `#121c2a` | Primary text |
| `--color-on-surface-variant` | `#40493d` | Secondary text |
| `--color-on-surface-muted` | `#5b6572` | Placeholder, disabled |

### Brand — agricultural green

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary` | `#0d631b` | Dark green surface, admin sidebar |
| `--color-primary-container` | `#2e7d32` | Primary buttons, brand accents |
| `--color-primary-fixed` | `#a3f69c` | Highlight tiles, icon wells |
| `--color-on-primary-fixed` | `#002204` | Text on `primary-fixed` |
| `--color-primary-active` | `#0a4f14` | Pressed state, sidebar background |

`primary` and `primary-container` are both real roles, not two names for one
colour. Use `primary` for large dark surfaces, `primary-container` for
interactive fills.

### Warm earth and harvest amber

| Token | Value | Usage |
|-------|-------|-------|
| `--color-secondary` | `#75584d` | Earth accents |
| `--color-secondary-fixed` | `#ffdbce` | Farm, crop-category chips |
| `--color-tertiary` | `#844500` | Attention, warnings, CTA banner |
| `--color-tertiary-fixed` | `#ffdcc3` | Harvest banners, offer cards |
| `--color-on-tertiary-fixed` | `#2f1500` | Text on `tertiary-fixed` |

### Status

| Token | Container | Text |
|-------|-----------|------|
| Success | `--color-success-container` `#e8f5e9` | `--color-on-success-container` `#1e4d31` |
| Warning | `--color-warning-container` `#fef3c7` | `--color-on-warning-container` `#6e3900` |
| Danger | `--color-danger-container` `#fee2e2` | `--color-on-danger-container` `#93000a` |
| Info | `--color-info-container` `#e6eeff` | `--color-info` `#1b432b` |

### Lines

`--color-border` (`rgba(31,41,55,0.08)`) for card edges,
`--color-border-strong` (`rgba(31,41,55,0.2)`) for form field borders.

---

## Typography

**Stack:** `'Inter', 'Noto Sans Bengali', 'Noto Sans', system-ui, sans-serif`

Inter for Latin, Noto Sans Bengali for Bangla. Both are loaded from Google
Fonts in `index.html`.

> The UI/UX Pro Max generator originally proposed Playfair Display for body
> text. That was rejected. Playfair is a decorative display serif: poor
> legibility at 14–16px, no Bangla coverage, and wrong register for a
> field-use financial tool. The generator's own typography catalogue lists
> **Inter** ("Flat Design Mobile / System Bold") as the correct pairing for
> cross-platform, icon-heavy, multilingual app interfaces.

Bangla runs get a taller line box. `:lang(bn)` sets `line-height: 1.625`
because Bengali conjuncts need more vertical room than Inter's Latin metrics
provide.

Use `font-tabular` (JetBrains Mono, tabular numerals) for money, dates and
quantities so columns align.

---

## Shape and elevation

Radius follows the Stitch spec: `rounded-xl` for compact controls and inputs,
`rounded-2xl` for content cards, `rounded-3xl` for modals and bottom sheets,
`rounded-full` for status chips and circular icon buttons.

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-raised` | `0 4px 16px rgba(31,41,55,0.06)` | Cards |
| `--shadow-modal` | `0 12px 32px rgba(31,41,55,0.10)` | Dialogs |
| `--shadow-float` | `0 8px 24px rgba(31,41,55,0.12)` | Floating buttons, toasts |
| `--shadow-inset` | `inset 0 1px 2px rgba(31,41,55,0.06)` | Button depth |

---

## Component recipes

Shared primitives live in `src/components/ui/`. Farmer-only primitives live
in `src/components/ui/MobileCard.tsx`.

| Component | File | Notes |
|-----------|------|-------|
| `Button` | `Button.tsx` | Variants: `primary`, `secondary`, `tertiary`, `outline`, `danger`, `ghost`, `accent`. Sizes `sm`/`md`/`lg`. `block` for full-width mobile CTAs, `loading` for async. |
| `Input` / `Select` / `Textarea` | `Input.tsx` etc. | Derive `id` from `label`, render `<label htmlFor>`, `min-h-[48px]`, `aria-invalid` on error. |
| `Modal` | `Modal.tsx` | Traps focus, closes on Escape, restores focus on unmount, `role="dialog"` + `aria-modal`. |
| `Badge` | `Badge.tsx` | Status chips. Variants: `neutral`, `success`, `warning`, `danger`, `info`, `demo`, `active`. |
| `Card` | `Card.tsx` | `rounded-2xl`, `border-border`, `bg-surface-container-lowest`, `shadow-raised`. |
| `Alert` | `Alert.tsx` | `role="status"` or `role="alert"` depending on severity. |
| `MobileCard`, `MobileCardHeader`, `VoiceButton`, `StatTile`, `StepMarker`, `Pill` | `MobileCard.tsx` | Farmer app primitives. `VoiceButton` takes a `label` for its accessible name and a `reading` flag for pressed state. |

---

## Layout shells

- `FarmerMobileShell` — farmers. Frosted header, 4-tab bottom bar (Home, My
  Farm, Sell, Help), floating voice-help button, safe-area padding via
  `pb-safe` / `pt-safe`.
- `AppShell` — admin and buyer. Dark-green sidebar, frosted top bar, mobile
  drawer. Redirects farmers into `FarmerMobileShell`.

---

## Interaction rules

- Minimum touch target is 44×44px. Use the `.touch-target` utility or
  `min-h-[44px]`.
- Every icon-only button carries an `aria-label`.
- One visible focus ring: 2px solid `primary-container` at 2px offset.
- `prefers-reduced-motion: reduce` collapses all animation and transition
  durations globally.
- Glass surfaces use `.glass-surface`; it reads the `--color-surface` token
  rather than a fixed tint.

---

## Anti-patterns

- No literal hex, `rgba()` or Tailwind palette classes (`stone-50`,
  `emerald-500`). Tokens only.
- No emoji as icons. Lucide is the single icon set.
- No gradients or purple/pink accents.
- No layout-shifting hover. Interaction feedback uses colour and
  `active:scale-[0.98]` on the pressed element only.
- No text below 4.5:1 contrast against its background.
- No "coming soon" placeholders or lorem ipsum in shipped screens.
- No uniformity for its own sake: every screen has one clear hierarchy, not a
  flat grid of equal-weight cards.

---

## Pre-delivery checklist

- [ ] No literal colour values in `src/` (enforced by `design-system.test.tsx`)
- [ ] Icons all from Lucide, no emoji
- [ ] Icon-only buttons have `aria-label`
- [ ] Form fields have a visible `<label>`
- [ ] Touch targets at least 44×44px
- [ ] Focus ring visible on every interactive element
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive at 375px, 768px, 1024px, 1440px
- [ ] Bangla renders without clipping; no content behind the bottom bar
- [ ] `npm test`, `npm run lint`, `npm run build` all pass
