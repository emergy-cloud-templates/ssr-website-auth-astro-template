---
version: alpha
name: Astro Auth
description: How Astro Auth looks and feels, for every agent that builds its UI. Values mirror theme.css and global.css.
colors:
  # Actions and brand: primary is the one main action colour; on-primary is text and icons on it.
  primary: "#4F46E5"
  # Darkened from #6366F1 so white text keeps 4.5:1 on hover.
  primary-hover: "#4338CA"
  on-primary: "#FFFFFF"
  primary-soft: "#EEF2FF"
  primary-soft-content: "#4338CA"
  accent: "#4F46E5"
  accent-soft: "#EEF2FF"
  accent-soft-content: "#4338CA"
  link: "#4F46E5"
  link-hover: "#4338CA"
  focus: "#4F46E5"
  # The brand gradient, three stops (Button gradient, selected SelectCard).
  gradient-start: "#4F46E5"
  gradient-middle: "#6366F1"
  gradient-end: "#8B5CF6"
  # Surfaces: canvas is the page, surface-raised the cards, inputs and dialogs.
  canvas: "#F9FAFB"
  surface-subtle: "#F9FAFB"
  surface-raised: "#FFFFFF"
  surface-sunken: "#F3F4F6"
  overlay: "rgb(0 0 0 / 0.5)"
  inverse: "#0F172A"
  on-inverse: "#F8FAFC"
  # Lines: borders and dividers.
  line: "#E5E7EB"
  line-subtle: "#F3F4F6"
  line-strong: "#D1D5DB"
  # Text: content-light is for decorative icons and placeholders only, never for words.
  content: "#111827"
  content-secondary: "#374151"
  content-muted: "#4B5563"
  content-light: "#9CA3AF"
  # Status: base for fills, dots and icons; -bg for tinted panels; -content for text on -bg and white.
  status-success: "#047857"
  status-success-bg: "#F0FDF4"
  status-success-content: "#047857"
  status-info: "#3B82F6"
  status-info-bg: "#EFF6FF"
  status-info-content: "#1D4ED8"
  status-warning: "#F59E0B"
  status-warning-bg: "#FFFBEB"
  status-warning-content: "#92400E"
  status-error: "#DC2626"
  status-error-bg: "#FEF2F2"
  status-error-content: "#B91C1C"
  on-status: "#FFFFFF"
  # App shell: the sidebar and top bar (a light shell here).
  shell: "#FFFFFF"
  on-shell: "#374151"
  # Darkened from #6B7280 so muted nav text keeps 4.5:1 on shell-hover.
  on-shell-muted: "#4B5563"
  shell-hover: "#F3F4F6"
  shell-active: "#EEF2FF"
  on-shell-active: "#4338CA"
  shell-line: "#E5E7EB"
  shell-sunken: "#F9FAFB"
  shell-focus: "#4F46E5"
typography:
  display: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 36px, fontWeight: 700, lineHeight: 40px, letterSpacing: -0.02em }
  heading-lg: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 30px, fontWeight: 700, lineHeight: 36px, letterSpacing: -0.01em }
  heading-md: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 24px, fontWeight: 600, lineHeight: 32px }
  heading-sm: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 18px, fontWeight: 600, lineHeight: 28px }
  body: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 24px }
  body-sm: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 14px, fontWeight: 400, lineHeight: 20px }
  caption: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 12px, fontWeight: 400, lineHeight: 16px }
  label: { fontFamily: "ui-sans-serif, system-ui, sans-serif", fontSize: 11px, fontWeight: 600, lineHeight: 16px, letterSpacing: 0.05em }
  mono: { fontFamily: "ui-monospace, SFMono-Regular, monospace", fontSize: 14px, fontWeight: 400, lineHeight: 20px }
rounded:
  none: 0px
  sm: 4px
  md: 6px
  lg: 8px
  card: 8px
  input: 6px
  pill: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  gutter: 24px
