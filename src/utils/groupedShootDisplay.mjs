export const NOT_PROVIDED = "Not provided"
export const SEE_SHOOT_DETAILS = "See shoot details."

const toDisplayText = value => {
  if (Array.isArray(value)) return value.filter(item => typeof item === "string" && item.trim()).join(", ")
  if (typeof value === "string") return value.trim()
  return ""
}

/** Summarize a prepared value across canonical occurrences without hiding gaps. */
export function summarizeGroupedValue(records = [], getValue = () => "") {
  const values = records.map(record => toDisplayText(getValue(record)))
  if (!values.some(Boolean)) return NOT_PROVIDED
  if (values.every(Boolean) && values.every(value => value === values[0])) return values[0]
  return SEE_SHOOT_DETAILS
}

const normalizeDescription = value => value.replace(/\s+/g, " ").trim()
const descriptionParagraphs = value => value.split(/\n\s*\n/).map(paragraph => paragraph.trim()).filter(Boolean)
const sentenceParts = paragraph => (paragraph.match(/[^.!?]+(?:[.!?]+|$)/g) || [paragraph])
  .map(sentence => sentence.trim()).filter(Boolean)

/** Extract exact shared paragraphs or sentences across every canonical Shoot. */
export function getDescriptionPresentation(records = [], { isExplicitGroup = false } = {}) {
  const descriptions = records.map(record => toDisplayText(record?.description))
  const groupDescription = isExplicitGroup
    ? records.map(record => toDisplayText(record?.shootGroup?.description)).find(Boolean) || ""
    : ""
  const leftovers = descriptions.map(() => "")
  let sharedContent = ""

  if (descriptions.length && descriptions.every(Boolean)) {
    const paragraphs = descriptions.map(descriptionParagraphs)
    const sharedParagraphs = new Set(paragraphs[0]
      .filter(paragraph => paragraphs.every(items => items.some(item => normalizeDescription(item) === normalizeDescription(paragraph))))
      .map(normalizeDescription))
    const sharedSentences = new Set()
    const sentenceLists = paragraphs.map(items => items.flatMap(sentenceParts))
    sentenceLists[0].forEach(sentence => {
      const key = normalizeDescription(sentence)
      if (!sharedParagraphs.has(key) && sentenceLists.every(items => items.some(item => normalizeDescription(item) === key))) {
        sharedSentences.add(key)
      }
    })
    const units = []
    paragraphs[0].forEach(paragraph => {
      const paragraphKey = normalizeDescription(paragraph)
      if (sharedParagraphs.has(paragraphKey)) {
        units.push(paragraph)
      } else {
        const sharedInParagraph = sentenceParts(paragraph).filter(sentence => sharedSentences.has(normalizeDescription(sentence)))
        if (sharedInParagraph.length) units.push(sharedInParagraph.join(" "))
      }
    })
    const groupUnits = new Set(descriptionParagraphs(groupDescription).flatMap(paragraph => [
      normalizeDescription(paragraph), ...sentenceParts(paragraph).map(normalizeDescription),
    ]))
    const seenSharedUnits = new Set()
    sharedContent = units.map(unit => sentenceParts(unit)
      .filter(sentence => !groupUnits.has(normalizeDescription(sentence)))
      .join(" "))
      .filter(unit => {
        const key = normalizeDescription(unit)
        if (!key || groupUnits.has(key) || seenSharedUnits.has(key)) return false
        seenSharedUnits.add(key)
        return true
      }).join("\n\n")

    descriptions.forEach((description, index) => {
      const remainingParagraphs = paragraphs[index].map(paragraph => {
        if (sharedParagraphs.has(normalizeDescription(paragraph))) return ""
        return sentenceParts(paragraph)
          .filter(sentence => !sharedSentences.has(normalizeDescription(sentence)))
          .join(" ")
      }).filter(Boolean)
      leftovers[index] = remainingParagraphs.join("\n\n").trim()
    })
  } else {
    descriptions.forEach((description, index) => { leftovers[index] = description })
  }

  const about = [...new Set([groupDescription, sharedContent].filter(Boolean))].join("\n\n")
  return { about: about || NOT_PROVIDED, occurrenceDescriptions: leftovers }
}

export function getAboutDescription(records = [], options = {}) {
  return getDescriptionPresentation(records, options).about
}

/** Keep only content not promoted to the Series About section. */
export function getOccurrenceDescription(shoot = {}, aboutDescription, { records = [], index = 0, isExplicitGroup = false } = {}) {
  if (records.length) return getDescriptionPresentation(records, { isExplicitGroup }).occurrenceDescriptions[index] || ""
  return toDisplayText(shoot.description) && !aboutDescription.split("\n\n").includes(toDisplayText(shoot.description))
    ? toDisplayText(shoot.description)
    : ""
}
