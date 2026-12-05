# AGENTS.md

## Production branch protection (mandatory)

- Never modify, commit to, merge into, rebase, reset, or push `main` without explicit user approval for that specific action.
- Never trigger a production Netlify deployment without explicit user approval.
- Perform development on `NewLayout` or another authorized development branch.
- Read-only inspection of `main` is permitted.
- Do not automatically merge development work into `main`.
- Avoid unnecessary Netlify builds, deploy previews, and CI runs to conserve usage.
- Before requesting approval for a production change, report the proposed changes, validation results, known risks, and expected deployment impact.
- Preserve existing staged and uncommitted work.
- These restrictions override any general instructions to automatically commit, push, merge, or deploy.

## Ongoing issue workflow

- Identify the active GitHub issue before starting work.
- Record changes, related defects and fixes, actual test results, blockers, and next steps under that issue.
- Fix related defects within authorized frontend scope when practical.
- Check for duplicates before creating separate linked issues for unrelated defects, substantial follow-up, or work requiring separate approval.
- Before pausing or switching issues, record progress and remaining work.
- Close an issue only when every acceptance criterion is implemented and verified. Update its status in the user-owned Public-MVP Project #4: https://github.com/users/kfn8dkodemonkey/projects/4.
- Distinguish local implementation, verified work, and production deployment. Untested work remains open.
- Database and scraper-owned problems belong in https://github.com/kfn8dkodemonkey/ASF-DataScraper. Create or update an appropriate issue there and cross-link the frontend issue. Do not modify scraper code or database records.

## Cohesive batch execution and issue synchronization

- Work in cohesive batches within the explicitly authorized scope; do not stop after each individual finding or issue when independent work remains.
- Implement confirmed fixes, run appropriate focused checks permitted by this file, and record actual results, failures, and remaining blockers without asking the user to separately request logging.
- Post progress, verified PASS evidence, failures, and blockers to the owning GitHub issues when an approved connection is available. Before retrying an uncertain write, read the current issue comments and skip an update that is already present.
- When every acceptance criterion is implemented and verified, post completion evidence, close the issue, and mark its existing item Done in the user-owned Public-MVP Project #4. If any criterion remains unverified, keep the issue open, record exactly what remains, and continue independent authorized work.
- For new defects, check existing issues for duplicates. Fix related defects immediately when within scope; create and cross-link a separate issue for a distinct defect or work needing separate approval.
- Keep collection, normalization, validation, deduplication, classification, geocoding, imports, and canonical data preparation in DataScraper. Record and cross-link scraper/database-owned findings there; never implement those changes in this frontend repository.
- Distinguish automated results, user-reported manual results, source inspection, and untested checks. Never infer completion or lower acceptance criteria to close an issue.
- Use an available approved GitHub connection. If executor access is blocked, preserve one persistent queue in `docs/pending-github-updates.md` and prepare one consolidated manual synchronization command. Do not repeatedly diagnose the known restriction or ask the user to post comments one at a time.
- Apply POUR principles and WCAG 2.2 Level AA throughout every MVP and every implementation batch, alongside all repository/project rules. Accessibility is continuous implementation and focused-validation work; fix confirmed in-scope barriers rather than deferring them to a later audit.
- For each MVP cleanup, verify the changed functionality and record actual evidence and remaining gaps.
- The comprehensive whole-app WEAR-TT/POCC review, audit, and reconciliation belong in the Finalized project. Keep #63 open and preserve its history; propose placing or cross-linking it with that Finalized work, but do not mark it complete or claim conformance from partial checks. The Finalized review does not authorize deferring known accessibility defects.
- Ask the user only for consequential product decisions, required manual checks unavailable to the agent, or actions outside existing authorization.

## MVP checkpoint tracking and handoff