components:
  page: { backgroundColor: "{colors.canvas}", textColor: "{colors.content}", typography: "{typography.body}", width: 1200px }
  button-primary: { backgroundColor: "{colors.primary}", textColor: "{colors.on-primary}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px, height: 36px }
  button-primary-hover: { backgroundColor: "{colors.primary-hover}", textColor: "{colors.on-primary}" }
  button-secondary: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content-secondary}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px, height: 36px }
  button-outline: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.accent}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px, height: 36px }
  button-outline-hover: { backgroundColor: "{colors.accent-soft}", textColor: "{colors.accent}" }
  button-ghost: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content-muted}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px, height: 36px }
  button-danger: { backgroundColor: "{colors.status-error}", textColor: "{colors.on-status}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px, height: 36px }
  button-success: { backgroundColor: "{colors.status-success}", textColor: "{colors.on-status}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px, height: 36px }
  button-gradient: { backgroundColor: "{colors.gradient-start}", textColor: "{colors.on-primary}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px, height: 36px }
  gradient-middle-stop: { backgroundColor: "{colors.gradient-middle}" }
  gradient-end-stop: { backgroundColor: "{colors.gradient-end}" }
  button-link: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.link}", typography: "{typography.body-sm}", rounded: "{rounded.sm}", padding: 0px }
  button-sm: { padding: 14px, height: 36px }
  button-md: { padding: 16px, height: 36px }
  button-lg: { padding: 24px, height: 40px }
  link: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.link}" }
  link-hover: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.link-hover}" }
  input: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content}", typography: "{typography.body-sm}", rounded: "{rounded.input}", padding: 16px, height: 38px }
  input-disabled: { backgroundColor: "{colors.surface-sunken}", textColor: "{colors.content-muted}" }
  input-error: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.status-error-content}", typography: "{typography.body-sm}" }
  input-label: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content-secondary}", typography: "{typography.body-sm}" }
  input-hint: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content-muted}", typography: "{typography.caption}" }
  placeholder-icon: { textColor: "{colors.content-light}", size: 16px }
  card: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content}", rounded: "{rounded.card}", padding: 24px }
  card-header: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content}", typography: "{typography.heading-sm}", padding: 24px }
  badge-success: { backgroundColor: "{colors.status-success-bg}", textColor: "{colors.status-success-content}", typography: "{typography.label}", rounded: "{rounded.pill}", padding: 10px }
  badge-error: { backgroundColor: "{colors.status-error-bg}", textColor: "{colors.status-error-content}", typography: "{typography.label}", rounded: "{rounded.pill}", padding: 10px }
  badge-warning: { backgroundColor: "{colors.status-warning-bg}", textColor: "{colors.status-warning-content}", typography: "{typography.label}", rounded: "{rounded.pill}", padding: 10px }
  badge-info: { backgroundColor: "{colors.status-info-bg}", textColor: "{colors.status-info-content}", typography: "{typography.label}", rounded: "{rounded.pill}", padding: 10px }
  badge-neutral: { backgroundColor: "{colors.surface-sunken}", textColor: "{colors.content-secondary}", typography: "{typography.label}", rounded: "{rounded.pill}", padding: 10px }
  badge-primary: { backgroundColor: "{colors.primary-soft}", textColor: "{colors.primary-soft-content}", typography: "{typography.label}", rounded: "{rounded.pill}", padding: 10px }
  badge-accent: { backgroundColor: "{colors.accent-soft}", textColor: "{colors.accent-soft-content}", typography: "{typography.label}", rounded: "{rounded.pill}", padding: 10px }
  alert-success: { backgroundColor: "{colors.status-success-bg}", textColor: "{colors.status-success-content}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  alert-error: { backgroundColor: "{colors.status-error-bg}", textColor: "{colors.status-error-content}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  alert-warning: { backgroundColor: "{colors.status-warning-bg}", textColor: "{colors.status-warning-content}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  alert-info: { backgroundColor: "{colors.status-info-bg}", textColor: "{colors.status-info-content}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 16px }
  status-dot-success: { backgroundColor: "{colors.status-success}", rounded: "{rounded.pill}", size: 8px }
  status-dot-info: { backgroundColor: "{colors.status-info}", rounded: "{rounded.pill}", size: 8px }
  status-dot-warning: { backgroundColor: "{colors.status-warning}", rounded: "{rounded.pill}", size: 8px }
  status-dot-error: { backgroundColor: "{colors.status-error}", rounded: "{rounded.pill}", size: 8px }
  modal: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content}", rounded: "{rounded.card}", padding: 24px }
  modal-backdrop: { backgroundColor: "{colors.overlay}" }
  tab: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content-muted}", typography: "{typography.body-sm}", rounded: "{rounded.md}", padding: 14px, height: 38px }
  tab-active: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.primary}", typography: "{typography.body-sm}" }
  table-head: { backgroundColor: "{colors.surface-subtle}", textColor: "{colors.content-muted}", typography: "{typography.label}", padding: 16px }
  table-cell: { backgroundColor: "{colors.surface-raised}", textColor: "{colors.content}", typography: "{typography.body-sm}", padding: 16px }
  table-row-hover: { backgroundColor: "{colors.surface-subtle}", textColor: "{colors.content}" }
  tooltip: { backgroundColor: "{colors.inverse}", textColor: "{colors.on-inverse}", typography: "{typography.caption}", rounded: "{rounded.md}", padding: 8px }
  code: { backgroundColor: "{colors.surface-sunken}", textColor: "{colors.content-secondary}", typography: "{typography.mono}", rounded: "{rounded.sm}", padding: 4px }
  hairline: { backgroundColor: "{colors.line}", height: 1px }
  hairline-subtle: { backgroundColor: "{colors.line-subtle}", height: 1px }
  hairline-strong: { backgroundColor: "{colors.line-strong}", height: 1px }
  focus-ring: { backgroundColor: "{colors.focus}", size: 2px }
  shell: { backgroundColor: "{colors.shell}", textColor: "{colors.on-shell}", typography: "{typography.body-sm}", width: 256px }
  shell-item: { backgroundColor: "{colors.shell}", textColor: "{colors.on-shell-muted}", typography: "{typography.body-sm}", rounded: "{rounded.lg}", padding: 12px, height: 40px }
  shell-item-hover: { backgroundColor: "{colors.shell-hover}", textColor: "{colors.on-shell}" }
  shell-item-active: { backgroundColor: "{colors.shell-active}", textColor: "{colors.on-shell-active}" }
  shell-divider: { backgroundColor: "{colors.shell-line}", height: 1px }
  shell-well: { backgroundColor: "{colors.shell-sunken}", rounded: "{rounded.lg}", padding: 8px }
  shell-focus-ring: { backgroundColor: "{colors.shell-focus}", size: 2px }
