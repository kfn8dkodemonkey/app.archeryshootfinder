import * as React from "react"
import { graphql } from "gatsby"
import PropTypes from "prop-types"
import Layout from "../components/layout/Layout"
import AssociationDirectory from "../components/list/AssociationDirectory"
import Seo from "../components/seo"

const AssociationsPage = ({ data, location }) => (
  <Layout>
    <Seo title="Association Directory" />
    <AssociationDirectory associations={data.allAssociationsJson.nodes} location={location} />
  </Layout>
)

AssociationsPage.propTypes = {
  data: PropTypes.shape({
    allAssociationsJson: PropTypes.shape({
      nodes: PropTypes.array.isRequired,
    }).isRequired,
  }).isRequired,
  location: PropTypes.object,
}

export const Head = () => <Seo title="Association Directory" />

export default AssociationsPage

export const query = graphql`
  query AssociationsPageData {
    allAssociationsJson {
      nodes {
        AssocID
        assocName
        acronym
        membership
        websiteUrl
        rulesUrl
        scope
        state
        parentID
        inheritsRulesFromParent
        ruleBooks
      }
    }
  }
`
