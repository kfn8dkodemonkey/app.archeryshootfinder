import * as React from "react"
import GroupedShootAccordionDetails from "./GroupedShootAccordionDetails"

const ShootAccordionDetails = ({ shoots = [], canonicalShoots = shoots, variant, onSelectShoot }) => (
  <GroupedShootAccordionDetails
    shoots={shoots}
    canonicalShoots={canonicalShoots}
    variant={variant}
    onSelectShoot={onSelectShoot}
  />
)

export default ShootAccordionDetails