---

<!--
Starter DESIGN.md of this template: it describes the template's neutral look (Tailwind indigo and gray, light shell).
A project made from the template restyles `website/src/components/ui/theme.css` first, then refreshes this file with
dvk-common's `write-design-md` skill: mirror the new values (`website/tests/unit/design-md.test.ts` fails until they
match), answer each TODO in the product's own words, delete the TODOs.
-->

# Astro Auth design

## Overview

<!-- TODO (new project): The atmosphere in three or four sentences: who uses the product, in what mood, and what the UI should
feel like (calm, dense, playful, editorial). Name the one or two signature moments of the UI. Name one to three
awesome-design-md references if any ("closer to Linear's density than Notion's whitespace"), never their tokens.
Say the voice of the copy: sentence case, verbs on buttons, no exclamation marks. -->

A calm, work-focused tool. Screens are quiet so the user's data stands out: one colour for action, neutral
surfaces everywhere else, generous whitespace inside cards and tight rhythm inside tables. Copy is plain and
short, in sentence case; buttons say what they do ("Save changes", "Invite member").
This is the template's starter look; it is meant to be replaced.

## Colors

<!-- TODO (new project): The role of each colour group and the rules that are not obvious from the names: which colour marks
the one primary action, where the accent may appear, which surfaces stack on which, which text colour for which
weight of information, and the status colours' fill / tint / text triplets. Name any extra look (saas-, dark-). -->

- **primary** marks the single most important action of a view, the active tab and the selection. Its hover is
  `primary-hover`; text on it is always `on-primary`.
- **accent** is a second voice for outline buttons and highlights, never a second primary button.
- **Surfaces stack in one direction**: `canvas` (page), then `surface-raised` (cards, inputs, dialogs); use
  `surface-subtle` for table heads and hover, `surface-sunken` for disabled fields and neutral chips.
- **Text** is `content` for primary information, `content-secondary` for labels, `content-muted` for meta and hints.
  `content-light` is decorative only (placeholder icons): it fails 4.5:1 as text.
- **Status** colours come in triplets: the base for fills and dots, `-bg` for tinted panels, `-content` for text on
  the tint or on white. `on-status` is text on a status fill.
- **Shell** colours belong to the sidebar and top bar only.

## Typography

<!-- TODO (new project): The font families and why; when each named style is used (page title, card title, body, table cells,
hints, labels); weights allowed; line length; numbers (tabular or not). Keep the scale: no size outside it. -->

One family, the system sans, so the product feels native and loads nothing. `mono` for ids, keys and code.

- `display`: marketing or empty-state hero only, once per page.
- `heading-lg`: the page title. `heading-md`: section titles inside a page.
- `heading-sm`: card and modal titles.
- `body`: running text. Fields render `body-sm` (14px) at the default size; the `lg` field size is 16px, the one
  to use where iOS must not zoom a field on focus.
