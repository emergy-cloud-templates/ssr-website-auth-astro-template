# Platform services

A project created through [emergy.cloud](https://emergy.cloud) from this template can get a database with Google
sign-in, analytics, an email waitlist and Stripe payments delivered for it. The platform owns those services; the
template only knows how to read what the platform delivers. Nothing here is required: in local development every
piece falls back to a local or in-memory mode. A deployed environment never does: a Lambda's memory goes with its
container, so there a piece whose keys are missing is off (the waitlist and payments answer 503 and log why).

## How the keys arrive

The platform writes one JSON document, the **platform config**, to the SSM SecureString parameter
`/emergy/<project_id>/<env>` in the project's AWS account. Terraform gives the Lambda its name
(`PLATFORM_CONFIG_PARAM`) and `ssm:GetParameter` on that path only. At cold start `ssr/loadSecrets.ts` copies its
keys into `process.env`, below the function variables and the project's own secret `<env>/<project_id>`
(a key set in the own secret wins). A missing own secret is fine when the platform config exists, and a missing
platform config is fine when the own secret exists. Running Lambdas keep old values until the next cold start:
redeploy to apply a key change.

`scripts/deploy.sh check <env>` counts a required key (`infrastructure/required-secret-keys.txt`) when either source
has it. Keep that file to keys every environment gets; analytics, waitlist and payments keys are prod only or
optional.

| Key | Used by |
| --- | --- |
| `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SECRET_KEY`, `SITE_URL`, `AUTH_GOOGLE` | Sign-in (a GoTrue server on the platform's services host, same API as Supabase Auth) |
| `DATABASE_URL` | The waitlist and billing tables (`src/lib/db.ts`) |
| `PUBLIC_UMAMI_WEBSITE_ID`, `PUBLIC_UMAMI_SCRIPT_URL` | The analytics tag in `Layout.astro` (prod only) |
| `BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_DOI_TEMPLATE_ID` | Waitlist double opt-in (prod only) |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | Payments (`STRIPE_PRICE_PRO` is the project's own) |

## Analytics

`src/lib/umami.ts` and `Layout.astro` add the Umami tag when both keys are set. They are read with `getSecret` on
each request, never `import.meta.env`, because Astro inlines that at build time and one build is promoted to every
environment.

## Waitlist

`WaitlistForm` (home page, shown only where a sign-up can be kept: `waitlistOpen()`) posts to `POST /api/waitlist`
(`src/pages/api/waitlist.ts`, logic in `src/lib/waitlist.ts`): a hidden honeypot field, 5 sign-ups per IP per 10
minutes (in memory, so per Lambda container: a brake, not a guarantee), then an insert into `public.waitlist` through
`DATABASE_URL` (`id bigserial primary key, email text unique not null, source text, created_at timestamptz default
now()`, created by the platform). Without `DATABASE_URL` a deployed environment answers 503 and only local development
stores in memory. With the three Brevo keys (prod only) it also calls Brevo's double opt-in endpoint; the person lands
on `/waitlist/confirmed` after clicking the emailed link. Dev and staging get no Brevo keys: the row is stored and
nothing is sent. The Brevo list is the source of truth for confirmation.

## Payments

The `stripe-billing` lego (`src/lib/stripe-billing/`, wired in `src/lib/billing.ts`) with a Postgres store over
`DATABASE_URL` (tables in `src/lib/stripe-billing/sql/billing.sql`, created by the platform). Routes:
`POST /api/billing/checkout` (`{ plan }`, signed-in users), `POST /api/billing/portal`, and the webhook
`POST /api/stripe/webhook`. This template ships one plan, `pro` (`STRIPE_PRICE_PRO` or the lookup key
`pro_monthly`): adapt `plans` in `src/lib/billing.ts` and add your own plan page.

- Without `STRIPE_SECRET_KEY` a deployed environment answers 503; only local development (no `ENV`, or
  `ENV=local`) uses the in-memory fake Stripe. The same goes for a missing `DATABASE_URL`: the webhook answers 503, so
  Stripe sends the event again later instead of it being forgotten.
- Checkout sessions and subscriptions carry `metadata.project` (`PROJECT_ID`) and, outside prod, `metadata.env`.
  The platform registers one Stripe webhook endpoint per billing entity and forwards each event to this app's
  `/api/stripe/webhook`, re-signed with `STRIPE_WEBHOOK_SECRET`, using those tags to find the project and the
  environment. The lego's signature check works unchanged. Tags are the `metadata` option of `createStripeBilling`.

## Test database in a dvk env

A project with no AWS account yet can use a test database on the platform's services host. In a dvk env (dvk's
registry field `testDatabase`) the app then starts with these keys in its process, nothing to set up:
`DATABASE_URL`, `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SECRET_KEY`, and `SITE_URL` (the env's own
address). A key the project's own secret defines wins. Sign-up and sign-in work against it.

It is also the one database an agent migrates itself: `test-db` says whether this env uses it, and the agent then runs
the project's script as `test-db -- <db:migrate> dev --yes` (run from the repository). No `test-db` command, or a no:
write the `.sql`, the owner runs it. This template ships no `db:migrate` script: the first change of the schema adds
one (`db:migrate <env> [--yes]`, applies what is pending from `DATABASE_URL`, records it, exits non-zero on failure).

Its limits:

- PgBouncer in transaction mode: `prepare: false` (as `src/lib/db.ts` does), one transaction per migration, no session
  lock or setting. So not `supabase db push`.
- The app's role owns the database and the `public` schema, but cannot read or reference the `auth` schema: keep the
  user id as a plain column, with no foreign key to `auth.users`.
- No `auth.uid()`, no `authenticated` role and no `supabase.from()`: filter by the signed-in user in the server's own
  queries.
- One database for every env of the project: a migration reaches the other branches too. Only add; ask the owner
  before dropping or wiping data.
- **It has no `waitlist` or billing table.** With `DATABASE_URL` set the template leaves its in-memory store, so the
  waitlist form fails until a first migration creates `public.waitlist` with the columns listed under
  [Waitlist](#waitlist). Billing needs the tables of `src/lib/stripe-billing/sql/billing.sql` the same way.

## Moving off the platform

Put your own values for the same keys in the project's own secret (they win over the platform config) and redeploy.
A project can move its database to hosted Supabase this way, with no code change.
