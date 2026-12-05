import * as React from "react"
import PropTypes from "prop-types"

const RecordStatusBadge = ({ children }) => (
  <span className="record-status-badge">
    <i className="bi bi-info-circle" aria-hidden="true" />
    <span>{children}</span>
  </span>
)

RecordStatusBadge.propTypes = {
  children: PropTypes.node.isRequired,
}

export default RecordStatusBadge
