# dev.bloomneo.com

The website and guides for [Bloom](https://github.com/bloomneo/bloom), [AppKit](https://github.com/bloomneo/appkit) and [UIKit](https://github.com/bloomneo/uikit), live at [dev.bloomneo.com](https://dev.bloomneo.com).

## Change a page

Edit the files in `src/`, never the built `index.html` files, then build. It needs Node.js and no packages.

```bash
node src/build.mjs
```

Pushing to `main` publishes the site.

## Update the package guides

This copies each package's `llms.txt`, `AGENTS.md` and `MIGRATION-6.md` from a release. It reads the three package repositories, cloned beside this one:

```bash
node scripts/sync-docs.js <tag>
```
