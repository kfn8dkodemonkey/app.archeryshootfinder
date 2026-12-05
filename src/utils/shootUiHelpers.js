// src/utils/shootUiHelpers.js
import { formatShootDateRange } from "./shootDates.mjs"

/**
 * Checks a list or an individual shoot to determine verification badges.
 */
export const getStatusInfo = target => {
  if (Array.isArray(target)) {
    const hasUnverified = target.some(s => s?.isVerified === false)
    return hasUnverified
      ? { className: "bg-warning text-dark", label: "Contains Unverified" }
      : { className: "bg-success text-white", label: "Verified" }
  }
  return target?.isVerified
    ? { className: "bg-success text-white", label: "Verified" }
    : { className: "bg-warning text-dark", label: "Unverified" }
}

/**
 * Safely extracts and formats the association label if it exists.
 * Returns a clean string or null if empty/missing.
 */
export const getAssociationBadge = assocType => {
  return typeof assocType === "string" && assocType.trim().length > 0
    ? assocType.trim()
    : null
}

/**
 * Formats multi-day or single-day events intelligently while dropping duplicate months.
 */
export const formatDateShort = formatShootDateRange
