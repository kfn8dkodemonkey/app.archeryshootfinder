import * as React from "react"
import PropTypes from "prop-types"

const ResultCountStatus = ({ count, singular, plural }) => (
  <p className="visually-hidden" role="status" aria-live="polite" aria-atomic="true">
    {count === 0
      ? `No ${plural} found.`
      : `${count} ${count === 1 ? singular : plural} found.`}
  </p>
)

ResultCountStatus.propTypes = {
  count: PropTypes.number.isRequired,
  singular: PropTypes.string.isRequired,
  plural: PropTypes.string.isRequired,
}

export default ResultCountStatus
