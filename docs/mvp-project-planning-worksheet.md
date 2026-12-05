# ASFinder MVP Project Planning Worksheet

**Status:** Project scope definitions remain planning guidance; the active checkpoint table records current implementation and validation evidence. No GitHub items or project memberships were changed in this batch.

## Active MVP checkpoint status — Public-MVP

Updated 2026-11-20 from saved issue criteria and recorded user/test evidence. This is a planning status, not a release or deployment claim.

**Deployment status:** Work is on local `NewLayout`; it is not represented as production-deployed. Production merge and deployment require separate approval.

| Checkpoint | Status | Completed evidence | Remaining work/blocker | Next action |
|---|---|---|---|---|
| Scope agreed | Complete | Public-MVP is account-free discovery of shoots, Venues, Associations, and the agreed offline functionality; V2 and accessibility boundaries are documented; #58 is closed/Done. | Detailed User-Profile-MVP and Admin-MVP requirements remain undecided, but do not block Public-MVP scope. | Preserve these boundaries; scope future MVPs separately before implementing them. |
| Implementation in meaningful user-facing batches | In progress | General Information now contains the complete-group summary of Type, Format, Classes, Skill, Equipment, Start time, End time, and Event amenities, alongside the plain-text fee and only genuinely shared Venue details. Those facts were removed from expanded Shoot rows; each row retains physical location and map action. The common Association name/link is restored under About without the visible “Series affiliation:” label. | `Type` remains unavailable in the source contract and displays “Not provided.” Rendered screenshot review is pending; no visual completion claim. Values that differ or are missing only on some canonical Shoots display “Varies by Shoot.” | Review one grouped and one single Shoot in the current localhost session. |
| Focused functional and accessibility validation | In progress | Babel parsed the changed JSX; six focused Node test files passed (pricing, grouped display, grouped resources, location, dates, and canonical directory navigation); `git diff --check` passed. | Build and browser checks were not run because AGENTS.md prohibits Gatsby commands and no browser control is available here. Confirm General Information values, association link, responsive layout, and keyboard access. No WCAG conformance claim. | Use the current localhost:8000 app for the grouped/single Shoot review; send any rendered discrepancy for targeted correction. |
| MVP-specific cleanup, documentation, and issue reconciliation | In progress | Updated the accordion specification and Public-MVP checkpoint. The concise issue update is queued for #53/#54 and Spotlight context under #51. | GitHub posting is pending in the established queue. No issue was closed; visual/runtime checks remain unverified. #63 remains open for Finalized POCC/whole-app review. | Post once through the consolidated sync path after checking for an equivalent comment. |
| Completion and handoff | Blocked | No overall completion or deployment claim recorded. | Public-MVP criteria, validation gaps, #51 data verification, and known accessibility blockers remain. Production approval/deployment are separate. | Complete prior checkpoints, report blockers/deferred work, then prepare handoff; do not deploy without separate approval. |

## Current focused browser review

- In the existing localhost session, check one single Shoot and one grouped Shoot in Events/Destination at desktop and mobile widths. Confirm the Association name/link appears under About without the “Series affiliation:” prefix; General Information above the schedule contains the facts once; opening a Shoot row reveals no Shoot Information block and retains its own location/map action plus other occurrence-specific notes/resources.
- Confirm no “Same as event location,” duplicate Venue directions action, or empty Shoot contact block appears. Distinguish event location/event amenities from a genuinely distinct Venue address, general contact, Venue membership, and permanent amenities.
- Confirm grouped Rules & resources contains official rules/event-specific resources without general organization-homepage or duplicate directory/Spotlight links; registration remains direct. Verify no Venue page displays “Series affiliation:” and no “coming soon” placeholder suggests unsourced pending information.
- Confirm Venue and Association cards label supplied safe homepages “Official website”; a claimed Venue with a generated route separately shows “View Spotlight.” Confirm no Association Spotlight link is implied.
- Check link names, visible focus, keyboard activation, and responsive wrapping. Reuse prior passing evidence; do not restart the broad audit.

## Rules for every MVP

