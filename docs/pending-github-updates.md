# Pending GitHub issue updates

Prepared 2026-12-08 on NewLayout. The prior comments on #64, #58, #51, #23, and #46 were checked by stable-marker rules; fixture follow-ups were posted to #58 and #51. #58 is closed and its existing Project #4 item is Done. On 2026-12-08 the owner accepted the Venue directory/card review, acceptance was recorded on #51, and live GitHub fetch confirmed #51 is closed as completed. The #51 item in Public-MVP Project #4 still needs to be marked Done; the Projects CLI/API could not connect from this executor. Keep #63 open; propose preserving its history and placing/cross-linking its comprehensive WEAR-TT/POCC work with the Finalized project. Do not close #64 while its listed checks remain.

## #51 Venue directory/card acceptance — Project #4 status sync pending

<!-- asfinder-issue-51-venue-directory-owner-acceptance-2026-12-08 -->

The project owner reported that the Venue directory/card review passed. The owner-accepted scope includes always-visible cards, ordered card sections, supported fields shown with `Not provided` when missing, preserved filters/actions, and claimed-only Spotlight links. The acceptance comment is [#51 comment 7534591381](https://github.com/kfn8dkodemonkey/app.archeryshootfinder/issues/51#issuecomment-7534591381); a live issue fetch confirmed #51 is closed with reason `completed`. This records owner-reported local visual acceptance and prior focused checks; it does not claim a new browser session, database inspection, or production deployment.

The existing #51 item in Public-MVP Project #4 remains unsynchronized because `gh project item-edit` could not connect to api.github.com in this executor. On an authenticated network, verify the existing item and set it Done with:

```sh
gh project item-edit 4 --owner @me --url https://github.com/kfn8dkodemonkey/app.archeryshootfinder/issues/51 --field Status --value Done
```

Do not change unrelated issue or project statuses as part of this sync.

## Redesign backlog reconciliation

- #61 Events and #62 Home/Destination/Venue redesign: user-reported implementation/runtime acceptance checks passed and both issues were reported closed/Done. Reuse that evidence; do not repeat the reviews or post duplicate completion updates. This is user-reported status evidence, not a fresh live GitHub query.
- #58 V2 integration: closed; existing Project #4 item Done (confirmed by the latest user-run synchronization output).
- #51 Venue directory and Spotlight: owner accepted the directory/card changes; issue closed as completed. The existing Project #4 item still needs to be set to Done using the command above. Prior disposable fixture evidence does not establish current production deferred-route runtime behavior beyond the issue’s owner-accepted criteria.
- #63 accessibility: keep open; the comprehensive WEAR-TT/POCC audit and reconciliation belong in the Finalized project. Preserve history and propose placement/cross-links; continue fixing confirmed barriers during MVP work.
- #64 PWA: keep open for offline/install accessibility checks recorded below.
- Stytch login/account creation/profiles belong to User-Profile-MVP; Venue administration/dashboard/Snipcart billing belong to Admin-MVP. These future requirements do not leave Public-MVP scope unresolved. #23/#46 need reconciliation under those project boundaries; preserve future routes/code and do not expand their functionality here.

Public-MVP account-free discovery scope is agreed. Stytch login/account creation/profiles belong to User-Profile-MVP; Venue administration/dashboard and Snipcart billing belong to Admin-MVP. Detailed future-MVP requirements remain undecided, but this does not block Public-MVP. Preserve existing future routes and implementation; do not disable or expand account/payment features without their MVP scope approval.

## Remaining redesign issue criteria reconciliation

The read-only snapshot `docs/pending-github-updates/github-redesign-backlog.snapshot.json` contains the current bodies and comments for #50, #52–55, #57, #59–60, and #66. All are issues (not PRs), open, with zero comments at snapshot time. The normal-terminal retrieval command and no-overwrite behavior are documented in `post-progress-comments.sh`. Executor GitHub writes remain unavailable here; retain this reconciliation in this one pending queue and do not repeat the network diagnosis.

| Issue | Evidence compared with exact criteria | Remaining requirement / disposition |
|---|---|---|
| #50 — desktop/mobile discovery review | User-reported #61/#62 visual/runtime passes cover the principal Home, Events/Destination, Venue flows. Prior Home desktop/mobile review is recorded. Empty-result states exist in source. #51 remains open because the current development dataset has no claimed Venues and cannot verify the Spotlight route with representative current records. | Open. Still needs a recorded desktop/mobile review of the empty-result states and a current-data Spotlight review when representative records are available; record accepted limitations and confirm launch blockers, including #51, #63, and #64. Do not repeat already-passed directory checks. |
| #52 — synchronized event search/filter/list/map | User-reported #61 checks passed mode separation, filters, list/map synchronization, marker selection/Show on map, and mobile behavior. New shared search helper tests cover both modes. Malformed/empty/non-finite/out-of-range coordinates are covered by focused validator tests; marker creation uses that validator. | Open pending one focused browser check of query results in both modes and omission of invalid-coordinate markers. Reuse the #61 PASS for map/list selection and synchronization; do not repeat the broad review. |
| #53 — League/Series and destination grouping | Existing artifact confirms 50 NFAA Indoor National Series 2027 records share the explicit ID `nfaa-indoor-national-series-2027`; they have 50 distinct Shoot IDs, Venue IDs, and event locations. The live Events/Destination accordion now uses the approved sage/chocolate/forest header, shared description and balanced organizer/contact and common-fact columns, one shared-resource section, and a compact semantic Date / Host venue-location / Actions schedule. Each native Details button expands its adjacent occurrence row; shared rule URLs are deduplicated and labeled from supplied rule names, sanctioning Associations, or URL descriptors. Canonical group records now reach the component separately from filtered rows. Six focused Node test files, JSX/CSS parsing, and whitespace checks pass. | No upstream identity defect is indicated for the inspected NFAA entries. Keep open for browser verification of appearance, row wrapping, details disclosure, distinct resource labels, and occurrence-level filter/map behavior. A View venue action is available only where a canonical Venue organizer relationship exists; no Venue is inferred for Association-organized Shoots. |
| #54 — event titles, organizers, locations | Prior focused organizer helper tests and #58 aggregate/fixture evidence remain PASS. Grouped details distinguish series owner from occurrence organizer and link Venue and Association organizers to their public directories by canonical ID. Event location/provenance, rules, contacts, registration, map and Directions remain occurrence-aware. Third-party rule text is not rendered. | Keep open for focused browser verification of organizer navigation in grouped headers/details, direct URLs/Back, unavailable targets, exact fallback wording, registration/map actions, and accessible wrapping. No schema/query/source change. |
| #55 — event modes and expiration | `filterShootsByMode` preserves false/missing versus true semantics; `filterCurrentShoots` uses inclusive `endDate` or start date. Existing date tests and the new mixed-expiration-group assertion pass; invalid/missing date coverage is present, with expiration before grouping. User-reported #61 mode check remains PASS. | Saved snapshot acceptance criteria are satisfied by source and focused test evidence; no build/runtime criterion is in the snapshot. Ready for live issue-state/body and existing Project #4 membership/status confirmation before posting completion/closure. Do not repeat mode/date tests. |
| #57 — duplication/consistency audit | Approved Bootstrap-loading and Venue-filter-label fixes are present in source: one installed package import path in `gatsby-browser.js`, no authored Bootstrap CDN loading found, and current Venue controls use named fieldsets/shared location controls. | Open. Other audit items remain explicitly deferred: footer CSS/inline-style ownership; grouping/filter/open-state duplication; empty-state/status announcement differences; feedback field primitives; repeated Gatsby/frontend location derivation review; map date-format duplication review. Do not broaden into these without the separately approved batch and representative scraper data where required. |
| #59 — Range Ready foundation | Foundation and logo presentation are implemented. User reported PASS for 320px reflow, 200% zoom, visible keyboard focus, map/list clearance, and text-spacing overrides. | Open. The snapshot’s explicit criteria still need recorded text/non-text contrast and state-cue checks, reduced-motion review, and any untested screen-reader/focus results. Do not claim WCAG conformance. |
| #60 — navigation and bottom clearance | Navigation presentation preserves the current routes/destinations. User-reported responsive and bottom-clearance checks are retained from #61/#62. | Open. Its specific keyboard order, screen-reader names, target-size and contrast criteria need explicit recorded evidence; do not repeat the already-passed general responsive checks. |
| #66 — status badges | Shared `RecordStatusBadge` is used for Event, Venue, and Association. Association wording is “Unverified” as user-approved presentation and is not sourced/inferred; Venue claim wording is based on `isClaimed`, and Shoot verification remains `isVerified`. No canonical status values or verification logic changed. | Keep open for focused visual/accessibility comparison of label, state cues, size, and wrapping across card summaries. Do not claim badge placement is identical if layouts differ. |

## Public directory information batch — local evidence (NewLayout)

- **#53 grouping:** Existing `public/page-data/events/page-data.json` contains 50 NFAA Indoor National Series 2027 occurrences. All 50 have an explicit shared group ID (`nfaa-indoor-national-series-2027`), 50 distinct Shoot IDs, Venue IDs, and event locations; 8 occurrence titles and 16 date intervals. The group owner resolves to NFAA and all occurrences share one sanctioning-ID set. This is one canonical series with separate occurrences, not duplicate records. The current component path is `EventLayout → EventListing → ShootList/DestList → ShootAccordionItem → ShootAccordionDetails → GroupedShootAccordionDetails`. The new UI puts the date/header summary, common sourced details, shared resources, and compact schedule in the approved order. A native Details button opens the adjacent full-width occurrence row; no title-only grouping or inferred relationships were added. Shared facts use the complete current-mode canonical group, not the active filtered subset.
- The same existing artifact has no `registrationUrl` on these 50 records and no Shoot-level `amenities` on them. This means those optional values are not present in this artifact, not that registration or amenities do not exist. Do not fabricate either. The schedule shows an honest “Registration not listed” state and omits absent amenity sections.
- **#54 event content:** Event accordion details are separated into when/where, organizer and association relationships, Shoot details/event amenities, and official rules/resources/actions. Organizer, group owner, and sanctioning relationships remain distinct. The organizer-location fallback uses the shared resolver/provenance label. Official rulebooks remain safe links; rule text is not copied into the UI.
- The grouped UI displays a shared `Shoot.description` only when it is identical across the full canonical mode group. The current Events page query does not select `ShootGroup.description`; if the desired series overview exists only on that group field, it remains unavailable without a separately approved query change.
- **Venue directory and Spotlight:** Directory bodies emphasize prepared location/contact fields, compact supplied `Venue.amenities` as facility amenities, event counts/actions, and the plain-text “Club / Venue rules — coming soon.” Description, hours, and richer facility details remain on Spotlight. Spotlight does not render third-party rule text; absent amenity/service fields are labeled “not listed,” not “none.” No generic accessibility amenity is inferred.
- **Source-contract limits:** `Venue.amenities` and `Shoot.amenities` already exist in Gatsby’s sourced schema and relevant page queries, and are labeled separately in presentation. `src/pages/venues.js` does not select `contact.website`, so a direct directory website link cannot render without a query change; that requested link remains blocked by the no-query-change boundary. The Venue projection/schema has no dedicated `officialRulesUrl`. Record a DataScraper contract-review draft: **“Review official Venue rules URL and amenity semantics for Admin-MVP”**; evaluate a public official-rules URL and clarify facility-versus-event amenity semantics. No scraper issue was created because duplicate checking/posting is unavailable here. Future Admin-MVP authorized Venue input for a rules URL and facility amenities is recorded in the planning worksheet.
- **Focused checks for the current grouped accordion batch:** Six Node test files passed, covering grouped-resource URL deduplication/distinct labels, grouping/date bounds, timezone-safe dates, rulebook normalization, organizer/sanctioner relationships, and location provenance/coordinates. Babel parsed `ShootAccordionItem.js`, `ShootAccordionDetails.js`, `GroupedShootAccordionDetails.js`, and the grouped-resource utility/test; PostCSS parsed `global.css`; `git diff --check` passed. Earlier focused filter/navigation tests and source-level contrast calculations remain recorded above. Browser/manual visual and accessibility checks remain. No Gatsby build, browser run, database read, schema/query change, or canonical-data change was performed.

One focused grouped-accordion browser review remains (not performed in this executor): open the NFAA Indoor National Series 2027 accordion in Events and Destination; verify the sage/date/title/chevron hierarchy, shared-information order, unique rule labels, and compact rows. Expand multiple Details buttons and confirm each adjacent panel retains its occurrence title/date/location, registration state, applicable rules, map/Directions actions, and keyboard/ARIA state. Change filters and verify occurrence-level map synchronization; check 320px wrapping, visible focus, and screen-reader names/headings. Separately retain the already-listed #54 organizer-navigation checks; this is not the Finalized WEAR-TT/POCC audit.

### Pending batch progress comment and disposition

Use these stable markers if posting progress after checking current comments. Do not post duplicates:

`<!-- asfinder-public-mvp-focused-batch-2026-11-20 -->`

Current grouped redesign progress for #53/#54:

> <!-- asfinder-grouped-accordion-layout-2026-11-20 -->
> Updated the live Events/Destination accordion path on NewLayout to match the approved Range Ready composition. The header now uses a larger sage date panel, angled divider, chocolate title, concise group summary and forest disclosure control. Its single accordion button now uses valid phrasing-content wrappers and retains its existing expanded/control state. Group details render in order: a common sourced description when present; balanced organizer/contact and common-fact columns calculated from the full canonical mode group; common applicable sanctioners/rules once; and a compact Date / Host venue-location / Actions schedule. Each native Details button opens its adjacent full-width occurrence panel with local differences, contacts/registration, and available map/Directions actions. Identical rule URLs are shown once with distinct labels based on supplied names, association sources, or URL descriptors. Association and Venue organizer links use canonical IDs. Six focused Node test files passed; the three affected JSX files and two utility/test modules parsed; CSS parsing and `git diff --check` passed. No build, browser run, data/query/schema change, or canonical-data change. Browser review remains outstanding for visual fidelity, mobile wrapping, Details states/actions, and filtered map synchronization. A View venue action is only shown when the canonical Venue organizer relationship exists; Association organizers are not treated as Venues. #53/#54 remain open pending that review.

The local implementation/test evidence above is the progress update body. Remaining browser checks are the exact items in each row. The inspected local artifact provides explicit #53 identity evidence for this NFAA series; do not generalize it to uninspected series.

Latest grouped accordion visual correction for #53/#54 (local NewLayout, pending GitHub):

> <!-- asfinder-grouped-accordion-reference-match-2026-11-20 -->
> Refined the existing grouped Events/Destination accordion to match the supplied Range Ready reference. The grouped header now has a taller sage date panel with an angled divider, chocolate display title, concise group/location summary, and forest disclosure control; single-occurrence headers are unchanged. The expanded body now uses an unboxed cream surface, balanced organizer/contact and shared-fact columns, a single sage Rules & resources band, and a compact schedule with adjacent occurrence detail panels. Detail rows use a sage surface and two columns on desktop, stacking at mobile widths. Existing canonical data, queries, V2 relationships, filtering, accordion controls, links, and map actions are unchanged. Five focused Node test files passed; Babel parsed the two changed JSX files; PostCSS parsed the stylesheet; `git diff --check` passed. No build or browser review was performed. Manual review remains for visual match at desktop/mobile, table/detail wrapping, keyboard and screen-reader control states, and occurrence-level map/list behavior. #53/#54 remain open pending those checks; no conformance claim.

Association directory runtime fix for #54 (local NewLayout, pending GitHub):

> <!-- asfinder-association-directory-useeffect-import-2026-11-20 -->
> Follow-up to the reported `useEffect is not defined` runtime error: changed both effects to call `React.useEffect` through the component's existing React namespace import, removing reliance on the named hook binding. The source already contained the named import when the error was reported, so the runtime cause could not be confirmed from source alone; this targets the unresolved binding failure without changing effect behavior. Babel JSX parsing and `git diff --check` pass. Browser retest is still needed to verify directory rendering and canonical-ID expansion/focus; no build was run.

For #55, the saved issue snapshot body is fully supported by source inspection and focused tests. If the live issue remains open and its acceptance criteria are unchanged, completion comment draft:

> <!-- asfinder-public-mvp-55-complete-v1 -->
> Completed on NewLayout: Events mode includes false or missing destination values; Destination mode includes only true; expiration uses `endDate` or falls back to `date`; expired shoots are filtered before grouping so a group remains when another member is current; missing/invalid dates are handled safely. Focused date/mode tests and the mixed-expiration-group assertion passed. No database, schema, query, scraper, or canonical-data changes. No build was run. This verifies issue #55’s saved criteria only; it does not claim production deployment or overall WCAG conformance.

Then close #55 and mark its existing Project #4 item Done only after confirming the live issue is still open with these criteria and that the existing project item is present. Otherwise leave status unchanged and report the discrepancy. The GitHub write is pending; no comment, closure, or Project change is claimed here.

GitHub updates remain queued because this executor cannot post. Do not repost known comments. This batch’s source/test evidence is ready to append under #53, #54, and #66 after checking current comments. #53’s inspected NFAA identities are explicit and grouping is implemented; only occurrence-level browser behavior remains. #52 search/invalid-marker and #54 content/fallback/action checks remain browser gaps; #66 needs cross-card status-presentation review. Keep #51 representative-data/deferred-rendering limits and #63/#64 scoped accessibility checks visible; the comprehensive #63 audit in Finalized is not a blanket Public-MVP blocker. #57 optional cleanup and remaining #59/#60 polish/accessibility checks remain later cleanup, not exhaustive prerequisites. The DataScraper contract-review draft above requires duplicate checking before issue creation.

## #64 — PWA verification

Posted progress comment: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/64#issuecomment-7041980536

Functional PASS evidence retained from user reports:
- Manifest/icons and service-worker registration/scope; installation-polish warnings remain documented.
- Online navigation, automatic directory preparation, core-directory offline access and reloads, and Venue offline rendering.
- Controlled test-update install failed on the intentionally withheld Venue page-data; the previous worker stayed active and all four core routes still rendered offline.
- After restoring the revision-matched resource, the update activated, readiness completed on desktop/mobile reports, and the user confirmed a visible Association content change after reconnecting.
- Browser storage may be evicted; the app reports that resources are checked again.

Source inspection finds a `role=status` polite live region and a native retry button. Manual keyboard/screen-reader, focus/contrast, zoom/reflow, and text-spacing checks for the offline/install UI are not recorded. Exact browser/device coverage beyond user-reported desktop and mobile is not established. Cross-reference #63 for the comprehensive Finalized-project audit, without claiming it completed these #64 checks. Keep #64 open.

## #58 — V2 integration

Posted progress comment: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/58#issuecomment-7041981211

Posted fixture verification follow-up: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/58#issuecomment-7042862918

Completion comment posted: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/58#issuecomment-7043401533. User-reported script output confirms #58 is closed as completed. The first Project #4 update failed because a numeric-looking Done option ID was coerced to an integer; the corrected script preserved it as a string.

User-reported retry output confirms #58’s existing Project #4 item is Done. The completion marker and closed state were detected, so no duplicate comment or close request was made.

Previously reported successful production-mode build explicitly targeting development / ASFinder-Dev. Saved generated data reports 386 Venues, 58 Shoots, 5 Associations, and 8 ShootGroups. Read-only aggregate inspection:
- 54 Venue-organized and 4 Association-organized Shoots; no both/neither organizer cases.
- 58/58 eventLocation and ISO start/end-date values.
- Of 54 event/organizer locations comparable, 18 match and 36 differ.
- All 58 Shoots have one resolved canonical sanctioning ID; zero multiple-ID or unresolved examples in this dataset.
- 16 URL-string rulebook entries and zero object-form entries.
- Previously reported 28 focused tests passed; tests cover timezone stability, inclusive end dates, object-form rulebooks, multiple sanctioners, unresolved references, and organizer/sanctioner separation.
- User-reported #61 list-without-map check passed.

V2 fixture GraphQL verification passed through the existing source-node mapper, schema, GraphQL relationships, and query paths. The saved snapshot captured #58 as OPEN with 2 comments before finalization; the later user-reported live check confirmed its body and criteria, then the script confirmed it was closed and its existing Project #4 item was Done. Combined with the retained development-target build, aggregate checks, and focused tests, every #58 criterion is supported; absent representative canonical database rows are covered by the approved fixture and are not a blocker. The retained development-build output reported optional MongoDB driver modules unresolved, the Spotlight query not executing with zero claimed Venues, and a non-square manifest icon; Gatsby completed successfully. These are warnings, not demonstrated V2 failures. The fixture run had no saved log, and its pasted output showed only final success lines, so fixture-specific warnings remain unknown.

Fixture records are synthetic and no canonical records were changed. Gatsby returned two linked Associations plus one `null` link for the unknown ID, and the shared frontend helper preserves it as unresolved. The fixture script’s final success line confirms its assertions and Gatsby build completed; a full fixture warning log was not saved.

## #51 — Venue Spotlight route/query

### Venue directory card implementation — posted

<!-- asfinder-pending-update: issue-51-venue-directory-cards-2026-12-08 -->

Local progress on `NewLayout`: `src/components/list/VenueList.js` now renders always-visible Venue cards with supplied Venue/type, organization address and Map/Directions, range type, permanent amenities, membership/access, safe public contact links, related Event/Destination links, one claim badge, Suggest an update for unclaimed Venues, and the existing Spotlight route only for claimed Venues. The unsupported “Club / Venue rules — Not provided” placeholder was removed. Current Venue GraphQL has no dedicated rules URL field; Association `rulesUrl` is separate and was not mapped to Venue.

`src/components/list/VenueDirectory.js` and scoped CSS now use the Events mobile filter collapse while preserving URL-derived type selection, selected values, clear behavior, and map result synchronization. Filters and cards share the map’s 1080px desktop width. Added `rangeType` to `src/pages/venues.js`; Gatsby already sources and types it.

Checks: Babel parsed the changed JSX; four focused Node test files passed (directory navigation/Spotlight helper, event directory filters, map links, safe external URLs); `git diff --check` passed. No Gatsby/npm commands or browser verification were run. Owner review remains needed at desktop, mobile, and 320px for alignment, filter state, card content, keyboard/focus, overflow, and fixed-navigation clearance. No database, commit, merge, or deployment changes.

The GitHub connector returned an internal error, but a follow-up read confirmed the comment was created: https://github.com/kfn8dkodemonkey/app.archeryshootfinder/issues/51#issuecomment-7532488781. Do not repost this update. Issue #51 remains open for the existing representative-current-records criterion and the owner’s requested rendered review.

### Venue card information enrichment and unsupported membership URL removal — posted

<!-- asfinder-pending-update: issue-51-venue-card-data-contract-2026-12-08 -->

Local update on `NewLayout`: removed unsupported Venue `contact.membershipUrl` from `VENUE_PROJECTION`, Gatsby’s shared `Contact` type, the Venues/Events/Spotlight GraphQL queries, and Venue, grouped-event Venue-information, and Spotlight rendering. `Contact` is used by linked Venue records; Association membership remains a separate `AssociationsJson.membership` field and was preserved. No Venue model field or alternate URL was added.

Venue page sourcing now requests existing `tagline`, `bio`, `hours`, `services`, `bowTypes`, `targetType`, `maxDistIndoor`, `maxDistOutdoor`, `laneCapIndoor`, and `laneCapOutdoor` fields. Always-visible cards conditionally display populated values. Existing definitions provide String arrays and raw String values; max-distance and lane-capacity units are not defined, and Venue hours have no timezone/format metadata, so values are shown as supplied without conversion or unit claims. Database population was not inspected.

Validation: eight focused Node test files passed; Babel parsed five changed JSX files; PostCSS and GraphQL parsers accepted the changed CSS, queries, and Gatsby type SDL; static assertions confirmed Venue `membershipUrl` is absent and Association `membership` remains; `git diff --check` passed. No Gatsby/npm command, database access, or browser review was performed. Owner browser review remains pending for desktop, mobile, and 320px. Do not close #51; its representative-current-records requirement remains outstanding.

Posted to #51: https://github.com/kfn8dkodemonkey/app.archeryshootfinder/issues/51#issuecomment-7533194728. Do not repost this marker. #51 remains open.

### Venue card empty-value presentation — posted

<!-- asfinder-pending-update: issue-51-venue-card-empty-values-2026-12-08 -->

Updated the card rendering rule per the owner’s latest instruction: every supported listed field and section remains visible; missing values display `Not provided`. Numeric `0` and boolean `false` are preserved as meaningful values (`isMembership: false` remains “No membership required”). Hours entries show explicit missing day/open/close portions as `Not provided`. Venue `contact.membershipUrl` remains absent.

Checks: four focused Node test files passed, Babel parsed `VenueList.js`, static source assertions checked supported field labels and false/zero handling, and `git diff --check` passed. No build, database access, or browser review was run. Owner browser review remains pending.

Posted to #51: https://github.com/kfn8dkodemonkey/app.archeryshootfinder/issues/51#issuecomment-7533754200. Do not repost this marker; issue remains open.

### Venue card section reorganization — posted

<!-- asfinder-pending-update: issue-51-venue-card-section-order-2026-12-08 -->

Reorganized only the Venue card content on `NewLayout`: Header; full-width About; two-column Plan your visit; full-width Shooting facilities; two-column Indoor/Outdoor; two-column Amenities & services; and Shoots & actions. Spotlight now appears in the bottom actions area and remains gated by the existing `isClaimed`-derived helper. Claim Venue and Event/Destination links are preserved. Removed the old Venue-card three-column content grid and vertical borders; the new section borders are horizontal. Filters and card width rules are unchanged.

Checks: four focused Node test files passed; Babel parsed VenueList JSX; PostCSS parsed `global.css`; static source assertions checked section order and Spotlight gating; `git diff --check` passed. No Gatsby/npm command or browser verification was run. Local desktop/mobile/320px review remains pending.

Posted to #51: https://github.com/kfn8dkodemonkey/app.archeryshootfinder/issues/51#issuecomment-7533969315. Do not repost this marker; issue remains open pending rendered review.

Posted progress comment: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/51#issuecomment-7041981942

Posted fixture verification follow-up: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/51#issuecomment-7042863557

Current-records blocker update posted: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/51#issuecomment-7043482495. User-reported output confirms #51 remains OPEN.

Targeted source trace:
- `gatsby-node.js` creates deferred `/venues/{venueId}` pages only for claimed Venues and passes `id`/ `venueId` in context.
- The saved development build artifact has 386 Venues, zero claimed, and no Spotlight route artifacts.
- `src/templates/spotlight.js` is the component passed to `createPage` and exports the page query. The build warning that this query is not run is not evidence of failure on an actual route when the current data creates no route.

Claimed-Venue Spotlight fixture check passed and generated `/venues/fixture-claimed-range/` HTML and page-data; the Spotlight query returned the synthetic Venue. In that copy only, `defer: true` was changed to static generation, so this does not verify the production deferred route. The saved snapshot captured #51 as OPEN with 2 comments before its blocker update. Its P0 criteria require representative current MongoDB records. The saved development aggregate had 386 Venues but zero claimed Venues and no database-backed Spotlight routes; synthetic fixture coverage does not satisfy that current-record criterion. Missing/invalid optional data has source-level guards but no representative malformed-record runtime test. The user-reported #62 Venue/details pass is retained as manual evidence, and #58 verified event-location separation in aggregate and fixture data. Remaining for #51: verify a claimed Venue and missing/invalid optional Venue fields using authorized read-only development data, and verify the actual deferred Spotlight route if needed to establish that visitors can open it. No database access was performed. The fixture build log was not saved; warnings are unknown. Keep #51 open.

The read-only issue snapshot is saved at `docs/pending-github-updates/github-issues-58-51.snapshot.json`; it predates finalization and the #51 blocker comment. User-reported live results confirm #58’s completion comment, closed state, and existing Project #4 Done status. The #51 blocker update is posted at https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/51#issuecomment-7043482495; #51 remains open pending representative current-record verification. No additional issue or Project mutations are pending.

## #23 — Critical bugs / runtime risks

Posted progress comment: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/23#issuecomment-7041982663

Targeted source review:
- `Profile.js` still defines an unused timeout handler that logs form data and reports success. The form has no `onSubmit`; the “Save Venue Details” `type=button` has no handler and is inert. If management is in scope, persistence needs a separately approved authenticated server-side API with authorization and validation. If not, propose an accurate unavailable state and remove the false-save affordance without deleting underlying code.
- Pricing/dashboard inconsistency is tracked more specifically in #46.
- Venue.hours source mismatch is resolved in current source: Mongoose model defines an array and Gatsby accepts an array or wraps a legacy object. MongoDB records were not inspected, so no DataScraper defect is confirmed.
- Targeted source reconfirmation: `src/components/Profile.js` still renders an inert `Save Venue Details` button; `src/components/AdminDash.js` states management/analytics are unavailable. No change made because management scope is undecided.

## #46 — Pricing and subscription scope

Posted progress comment: https://github.com/Kaffeianted-Kodemonkey/app.archeryshootfinder/issues/46#issuecomment-7041983297

Proposal only; no feature deferral or implementation decision:
- Pricing still advertises analytics/ROI, verification, plan-based reach/limits, subscription pausing, and monthly/yearly purchase controls. The dashboard says Venue management and analytics are unavailable; login copy says accounts are coming.
- If Public MVP excludes these capabilities, consider reversible UI-only copy/status changes and gating unsupported purchase prompts while preserving underlying code.
- If they are launch scope, complete the corresponding management, analytics, plan enforcement, and subscription flows before advertising/selling them.
- Targeted source reconfirmation: `src/pages/pricing.js` still renders monthly/yearly Snipcart purchase buttons and tier claims for verification/analytics; `src/pages/login.js` says Venue accounts are coming. No account or payment behavior was disabled; scope remains a product decision.

No changes to issue status, Project fields, application code, data, authentication, or network settings were made.

## Latest Range Ready accordion correction — #53 / #54 (local NewLayout; GitHub posting pending)

> <!-- asfinder-range-ready-accordion-reference-spec-2026-11-20 -->
> Implemented the next approved Range Ready correction for Events and Destination, including single occurrences. Added a concrete reference specification at `docs/range-ready-event-accordion-spec.md`. The expanded content now always keeps About the event, equal Organizer & contact / Shared shoot information columns, Rules & resources, and Dates & locations in the reference order. Missing values display plain-text `TBD`; differing or partially missing occurrence values display `Varies by shoot—see Details` and are shown in their own expanded occurrence row. The event Type remains `TBD` because the current Gatsby query does not expose a Type field; no schema/query or data contract was changed. Schedule rows now omit full addresses and organizer text, which remain in the expanded row. The original logo and canonical relationships/actions are unchanged. Focused grouped-display, resources, group/date tests passed (4 files); Babel JSX and PostCSS parsing passed; changed-file whitespace and `git diff --check` passed. Contrast calculations for the sampled header, date tile, body, resource link, and forest control pairings were 10.04:1, 6.16:1, 13.86:1, 7.68:1, and 9.48:1. No build or browser rendering test was run. Visual approval remains pending a new screenshot review; keyboard/screen-reader and mobile runtime behavior remain untested. Keep #53/#54 open.

## Range Ready detail correction — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-range-ready-event-details-review-2026-11-20-v2 -->

The previous accordion body presentation is superseded by the latest review corrections. Updated the actual shared `GroupedShootAccordionDetails` rendering used by Events and Destination, including single and grouped shoots. Changes include:
- Reduced the accordion title to 1.75–2rem responsive sizing, section headings to about 1.5rem, and body/control text to about 1rem; updated the existing design spec with concrete sizes and layout/content rules.
- Replaced shared-value wording with `See shoot details.` and removed visible Series owner/Organizer prefixes, the occurrence-organizer variation line, the schedule instruction, and the View venue action. Canonical linked organization names and relationship context remain available; organizer links still use canonical IDs.
- Rules & resources now presents safe, distinct, applicable official-rule links with sourced sanctioning acronyms in visible text and accessible names. Existing safe sanctioner official-website links are retained when sourced. Known associations without a safe rules URL get an explicit unavailable message instead of redundant `TBD`; `TBD` remains for other planned missing values.
- Occurrence Details no longer repeats title/date and now uses balanced Location and Contact columns. The location name links to its canonical Venue only when the resolved location explicitly comes from the organizing Venue. Membership wording is shown only for supplied values. Registration is a button-styled link only for a safe supplied registration URL. The existing map-selection callback remains the sole map action; Directions and Venue website links were removed from this panel. Additional occurrence-specific facts and resources follow a divider without repeating shared facts/rules.
- Updated `docs/range-ready-event-accordion-spec.md` and the Public-MVP checkpoint. No schema/query, canonical-data, filter, grouping, map, V2, or offline behavior changes.

Actual checks: grouped display/resource, group, and date focused tests passed (4/4 files); Babel JSX parsing, PostCSS CSS parsing, changed-file trailing-whitespace check, and `git diff --check` passed. Calculated changed text pairings: 11.82:1 body/detail, 12.24:1 section heading/detail, 8.29:1 link/detail, 9.48:1 white/forest action, and 6.16:1 date/green. A source search found none of the superseded visible phrases. No Gatsby build or browser screenshot was run; visual approval, keyboard/screen-reader row-action behavior, narrow reflow, zoom, text spacing, and live map selection remain unverified. Keep #53/#54 open pending the short visual/interaction review; this is not a WCAG conformance claim.

## Host and event-location terminology clarification — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-host-event-location-terminology-2026-11-20 -->

Inspection confirmed two presentation labels could conflate roles: the overview heading said “Organizer & contact” and the schedule column said “Host venue / location.” The first is now “Host & contact,” with the linked host still derived only from the existing canonical `venueId` XOR `associationId` relationship. The schedule heading/caption now say “Event location” and refer to the physical shooting site. The group-owner Association remains separately presented as “Series association” with its relationship name available to assistive technology; sanctioners remain in Rules & resources. The event-location fallback is still display-only and retains its established exact label `Organizer location — event site not confirmed.` This presentation-only check did not establish a record-level organizer discrepancy; no record was edited or reclassified and no DataScraper issue is drafted.

Focused verification: Babel parsed the changed accordion JSX, PostCSS parsed the changed stylesheet, source search found no obsolete schedule/host-location label, and `git diff --check` passed. Browser rendering and screen-reader review remain open with the existing #53/#54 review; no build was run. Keep both issues open pending that review.

## Host terminology follow-up — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-host-terminology-followup-2026-11-20 -->

The same targeted accordion review found and corrected the remaining role/location wording: the shared overview heading is now “Host & contact”; organizer links still come from exactly one existing canonical `venueId` or `associationId`, and their accessible names say “Shoot host” / “Series occurrence host.” The series-owner Association is visibly distinguished as “Series association” and retains its separate accessible relationship name; sanctioning remains a separate resource relationship. The schedule’s physical-site column/caption now say “Event location,” with its CSS classes renamed accordingly. Following this terminology clarification, the shared location-provenance label now reads `Host location — event site not confirmed.` The resolver still uses only the canonical organizer relationship for this display-only fallback; its selection and data behavior are unchanged. Association-organized Shoots are not reclassified as Venues. This was a presentation/source trace only; no specific record-level mismatch was established and no DataScraper issue or data change was made.

Actual checks: the focused `shootLocation` test suite passed; Babel parsed both changed JSX components, PostCSS parsed `global.css`, changed-file whitespace and `git diff --check` passed, and a source search found no previous “Organizer & contact” or “Host venue / location” UI label. No canonical relationship selection changed. No build/browser or record inspection was performed; visual and screen-reader confirmation remains part of the existing #53/#54 review. Keep both issues open.

## Explicit-group schedule and single-Shoot presentation — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-range-ready-group-schedule-2026-11-20 -->

Implemented a coordinated Events/Destination update in the shared accordion detail component. Only explicit canonical ShootGroup IDs share an outer accordion and schedule; title similarity remains insufficient. Ungrouped Shoots, including single-location multi-day Shoots, render one outer card with direct details and their complete date range, without a nested schedule. The available Gatsby Events query exposes no daily-session schedule field, and no daily sessions were inferred. Group schedules are chronological and initially show up to five currently matching Shoots. The accessible Show all / Show fewer control affects rendered rows only; the status separates shown/matching results from total canonical group membership. Filtered occurrence callbacks were left unchanged, so map markers continue to use all matching Shoots, including hidden schedule rows. Common facts use full canonical group membership; occurrence host/location/contact/registration/membership/exceptions remain in each occurrence detail row. Organizer, event location, group ownership, sanctioning, and ShootGroup meaning were not changed.

Refreshed the existing scoped sage/forest colors to `#dbe5cc`, `#bed0a0`, `#e5ecd8`, `#dfe9d0`, `#eef2e4`, `#e9efdc`, and forest `#2d6140` (`#1b4a30` border); the original logo and cream/chocolate/gold palette remain unchanged. Removed schedule-table overflow clipping so row-control focus outlines are not clipped by that rule.

Actual checks: `node --test src/utils/shootGroups.test.mjs src/utils/groupedShootDisplay.test.mjs src/utils/groupedShootResources.test.mjs src/utils/shootDates.test.mjs` passed (4 test files); Babel JSX parsing and PostCSS parsing passed; `git diff --check` and trailing-whitespace checks passed. Calculated contrast pairings were 11.38:1 for chocolate/header, 7.50:1 for date/tile, 7.13:1 for white/forest action, 8.55:1 for link/detail, and 11.87:1 for badge text/sage. No Gatsby build, database access, or browser tool was used. Rendered visual comparison, keyboard/screen-reader disclosure behavior, focus after collapse, mobile reflow/zoom/text-spacing, and map synchronization while rows are hidden remain untested. No WCAG conformance claim. Keep #53/#54 open pending the combined review.

Follow-up presentation correction: removed the visible group-owner prefix “Series association:” (and equivalent visible owner-type prefixes) from the Events/Destination overview. The sourced Association name remains linked by canonical ID, and the link retains its accessible relationship name. No data or relationships changed. JSX parse and focused visual-source checks passed; browser review remains pending.

## Shoot detail Location and map action — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-shoot-location-map-action-2026-11-20 -->

Moved the existing canonical host link into the first line of the Location column, above the address, and removed its duplicate Host line below the address. When a distinct physical event-site name is supplied, it remains separately labeled “Event site”; the address and existing location-provenance message are unchanged. Styled the existing map-selection button as a forest action labeled “Map | Directions.” It still invokes the same `onSelectShoot(shoot)` callback and does not create an external Directions link. The accessible name includes the visible label and Shoot title.

Actual checks: Babel JSX parsing, PostCSS parsing, `git diff --check`, and changed-file trailing-whitespace checks passed. Source inspection confirms one Host label, the existing selection handler, and no Directions URL. The existing white-on-forest pairing is 7.13:1. No build or browser check was run; keyboard activation, focus display, and map scroll/pin behavior remain for the combined manual review.

## Single-canonical-Shoot body simplification — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-single-canonical-shoot-body-2026-11-20 -->

Listings whose complete canonical group contains exactly one Shoot now omit the schedule row and nested Details disclosure. Their existing two-column detail panel is rendered directly in the main accordion body: Location contains the canonical Host link, distinct physical event-site name when supplied, address/provenance, supplied membership information, and the unchanged map-selection button; Contact contains supplied phone/email and safe registration, with shared shoot facts alongside it. The redundant Host/contact overview is omitted for this case so those values appear once. A distinct series/destination owner remains accessible by canonical link; when the owner Association ID equals the canonical Shoot organizer Association ID, the owner name is not duplicated. No Association address is used to infer organizer identity.

Presentation uses complete canonical group count: one canonical Shoot is direct; a multi-Shoot group narrowed to one match remains grouped. Events/Destination mode separation, group identity, rules/resources, map callbacks, and prepared data remain unchanged.

Actual checks: the focused `shootGroups`, `groupedShootDisplay`, `groupedShootResources`, and `shootDates` test files passed, including a new test for canonical-one versus filtered-one distinction. Babel JSX and PostCSS parsing, `git diff --check`, and trailing-whitespace checks passed. No build/browser test or database access was performed; rendered and keyboard/screen-reader review remains pending. Keep #53/#54 open.

## Host-label and Shoot Information placement — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-shoot-information-row-2026-11-20 -->

Removed the visible `Host:` prefix while retaining the canonical linked host name. For a canonical-single Shoot, moved shared facts out of the Contact column into a full-width `Shoot Information` section below the Location/Contact columns, separated by a horizontal gold rule. For multi-Shoot groups, shared facts also now occupy their own full-width section after the Host/contact summary and before Rules & resources/schedule. Shared-versus-individual handling and facts/links are unchanged; group-owner links remain separately sourced and are not duplicated when the canonical Association ID matches the Shoot host. Location/contact values, Map | Directions action and callback, and Events/Destination presentation logic remain unchanged.

Updated the accordion design specification and Public-MVP checkpoint. Monday starting point recorded: review one canonical-single Shoot and one grouped series at desktop/mobile, verify host link, map action, and Shoot Information placement, fix only review findings, then continue matching Venue/Association presentation; reuse prior evidence without repeating the broad audit.

Actual checks: Babel JSX parsing, PostCSS parsing, `git diff --check`, and changed-file trailing-whitespace checks passed. This markup-only change has no directly affected utility test; no test suite, build, database, or browser was run. Visual and keyboard/screen-reader confirmation remains pending. Keep #53/#54 open.

## Grouped Events/Destination overview hierarchy — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-grouped-shoot-overview-hierarchy-2026-11-21 -->

Changed only the shared Events/Destination accordion presentation. Multi-Shoot Series/League bodies now order balanced About and Shoot Information columns first, then full-width Rules & resources, then the compact Shoot Details schedule. Removed the grouped Host & Contact overview entirely. Canonical series affiliation and its safe official website remain distinctly labeled under Rules & resources; sanctioning/rulebook links remain separate, so neither relationship implies that an Association hosts every Shoot. Individual expanded rows retain canonical host, event location, contact, registration, supplied membership, map callback, and occurrence-specific facts.

Shared Shoot Information uses the complete canonical group and the existing shared-value/TBD/See shoot details rules. It includes sourced format, classes, skill, equipment, fees, amenities, and a membership summary only where every organizer is a Venue with a supplied, shared `isMembership` value. Association addresses and Association membership metadata are not interpreted as a Shoot membership requirement or host. Single-Shoot direct details and filtered-to-one multi-Shoot grouped behavior remain unchanged. Events/Destination classification, filters, chronological sorting, schedule disclosure, map synchronization, schema/query, data, and logo remain unchanged.

Updated `docs/range-ready-event-accordion-spec.md` and the Public-MVP checkpoint. Actual checks: the focused grouped-display, grouped-resource, group, and date test files passed (4 files); Babel JSX and PostCSS parsing passed. No Gatsby build, database access, browser visual review, or screen-reader review was performed. Desktop/mobile layout and keyboard/focus behavior remain for the existing combined review; no WCAG conformance claim. Keep #53/#54 open.

## Read-only Shoot/Event field comparison — 2026-11-21 (local finding; GitHub posting pending)

Compared DataScraper `scripts-2/PROCESSING-CONTRACT.md` and strict V2 schemas with Gatsby projections/schema, Events/Venue/Spotlight queries, renderers, and retained build/fixture evidence. No source, schema, query, data, or GitHub issue was changed. The retained development build counts/aggregates in `docs/pending-github-updates/issue-58-completion.md` are historical `ASFinder-Dev` evidence, not the current database. The V2 fixture results are synthetic integration evidence, not populated-record evidence.

Confirmed alignment: canonical Shoot `venueId` XOR `associationId`, date/endDate, independent `eventLocation`, `isDestination`/`isVerified`/`isLeague`, group identity/owner, and `sanctioningAssociationIds` are represented through Gatsby and the Events query. Existing date, organizer, event-location, and canonical sanctioning behavior is displayed. Historical build evidence reported 58/58 ISO date pairs and event locations, 54 Venue-organized plus 4 Association-organized Shoots, and all 58 sanctioning references resolved. These are historical counts only.

Confirmed compatibility gaps for separate review (no fixes authorized here):
- DataScraper V2 Shoot `eventType` and `durationDays` are in the strict contract but absent from Gatsby's Mongo projection and GraphQL type; neither reaches the Events query/UI. The visible `Type` fact currently maps to an empty value. Do not equate event classification with archery discipline/type without an agreed display meaning.
- V2 `ShootGroup.description` is projected and typed, but omitted from the Events query; the About display reads legacy `Shoot.description`, which is absent from strict V2 Shoot. About can therefore lack the prepared group description.
- V2 Association `rulesUrl` is not in Gatsby's association projection/type/query. Gatsby instead consumes legacy `ruleBooks`, which the DataScraper contract explicitly excludes from V2. Saved dev evidence had URL-string ruleBooks only; the fixture exercised both legacy rulebook shapes, but does not verify V2 `rulesUrl` integration.
- Association physical `location` is only a legacy Gatsby read field, not in the strict V2 Association schema; the Association-organizer location fallback is therefore not guaranteed by V2.
- Gatsby currently sources/renders several legacy Shoot fields outside strict V2 (`description`, format/class, skill, bow types, entry fee, registration URL, amenities; plus projected `startTime`/`endTime`, terrain, pricing, currency, prizes, guidelines, and `rulesReg`). The latter fields are not selected by the Events query. Their population in current prepared records is unknown.
- The UI reads Venue `isMembership` and `contact.membershipUrl` as an event membership requirement, but neither is in strict Venue V2; Association `membership` is Association-level and must not be treated as a Shoot requirement. Venue amenities are V2 facility facts and are separately queried/displayed as facility amenities, not Shoot amenities.
- **Correction, 2026-12-08:** DataScraper confirmed Venue `contact.membershipUrl` is not part of authoritative V2. It has now been removed from the Venue projection, shared Gatsby `Contact` type, Venue/Events/Spotlight GraphQL queries, and Venue/event/Spotlight rendering. Association `membership` remains. The existing Venue `isMembership` display is unchanged; no replacement URL was added.
- Strict Shoot V2 has no timezone, cancellation-state field, Shoot-level contact, registration deadline, event amenities, or event restrictions. It does retain the separate `isVerified`, `isDestination`, and `isLeague` flags. The processing contract requires cancellation state to be inspected from linked event details, but it is not persisted in the current strict Shoot schema. Whether these fields are available from sources/populated in legacy records is unknown.

Recommended disposition: keep frontend display/query work and DataScraper contract/data review separate. First agree which source-confirmed optional fields are MVP requirements; then review each proposed contract addition explicitly. Do not compensate in Gatsby with inferred values or normalization. This note is a pending-queue record, not an issue closure or a claim that any missing field is populated.

## V2 rulesUrl, ShootGroup description, and membership wording — 2026-11-21 (local NewLayout; GitHub posting pending)

<!-- asfinder-v2-rules-group-description-2026-11-21 -->

Implemented the approved narrow Gatsby alignment. Association `rulesUrl` now passes through the Mongo projection and explicit GraphQL type and is selected by the Events, Association Directory, and Venue Spotlight queries. The shared safe-link normalizer prefers a valid HTTPS V2 `rulesUrl`, labels it with the supplied Association acronym/name and “official rules,” and suppresses legacy `ruleBooks` whenever `rulesUrl` is present. Legacy string/object rulebooks remain as fallback only when the field is absent; no links were followed or discovered. Events Rules & resources, Association records, and Spotlight sanctioning links use the same rule selection.

Events now query the linked ShootGroup description. Explicitly grouped About content uses that catalog description or `TBD`; it never promotes an individual Shoot description to the group summary. Distinct individual descriptions remain with their occurrence details. Single ungrouped Shoot About content continues to use its own Shoot description. Venue and Association membership text is labeled as organization membership information, not as a Shoot entry requirement; no event requirement is inferred.

The preexisting field comparison note is historical; this batch resolves its V2 `rulesUrl` projection/type/query gap and its `ShootGroup.description` Events-query/display gap. No DataScraper schema, MongoDB record, or data contract was changed. Existing legacy display for format, classes, skill, equipment, fees, registration, and event amenities remains intact.

Contract questions retained for a separate DataScraper review: existing legacy compatibility fields (`shootFormat`, `shootClass`, `skillLevel`, `bowTypes`, `entryFee`, `registrationUrl`, `amenities`, and Venue `isMembership`/`contact.membershipUrl`) are not all represented in strict V2. Legacy projected-but-unqueried fields include `startTime`, `endTime`, `terrain`, `pricing`, `currency`, `prizes`, `guidelines`, and `rulesReg`. Potential future fields—not approved or added—include source-confirmed Shoot times/timezone, persisted cancellation status, Shoot-level contact/membership requirement, registration deadline, structured event amenities/restrictions, and any detailed fee model. Resolve source availability and product usefulness before proposing contract changes. `eventType` and `durationDays` were intentionally not changed.

Actual checks: `node --test` passed the focused rulebook, grouped-description, and Gatsby field-plumbing test files (3 files). Babel parsed all seven affected Gatsby/JSX files and `git diff --check` passed. No Gatsby build was run; generated GraphQL schema/query compilation and rendered Event/Association/Spotlight behavior remain pending local build/browser review. GitHub progress posting remains pending; do not reopen or close #58 based on this local note alone.
## Link purpose alignment — #50 / #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-link-purpose-alignment-2026-11-21 -->

Updated Events/Destination and public directory links to distinguish directory records, organization homepages, Spotlight, registration, and official rules. A Shoot’s canonical Venue/Association host name still links to its directory record using the existing canonical-ID query/hash pattern, so directory auto-expansion, scrolling, and focus remain available. Explicit group-owner Association affiliation is now shown separately in the grouped overview and links to its Association card; it is not presented as the individual Shoot host. Rules & resources retains applicable supplied official rules and event-specific resources, while general organization homepages and duplicate directory/Spotlight links were removed from that area. Registration remains a direct action.

Venue and Association directory cards now label safe supplied organization URLs “Official website.” Claimed Venues with a canonical ID have a separate “View Spotlight” link. Source inspection of `gatsby-node.js` confirms Venue Spotlight pages are created only for claimed Venues and use `/venues/{venueId}`; no Association Spotlight page is created. No route is inferred from a website URL. The existing Spotlight template and its official-site/rules behavior are unchanged.

Focused checks: `node --test src/utils/safeExternalUrl.test.mjs src/utils/directoryNavigation.test.mjs` passed (safe HTTP(S) links, canonical directory IDs, and claimed-Venue Spotlight gating). Babel parsed the changed Venue/Association/Event JSX and page-query files plus unchanged Spotlight template; `git diff --check` passed. No build, browser review, database access, external URL retrieval, schema change, or data change. Browser verification remains for canonical auto-open/scroll/focus, link destinations and names, mobile wrapping, and unchanged registration/rules actions. No WCAG conformance or rendered approval is claimed. Future Admin-MVP preferred-link controls remain a planning note only. Check for duplicate issue comments before posting; do not close related issues on this evidence alone.
## Shoot details and general Venue information — #53 / #54 / #51 (local NewLayout; GitHub posting pending)

<!-- asfinder-shoot-and-venue-information-2026-11-21 -->

Aligned the Events/Destination detail panels so the entry fee is shown prominently with its Shoot title/date, supplied legacy fee text, and existing structured `pricing` tiers/rates. Missing fee text and rates display “Not provided,” never “Free.” Existing Gatsby fields `pricing`, `currency`, `startTime`, and `endTime` are selected by the Events query; these are sourced fields, not schema additions. Group summary continues to show only genuinely common Shoot facts, while fees remain per occurrence.

Separated general Venue information from event details. For a Venue-organized Shoot, the panel displays the canonical host, actual resolved event location/map action, and distinct Venue base address/directions, Venue contact, permanent Venue amenities, and Venue membership information. Venue membership is not labeled as a Shoot entry requirement. Event amenities remain separate. The Venue Spotlight and Venue directory use “Not provided” for missing bio/rules text; the “Series affiliation:” label remains confined to grouped event presentation and is absent from the Venue/Spotlight rendering path. No “To be announced” fallback was added.

Source gaps: the current Shoot model/GraphQL contract has no event-specific contact or Shoot entry-requirement field. The frontend does not substitute Venue membership/contact for those facts. Gatsby currently exposes no approved Shoot type field; the visible Type value is “Not provided,” and `eventType` was not reinterpreted. No timezone field exists for Shoot times, so sourced time strings are displayed as given. No DataScraper, schema, record, or database change was made.

Focused checks: six Node test files passed (shoot pricing, map URL construction, date-only formatting, location resolution, grouped display, and rulebook display). Babel parsed the changed JSX/query files; PostCSS parsed the stylesheet; `git diff --check` passed. No build, database access, external content retrieval, or browser rendering check was performed. Local browser review remains for a single and grouped Shoot at desktop/mobile widths, fee/rates and missing-value presentation, actual versus Venue location, general contact/amenity distinction, registration/map/directions actions, heading structure, focus, and wrapping. Confirm that Venue directory and Spotlight never show “Series affiliation:”. Keep issues open until their remaining criteria are actually verified; no WCAG conformance is claimed.

## General Information placement correction — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-general-information-placement-2026-11-21 -->

Correction to the prior implementation note: shared information is now rendered in the existing page-level General Information overview outside the Shoot Details table. A fee appears there only when supplied identically for every canonical Shoot; a missing or differing fee stays with each occurrence, and the fee heading does not repeat the Shoot title/date. When every canonical Shoot has the same Venue organizer, general Venue contact, Venue membership information, permanent amenities, and a meaningfully distinct Venue address appear once in that overview. For groups with different Venue organizers, those facts remain attached to their respective expanded Shoot rows. No Venue directions action is duplicated, “Same as event location” is removed, and there is no empty Shoot-contact block.

Each expanded Shoot row now retains Type, Format, Classes, Skill, Equipment, event amenities, and other supplied occurrence facts. Type remains “Not provided” because the existing Gatsby/Mongoose Shoot contract exposes no suitable field; `eventType` remains classification and was not repurposed. No schema/query/data changes were made. Focused check evidence: Babel JSX parse passed; five focused Node files passed (pricing, grouped display, grouped resources, location, dates); `git diff --check` passed. No Gatsby build or rendered browser/keyboard check was run; AGENTS.md prohibits Gatsby commands in this environment and browser tooling is unavailable. Keep #53/#54 open pending desktop/mobile rendered review and keyboard behavior confirmation; do not claim visual approval or WCAG conformance from static checks.

## Screenshot rendering corrections — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-screenshot-rendering-corrections-2026-11-21 -->

Supersedes the preceding placement note where it conflicts. Removed the “Series affiliation:” line from About in Events/Destination while preserving the underlying queried relationship. General Information fees now render as ordinary `Entry fee: …` text with no card/panel background, gold border, or decorative padding. Removed the entire per-Shoot Venue-information subsection. General Venue contact, membership information, permanent amenities, and a distinct Venue address appear once in the page-level General Information area only when all canonical Shoots share that canonical Venue; they are not shown as common for groups with different Venue organizers. Shoot rows retain Type, Format, Classes, Skill, Equipment, Start time, End time, event amenities, physical event location, and map action. The existing no-Type-contract caveat remains; `eventType` is not repurposed. No query, schema, or canonical data changes.

Rendered screenshot review remains pending: no browser automation is available and AGENTS.md prohibits me from running Gatsby. Static checks and focused tests are recorded in this turn; do not claim visual verification or WCAG conformance. Keep #53/#54 open pending the user’s desktop/mobile and keyboard review.

## General Information fact placement and About association — #53 / #54 (local NewLayout; GitHub posting pending)

<!-- asfinder-general-facts-about-association-2026-11-21 -->

Moved Type, Format, Classes, Skill, Equipment, Start time, End time, and Event amenities out of each expanded Shoot row into the existing page-level General Information area, summarized once against the complete canonical group. Common values appear once; missing-all values say “Not provided”; differing or partially missing values say “Varies by Shoot.” Removed the Shoot Information facts block from expanded rows. Each row retains its own physical location/address/map action, registration, and remaining occurrence-specific notes/resources. Entry fee remains ordinary text near the top of General Information when common, with per-Shoot plain text for varying fees.

Restored the canonical ShootGroup Association name/link beneath About without the visible “Series affiliation:” label; underlying source relationships are unchanged. Static checks and focused tests are recorded in the current turn. Build/browser verification remains pending; AGENTS.md prohibits this agent from running Gatsby and browser automation is unavailable. Keep #53/#54 open pending rendered review; no visual approval is claimed.
