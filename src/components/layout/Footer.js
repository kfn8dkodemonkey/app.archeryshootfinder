// src/components/layout/Footer.js
import * as React from "react"
import { Link } from "gatsby"

const Footer = () => {
  return (
    <footer
      className="text-light fixed-bottom container-fluid gx-0"
    >
      <nav
        aria-label="Quick navigation"
        className="row footer-nav align-items-center g-0"
      >
        <div className="col">
          <Link to="/" className="text-decoration-none text-white">
            <i className="bi bi-house-door fs-4" aria-hidden="true"></i>
            <span>Home</span>
          </Link>
        </div>
        <div className="col">
          <Link to="/events?mode=events" className="text-decoration-none text-white">
            <i className="bi bi-calendar-event fs-4" aria-hidden="true"></i>
            <span>Event</span>
          </Link>
        </div>
        <div className="col">
          <Link
            to="/events?mode=destination"
            className="text-decoration-none text-white"
          >
            <i className="bi bi-signpost-split fs-4" aria-hidden="true"></i>
            <span>Destination</span>
          </Link>
        </div>
        <div className="col">
          <Link
            to="/venues?type=Club%2CRange"
            className="text-decoration-none text-white"
          >
            <i className="bi bi-building fs-4" aria-hidden="true"></i>
            <span>Venue</span>
          </Link>
        </div>
        <div className="col">
          <Link
            to="/associations"
            className="text-decoration-none text-white"
          >
            <i className="bi bi-diagram-3 fs-4" aria-hidden="true"></i>
            <span>Association</span>
          </Link>
        </div>
      </nav>
      {/* <div className="d-flex align-items-center justify-content-between px-3 px-md-4 h-100">
        <div className="text-start">
          <small>&copy; 2026 Archery Shoot Finder. All rights reserved.</small>
        </div>
        <div className="text-end">
          <small>Find your next shoot</small>
        </div>
      </div>*/}
    </footer>
  )
}

export default Footer