- Maintain one concise checkpoint status table for the active MVP in `docs/mvp-project-planning-worksheet.md`, with columns: Checkpoint, Status, Completed evidence, Remaining work/blocker, Next action.
- Track these checkpoints after each meaningful batch: scope agreed; implementation in meaningful user-facing batches; focused functional/accessibility validation; MVP-specific cleanup/documentation/issue reconciliation; completion/handoff. Use only `Not started`, `In progress`, `Blocked`, or `Complete` as status values.
- Update the table automatically after each meaningful batch. Reuse recorded evidence and do not repeat passed checks unnecessarily. Distinguish implementation/code completion, validation, and deployment status. Record deferred work explicitly; do not mark it Complete.
- Implementation may be Complete while validation remains pending. Overall MVP completion requires its agreed criteria to be satisfied.
- When an MVP is complete, summarize delivered outcomes and validation, identify deferred work and pending release approvals, and list remaining MVPs/projects with their purpose and dependencies. Ask the user which to start next and do not begin another MVP automatically.
- Apply POUR and WCAG 2.2 Level AA throughout. Comprehensive POCC and whole-app audit belong in Finalized; fix known in-scope barriers during the relevant MVP rather than deferring them.

## Project architecture

- ASFinder: Gatsby 5, React 18, JavaScript (no TypeScript).
- Styling: Bootstrap 5 and existing design tokens in `src/styles/global.css`.
- Public data: GraphQL `allShootsJson` / `allVenuesJson`, populated from MongoDB through `gatsby-node.js`. Do not assume `shoots.json` is the data source.
- Maps: `@react-google-maps/api` in `src/components/map/map.js`. Do not introduce Leaflet.
- Filters: `src/utils/shootFilters.js` and `src/utils/venueFilters.js`.
- Portal: Snipcart and `/portal/*`. Logged-out users are redirected to `/pricing`.
- MongoDB/Mongoose access is limited to `gatsby-node.js` and `models/` unless I authorize a change.

## MVP scope boundaries

- Public-MVP is account-free discovery of shoots, Venues, Associations, and the agreed offline functionality. Do not treat future account or billing requirements as unresolved Public-MVP scope.
- Stytch login, account creation, and user profiles belong to User-Profile-MVP.
- Venue administration, its dashboard, and Snipcart billing belong to Admin-MVP.
- Detailed requirements for User-Profile-MVP and Admin-MVP remain undecided. Do not invent or implement those future features without approved scope.

## Domain model and ShootingEvents rules

These are the intended product meanings. Keep them distinct from current field names and legacy data when implementing changes.

- **Venue** means the organization running an event: Club, Range, Pro Shop, or Association. It is conceptually separate from the event's physical location. Venue contact details belong to the organization. Do not infer a missing venue type as `Club`; show a type badge only when the type is known.
- **Event/Shoot** means one actual shoot occurrence. It has its own event title, date range, organizer (Venue), and physical location. A multi-stop program has a distinct shoot occurrence for each stop/location. The organizer's base address may also be the event location only when the shoot explicitly uses that location.
- **League/Series** groups related shoot occurrences. When a shoot belongs to a League/Series, use that League/Series title as the accordion heading and group its matching shoots under it.
- **Destination** means an event intended for overnight/travel planning, generally lasting two or more days. It is an independent classification and can coexist with League/Series membership.
- Route each shoot by its own `isDestination` value: `true` appears in Destination mode; `false` or missing appears in Events mode. Do not force all shoots in a League/Series into the same mode. The same League/Series title may therefore appear in both modes, each grouping only the shoots assigned to that mode.
- Use one `ShootingEvents` listing page with no tabs. Homepage Events and Destination buttons open that page in the corresponding mode. Events mode shows non-destination shoots; Destination mode shows destination shoots. Do not apply a distance radius. Preserve the current Events filters, Google map, and accordion presentation, and keep map and list results in sync.
- Exclude completed shoots before grouping: use `endDate` when present, otherwise `date`; a shoot whose resulting date is before today is expired. Keep a group visible while it has at least one non-expired shoot.
- For a standalone shoot, use its event title as the accordion heading. For a League/Series member, use the League/Series title in either mode. For a destination group that is not already grouped as a League/Series, use its destination/program title (for example `TAC-2027`) and show the individual stop/event titles and locations inside it. Do not substitute the physical location name for the organizing group title.

### Current field mapping constraints

- `Shoot.venueId` / `Shoot.venue` link a Shoot to its organizing Venue. `Venue.location` is the organization’s base address. Store a known physical event location on the Shoot; if absent, Gatsby may use the Venue location for display and mapping. `useVenueLocation` is retired and must not be used for new data or app behavior.
- Current shoot grouping uses `seriesName` and `isLeague`. Confirm source records before assuming these fields distinguish every League, Series, or Destination title; do not invent or derive a parent title from a location.
- Gatsby and the app Mongoose model expose `isDestination` as a Boolean field consumed from MongoDB; Gatsby does not calculate overnight status.
- Do not assume a dedicated destination title or a normalized group identifier exists in MongoDB. Inspect current records and preserve legacy values when designing any new fields or migration.

