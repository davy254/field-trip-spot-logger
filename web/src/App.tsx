import { useEffect, useState } from 'react'
import { fetchCategories, fetchSpots } from './api/spots'
import SpotCard from './components/SpotCard'
import SpotFilters from './components/SpotFilters'
import type { Category, Spot } from './types'

function App() {
  const [spots, setSpots] = useState<Spot[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function load() {
      try {
        const [spotsResponse, categoriesResponse] = await Promise.all([
          fetchSpots(controller.signal),
          fetchCategories(controller.signal),
        ])
        setSpots(spotsResponse.data)
        setCategories(categoriesResponse)
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return // we cancelled it ourselves, nothing to show
        }
        setError(err instanceof Error ? err.message : 'Something went wrong')
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false)
        }
      }
    }

    load()

    return () => controller.abort()
  }, [attempt])

  function handleRetry() {
    setError(null)
    setIsLoading(true)
    setAttempt((current) => current + 1)
  }

  const visibleSpots = spots.filter((spot) => {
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

      {isLoading && <p className="status">Loading spots…</p>}

      {error && (
        <div className="status error" role="alert">
          <p>Could not load spots: {error}</p>
          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <>
          <SpotFilters
            search={search}
            onSearchChange={setSearch}
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            categories={categories}
            onClear={handleClear}
          />

          <p className="result-count">
            Showing {visibleSpots.length} of {spots.length} spots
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
        </>
      )}
    </main>
  )
}

export default App