- Follow POUR, WCAG 2.2 Level AA, and all repository/project safeguards throughout implementation. Accessibility work and focused validation are continuous; fix confirmed barriers within the relevant scope.
- Verify changed functionality in each cleanup batch. Record actual automated, manual, and user-reported evidence separately, with remaining gaps. Partial checks do not establish WCAG conformance.
- Keep public Gatsby data access read-only. Authenticated writes, if approved for a later project, must use secure server-side authorization, V2 validation, explicit management rights, and audit history.
- DataScraper owns collection, normalization, validation, deduplication, classification, geocoding, imports, and canonical preparation. Do not move those responsibilities into Gatsby.
- Preserve NewLayout/main, staged and uncommitted work, development/production database isolation, and separate approval for commits, merges, production access, and deployments.

## Public-MVP

**User outcome:** Account-free discovery of accurate public archery shoots, Venues, and Associations on desktop and mobile, with the agreed core-directory offline functionality.

**Included flows:** Home search and navigation; Events and Destination modes; prepared event titles, organizers, dates, and locations; filters, sorting, grouping, list/map synchronization, event details/actions; Venue and Association directories and public details; automatic preparation and offline use of public core-directory data/assets. External maps, registration, websites, and live directions may require connectivity and must not block local directory content.

**Exclusions:** Stytch login, account creation, and user profiles belong to User-Profile-MVP. Venue administration, its dashboard, and Snipcart billing belong to Admin-MVP. Schema, scraper, and canonical-data changes are outside frontend redesign scope. These boundaries are agreed for Public-MVP; detailed requirements for the future MVPs remain undecided.

**Completion evidence:** Current V2 integration evidence is recorded under #58 and that issue is closed/Done. User-reported Events/design checks under #61 and Home/Destination/Venue checks under #62 are retained; do not repeat them. #50’s empty-state/discovery review remains open. #51 still needs representative current Venue/Spotlight evidence and any deferred-rendering check required by its live criteria. #52 needs focused browser checks. #53’s inspected NFAA series has explicit shared group identity, while occurrence-level UI behavior needs browser review. #54 and #66 need focused browser checks. #55’s saved criteria are locally verified but GitHub closeout is pending. #63 and #64 remain open for scoped accessibility checks. Known WCAG/V2 failures remain release blockers.

