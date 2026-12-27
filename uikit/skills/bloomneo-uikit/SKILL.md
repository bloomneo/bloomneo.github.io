---
name: bloomneo-uikit
description: Rules for generating React code with @bloomneo/uikit — design settings, the lint rules, accessible controls, forms and the /router page router. Applies when the project's package.json has "@bloomneo/uikit" as a dependency, or when the user mentions uikit, bloomneo, or files import from "@bloomneo/uikit".
version: 6.0.0-rc.6
user-invocable: false
---

# @bloomneo/uikit (v6.0.0-rc.6)

The design of a page is yours. uikit holds the three things that are hard to keep
right over forty pages:

- **Settings**: the look, as named variables in the app's stylesheet.
- **Controls**: dialogs, menus, selects and fields that work with a keyboard, a
  screen reader and dark mode.
- **A lint** that fails on a colour outside the theme and names the fix.

This file is the whole rulebook. Look elsewhere only for:

| For | Read |
|---|---|
| Changing the look, dark mode, every setting | [rules/theming.md](./rules/theming.md) |
| A control's props, with examples | `node_modules/@bloomneo/uikit/llms.txt` |
| A search box in a select, a panel on click | `node_modules/@bloomneo/uikit/cookbook/` |

Where a document and the types disagree, the types are right.

## Rules

1. **Every colour comes from the theme**: `bg-primary`, `bg-card`,
   `text-muted-foreground`, `border-border`. No hex, `rgb()`, `bg-blue-600` or
   `dark:` colour, in a class, a style or a data file. A theme colour already has
   its dark value. If the design needs one the theme lacks, name it in the theme
   file first, for its job: `--color-highlight`, not `--color-lime`. The lint checks both.
2. **Change a setting, not a component.** `--radius-button`, `--spacing-control`
   or `--color-primary-hover` in the theme file changes every control. Never
   style `[data-slot]`, and never use `!important` against a control.
3. **Hand-built parts use the same settings as classes**, so they match the
   controls: `rounded-card`, `h-control`, `px-control-x`, `shadow-card`, `font-button`.
   `h1` to `h3` take the brand's heading font by themselves; so does anything with
   the class `heading`. Give them a size, not a font or a weight.
4. **Don't build your own** dialog, menu, select, tooltip or toast. How they look
   is a setting. How they behave is what this package is for.
5. **Import from `@bloomneo/uikit`.** The only other entries to use are
   `@bloomneo/uikit/router` and `@bloomneo/uikit/lint`.
6. **A rebrand edits two files**: the theme file and the logo. The logo is one file,
   drawn by one component. If a page would need an edit too, that page is wrong.
7. **Finish with `npm run lint`.**

## Which control

| Need | Use |
|---|---|
| Any field | `FormField` around it: label, error, hint and accessibility come with it |
| Text, long text, password | `Input`, `Textarea`, `PasswordInput` |
| Pick from a list | `Select`; searchable: copy `cookbook/combobox.tsx` |
| One of a few, all in view | `<input type="radio">` inside `<div role="radiogroup">` in a `FormField` |
| Several of a few | `Checkbox` for each, in `<FormField group>` |
| On or off, at once | `Switch` |
| "Are you sure?" | `useConfirm()`, never a `Dialog` you open and close yourself |
| Centred window, side panel | `Dialog`, `Sheet side="right"` |
| Actions behind a button | `DropdownMenu` |
| Hint on hover, content on click | `Tooltip`; copy `cookbook/popover.tsx` |
| Notice that goes away, or stays | `toast.success()` and the others; `Alert` |
| Table | `Table`; sort, search and pages are yours to add |
| Still loading | `<div className="h-40 animate-pulse rounded-md bg-muted" />` |
| Page title, empty state, sidebar, signed-in frame | your own design, with the settings as classes |
| Money, dates | `Intl.NumberFormat` and `Intl.DateTimeFormat`, once, in a file of the app |
| Classes that depend on something | `cn()` |

Files in `cookbook/` are copied into the app and edited, not imported. A part you
draw yourself goes in the app's `shared/` when a second page needs it.

