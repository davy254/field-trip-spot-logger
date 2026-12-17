import { useState } from 'react'
import SpotCard from './components/SpotCard'
import SpotFilters from './components/SpotFilters'
import { sampleCategories, sampleSpots } from './sampleData'

function App() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')

  const visibleSpots = sampleSpots.filter((spot) => {
    const text = `${spot.name} ${spot.description ?? ''}`.toLowerCase()
    const matchesSearch = text.includes(search.trim().toLowerCase())
    const matchesCategory =
      categoryId === '' || spot.categoryId === Number(categoryId)
    return matchesSearch && matchesCategory
  })

  function handleClear() {
    setSearch('')
    setCategoryId('')
  }

  return (
    <main className="page">
      <h1>Field Trip Spot Logger</h1>
      <p className="subtitle">Places worth the walk</p>

      <SpotFilters
        search={search}
        onSearchChange={setSearch}
        categoryId={categoryId}
        onCategoryChange={setCategoryId}
        categories={sampleCategories}
        onClear={handleClear}
      />

      <p className="result-count">
        Showing {visibleSpots.length} of {sampleSpots.length} spots
      </p>

      {visibleSpots.length === 0 ? (
        <p className="empty">No spots match your filters.</p>
      ) : (
        <div className="spot-list">
          {visibleSpots.map((spot) => (
            <SpotCard key={spot.id} spot={spot} />
          ))}
        </div>
      )}
    </main>
  )
}

export default App