**Unresolved decisions/evidence:** Current representative claimed-Venue records and any deferred-route requirement (#51); focused manual checks for #50, #52–54, #59–60, and #66. The Venue directory website query field and a canonical official Venue rules URL/amenity contract need separate review because this batch was prohibited from changing queries or contracts. These are implementation/data-contract gaps, not uncertainty about the agreed Public-MVP boundaries. #23/#46 account, profile, administration, and billing topics are assigned to User-Profile-MVP or Admin-MVP as applicable, not treated as unresolved Public-MVP scope.

**Scoped cleanup/closeout:** Reconcile only Public-MVP issues against current criteria and evidence; verify the affected public flows and open accessibility/data blockers; document accepted limitations, known failures, and untested checks; update or close only verified in-scope items and their existing project statuses. Do not delete temporary evidence or change canonical data.

## User-Profile-MVP

**User outcome:** Provide Stytch login, account creation, and user profiles. Detailed user-profile flows and acceptance requirements remain undecided.

**Included flows (approved future requirements):** Stytch login, account creation, and user profiles are in this project; detailed behavior is undecided. The separately approved future organization-claim workflow includes a Venue registering and completing ownership verification; its Shoots are found by `venueId` and shown as Pending Review; authorized organization representatives Accept or Reject each eligible Shoot; accepted Shoots become manageable by that organization; rejected Shoots are flagged for administrator review. The equivalent Association flow uses `associationId`. Claiming an organization does not automatically accept its Shoots. Rejection does not delete a Shoot or silently change its organizer.

**Exclusions:** Public Gatsby writes; automatic management rights over every associated Shoot; schema/data migrations or scraper changes under frontend authorization; any account, profile, or billing feature not explicitly approved.

**Completion evidence:** Authenticated server-side record authorization, ownership/management verification, V2 server validation, audit history, rejection/acceptance behavior, and accessibility tests for forms, errors, status announcements, keyboard and screen-reader flows. No completion evidence is asserted here; these flows are future requirements, not current implementation.

**Unresolved decisions:** Detailed Stytch integration and profile fields/flows; registration and ownership-verification mechanism; organization roles and delegation; exact eligibility rules for editable Shoots; account recovery and privacy requirements; server/API ownership and audit-retention requirements. Snipcart billing is assigned to Admin-MVP; its requirements remain undecided.

**Scoped cleanup/closeout:** Reconcile only approved profile/organization flows, security decisions, accessibility evidence, and related issues. Confirm no public write path or cross-organization authorization gap; record deferred/unknown capabilities without implying they exist; close only criteria fully implemented and verified.

## Admin-MVP

**User outcome:** Administrators can administer Venues through an approved dashboard and handle work explicitly routed to them while protecting organizer ownership and canonical records. Snipcart billing belongs here; details remain undecided.

**Included flows (currently approved):** Venue administration and its dashboard; Snipcart billing; review of Shoots rejected by a Venue or Association administrator; and authorized Venue representatives supplying an official rules URL and facility amenities. Rejection flags the Shoot for DataScraper administrator review; it does not delete the record or automatically reassign its organizer. Any admin application must use authenticated server-side authorization and validation. Detailed dashboard, billing, and other admin flows remain undecided.

**Exclusions:** Scraper implementation, collection/import operations, database migrations, and unapproved moderation or account-management features in this frontend project.

**Completion evidence:** Explicit admin authorization tests, record-level access tests, audit history, safe review outcomes, V2 relationship preservation, and POUR/WCAG 2.2 AA checks for admin navigation, tables, forms, errors, and status changes. No admin implementation or completion is asserted here.

**Unresolved decisions:** Detailed Venue dashboard and administration requirements; where official rules URLs are validated and stored (the current Venue contract has no dedicated URL field); Snipcart plans, billing, and subscription behavior; admin roles and identity source; review queue ownership and service-level expectations; allowed review actions beyond the approved rejected-Shoot workflow; how admin decisions are communicated; division of UI/API responsibility between ASFinder and DataScraper. Venue and Shoot `amenities` fields already exist, but their facility-versus-event semantics should be confirmed in the authoritative contract. A future Admin-MVP may define organization-selected preferred public links; Public-MVP does not add such controls or restrict existing official website, Spotlight, registration, or rules links.

**Scoped cleanup/closeout:** Verify only approved admin actions, authorization boundaries, audit records, accessibility, and handoff links to DataScraper-owned work. Keep unapproved capabilities out of scope and close only verified criteria.

## Finalized project

**User outcome:** Establish release readiness through a whole-app audit and evidence-backed reconciliation, with known defects resolved or explicitly still blocking release.

**Included flows:** Whole-app accessibility audit and reconciliation; comprehensive WEAR-TT/POCC review; review of all public, profile, and admin flows that are actually in scope; verification of issue evidence, known limitations, release gates, and deployment approvals.

**Exclusions:** Treating partial automated or manual checks as WCAG conformance; deferring known barriers until this phase; silently lowering MVP acceptance criteria; unapproved production merge or deployment.

**Completion evidence:** Applicable WCAG 2.2 A/AA criteria checked across complete user flows with automated and manual evidence; every known barrier fixed and retested or remains visibly blocking release; V2 compatibility and development/production isolation verified; each MVP cleanup reconciled; production risks and expected CI/Netlify effects reviewed; production merge and deployment separately approved. No completion or conformance is claimed by this plan.

**Unresolved decisions:** Final audit date and assigned reviewers; exact Finalized-project membership and cross-link arrangement for #63; any release exceptions (which do not establish conformance); production approval and deployment timing.

**Scoped cleanup/closeout:** Preserve #63’s existing history and keep it open until its criteria and remediation are verified. Propose placing or cross-linking #63 with this Finalized work; do not move or edit GitHub items through this planning document. Complete the whole-app audit/reconciliation, verify all fixes, retain unresolved blockers, and close only fully verified work.
