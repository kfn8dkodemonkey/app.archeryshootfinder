# Archery Shoot Finder

Archery Shoot Finder is a Gatsby 5 and React 18 web app for finding archery shoots and venues. It includes shoot and venue directories and an interactive Google Map. Account and portal features are being developed in stages.

## Features

- Search and browse shoots on the events directory.
- Browse venues in the venue directory and view individual venue spotlight pages.
- View shoot and venue locations with the Google Maps integration.
- Use the responsive interface and installable PWA features.
- Send account inquiries through feedback forms during the Public/User MVP.
- Planned account access: Stytch for the future shooter portal and Snipcart for venue accounts in the Venue MVP.

## Requirements

- Node.js and npm
- MongoDB connection details for sourcing public shoot, venue, and association data
- Google Maps JavaScript API key

## Configuration

Gatsby configuration loads `.env.${NODE_ENV}` for Gatsby settings. MongoDB selection is separate from `NODE_ENV` and must use an explicit data target plus its matching server-side URI:

- Development: `ASFINDER_DATA_TARGET=development` and `ASFINDER_MONGODB_URI_DEVELOPMENT` select `ASFinder-Dev`.
- Production: `ASFINDER_DATA_TARGET=production` and `ASFINDER_MONGODB_URI_PRODUCTION` select `ASFinder`.

For local development, these values can be supplied by the local environment or `.env.development`. A production-mode Gatsby build can target the development database by explicitly setting `ASFINDER_DATA_TARGET=development`; when the matching URI is not already provided by the process environment, Gatsby loads only `ASFINDER_MONGODB_URI_DEVELOPMENT` from `.env.development`. Production deployment environments must explicitly set the production target and production URI.

Gatsby fails before MongoDB access if the target or its matching URI is missing or invalid. It also rejects a URI path or legacy `MONGODB_DATABASE` value that conflicts with the target. The generic `MONGO_URI`, `GATSBY_MONGO_URI`, and `GATSBY_MONGODB_URI` variables are not used for database selection; legacy GATSBY-prefixed Mongo URI variables are removed before browser bundling. Keep target-specific URI variables server-side, do not prefix them with `GATSBY_`, and do not commit credentials or environment files containing secrets. Configure `GATSBY_GOOGLE_MAPS_API_KEY` separately for the browser Maps integration.

Gatsby reads the `venues`, `shoots`, `associations`, and `shootGroups` collections from the fixed database selected by the explicit target.

## Development

Install dependencies, configure the environment variables above, then run:

```bash
npm run develop
```

Gatsby serves the site at `http://localhost:8000` by default. The available package scripts are `develop`, `build`, `serve`, `start` (an alias for develop), and `clean` (clears Gatsby's cache and generated output).

## Current project structure

```text
├── gatsby-node.js               # MongoDB sourcing, GraphQL schema, dynamic pages
├── models/                      # Mongoose models used by server-side integrations
├── src/
│   ├── api/                     # Server API handlers
│   ├── components/
│   │   ├── layout/              # Site and event layouts, navigation, footer
│   │   ├── list/                # Shoot and venue directory/list components
│   │   ├── map/                 # Google Maps view
│   │   ├── AdminDash.js         # Admin dashboard
│   │   ├── Profile.js           # User profile
│   │   └── seo.js               # SEO metadata
│   ├── pages/                   # Gatsby routes: home, events, venues, login, portal, pricing
│   ├── templates/spotlight.js   # Individual venue spotlight pages
│   ├── utils/                   # Shoot and venue filtering and distance helpers
│   └── styles/global.css        # Global styles and design tokens
├── static/                      # Static assets
├── gatsby-config.js             # Gatsby plugins and site configuration
└── package.json                 # Dependencies and scripts
```

## Data workflow

Public directory data is sourced from MongoDB during Gatsby's `sourceNodes` lifecycle in `gatsby-node.js`. The loader reads the four public collections from the fixed database selected by `ASFINDER_DATA_TARGET`, applies projections, and creates Gatsby nodes with the types `VenuesJson`, `ShootsJson`, `AssociationsJson`, and `ShootGroupsJson`. There is no default database and no database-name override; missing or conflicting target configuration fails the Gatsby run before sourcing begins.

Pages use Gatsby GraphQL data such as `allShootsJson` and `allVenuesJson`. The events page renders shoot data through `EventLayout`; the venues page renders the venue directory. `createPages` creates `/venues/{venueId}` pages from venue nodes using `src/templates/spotlight.js`. Shoots and venues are not maintained in a local `src/data/shoots.json` file. Update records through the application's authorized data workflow or MongoDB process, preserving the existing document fields and relationships.

### MVP source, account scope, and launch boundary

- **Directory source:** MongoDB is the sole source for public venue, shoot, association, and shoot group records. Gatsby reads the selected database at build time and exposes these records as GraphQL nodes. There is no local JSON fallback. A deployment without a MongoDB URI does not have the public directory data required by the pages.
- **Required identifiers:** venue records need `venueId`; shoot records need `shootId` and `venueId`; association records need `acronym` for the current Gatsby schema and links. The schema also marks venue `isClaimed` as non-nullable. Validate real documents against that requirement before a production build.
- **Account scope:** During the Public/User MVP, account links lead to feedback forms; shooter accounts are not available yet. The future shooter portal is planned to use Stytch login. Venue account links currently lead to feedback forms and are planned to use Snipcart login in the Venue MVP. Venue portal management features and subscription lifecycle handling remain under development; do not treat the current portal as self-service venue management or subscription status as authoritative until those paths are implemented and verified.
- **MVP launch scope:** the implemented public experience is browsing/filtering event and venue directories, viewing map pins, and opening venue spotlight pages. Account links currently collect feedback. Venue/shoot editing, analytics, and dependable subscription lifecycle management are not launch-ready capabilities. Pricing copy that advertises analytics should be considered a product claim to resolve before launch.
- **Legacy scaffolding:** current source inspection found no `shootService.js` or local shoot/venue JSON data files. Recheck before adding replacements; do not maintain a second source of truth.

Filter behavior lives in `src/utils/shootFilters.js` and `src/utils/venueFilters.js`. The Google Maps component is `src/components/map/map.js` and uses `@react-google-maps/api`.

## Production

Build the site with:

```bash
npm run build
```

Serve a built site locally with:

```bash
npm run serve
```

The production build is generated in `public/`. Gatsby's manifest and offline plugins provide the configured PWA behavior.

## Styling

The project uses Bootstrap 5 alongside the existing design tokens and global styles in `src/styles/global.css`. Follow nearby component conventions when making UI changes.

## License

MIT License - see the LICENSE file for details.
