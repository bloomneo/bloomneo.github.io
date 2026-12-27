# Theming

The look of an app is one stylesheet: values under `:root` for light and `.dark` for
dark. In an app made by `bloom create` it is `src/web/styles/brand.css`. Change values
there and every control and page follows. Nothing else needs an edit.

Write it after the uikit import, light first. What it leaves out keeps uikit's own value.

```css
:root {
  --color-primary: #5b3df5;
  --color-primary-foreground: #ffffff;
  --color-ring: #5b3df5;
  --radius-card: 1rem;
  --spacing-control: 2.75rem;
}
.dark {
  --color-primary: #a797ff;            /* lighter in the dark */
  --color-primary-foreground: #14102b;
  --color-ring: #a797ff;
}
```

| Asked for | Do |
|---|---|
| "Match our brand" | The colours above, in light and in dark |
| "Rounder everywhere", "square corners" | `--radius-sm`, `-md`, `-lg`, `-xl`: every other corner follows them |
| "Our font" | `--font-sans`; for headings `--heading-font`, `--heading-weight`, `--heading-tracking` |
| "Bigger buttons", "softer shadows" | The setting in the table below |
| "Make this button blue" | A `variant`. If no variant fits, a named colour in the theme |
| "Dark mode" | `useTheme().setMode('dark')`. Dark values are in the theme |

## Colours

Each is a variable and a class: `--color-card` is `bg-card`, `text-card`, `border-card`.

| Variable | For |
|---|---|
| `primary`, `primary-foreground` | The brand: buttons, links, active parts |
| `background`, `foreground` | The page and its text |
| `card`, `popover`, each with `-foreground` | Raised surfaces |
| `muted`, `muted-foreground` | Quiet sections, secondary text |
| `secondary`, `accent`, each with `-foreground` | Second buttons, hovered rows |
| `destructive`, `success`, `warning`, each with `-foreground` | State |
| `contrast`, `contrast-foreground`, `contrast-muted`, `contrast-muted-foreground`, `contrast-border` | A dark band that stays dark in both modes |
| `border`, `input`, `ring` | Lines, field borders, focus |
| `chart-1` to `chart-5` | Charts: `var(--color-chart-1)` |
| `sidebar`, `sidebar-accent`, each with `-foreground`, and `sidebar-border` | A sidebar; its current item |

Tailwind's own palette is removed: `bg-blue-500` makes no CSS.

**A new colour** gets a name for its job, so a rebrand edits this file alone:
`--color-highlight`, `--color-band`, never `--color-moss`. Declare it once in
`@theme` so the class exists, and give it a dark value:

```css
@theme { --color-highlight: #c8f23a; }
.dark { --color-highlight: #a6cc2b; }
```

The exception is a colour that belongs to the thing drawn, such as the clay of an
illustrated pot. Never use that one for interface parts.

**Dark values.** The primary gets lighter, or it cannot be read. The page is
near-black (`#0a0a0a` or tinted), not `#000`. Check text on every pair: 4.5 to 1.

## Shape and state

Each is also a class, except the ring width. Unset, it follows the colours above.

| Group | Settings | As a class |
|---|---|---|
| Corners | `--radius-button` (`-sm`, `-lg`), `-control`, `-card`, `-badge`, `-popover`, `-item`, `-dialog`, `-alert`, `-tabs`, `-tab` | `rounded-card` |
| Heights | `--spacing-button` (`-sm`, `-lg`, `-icon`), `--spacing-control` (`-sm`), `--spacing-tabs` | `h-control` |
| Padding | `--spacing-button-x` (`-sm`, `-lg`), `--spacing-control-x`, `--spacing-card`, `--spacing-badge-x`, `-badge-y`, `--spacing-tab-x` | `px-control-x` |
| Type | `--text-button` (`-sm`, `-lg`), `--text-field` (typed text; `--text-field-touch` below 768px, keep it 1rem or more), `--text-tab`, `--font-weight-button`, `-badge`, `-tab`, `-tab-active` | `text-button`, `font-button` |
| Headings | `--heading-font` (unset, the page's), `--heading-weight`, `--heading-tracking`. For `h1` to `h3` and the titles of cards, dialogs and sheets | `heading` |
| Hover | `--color-primary-hover`, `-secondary-hover`, `-destructive-hover`, `-outline-hover`, `-ghost-hover` (the last two with `-foreground`) | `hover:bg-primary-hover` |
| Surfaces | `--color-outline`, `-outline-border`, `-control`, `-control-border`, `-card-border`, `-tabs`, `-tab-foreground`, `-tab-active`, `-tab-active-border`, `-switch`, `-destructive-fill`, `-destructive-soft` | `border-card-border` |
| Focus | `--color-focus`, `--color-invalid`, `--focus-ring-width` | `ring-focus` |
| Shadows | `--shadow-button` (`-primary`), `-control`, `-card`, `-popover`, `-dialog`, `-tab` | `shadow-card` |

**Text sizes of your own** take a name from the type scale: `--text-display`,
`hero`, `headline`, `heading`, `title`, `subtitle`, `lead`, `body`, `caption`,
`label`, `eyebrow`, `overline` or `figure`, with a suffix if needed
(`--text-title-lg`). `cn()` takes any other name for a colour, and drops it when a
text colour follows. A size and a colour cannot share a name.

## Another look on part of the page

A marketing section with its own palette is one more class on its wrapper. A
setting that follows a colour (`--color-card-border` follows `--color-border`)
is worked out where it is declared, on `<html>`. Inside the wrapper, name
those again:

```css
.site {
  --color-border: #e6e6ec;
  --color-card-border: var(--color-border);
  --color-tabs: var(--color-muted);
}
.dark .site { --color-border: #262636; }
```

Dialogs, sheets, menus and selects are drawn at the end of `<body>`, outside the
wrapper, so they keep the app's look. To give one area its own sizes, menus
included, set them on the page while that area is on it:

```css
:root:has([data-area='desk']) {
  --spacing-button: 2.25rem;
  --spacing-control: 2.25rem;
}
```

## When it does not work

| You see | Fix |
|---|---|
| A change does nothing | Put it after `@import "@bloomneo/uikit/theme"`, under `:root` |
| A colour is right in light and wrong in dark | `:root` sets it and `.dark` does not |
| Dark mode flashes white on load | The script for the `<head>`, in SKILL.md under Setup |
