# Affordable Handy Service · Website handoff

**Local development edition · December 27, 2026**

Open [Preview.html](Preview.html) in a browser for a self-contained tour of the desktop and mobile screens. The controls switch between screenshots. Use the application below to try the navigation, forms, media library and staff tools.

## Run the website

The application root is **Website/ahs**. Use Node 24 and npm 11. Install dependencies once from the included lockfile. For the public pages alone, run the following from this folder.

```sh
cd Website/ahs
npm ci
npm run dev
```

Open [the local site](http://127.0.0.1:4318/). Port 4318 must be free. The public pages and form navigation run independently of the local database.

## Enable the complete local experience

Stop the dev server with Control-C. Stay in `Website/ahs` and run the following. The first start may download native Supabase binaries. The included native lockfile covers macOS on Apple silicon and Linux on x64 or ARM64.

```sh
npm run db:start
npm run db:migrate
npm run staff:setup
npm run cms:setup
npm run dev
```

Use fictional projects only. The setup creates fresh private credentials in this copy. Keep both generated files on the local machine. No hosted account is needed. After a review, stop the server and run `npm run db:stop` from the same directory. Local data persists between sessions.

| Area | What to try |
| --- | --- |
| [Home](http://127.0.0.1:4318/) | Cinematic opening, room previews, survey entry, comparison, homeowner stories and featured kitchen |
| [Our Work](http://127.0.0.1:4318/our-work) · [Meet Jose](http://127.0.0.1:4318/meet-jose) · [Services](http://127.0.0.1:4318/services) | Browse projects, try the storyboard and explore the floor plan |
| [Get Started](http://127.0.0.1:4318/get-started?room=kitchen) | Start with a kitchen selected. Submit a fictional inquiry and check its receipt. The original questionnaire URL redirects here and preserves query parameters. |
| [Staff](http://127.0.0.1:4318/staff) | Use one of the two new codes in `.env.staff.local`. Review a lead, preview alerts and test visit approval. |
| [Media library](http://127.0.0.1:4318/admin) | Use the new editor login in `.env.cms.local`. Upload a sample draft. The editor library is separate from homeowner uploads and does not publish drafts. |

## What travels with the site

- [Application](Website/ahs/README.md) — editable Next.js source, local API routes, public assets, tests, dependency lockfiles, migrations and one fictional database seed. The full application needs a Node server.
- [Website framework](Website/Framework.md) and [launch checklist](Website/Launch-Checklist.md) — current flows, proposed enhancements and release checks.
- [Brand guide](Brand/Brand-Guide.md) and [artwork](Brand/Kit/) — logo sets in SVG, PNG and PDF, graphic elements, type samples and visual standards. Follow the current website notes in the guide for header and hero placement. The reference PDF predates the latest mobile and hero changes.
- [Source images](Website/Source-images/) — larger PNG design mockups corresponding to the site's three public WebP files. [Content plan](Marketing/Content-TODO.md) covers replacing sample content.
- [Verification](Verification.md) — checks performed on a clean installation. The SHA-256 manifest lists the files in this edition.

## Before public release

This is a local proof of concept. The website is marked noindex. Staff and inquiry APIs use local access controls. Staff alerts are simulations. The receipt is temporary and does not send a message or confirm an appointment. The website includes sample projects, contact details, testimonials and a storyboard. Verify the business details and replace the placeholders before publication. The outlined logos work without font installation. Licensed web fonts and real footage are not supplied.

The archive excludes existing credentials, actual submissions, private media, database dumps, account connections, Git history, dependencies and build caches. Use the original archive for transfer. A working folder can contain private files after setup.
