import React from "react"
import { graphql } from "gatsby"

const V2ContractCheck = () => <main>Fixture contract build check</main>

export const query = graphql`
  query V2FixtureContractCheck {
    allAssociationsJson {
      nodes {
        AssocID
        ruleBooks
      }
    }
    allShootsJson {
      nodes {
        shootId
        venueId
        venue {
          venueId
        }
        associationId
        organizingAssociation {
          AssocID
        }
        eventLocation {
          city
          state
        }
        groupId
        shootGroup {
          groupId
          groupName
        }
        sanctioningAssociationIds
        sanctioningAssociations {
          AssocID
        }
      }
    }
    allVenuesJson {
      nodes {
        venueId
        isClaimed
        sanctioningAssociationIds
        canonicalSanctioningAssociations {
          AssocID
        }
      }
    }
  }
`

export default V2ContractCheck
