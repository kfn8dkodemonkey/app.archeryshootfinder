const urlDescriptor = value => {
  try {
    const url = new URL(value)
    return `${url.hostname.replace(/^www\./, "")}${url.pathname.replace(/\/$/, "")}`
  } catch {
    return "official resource"
  }
}

/** Deduplicate links across occurrences and identify resources common to every occurrence. */
export function buildGroupedShootResources(resourcesByOccurrence = []) {
  const commonUrls = new Set()
  if (resourcesByOccurrence.length && resourcesByOccurrence[0].length) {
    resourcesByOccurrence[0].forEach(resource => {
      if (resourcesByOccurrence.every(resources => resources.some(item => item.url === resource.url))) {
        commonUrls.add(resource.url)
      }
    })
  }

  const resources = new Map()
  resourcesByOccurrence.forEach(items => items.forEach(resource => {
    const existing = resources.get(resource.url) || {
      url: resource.url,
      names: new Set(),
      associations: new Set(),
    }
    const names = resource.names instanceof Set ? resource.names : [resource.ruleName]
    const associations = resource.associations instanceof Set ? resource.associations : [resource.association]
    names.forEach(name => { if (name) existing.names.add(name) })
    associations.forEach(association => { if (association) existing.associations.add(association) })
    resources.set(resource.url, existing)
  }))

  const baseLabels = [...resources.values()].map(resource => {
    const suppliedNames = [...resource.names].sort()
    return [resource.url, suppliedNames.length
      ? suppliedNames.join(" / ")
      : `Rulebook — ${urlDescriptor(resource.url)}`]
  })
  const baseCounts = new Map()
  baseLabels.forEach(([, label]) => baseCounts.set(label, (baseCounts.get(label) || 0) + 1))
  const distinctLabels = baseLabels.map(([url, label]) => [
    url,
    baseCounts.get(label) > 1 ? `${label} (${urlDescriptor(url)})` : label,
  ])
  const distinctCounts = new Map()
  distinctLabels.forEach(([, label]) => distinctCounts.set(label, (distinctCounts.get(label) || 0) + 1))

  const labels = new Map()
  const usedLabels = new Set()
  distinctLabels.forEach(([url, label], index) => {
    const base = distinctCounts.get(label) > 1 ? `${label} — resource ${index + 1}` : label
    let unique = base
    let suffix = 2
    while (usedLabels.has(unique)) {
      unique = `${base} (${suffix})`
      suffix += 1
    }
    usedLabels.add(unique)
    labels.set(url, unique)
  })

  return { commonUrls, resources, labels }
}
