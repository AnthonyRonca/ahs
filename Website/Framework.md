# Affordable Handy Service website

## Approved architecture decision

Launch for Affordable Handy Service first. Use a hybrid approach. The marketing firm may later offer this platform to other contractors. That future opportunity adds no requirements to the AHS launch.

| Own | Integrate |
| --- | --- |
| Branded website, questionnaire and private customer experience | Scheduling and calendar availability |
| Qualification rules, priorities and routing | Push notifications and email delivery |
| Estimating logic and proposal presentation | Media and document storage |

Keep Jose’s business rules in the AHS application. Defer multi-contractor accounts, onboarding, white-label configuration and billing. Revisit reuse when the firm has another contractor with concrete requirements.

## Technology stack

Build one Next.js application for the public site, Let’s Get Started and the private staff screen. One codebase lets the form and server share validation and keeps a single definition of what counts as a reply, a qualified lead or an approved visit. See the [offline preview](../Preview.html) for the current screens.

The [local application](ahs/README.md) in `Website/ahs` now serves all five [public pages](http://127.0.0.1:4318/) and a [staff inbox](http://127.0.0.1:4318/staff). The seven questions save fictional inquiries in local PostgreSQL. Photos and videos go to private local storage. Staff can update a project, transfer responsibility and record Jose’s visit decision. The alert panel previews both delivery routes and missed replies. No external messages or calendar invitations are sent.

| Layer | Decision |
| --- | --- |
| Runtime | Node.js 24 LTS and npm 11. Pin the Node major in `.nvmrc` and `package.json`, commit the npm lockfile and use `npm ci` for repeatable installs. |
| Web application | Next.js 16 App Router, React 19 and strict TypeScript 6. Prerender public content, use client components for interactions and [Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers) for submissions and staff actions. Validate inputs on the server with Zod 4. |
| Shared controls | Use [shadcn/ui](https://ui.shadcn.com/docs) with Radix. Add only the controls each feature needs to `components/ui/`. Keep their source in the app and review upstream changes before applying them. |
| Design and content | Tailwind CSS 4 for layout, CSS custom properties and CSS Modules for AHS typography, motion and full-screen sections. Keep projects and copy in typed content files. Use approved SVGs and local media during development. |
| Data and access | Run the pinned [Supabase CLI stack](https://supabase.com/docs/guides/local-development/running-multiple-local-projects) in native mode on this Mac. Docker exposed the gateway on all interfaces during setup. Native mode binds to 127.0.0.1. Use PostgreSQL, versioned SQL migrations, generated types and the Supabase JS client. At release, use managed Supabase and protect staff access with Auth. Homeowners can submit without accounts. |
| Media | Keep public project assets separate from [private uploads](https://supabase.com/docs/guides/storage/buckets/fundamentals). Authorize each upload on the server and send files directly to Storage. Use [signed resumable uploads](https://supabase.com/docs/guides/storage/uploads/resumable-uploads) for phone videos. |
| Alerts | Resend email and standards-based [Web Push](https://nextjs.org/docs/app/guides/progressive-web-apps) for staff. Use [Supabase Cron](https://supabase.com/docs/guides/cron) to call a protected route for missed deliveries and reminders. Simulate delivery and advance a test clock locally. |
| Verification | Vitest for rules and timed reminders, local PostgreSQL integration tests for transactions and access policies, Playwright for desktop and mobile flows. Validate camera upload and push on both staff phones before launch. |
| Hosting | Vercel Pro using the [Node 24 runtime](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions) when Anthony approves release. Keep the application and database close together. No hosted previews, paid accounts or live sends during local work. |

### Component design

Use [theme variables](https://ui.shadcn.com/docs/theming) for the shared palette, typography, spacing and focus styles. For Let’s Get Started over photography, use warm ivory (`#ECDCC4`) with charcoal text (`#1C1C1C`). Use antique brass (`#BC944C`) for accents on charcoal. Keep the full-screen heroes, logo placement, navigation, Services explorer and gallery layouts custom to the walkthrough.

| Interaction | Control |
| --- | --- |
| Room, scope and timing | Each answer is a Button that advances one step on activation. Move focus to the next question and preserve answers on Back. |
| Project goals and contact details | Use Checkbox for multiple goals, Input and Textarea for typed answers, and RadioGroup for Call or Text. Arrow keys change the contact choice without advancing the form. |
| Photos, videos and before/after comparison | Keep the native file picker and range input. Style the surrounding controls to match AHS. |
| Overlays | Use Dialog for focus management and Escape handling. Return focus to the trigger on close. |

### First build and failure handling

1. **Save before confirming.** Submit the answers with a stable submission ID. One [PostgreSQL function](https://supabase.com/docs/guides/database/functions) writes the inquiry, source and pending alerts in a single transaction. A retry with the same ID returns the existing inquiry. Deny direct public reads or writes to staff records. Keep privileged credentials on the server.
2. **Protect the lead if a video fails.** The app sends only answers and file references through Next.js. This avoids the [function request size limit](https://vercel.com/docs/functions/limitations). Link completed files to their inquiry. If an optional upload fails, show which file needs a retry while keeping the saved inquiry. A failed inquiry save must never show a receipt.
3. **Send after the save.** Attempt delivery immediately, track results separately per person and retry pending work on schedule. Deduplicate by event, recipient and channel. If a push subscription is missing or the send fails, email that recipient. On iPhone, set up the staff site on the Home Screen and enable notifications. An accepted push does not establish human contact. Recheck the current owner and latest activity before each reminder.
4. **Keep decisions with Jose.** Qualify and coordinate visits manually at first. Keep his approval separate from the homeowner’s preferred time. Calendar integration, automated scoring, a CMS, dashboards and AI can follow real usage.

**First end-to-end check.** Submit a fictional designer-referred kitchen with no budget and a sample photo. Retry it, reload and verify one project, one original referral and a readable private file. Simulate a failed alert for one person. Confirm the lead is still accessible, only the affected recipient needs fallback and a logged callback cancels first-contact reminders. Send nothing externally.

## Content management

Keep page layouts, navigation, interactions and questionnaire logic in code. At launch, store approved project stories, media references, testimonials and service copy separately from the page layouts. Use the first real kitchen as a test. Adding a second kitchen should require only new content and photos.

Introduce a headless CMS when someone needs to publish without editing code. Keep private homeowner uploads and inquiry records separate from public portfolio content. Add custom business tools incrementally as the team needs them. Neither a CMS nor an admin dashboard is required for launch.

## Launch experience

Follow the [website-first rollout](Launch-Checklist.md#5-roll-out-in-order). Keep development and testing local until Anthony is ready. Publish the website first, verify the contact flow, then start organic social publishing. Establish a baseline before designer outreach and paid promotion.

Success means more qualified full-kitchen renovation opportunities and signed work. Track project type, source, qualification, consultations and signed value. Keep “Home improvement” as the public descriptor and “Good work gets around.” as an independent tagline. See the [brand guide](../Brand/Brand-Guide.md).

- The charcoal header keeps the hamburger menu on the left, the logo centered and Let’s Get Started on the right on desktop. On mobile the homepage hero carries the Get Started button. The menu lists Our Work, Meet Jose and Services. Expand Services to open a room on the floor plan or choose All services for the overview. A brass Featured tag highlights kitchen renovations. On desktop, hovering over a service or focusing it with the keyboard changes the photo on the right. On phones, tap a service to open it directly.
- Homepage sequence — cinematic opening, Our Services, the first question of Let’s Get Started, before and after, neighborhood testimonials, “A seat for everyone.” and the ivory footer. Keep the cinematic opening free of logos and taglines. The navbar logo stays visible. The scroll arrow leads to Our Services. The footer uses 06 Light directly on ivory.
- Our Work is a cinematic gallery. Meet Jose has Jose’s introductory video, his story and approved commitments. Services uses the room explorer for kitchens, bathrooms, interior remodeling and outdoor kitchens. Separate project, process and individual service pages are deferred.
- On phones the homepage service accordion reveals a photo and link below each service. The questionnaire saves unfinished answers in the current tab. The footer contains the contact options.

## From inquiry to proposal

The local release includes the questionnaire, receipt with a project summary, private staff records and manual decisions. Scoring, homeowner access after submission, customer scheduling and digital proposals below describe later phases.

1. Ask about project type, scope, motivation, timing, optional budget, optional media and contact details. Carry forward earlier answers. Keep direct calling in the website footer.
2. Accept every inquiry. Score type out of 20, scope 25, budget 25, timing 15, location 10 and detail 5. Unknown budgets receive 15. Offer a visit request at 80 or above except for small repairs, outside-area jobs and significant budget mismatches. Review the rest. Confirm service boundaries and budget bands with Jose before activating automation.
3. Give the homeowner a persistent private project link without mandatory account creation. Show receipt of the inquiry, a follow-up video, project summary, uploads and the appropriate scheduling path. Remote feedback is preliminary. Formal quotes require an on-site assessment and Jose’s approval.
4. Present a personalized proposal with video, recommended scope, savings, upgrades and downloadable PDF. Homeowners can express interest, request changes or ask questions. Jose handles final agreement and scheduling.

Later work includes AI-assisted estimating, capacity-based routing, interactive pricing, contracts, deposits and digital onboarding. None should delay the first release.

### Scheduling and visit approval

Jose has final say on every on-site visit, including designer referrals and rescheduled visits. Anthony can coordinate availability and take over follow-up. Only Jose can approve a visit and its time. This applies during manual coordination at launch and when calendar integration is added.

| Inquiry | Next step |
| --- | --- |
| Highly qualified | Request an on-site consultation and share preferred times. |
| Qualified with open questions | Offer a short phone consultation. |
| Missing essential details | Ask for the specific information needed to choose the next step. |
| Designer referral | Prioritize personal coordination with the designer and homeowner. |

Keep requests pending until Jose approves a time the homeowner has agreed to. Jose can suggest another time or request a call first. A score, available calendar slot or staff handoff cannot confirm a visit. Show the appointment as booked and issue a calendar invitation only after approval and agreement.

Suggested receipt for a visit request

> We’ve received your preferred times. Jose will review your project and confirm a time with you. Your visit is still pending.

## Customer review requests

- **Past clients.** Jose personally contacts former customers. Anthony prepares a short message for each project with the verified Google review link. Jose can put it in his own words before sending.
- **New projects.** When the team marks the work complete, send one automatic request for an honest review unless Jose has already asked, the customer has already reviewed the work or they have opted out.
- **Shared history.** Record the request date and whether Jose or the system sent it on the same project record. Check again just before sending so a personal conversation or a repeated completion update does not trigger another request.

Ask separately before quoting a customer on the website or sharing their contact details as a reference.

## Performance, analytics and future agents

The goal is to trace a full kitchen renovation from the original introduction to signed work and eventually to project profitability. The following is a proposed starting point.

### Capture at launch

- Give each distinct project inquiry a stable ID. Attach later contacts and decisions to that ID. A homeowner who submits the form and then calls about the same kitchen counts once. Give phone-only inquiries an entry too.
- Keep the referring designer or other original source separate from how the homeowner contacted AHS. Record a campaign when known. Leave missing attribution unknown. A designer referral that arrives through the website still belongs to the designer.
- Keep a dated history of the first human reply, qualification, site visit, proposal and outcome. Record who made each update, the signed amount for a win or a reason for a loss when known. An automatic acknowledgment does not count as a personal reply.
- Keep private contact details, notes and media in the project record. Use IDs and stage data for reporting. Exclude development and test records from live results.

### Lead notifications and reminders

Anthony and Jose both receive new lead alerts. Save the inquiry first and keep staff notifications separate from the homeowner’s confirmation.

| Inquiry | Alert | Details |
| --- | --- | --- |
| Qualified and high priority | Immediate push to both | Scope, general area, timing, preferred contact method and a link to the project |
| All others, including those awaiting review | Email to both | Project summary, review status and a link to the project |

Keep names, phone numbers, addresses, budgets, notes and media on the private project screen. If push is unavailable or fails for one recipient, email that person. Until scoring rules are approved, allow manual qualification. When an inquiry is promoted to high priority, send one push per recipient for that promotion.

**Follow-up at launch** — Jose handles qualified high-priority inquiries. If a lead is still unanswered after his first reminder, alert Anthony once and continue reminding Jose during working hours. Only the team receives these alerts. AI-assisted customer follow-ups come later.

**Proposed handoff** — Show the current owner to both people. Jose stays responsible until Anthony selects “I’ll handle this.” That action records the change, stops Jose’s reminders and routes subsequent reminders to Anthony. Taking over does not count as contacting the homeowner.

**Timing to confirm** — Start with a push after two business hours for high-priority leads and an email to Anthony after one business day for other leads. Agree on Las Vegas working hours and the repeat interval before enabling reminders.

Check the shared record before each reminder or escalation. Opening an alert or sending an automatic acknowledgment leaves the reminder active. If either person logs a contact attempt, visit or closure, cancel all pending first-contact alerts for that inquiry. A voicemail counts as an attempt. Keep it distinct from reaching the homeowner and allow a later follow-up.

### Jose’s project updates

At launch, a push notification or email opens a private, project-specific update screen on Jose’s phone. Show the current status, last activity and who is handling the reply. Jose can call or text from there and tap an outcome such as “Left voicemail,” “Sent a message,” “Spoke with homeowner” or “Visit scheduled.” Save the time and project ID automatically. Keep notes optional and let him correct a mistaken tap.

Opening the link alone leaves the record unchanged. Logging a visit records an arrangement Jose already made. It does not book the visit or send a customer message. If a link fails, the team can record the outcome against the same inquiry ID.

Later, add a mobile dashboard and conversational updates through an assistant. Both should use the same project history so Jose only has to record each outcome once.

### Add once the history is reliable

Compare full-kitchen inquiries from the same period by source. Show qualified inquiries, time to first human reply, site visits, signed projects and signed value. Show open projects separately from losses. Add gross profit per project only when actual revenue and direct job costs are available.

Start agents with a narrow task. For example, flag an inquiry with no recorded human reply, show the last known activity and draft a follow-up. Check for a phone response before sending. Keep customer messages subject to human approval initially. Formal quotes still require a site visit and Jose’s approval. Log each suggestion, approval or dismissal, action and result so the team can measure false alarms and follow-through.

## Next work — real project content

Choose one completed kitchen that shows a meaningful change in daily life. Inventory permitted before, work-in-progress and finished footage, Jose’s reasoning, homeowner feedback and permission to identify the neighborhood. Mark missing shots for capture. The website mockups contain illustrative content and cannot serve as evidence of Jose’s work.
