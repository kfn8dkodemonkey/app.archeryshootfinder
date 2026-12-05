# ASFinder Public MVP release review

## Accessibility planning across MVPs

- Apply POUR and WCAG 2.2 Level AA in every MVP implementation and focused validation batch. Fix confirmed barriers within the relevant work; the later whole-app review is not a reason to defer them.
- Each cleanup verifies its changed functionality and records evidence gaps.
- The comprehensive WEAR-TT/POCC review belongs in the Finalized project alongside the whole-app audit and reconciliation. Keep issue #63 open, preserve its history, and propose its placement/cross-links with that Finalized work. Do not treat this planning entry as completion or claim conformance from partial checks.
- Public MVP release checks remain release gates; known failures stay visible until corrected and retested.

Mark each item using standard Markdown checkboxes:
- [x] Complete, with evidence.
- [ ] Incomplete or blocked; describe owner/blocker.
- For an inapplicable item, leave it unchecked and write `N/A — reason: ...` beside it.

## V2 integration
- [ ] Effective Gatsby target verified as development / ASFinder-Dev before any database-dependent build.
- [ ] Gatsby sourcing, GraphQL schema, and queries validated.
- [ ] Aggregate generated-data checks completed for organizers, eventLocation, date-only strings, rulebook formats, canonical/multiple sanctioners, and unresolved references.
- [ ] Organizer, sanctioning, and ShootGroup relationships remain distinct.
- [ ] Any unresolved V2 correction is separately proposed and approved; none is silently folded into facelift work.
- [ ] V2 integration is marked unverified until the build and aggregate checks pass.

## Accessibility
- [ ] Automated checks recorded.
- [ ] Manual keyboard and focus checks recorded.
- [ ] Screen-reader checks recorded.
- [ ] Text/non-text contrast and non-color state cues checked.
- [ ] Target sizes checked.
- [ ] 200% text zoom and 320 CSS-pixel reflow checked.
- [ ] Text-spacing overrides checked.
- [ ] Usable non-map access checked for map-based content.

## Blocker disposition
| Accessibility/V2 blocker | Status | Evidence or owner | Disposition |
|---|---|---|---|
| | Open / Retested / N/A with reason | | |

Known WCAG 2.2 AA failures remain blockers to meeting the accessibility requirement. A release exception does not establish conformance. Open blockers remain visible until corrected and retested. Partial testing does not establish WCAG 2.2 AA conformance. An unverified V2 build remains labeled unverified.

## Behavior and PWA
- [ ] Existing routes, controls, filters, sorting, maps, forms, data handling, and user flows checked.
- [ ] Existing PWA behavior checked.

## Production decision
- [ ] Risks and expected Netlify/CI effects reported.
- [ ] Production merge separately approved.
- [ ] Production deployment separately approved.
