# Affordable Handy Service launch checklist

**Website first, phased rollout.** Keep development, drafts and tests local until Anthony is ready to release. The website is the first public milestone. Social publishing follows a successful website check. Designer outreach and paid campaigns come later.

A homeowner or a referring designer should be able to see a real Las Vegas kitchen, understand what Jose handled, and reach him by phone or through Let’s Get Started. The team can retrieve and follow up on every submission. A formal quote follows a site visit and Jose’s review.

## Local site ready for review

Open the [website](http://127.0.0.1:4318/), [Let’s Get Started](http://127.0.0.1:4318/get-started) or [private staff inbox](http://127.0.0.1:4318/staff). The [setup and walkthrough guide](ahs/README.md) covers local access, a fictional designer referral and restart commands. The [offline preview](../Preview.html) shows the desktop and mobile layouts.

- [x] Build Home, Our Work, Meet Jose, Services and Let’s Get Started with the approved [stack and theme](Framework.md#technology-stack). Check full-screen heroes, menu focus, reduced motion, comparison, gallery, room selection and the storyboard.
- [x] Test all seven questions on desktop and emulated phones. Check keyboard and touch controls, Back, tab drafts, ZIP validation, optional budget, save failure and retry. Reselect local files after reload.
- [x] Submit a fictional full kitchen via a designer referral. Verify one project on concurrent retry, both simulated alerts, source, replies and private photo bytes. Check guest denial and resume an interrupted sample video.
- [x] Check local staff access, manual phone intake, promotion, per-person fallback, reminders and handoff. Record a callback, reload and verify first-contact reminders stop. Check that only Jose can confirm an agreed time.
- [x] Save a signed value and verify repeated completion produces only one simulated review request.
- [ ] Verify camera, video and upload behavior on physical phones. Confirm the reminder schedule with Jose. The local preview assumes weekdays from 8 am to 5 pm in Las Vegas.
- [ ] Start the [content to-do list and worksite visits](../Marketing/Content-TODO.md) in parallel. Draft copy, review media, and test page layouts while Jose confirms business details.

Develop with placeholders and test data. Keep account credentials outside the site. Use local simulations for the checks below until release preparation begins. Leave external hosting, account changes, live delivery and public posting for their respective rollout stages.

## 1. Verify the business before going public

- [ ] **Jose** confirms the registered business name, approved public name, relevant registration details, insurance coverage and any limits on coverage. Use verified public identifiers only.
- [ ] **Jose** confirms the company that signs renovation contracts, its Nevada license number, service area, work it takes on and availability. Check the company, status, classification and limit in the [Nevada State Contractors Board license search](https://app.nvcontractorsboard.com/Clients/NVSCB/Public/ContractorLicenseSearch/ContractorLicenseSearch.aspx). Record the verified details before publication.
- [ ] Include the licensed company name and license number in the site footer and promotional materials. Check each advertised service against the license scope. [NRS 624.720](https://www.leg.state.nv.us/NRS/NRS-624.html#NRS624Sec720) and [NRS 624.3017](https://www.leg.state.nv.us/NRS/NRS-624.html#NRS624Sec3017)
- [ ] **Anthony and Jose** verify control of the domain, DNS, business email and phone. Assign someone to check inquiries, a backup and a response window.
- [ ] Confirm service boundaries, project minimums and what the Jose Lopez Guarantee would cover. Leave unapproved terms, prices, coverage claims and response times off the public site.

## 2. Prepare one real kitchen story

- [ ] **Anthony** selects one completed kitchen with permission to publish. Gather a wide finished photo, a close-up of a detail, a matching before shot if available and one example of a change that made the room easier to use.
- [ ] **Jose** explains one tradeoff and what his crew did. Confirm design credits, customer permission and whether the neighborhood can be named. Use an approved customer quote or omit the testimonial.
- [ ] Draft personalized [review requests](Framework.md#customer-review-requests) for past clients locally and record whom Jose has already asked.
- [ ] Replace stand-in imagery, sample projects, placeholder text and the Meet Jose storyboard throughout the site. Start with a real hero still and a portrait if footage is pending. Hide unfinished sections, filters and video buttons. Verify rights to the photography, logo lettering and web fonts.

## 3. Connect the site

- [ ] Replace call and email previews with verified links. Confirm or remove social links. Check all five pages once more with the final content and licensed fonts.
- [ ] Connect the questionnaire and staff inbox to managed production storage and staff authentication. Validate contact details and ZIP code. Keep budget and media optional. Save the inquiry before showing confirmation. If an alert fails, the team must still be able to find the request.
- [ ] Enable actual delivery for [lead notifications and reminders](Framework.md#lead-notifications-and-reminders) for Anthony and Jose. Confirm the handoff, Las Vegas working hours, first reminder, escalation and repeat timing. Include a private [project update link](Framework.md#joses-project-updates) in each alert.
- [ ] Validate the [visit approval process](Framework.md#scheduling-and-visit-approval). Keep requested times pending until Jose approves a time agreed with the homeowner. Coordinate manually until calendar integration is available.
- [ ] Test private photo and video uploads from a phone. Explain who can see files and how long they are kept. If uploads are not ready, remove the picker and arrange media sharing during follow-up. Replace the preview privacy text with actual practices.
- [ ] When release is approved, configure Vercel Pro, managed Supabase, Resend and staff Web Push. Check HTTPS, page titles, link previews and a rollback to the prior site if one exists. Keep staging on this computer. Preserve current domain and email settings.

## 4. Prove it works before promoting it

- [ ] **Anthony and Jose** test on a phone and desktop. Start from the kitchen page. Submit an inquiry with an undecided budget and an attachment if enabled. Confirm one saved record, correct contact details, a readable file and a successful reply. Test a second submission without media.
- [ ] Test both notification routes. Each person should receive a detailed push for a qualified high-priority lead and an email for other leads. Check email fallback with push disabled on just one phone. Confirm a manual priority change triggers a single push per recipient.
- [ ] Leave a high-priority test inquiry unanswered after Jose’s first reminder. Confirm Anthony receives one escalation and Jose continues getting reminders during working hours. Check that ordinary inquiries stay on the email path.
- [ ] Test the handoff across closing time. Opening the alert leaves ownership unchanged. If Anthony takes over, both see the new owner and Jose’s reminders stop. Logging contact from either account cancels pending first-contact alerts. No reminder or escalation sends a homeowner message.
- [ ] Test a high-scoring visit request and a designer referral after a handoff to Anthony. Verify neither produces a booking confirmation or invitation before Jose approves. Check that a proposed alternate time stays pending until both parties agree.
- [ ] Simulate a failed submission. Check that the site offers a retry and direct call without falsely confirming delivery. Verify direct calling, email, mobile navigation, keyboard access, image loading and reduced motion.
- [ ] **Team** names an owner for offline updates. Test the [proposed reporting workflow](Framework.md#performance-analytics-and-future-agents) with one sample designer referral. Submit the form, record a follow-up call and log a signed kitchen. Confirm one project, one designer credit and one signed amount. Keep test activity out of live totals.
- [ ] **Jose** opens a test link on his phone. Check that opening it makes no change, tapping an outcome twice records it once, and a mistaken update can be corrected. Confirm no customer message or calendar event was triggered.
- [ ] Before enabling automatic review requests, use test records to check that marking a job complete twice produces a single request. Confirm that a prior personal request, existing review or opt-out prevents the send.

## 5. Roll out in order

1. [ ] **Website soft launch.** Once Anthony is ready and Jose approves the public content, connect production services and test delivery with the team. Publish the website first. Remove the indexing block only in production. Confirm a phone call reaches Jose and a test inquiry can be retrieved, answered and closed. Exclude test records from reporting.
2. [ ] **Organic launch.** After those checks pass, verify access to business listings and social accounts. Confirm the review link and launch [Instagram, Facebook and Google Business Profile](../Marketing/Content-TODO.md#5-social-launch). Check links in both directions. Record baseline inquiry sources, qualified conversations and response times.
3. [ ] **Active acquisition.** Once the team can reliably handle leads, begin portfolio deliveries and designer outreach. Test paid promotion separately so its results can be compared with the baseline.
4. [ ] **Optimization.** Compare qualified kitchen inquiries, visits and signed work by source. Use the results to adjust publishing frequency, campaigns and follow-up.

The final hero film, expanded portfolio, automatic lead scoring, calendar integration, private homeowner project links, digital proposals, estimating tools, analytics dashboard and agents can follow launch.
