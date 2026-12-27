# Moving an app to @bloomneo/uikit 6

uikit 6 is design settings, a lint config and accessible controls. Anything whose
look belongs to the app left the package. `bloom upgrade` lists the removed imports an app
still has. It needs React 19 and Tailwind 4.

An app on 4.x keeps working on 4.x: move it when you have time for it, one app at a time.

## In this order

1. **Import only from `@bloomneo/uikit`, `/router`, `/lint` and `/theme`.** The
   entries per control (`/button`, `/utils`, `/format`…), `/styles`, `/hooks`,
   `/data` and `/errors` are gone.
2. **Replace what was removed**, with the table below.
3. **`asChild` becomes `render`.** `<Button asChild><Link to="/x">Go</Link></Button>`
   is now `<Button render={<Link to="/x" />}>Go</Button>`. TypeScript marks each one.
4. **Theme names are gone.** In the app's stylesheet `.theme-acme` becomes `:root` and
   `.theme-acme.dark` becomes `:root.dark`, which wins wherever it stands in the file. `<ThemeProvider theme="acme" mode="light">` becomes
   `<ThemeProvider>`, or `<ThemeProvider mode="light">` to start light whatever the visitor's
   system says. An app with several looks keeps its own class for each one and sets it itself.
   A choice of dark mode saved by an earlier version is asked for once more.
5. **Turn style overrides into settings.** `[data-slot='card'] { border-radius: 14px }`
   is `--radius-card: 14px` under `:root`.
6. **Set up the lint** (see the README; it needs ESLint 9 or 10), run
   `npx eslint src/web --suppress-all`, and commit `eslint-suppressions.json`. Old
   fixed colours stay quiet, new ones fail.

## Removed, and what to write instead

**Moved out of the package.** The last version of each file is in this repository's
history: `git show c9920269:cookbook/data-table.tsx`. Copy it into the app's
`shared/` and change the import; the props are the same.

| Was imported | File |
|---|---|
| `DataTable`, `useDataTable`, `usePagination` | `cookbook/data-table.tsx` |
| `AppShell`, and the older layouts | `cookbook/app-shell.tsx`; a new Bloom app has its own |
| `useApi` | `cookbook/use-api.tsx`. Its `error` is now the server's message |
| `timeAgo`, `Time` | `cookbook/time-ago.tsx` |
| `PageHeader`, `EmptyState` | `src/components/ui/page-header.tsx`, `empty-state.tsx` |
| `formatCurrency`, `formatDate` | `src/lib/format.ts`, or a line of `Intl` |
| `Combobox`, `Command`, `Popover`, `HoverCard` | still shipped: `cookbook/combobox.tsx`, `cookbook/popover.tsx` |

**Written another way.**

| Was | Now |
|---|---|
| `confirm.destructive({ … })`, `ConfirmDialog` | `confirm({ …, tone: 'destructive' })`, with `verifyText` if it is to be typed |
| `useToast()`, `Toaster` | `toast`, and one `<ToastProvider />` at the root |
| `TooltipProvider` | none; `Tooltip` takes `delayDuration` |
| `RadioGroup`, `RadioGroupItem` | `<input type="radio">` in `<div role="radiogroup">` in a `FormField` |
| `Form` and its parts (react-hook-form) | `FormField` for label, error and hint |
| `DropdownMenuCheckboxItem` | `<DropdownMenuItem role="menuitemcheckbox" aria-checked={on}>` with a tick |
| `SelectGroup`, `SelectLabel` | a disabled `SelectItem` as a heading, or a shorter list |
| `CardFooter`, `CardAction`, `SheetFooter` | a `div` |
| `DialogClose`, `SheetClose` | `onOpenChange`; both have a close button |
| `TableCaption`, `TableFooter` | `<caption>`, `<tfoot>` |
| `buttonVariants`, `badgeVariants` | `<Button render={…}>`, `<Badge render={…}>` |
| `labelClassName` on `FormField` | `[&_[data-slot=label]]:font-semibold` and the like in its `className` |
| `foucScript()`, `foucScriptTag()` | the one line in SKILL.md, under Setup |
| `useTheme()`'s `toggleMode()`, `setTheme()` | `setMode(mode === 'dark' ? 'light' : 'dark')`; none |
| `--color-chart1`, `bg-chart1` | `--color-chart-1`, `bg-chart-1` |
| `--color-sidebar-primary`, `--color-sidebar-ring` | `--color-primary`, `--color-ring` |
| `formatNumber`, `formatBytes` | `n.toLocaleString('en-IN')`, `(n / 1e6).toFixed(1) + ' MB'` |
| `useMediaQuery`, `useBreakpoint`, platform detection | `hidden lg:block`, or `window.matchMedia` |
| `useLocalStorage`, `useBackendStatus`, `PermissionGate` | a few lines of the app's own |
| `FormFieldProps` and other `…Props` types | `React.ComponentProps<typeof FormField>` |
| `UIKitError`, `requireProp`, `warnInDev` | none |
| `uikit generate`, `uikit bundle` | none |

If the app imported `lucide-react`, `class-variance-authority`, `react-hook-form`,
`zod`, `cmdk` or a `@radix-ui` package without declaring it, add it to the app.

## What may look different

- `dark:` classes follow the app's mode. They followed the computer's setting.
- Text in a field is 16px on phones. Below that, iOS zooms the page.
- `h1` to `h3` are 600 and slightly tight, from `--heading-weight` and
  `--heading-tracking`. A class on the heading still wins. To keep them as they
  were, set both to `inherit` under `:root`.
- A tooltip waits 0.2 seconds before it opens.

## The page router

`@bloomneo/uikit/router` replaces an app's own `src/web/lib/page-router.tsx`. The
rules are the same, lowercased names included (`[userId].tsx` is `:userid`). The
rulebook, `skills/bloomneo-uikit/SKILL.md`, has the few lines it needs under "Pages from files".
