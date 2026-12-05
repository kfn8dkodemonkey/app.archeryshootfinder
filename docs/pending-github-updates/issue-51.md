<!-- asfinder-pending-update: issue-51-spotlight-v1 -->

Targeted #51 route/query trace — evidence gap, not a confirmed page-generation defect.

gatsby-node.js createPages queries Venues and creates deferred /venues/{venueId} Spotlight pages only when isClaimed is true (including supported legacy truthy forms). It passes id and venueId as page context. The saved development build artifact had 386 Venues, zero claimed, and no Spotlight page artifacts, so no Spotlight route instance/query was available to verify. src/templates/spotlight.js is the component passed to createPage and exports a page query; the build warning that this query will not run is consistent with no generated page instance, but there is no evidence it broke an actual route.

No code fix proposed. Next verification needs an authorized claimed-Venue source example or isolated fixture to prove route creation, query execution, and rendering. Do not change claimed-only route behavior without approval.
