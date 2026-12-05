import * as React from "react"
import PropTypes from "prop-types"

const LOCATION_MODES = ["all", "local", "regional", "state"]

const LocationModeFilter = ({
  idPrefix,
  value,
  onChange,
  states = [],
  selectedState = "",
  onStateChange,
  stateLabel = "Choose state",
}) => (
  <div className="location-mode-filter">
    <fieldset className="location-mode-filter__fieldset">
      <legend>Location</legend>
      <div className="location-mode-filter__choices">
        {LOCATION_MODES.map(mode => (
          <React.Fragment key={mode}>
            <input
              className="btn-check"
              type="radio"
              name={`${idPrefix}-location-mode`}
              id={`${idPrefix}-location-${mode}`}
              value={mode}
              checked={value === mode}
              onChange={() => onChange(mode)}
            />
            <label className="location-mode-filter__choice" htmlFor={`${idPrefix}-location-${mode}`}>
              {mode === "local" ? "Local" : mode === "regional" ? "Regional" : mode === "state" ? "State" : "All"}
              {(mode === "local" || mode === "regional") && (
                <small>{mode === "local" ? "25 miles" : "50 miles"}</small>
              )}
            </label>
          </React.Fragment>
        ))}
      </div>
    </fieldset>

    {value === "state" && (
      <div className="location-mode-filter__state">
        <label className="form-label" htmlFor={`${idPrefix}-state`}>{stateLabel}</label>
        <select
          id={`${idPrefix}-state`}
          className="form-select"
          value={selectedState}
          onChange={event => onStateChange(event.target.value)}
        >
          <option value="">Select a state</option>
          {states.map(state => <option key={state} value={state}>{state}</option>)}
        </select>
      </div>
    )}
  </div>
)

LocationModeFilter.propTypes = {
  idPrefix: PropTypes.string.isRequired,
  value: PropTypes.oneOf(LOCATION_MODES).isRequired,
  onChange: PropTypes.func.isRequired,
  states: PropTypes.arrayOf(PropTypes.string),
  selectedState: PropTypes.string,
  onStateChange: PropTypes.func,
  stateLabel: PropTypes.string,
}

export default LocationModeFilter