## Development rules

- Match the nearest existing implementation and coding conventions.
- Make small, targeted changes. One concern per change.
- Do not refactor unrelated code or replace working patterns without a demonstrated need.
- No new dependencies, state stores, fetch wrappers, or alternative CSS approaches without approval.
- Preserve existing data structures, API contracts, and business rules unless the requested change requires an explicitly approved modification.
- If a requirement is ambiguous or a change risks breaking existing behavior, ask before proceeding.
- Do not expose secrets, credentials, API keys, or environment variable values.
- Do not commit, push, deploy, or publish changes unless explicitly requested.

## Commands and generated files

- Do not run npm or Gatsby commands. Tell me the exact command to run; I will execute it and provide any errors.
- Never run `gatsby clean` unless I explicitly authorize it.
- Do not delete, clean, or regenerate `.cache` or `public` without my explicit approval.
- You may inspect relevant configuration, source files, and existing tests without running prohibited commands.

## Code and output

- Use JavaScript, not TypeScript.
- Follow existing formatting; Prettier style uses no semicolons.
- Read relevant files directly instead of asking me to paste files already in the repository.
- Do not print entire files, unchanged code, or code already written to disk.
- Make authorized changes directly in the repository.
- Show replacement code in chat only when I need to paste it manually or explicitly request it.
- Do not create extra documentation or instruction files unless needed.

## Completion report

After each change, report briefly:

1. What changed and which files were modified.
2. Any relevant checks performed.
3. The exact command I should run, if validation is needed.
4. Any remaining issue or decision requiring my input.

Do not claim that a build or test passed if it was not run.

## Token efficiency

- Inspect only the files relevant to the task and their necessary dependencies.
- Avoid rereading or summarizing unchanged files unnecessarily.
- Do not repeat these instructions in responses.
- Prefer concise, actionable explanations.
- If unsure, ask.

## Full-App Code Review & Audit Rules

When explicitly asked to run a full app code review, adhere to these analytical constraints:
- **Trace Cross-File Dependencies:** Focus heavily on the data flow from your MongoDB `models/` through `gatsby-node.js` into your GraphQL queries (`allShootsJson` and `allVenuesJson`). Audit for schema mismatches or field deprecations.
- **Identify Dead Code and Unused Files:** Actively scan for orphaned components, unused utility modules, or asset files that are no longer imported or referenced anywhere in the active dependency tree, marking them as candidates for removal.
- **Audit Core Modules:** Prioritize auditing your core filtering engine (`src/utils/shootFilters.js`, `src/utils/venueFilters.js`) and map integration (`src/components/map/map.js`) for edge cases or multi-conditional array leaks.
- **Security Check:** Scan specifically for accidentally hardcoded Google Maps keys, Snipcart credentials, or database connection strings. Verify they are properly referenced via environment variables.
- **Deliver Findings as a List:** Do not rewrite or modify files during the review phase. Deliver all findings as a structured, prioritized text list inside the chat, categorized by:
  1. Critical Bugs / Potential Runtime Crashes
  2. Dead Code & Unused Files (Candidates for deletion)
  3. Security & Credential Isolation Gaps
  4. Architectural Violations


## MongoDB data contract and app behavior

- MongoDB is the app data source. Gatsby reads records from the database and renders the app experience.
- The app consumes `shootId` as a stable string reference namespaced by source (for example, `nfaa:123`). Use it consistently for Shoot references and React keys.
- Venue `isClaimed` and Shoot `isVerified`, `isLeague`, and `isDestination` are stored values with distinct meanings. The app must not infer one from another.
- Venue admins can manage their Venue and event information through authorized app flows. Claiming a Venue does not verify its Shoots. Registration and cancellation state changes belong to app/server flows; cancellation retains records and clears claim and Shoot verification states.
- Gatsby reads stored domain values and applies presentation behavior: mode routing by each Shoot’s `isDestination`, date-based expiration, grouping, filters, and map/list synchronization.
- For location display and mapping, use the Shoot location when present; otherwise fall back to the Venue location. `useVenueLocation` is retired and must not be used by app behavior.
