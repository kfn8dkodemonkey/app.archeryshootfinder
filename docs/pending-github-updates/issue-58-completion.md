<!-- asfinder-completion: issue-58-v2-complete-v1 -->

## Completion evidence

- The retained production-mode Gatsby build explicitly selected development / `ASFinder-Dev` before sourcing. It completed with aggregate counts of 386 Venues, 58 Shoots, 5 Associations, and 8 ShootGroups.
- Aggregate checks found 54 Venue-organized and 4 Association-organized Shoots, no both/neither organizer cases, 58/58 canonical event locations and ISO date-only start/end values, and 18 matching versus 36 differing event/organizer locations among 54 comparable records.
- Previously reported focused tests passed for timezone stability, inclusive end dates, rulebook normalization, sanctioning relationships, unresolved references, and organizer separation.
- The disposable Gatsby fixture build passed its GraphQL assertions for Venue- and Association-organized Shoots, both rulebook formats, multiple canonical sanctioners including one unresolved reference, distinct ShootGroup linkage, and claimed-Venue Spotlight generation/query execution.
- The fixture confirms Gatsby returns a null relationship placeholder for the unresolved ID; the canonical ID remains available and the frontend helper renders it as unresolved.
- The user-reported list-without-map accessibility check passed. This does not claim whole-app WCAG conformance; #63 remains open, with its comprehensive WEAR-TT/POCC review proposed for the Finalized project.

Warnings recorded from the retained development build: optional MongoDB driver modules were unresolved, the Spotlight query had no route to run because the source dataset contained zero claimed Venues, and the manifest icon was non-square. Gatsby completed successfully. The disposable fixture’s full warning log was not saved, so fixture-specific warnings are unknown. No production data was accessed or changed, and no MongoDB writes or schema/query changes were made.

All #58 acceptance criteria in the current issue body have been verified. Close this issue and mark its existing Project #4 item Done.
