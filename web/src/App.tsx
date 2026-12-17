import SpotCard from './components/SpotCard'
import  { sampleSpots } from './sampleData'
import { useState } from 'react'

function App() {
  const [search, setSearch] = useState('')

  const visibleSpots = sampleSpots.filter((spot) => {
    const text = `${spot.name} ${spot.description ?? ''}`.toLowerCase()
    return text.includes(search.trim().toLowerCase())
  })

  return (
    <main className="page">
      <h1>Field Trip Spot Logger</h1>
      <p className="subtitle">Places worth the walk</p>
      <input
        type="search"
        placeholder="Search by name or description"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />

      <div className="spot-list">
        {visibleSpots.map((spot) => (
          <SpotCard key={spot.id} spot={spot} />
        ))}
      </div>
    </main>
  )
}

export default App