// This is the main page that runs the whole app.
import * as React from "react"
import { useState } from "react"
//import { graphql } from "gatsby"
import { navigate } from "gatsby"

import Layout from "../components/layout/Layout"
import PageHeading from "../components/layout/PageHeading"
import Seo from "../components/seo"

export const IndexPage = () => {
  const [searchVal, setSearchVal] = useState("")

  const handleSearchSubmit = e => {
    e.preventDefault()

    const trimmedQuery = searchVal.trim()
    if (!trimmedQuery) return

    // Programmatically navigate to the events page with the search query appended
    // encodeURIComponent ensures special characters or spaces don't break the URL string
    navigate(`/events?search=${encodeURIComponent(trimmedQuery)}`)
  }

  return (
    <Layout>
      <div className="home-page">
        <section className="home-hero">
          <div className="home-hero__copy">
            <PageHeading
              eyebrow="ASFinder · RANGE READY"
              title="Your next shoot starts here."
              className="home-page__heading"
            />
          </div>

          <p className="home-hero__description">
            Find archery shoots by event name, venue, or location.
          </p>

          <div className="home-hero__art">
            <img
              className="home-hero__logo"
              src="/images/logo-sticker-pop.png"
              alt="ASFinder archery logo"
              width="669"
              height="817"
            />
          </div>

          <form className="home-search" onSubmit={handleSearchSubmit}>
            <div className="home-hero__divider" aria-hidden="true">
              <span />
            </div>
            <label className="form-label" htmlFor="home-event-search">
              Search events
            </label>
            <div className="home-search__controls">
              <input
                id="home-event-search"
                type="text"
                placeholder="Event name, venue, or location"
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                className="form-control"
              />
              <button className="btn btn-success" type="submit">
                <i className="bi bi-search" aria-hidden="true" />
                <span>Find shoots</span>
              </button>
            </div>
          </form>

        </section>
      </div>
    </Layout>
  )
}

export const Head = () => <Seo title="Home" />

export default IndexPage
