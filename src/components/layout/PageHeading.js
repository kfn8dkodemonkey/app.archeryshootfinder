import * as React from "react"
import PropTypes from "prop-types"

const PageHeading = ({ eyebrow, title, description, className = "" }) => (
  <header className={`range-page-heading ${className}`.trim()}>
    {eyebrow && (
      <p className="range-page-heading__eyebrow mb-2">
        {eyebrow} <span aria-hidden="true">→</span>
      </p>
    )}
    <h1>{title}</h1>
    {description && (
      <p className="range-page-heading__description mb-0">{description}</p>
    )}
  </header>
)

PageHeading.propTypes = {
  eyebrow: PropTypes.string,
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  className: PropTypes.string,
}

export default PageHeading
