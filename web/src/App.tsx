import SpotCard from './components/SpotCard'
import type { Spot } from './types'

const sampleSpots: Spot[] = [
  {
    id: 1,
    name: 'Mount Longonot Crater Rim',
    description: 'Full circuit around the crater rim.',
    latitude: -0.9167,
    longitude: 36.45,
    createdAt: '2026-11-01T09:00:00.000Z',
    categoryId: 1,
    createdById: 1,
    category: { id: 1, name: 'Hiking Trail' },
  },
  {
    id: 2,
    name: 'Baboon Cliff, Lake Nakuru',
    description: 'Cliff overlooking Lake Nakuru.',
    latitude: -0.3667,
    longitude: 36.0833,
    createdAt: '2026-11-01T09:05:00.000Z',
    categoryId: 2,
    createdById: 1,
    category: { id: 2, name: 'Viewpoint' },
  },
  {
    id: 3,
    name: 'Nairobi Arboretum',
    description: null,
    latitude: -1.2858,
    longitude: 36.8049,
    createdAt: '2026-11-01T09:10:00.000Z',
    categoryId: 3,
    createdById: 1,
    category: { id: 3, name: 'Plant Sighting' },
  },
]

function App() {
  return (
    <main className="page">
      <h1>Field Trip Spot Logger</h1>
      <p className="subtitle">Places worth the walk</p>

      <div className="spot-list">
        {sampleSpots.map((spot) => (
          <SpotCard key={spot.id} spot={spot} />
        ))}
      </div>
    </main>
  )
}

export default App