- `body-sm`: buttons, tabs, fields, field labels, table cells, menus: the workhorse of the app. Buttons, tabs and field
  labels set it at weight 500 (the primitives' `font-medium`); the type style itself stays 400.
- `caption`: hints under fields, timestamps.
- `label` (600): table heads (uppercase, tracked) and badges (capitalized) only, never field labels.
- Weights: 400 for text, 500 for buttons, tabs and field labels, 600 for `heading-md`, `heading-sm` and `label`,
  700 for `display` and `heading-lg` only.

## Layout

<!-- TODO (new project): The grid and the rhythm: page max width, gutters, how cards are spaced, padding inside cards, density
of tables and forms, what changes on a phone (390px wide). Spacing comes from the scale only. -->

- Spacing is a 4px grid; use the named steps (`xs` 4 to `3xl` 48), never an in-between value.
- Pages: max width 1200px (the `page` recipe width: set the product's own container width there), `gutter`
  (24px) on the sides, `xl` (24px) between cards, `3xl` (48px) between page sections.
- Cards: 24px padding; card header 16px vertical, 24px horizontal, a hairline below.
- Forms: one column, 16px between fields; label 4px above its field; actions right-aligned at the bottom.
- Tables: 12px vertical cell padding, 16px horizontal; the head is `surface-subtle`.
- Phone (390px): one column, 16px gutters, tables scroll horizontally inside their card, buttons full width
  at the bottom of a form.

## Elevation & Depth

<!-- TODO (new project): How surfaces are separated: shadows, hairlines or fills, and how many levels exist. Say which
components cast a shadow and which never do. -->

Depth is mostly hairlines and fills; shadows are soft and few.

- Level 0: `canvas`. Level 1: cards with `shadow-card` and a `line-subtle` border. Level 2: menus and modals
  with a larger shadow over `overlay`.
- Inside a card, separate groups with a `hairline-subtle`, never a nested card or a second shadow.
- Hover on an interactive card raises its shadow (`shadow-card-hover`); nothing else moves on hover.

## Shapes

<!-- TODO (new project): The radii and where each applies; icon style (outline or solid, stroke width, size); avatars and
badges; any signature shape. -->

- `card` (8px) for cards and modals, `input` (6px) for fields, `lg` (8px) for buttons, `md` (6px) for tab tops
  and tooltips, `pill` for badges, status dots and avatars.
- Icons: outline, 1.5px stroke, 16px in buttons and cells, 20px in the shell.

## Components

<!-- TODO (new project): The recipes by group (actions, fields, containers, feedback, navigation, data), with the states that
matter, and the product's signature components beyond the primitives. Always use the ui-primitives component;
name the variant. Say the height of each size and what never changes between states. -->

Always use the ui-primitives component (`Button`, `Input`, `Card`, `Badge`, `Modal`, `Tabs`, `Table`); never
hand-roll one.

- **Button**: `primary` (one per view), `secondary` (the default for the rest), `outline`, `ghost` (toolbar and
  icon actions), `danger` (destructive, after a confirm), `success`, `gradient` (marketing only), `link` (inline).
  Text is `body-sm` at weight 500, as the primitive renders it. A button keeps the height of its size in every
  state: `sm` and `md` 36px, `lg` 40px. Loading shows a spinner and keeps the label.
- **Input**: label above (`input-label`), hint or error below (`input-hint`, `input-error`); the error replaces the
  hint and turns the border `status-error`. Disabled fields are `surface-sunken`.
- **Card**: title in `heading-sm`, optional description in `body-sm` muted, actions at the right of the header.
- **Badge**: `success`, `error`, `warning`, `info`, `neutral`, `primary`, `accent` (aliases `pink`, `purple` and
  `brand` exist for older code); text is capitalized, never uppercase.
- **Modal**: `heading-sm` title, body with 24px padding, actions bottom right (primary last).
- **Tabs**: underline style; the active tab is `primary` text with a 2px `primary` underline; 38px tall.
- **Table**: `label` head, `body-sm` cells, row hover `surface-subtle`, row actions in a menu at the end.
- **Alert**: tinted panel per status (`alert-*`), icon in the status colour.
- **Shell**: items `on-shell-muted`, hover `shell-hover`, active `shell-active` with `on-shell-active` text.

## Do's and Don'ts

<!-- TODO (new project): The rules that forbid the generic choices an agent makes by default in THIS product. Each one concrete
and checkable. At least six of each. -->

Do:
- Do give each view exactly one `primary` button; everything else is `secondary`, `ghost` or `link`.
- Do use the contract tokens for every colour (`bg-primary`, `text-content-muted`, `border-line`).
- Do take every size from the scales: type styles above, spacing steps, the named radii.
- Do keep text at 4.5:1 or more against its background, hover and disabled states included.
- Do group related settings in one card with hairlines between groups.
- Do write button labels as verbs in sentence case ("Save changes").
- Do check every screen at 390px wide: no horizontal page scroll.

Don't:
- Don't use a raw palette class (`bg-gray-100`, `text-white`, `border-indigo-500`) or a hex in a class.
- Don't hand-roll a button, field, badge or modal: use the primitive and its variant.
- Don't use `content-light` for words; it is for decorative icons and placeholders.
- Don't add an off-scale size (`text-[13px]`, `p-[18px]`, `mt-[22px]`).
- Don't stack shadows or nest cards inside cards.
- Don't use the gradient or the accent for a second primary action.
- Don't put text on a translucent overlay without a solid surface under it.
