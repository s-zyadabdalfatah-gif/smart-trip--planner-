export const formatDuration = (minutes = 0) => {
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hours}h ${mins}m`
}

export const currencyRates = { 'L.E.': 1, USD: 0.0204, EUR: 0.0188 }

export function formatMoney(amount, currency = 'L.E.') {
  const converted = Number(amount || 0) * (currencyRates[currency] || 1)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency === 'L.E.' ? 'EGP' : currency,
    maximumFractionDigits: 2,
  }).format(converted)
}

export function getDayTotals(day, activities) {
  const cards = activities.filter((item) => item.dayId === day.id)
  return {
    duration: cards.reduce((sum, item) => sum + Number(item.duration || 0), 0),
    cost: cards.reduce((sum, item) => sum + Number(item.cost || 0), 0),
    count: cards.length,
  }
}

export const uid = () => crypto.randomUUID()
