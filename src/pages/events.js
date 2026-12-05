// src/pages/events.js
import * as React from "react"
import { graphql } from "gatsby"
import PropTypes from "prop-types"
import Seo from "../components/seo"
import EventLayout from "../components/layout/EventLayout"

const EventPage = ({ data, location }) => {
  return (
    <EventLayout masterRawShoots={data.allShootsJson.nodes} location={location}>
      <Seo title="Events and Destinations" />
    </EventLayout>
  )
}

EventPage.propTypes = {
  data: PropTypes.shape({
    allShootsJson: PropTypes.shape({
      nodes: PropTypes.array.isRequired,
    }),
  }).isRequired,
  location: PropTypes.object.isRequired,
}

export const Head = () => <Seo title="Events and Destinations" />

export default EventPage

export const query = graphql`
  query EventPageData {
    allShootsJson {
      nodes {
        shootId
        sname
        venueId
        associationId
        isVerified
        date
        endDate
        startTime
        endTime
        schedule {
          date
          label
          startTime
          endTime
        }
        shootFormat
        shootType
        shootClass
        bowTypes
        skillLevel
        entryFee
        currency
        pricing {
          tier
          note
          cost1Day
          cost2Days
          cost3Days
          cost4Days
        }
        description
        eventType
        amenities
        registrationUrl
        isDestination
        isLeague
        seriesName
        group {
          groupId
          groupName
          groupType
          ownerAssociationId
        }
        organizingAssociation {
          AssocID
          assocName
          acronym
          location {
            address
            city
            state
            zip
            lat
            lng
          }
        }
        shootGroup {
          description
          ownerAssociation {
            acronym
            assocName
          }
        }
        associationType
        association {
          acronym
          assocName
          rulesUrl
          ruleBooks
        }
        sanctioningAssociationIds
        sanctioningAssociations {
          AssocID
          acronym
          assocName
          rulesUrl
          ruleBooks
        }
        location {
          address
          city
          state
          zip
          lat
          lng
        }
        shootLocation {
          address
          city
          state
          zip
          lat
          lng
        }
        eventLocation {
          name
          address
          city
          state
          zip
          lat
          lng
        }
        eventLocations {
          name
          address
          city
          state
          zip
          lat
          lng
        }
        venue {
          venueId
          vname
          venueType
          isClaimed
          isMembership
          contact {
            phone
            email
            membershipUrl
          }
          location {
            address
            city
            state
            zip
            lat
            lng
          }
          amenities
        }
      }
    }
  }
`
