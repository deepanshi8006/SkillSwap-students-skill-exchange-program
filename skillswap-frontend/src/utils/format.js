export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatMonthYear(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
}

export function yearLabel(year) {
  const labels = { 1: '1st', 2: '2nd', 3: '3rd' }
  return `${labels[year] ?? `${year}th`} year`
}
