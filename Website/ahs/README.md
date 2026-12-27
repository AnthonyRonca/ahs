# Affordable Handy Service

Local development site for Jose Lopez’s home improvement business in Las Vegas. The marketing pages, seven questions, private staff inbox and draft media library run in one Next.js application. Use **fictional details and sample media only**. Inquiries and files stay on this computer after a restart. No automatic messages, bookings or calendar invitations go out.

## Private media library

On your development machine, open [Media library](http://127.0.0.1:4318/admin) and sign in using the local values in `.env.cms.local`. The separate editor login works only with the local Supabase stack. Keep the originals of your photos and videos. A database reset or a new stack can leave local drafts unavailable.

1. Enter a project and choose Before, In progress, Craftsmanship, Finished or Other.
2. Select one or more photos or clips up to 50 MB each. Choose **Upload drafts**. Keep the tab open until saving finishes. Retry an interrupted transfer in the same tab.
3. Search by project, file or category. Tap a draft to view the original or change its project and category. Playback depends on the browser’s codec support.

The marketing site does not read these drafts. The library has no publish action. Homeowner submissions use a separate private bucket and do not appear here. The computer’s loopback address cannot be opened on a phone. For local review, transfer a sample to the computer first.

## Walk through a project

1. Open [Home](http://127.0.0.1:4318/). Scroll past Our Services and choose a room in Let’s Get Started to start the questionnaire. Further down the homepage, try the before-and-after slider and neighborhood stories. Open the hamburger menu and expand Services. Hover over a service or use Tab to preview it on desktop. Tap a service on a phone to open its room. The menu shows a brass Featured tag for any service with `featured: true` in `src/content/projects.ts`.
2. Browse [Our Work](http://127.0.0.1:4318/our-work), [Meet Jose](http://127.0.0.1:4318/meet-jose) and [Services](http://127.0.0.1:4318/services). Select a room on the floor plan and continue to Let’s Get Started. The room carries over.
3. To try attribution, open a [designer introduction](http://127.0.0.1:4318/?designer=Example+Studio&utm_campaign=local-review) in a fresh tab before browsing. The first tagged introduction stays with the tab.
4. In [Let’s Get Started](http://127.0.0.1:4318/get-started), choose a kitchen, full renovation and undecided budget. Try ZIP 89144, phone 702-555-0123 and a sample photo. Refreshing keeps unfinished answers in the tab. Reselect any files after a reload.
5. Sign in at [Staff](http://127.0.0.1:4318/staff) with the value of `AHS_ANTHONY_CODE` or `AHS_JOSE_CODE` from the ignored file `.env.staff.local`. Use separate browser profiles or sign out to change roles. Keep codes private. Opening a project leaves the owner and contact status unchanged.
6. Check the designer, budget and private attachment. Mark the lead high priority and expand **Simulated alerts**. Preview missed replies and a push failure for just one person. Anthony can take over. Log a call and refresh to see the saved update and canceled first-contact reminders.
7. Try a pending visit. Only Jose can confirm a time the homeowner has agreed to. Record outcomes on the same project. Use manual intake for new phone-only projects.

Qualification is manual. The reminder preview assumes Las Vegas weekdays from 8 am to 5 pm. It shows high-priority follow-ups at two, four and six working hours, with a single escalation to Anthony if Jose still owns the lead. Ordinary leads show an email reminder to Anthony after one working day. Jose and Anthony still need to confirm timing.

## Start locally

From this directory, use Node 24 and npm 11. For a fresh checkout run

```sh
nvm use
npm ci
npm run db:start
npm run db:migrate
npm run staff:setup
npm run cms:setup
npm run dev
```

For later sessions use `nvm use`, start the database if stopped, run `npm run db:migrate` if there are new migrations, then `npm run dev`. Staff setup preserves existing codes. Stop the app with Control-C. Use `npm run db:stop` before switching branches. The public pages work without the database. If a save fails, the questionnaire keeps the answers and offers a retry.

The pinned native Supabase CLI starts a branch-local stack on loopback and downloads binaries on first use. Keep both lockfiles. The server reads temporary credentials from the CLI. A hosted account is unnecessary. See [local data and upload rules](supabase/README.md) for the private bucket, retry behavior and retention. Use `npm run db:types` after schema changes.

## Verify changes

```sh
npm run check
npx playwright install chromium webkit
npm run test:e2e
```

The check runs Biome, strict TypeScript, Vitest and a production build. Install the browsers once per Playwright version. Playwright serves the latest build on port 4319, checks desktop Chromium, Pixel and iPhone layouts, then stops the test server. The browser tests simulate submission errors and retries.

With the development server and database running, check real local storage and both roles separately. These integration tests remove their own temporary records.

```sh
npm run db:check
npm run test:cms
npm run test:intake
npm run test:staff
```

## Where to work

| Path                                            | Responsibility                                                                        |
| ----------------------------------------------- | ------------------------------------------------------------------------------------- |
| `src/app/(site)/`, `src/app/marketing.css`      | Public routes, layouts, shared photography and typography                             |
| `src/content/`, `public/`                       | Project copy, service descriptions, storyboard, sample photography and approved marks |
| `src/components/`                               | Header, menus, dialogs and editable shadcn/ui controls with Radix                     |
| `src/features/home/`, `src/features/portfolio/` | Motion, comparison, map, gallery and floor plan                                       |
| `src/app/admin/`, `src/features/cms/`           | Editor sign-in, private draft uploads, search, preview and organization               |
| `src/features/inquiry/`, `src/lib/inquiry.ts`   | Drafts, attribution, validation, submission and optional media                        |
| `src/features/staff/`                           | Inbox, access setup, updates, visit decisions and reminder simulation                 |
| `src/app/api/`, `src/lib/server/`, `supabase/`  | Server access, transaction, media, staff authorization, migrations and seed           |
| `scripts/`, `tests/`                            | Database checks and browser tests                                                     |

## Website logos

The ivory footer uses `public/brand/06-Light.svg` with charcoal lettering and a brass shadow directly on the page. The Milkshake SVGs in `public/brand/milkshake/` use outlined lettering. Compact appears on the missing-page screen. Two-Line appears in the site, questionnaire and staff headers. See the [brand kit](../../Brand/Kit/) for standalone artwork and proofs.

## Release boundary

**Local review only.** The development server always uses the local loopback stack. The CMS setup script provisions the local editor and reuses the saved login. Both local credential files stay out of source control and deployment uploads.

If private staging is approved later, use a separate AHS-owned project. Protect every preview URL before uploading the app. Apply only [the independent CMS migration](supabase/migrations/20261228000000_private_cms_drafts.sql) to an empty staging database. Disable public signups, provision an editor with email and password, and add that Auth user ID to `public.cms_editors`. Use the staging URL and publishable key in `AHS_CMS_SUPABASE_URL` and `AHS_CMS_PUBLISHABLE_KEY`. Never put a service key in those settings. With missing settings the production build shows the library as offline. Local staff and intake endpoints reject hosted requests.

Before using real project files, check signed-out access, retry a phone video over cellular, verify consent and retention, and confirm that no draft appears publicly. Editor removal blocks new reads and writes. Existing signed previews expire within ten minutes.

Open the [offline preview](../../Preview.html) for desktop and mobile screenshots.

The app is configured for local review and marked noindex. Replace the sample projects, customer stories, hero stills, film storyboard, draft advice and fallback fonts with approved materials. Phone and email open previews until verified. Optional build settings in an ignored `.env.local` are `NEXT_PUBLIC_AHS_PHONE`, `NEXT_PUBLIC_AHS_EMAIL`, `NEXT_PUBLIC_AHS_INSTAGRAM`, `NEXT_PUBLIC_AHS_LICENSED_NAME` and `NEXT_PUBLIC_AHS_LICENSE`. Use only public values. Supply the licensed business name and number together.

Before publishing, follow the [launch checklist](../Launch-Checklist.md). Replace the loopback-only data connection and local codes with managed access. Verify file inspection, retention, privacy, real delivery, device permissions and business details. Keep the original records out of production.
