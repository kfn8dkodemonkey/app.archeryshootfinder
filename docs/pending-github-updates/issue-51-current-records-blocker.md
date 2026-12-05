<!-- asfinder-pending-update: issue-51-current-records-blocker-v1 -->

## Verification update — issue remains open

The disposable fixture generated a claimed-Venue Spotlight route, page-data, and HTML, and its query returned the synthetic Venue. The user-reported #62 Venue/detail flow check also passed. Source inspection confirms optional contact/location display guards and type badges only render for known types.

The current acceptance criterion requiring verification with representative current MongoDB records remains unmet: the retained development aggregate showed 386 Venues but zero claimed Venues and therefore no database-backed Spotlight route. The fixture used sanitized synthetic data and forced static generation in the disposable copy; it did not test the production deferred route or representative current records. The missing/invalid optional-data criterion has source-level guards but no representative malformed-record runtime check.

Next verification: with authorized read-only development data, validate the Venue directory and a claimed Venue’s deferred Spotlight route using representative current records, including optional contact/location/type fields and a missing/invalid optional-data case. No production access or writes. No new database access was performed. Keep #51 open until these checks pass.
