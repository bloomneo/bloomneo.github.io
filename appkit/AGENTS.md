# @bloomneo/appkit

The backend half of Bloomneo: sign-in, tenants, errors, logs, jobs, email, files and the rest for a
Node.js business app, each done one way. Read this first. [`llms.txt`](./llms.txt) has every module
in one file, and each module has a short README at `src/<module>/README.md`.

## One pattern

```ts
import 'dotenv/config';                                    // first: appkit does not read .env itself
import { authClass, databaseClass, errorClass, loggerClass } from '@bloomneo/appkit';

const auth = authClass.get();                              // always .get(), never new
const error = errorClass.get();
const logger = loggerClass.get('invoices');

router.get('/api/invoices',
  auth.requireLoginToken(),                                // who
  auth.requireUserRoles(['admin.tenant']),                 // may they
  databaseClass.context(),                                 // on whose data, in an app with tenants
  error.asyncRoute(async (_req, res) => {
    const db = await databaseClass.get();
    res.json(await db.invoice.findMany());
  }));

app.use(error.handleErrors());                             // last
```

In a Bloom app a contract does the first three: see `@bloomneo/appkit/server`.

## Which module

| Need | Module |
|---|---|
| Passwords, sign-in tokens, roles, authenticator codes, Google, Microsoft and Apple | `authClass`, from `@bloomneo/appkit/auth` |
| The database, and keeping customers apart | `databaseClass`, `/database` |
| Routes from contracts, finding features, request ids | `route`, `contractRouter`, `createApiRouter`, `requestId`, `/server` |
| Errors a person can read | `errorClass`, `/error` |
| Logs | `loggerClass`, `/logger` |
| Work later, or every so often | `queueClass`, `/queue` |
| Email | `emailClass`, `/email` |
| Files | `storageClass`, `/storage` |
| Keeping slow answers for a while | `cacheClass`, `/cache` |
| Rate limits, encryption | `securityClass`, `/security` |
| The app's own settings | `configClass`, `/config` |
| Letting Claude or ChatGPT use the app | `mcpClass`, `/mcp` |
| Proving that customers cannot see each other's data | `verifyClass`, `/verify` |

## Always

- Throw `error.notFound('…')` and its kind in routes. The message is for the person using the app.
- Take the tenant from the login token only. appkit does; so should you.
- Name work across tenants: `databaseClass.bypass('why', fn)`.
- Put slow or unreliable work, such as email, in a job.
- Before the process ends: `disconnectAll()` on the queue, then on the others you used.

## Never

- `new PrismaClient()`. It filters nothing.
- Your own token, password, rate limit or upload code.
- A role alone to decide which rows are shown. `admin.tenant` exists once per customer.
- `as any` around `req` or middleware. They have Express's own types.
- Comparing error messages. Use `instanceof AppKitError` and `err.code`.
- Secrets, tokens or request bodies in logs.

## Release

**Current release: 6.0.0-rc.6.** Coming from version 5: [`MIGRATION-6.md`](./MIGRATION-6.md).