## Value and handler

The wrong handler fails with no error.

| Control | Value | Handler | Receives |
|---|---|---|---|
| `Input`, `Textarea`, `PasswordInput` | `value` | `onChange` | the event |
| `Select`, `Tabs` | `value` | `onValueChange` | the new value |
| `Checkbox`, `Switch` | `checked` | `onCheckedChange` | true or false |
| `Dialog`, `Sheet`, `DropdownMenu` | `open` | `onOpenChange` | true or false |

## Patterns

```tsx
// A field
<FormField label="Email" required error={errors.email}>
  <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
</FormField>

// In a form, a button that does not submit says so
<Button type="button" variant="outline" onClick={close}>Cancel</Button>

// A control in the form of another element: the element goes in `render`,
// its content stays as the children
<Button render={<Link to="/events/new" />}>New event</Button>
<DialogTrigger render={<Button variant="outline" />}>Edit</DialogTrigger>

// Before anything that cannot be undone
const confirm = useConfirm();
if (await confirm({ title: 'Delete this event?', tone: 'destructive' })) await remove(id);
```

`Badge`, `Sheet` and `Table` are also icon names in lucide-react. Import the icon
under another name: `import { Table as TableIcon } from 'lucide-react'`.

## Setup

An app made by `bloom create` has all of this. Leave it as it is. Any other app:

```css
/* main stylesheet */
@import "tailwindcss";
@import "@bloomneo/uikit/theme";
:root { --color-primary: #5b3df5; }   /* the brand; rules/theming.md has the rest */
.dark { --color-primary: #a797ff; }
```

```tsx
// Once each, at the root. ToastProvider takes no children.
<ThemeProvider>
  <ToastProvider />
  <ConfirmProvider>
    <App />
  </ConfirmProvider>
</ThemeProvider>
```

In the `<head>` of the page, so that dark mode does not flash white as it loads:

```html
<script>try{var m=localStorage.getItem('uikit-mode')}catch(e){}if(m!=='light'&&(m==='dark'||matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')</script>
```

Light and dark: `const { mode, setMode } = useTheme()`. In Next.js, files that use a
control need `"use client"`.

## Pages from files

`@bloomneo/uikit/router` turns `features/<name>/pages/` into URLs. The glob stays
in the app, because Vite resolves it from the file that calls it. Needs
`react-router-dom`.

```tsx
import { PageRouter, type RouteLayout } from '@bloomneo/uikit/router';

const pages = import.meta.glob(['./features/*/pages/**/*.{tsx,jsx}', '!**/_*.{tsx,jsx}', '!**/_*/**']);
const layouts: RouteLayout[] = [{ match: (path) => path.startsWith('/dashboard'), Layout: DashboardLayout }];

<BrowserRouter><PageRouter pages={pages} layouts={layouts} onError={reportError} /></BrowserRouter>
```

- `users/pages/index.tsx` is `/users`, `[id].tsx` is `:id`, `[...path].tsx` is
  `*`, and `main/` is `/`. Names are lowercased, so `[userId]` is `:userid`.
- Files and folders that start with `_` are not pages.
- The first layout that matches wins, and it renders `<Outlet />`.
- Loading, errors and "not found" are built in: `fallback`, `errorElement`,
  `notFound`. `routeBase={{ billing: '/account' }}` moves a feature.
- `preload(pages)` loads every page early, so opening one shows no loading state. For
  phone and desktop apps, whose files are on the device. `await` it before
  hydrating a page that came as HTML.

## When something is wrong

| You see | Cause |
|---|---|
| An element with no colour | A class outside the theme, such as `bg-blue-500`, makes no CSS |
| A choice in a `Select` does nothing | `onChange` where it takes `onValueChange` |
| A dialog closes or a form sends when it should not | A button in the form without `type="button"` |
| Toasts or confirmations appear twice | A provider is mounted twice |
| A setting keeps its old colour in one section | See "Another look on part of the page" in rules/theming.md |

Upgrading from an older version: `node_modules/@bloomneo/uikit/MIGRATION-6.md`.
