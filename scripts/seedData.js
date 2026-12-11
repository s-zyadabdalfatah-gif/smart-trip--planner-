// Run with: npm run seed. This creates a JSON seed file that can be imported in the app.
import { writeFileSync, mkdirSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
mkdirSync('public', { recursive: true })
const days = Array.from({ length: 5 }, (_, i) => ({ id: randomUUID(), title: `Day ${i + 1}`, archived: false, version: 1, lastModifiedAt: new Date().toISOString() }))
const categories = ['Transit', 'Food', 'Sightseeing', 'Hotel', 'Shopping']
const activities = Array.from({ length: 520 }, (_, i) => ({
  id: randomUUID(), dayId: days[i % days.length].id, title: `Sample activity ${i + 1}`,
  notes: `Generated itinerary activity number ${i + 1}.`, duration: 30 + (i % 8) * 15,
  cost: 50 + (i % 20) * 10, category: categories[i % categories.length],
  version: 1, lastModifiedAt: new Date().toISOString(),
}))
writeFileSync('public/seed-data.json', JSON.stringify({ trip: { name: 'Seeded Trip', budget: 25000, currency: 'L.E.' }, days, activities }, null, 2))
console.log('Created public/seed-data.json with 520 activities.')
