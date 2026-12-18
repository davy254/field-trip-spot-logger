import { useEffect, useState } from 'react'
import { fetchCategories, fetchSpots } from './api/spots'
import Pagination from './components/Pagination'
import SpotCard from './components/SpotCard'
import SpotFilters from './components/SpotFilters'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import type { Category, PaginatedResponse, Spot } from './types'

const PAGE_SIZE = 9

interface SpotsResult {
  key: string
  data: PaginatedResponse<Spot> | null
  error: string | null
}

function App() {
  const [categories, setCategories] = useState<Category[]>([])
  const [result, setResult] = useState<SpotsResult | null>(null)
  const [attempt, setAttempt] = useState(0)

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  // Identifies "the request we need right now"
  const requestKey = JSON.stringify([debouncedSearch, categoryId, page, attempt])

  // We only have usable results if they belong to the current request
  const current = result?.key === requestKey ? result : null
  const isLoading = current === null
  const error = current?.error ?? null
  const spots = current?.data?.data ?? []
  const meta = current?.data?.meta ?? null

  useEffect(() => {
    const controller = new AbortController()

    fetchCategories(controller.signal)
      .then(setCategories)
      .catch(() => {
        // If this fails the dropdown stays empty; the spot list shows the real error
      })

    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()

    fetchSpots(
      { search: debouncedSearch, categoryId, page, limit: PAGE_SIZE },
      controller.signal,
    )
      .then((data) => setResult({ key: requestKey, data, error: null }))
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
        setResult({
          key: requestKey,
          data: null,
          error: err instanceof Error ? err.message : 'Something went wrong',
        })
      })

    return () => controller.abort()
  }, [debouncedSearch, categoryId, page, requestKey])

  function handleSearchChange(value: string) {
    setSearch(value)
    setPage(1)
  }

  function handleCategoryChange(value: string) {
    setCategoryId(value)
    setPage(1)
  }

  function handleClear() {
    setSearch('')
    setCategoryId('')
    setPage(1)
  }

  function handleRetry() {
    setAttempt((current) => current + 1)
  }

  return (
    <main className="page">
      <h1>Field Trip Spot Logger</h1>
      <p className="subtitle">Places worth the walk</p>

      <SpotFilters
        search={search}
        onSearchChange={handleSearchChange}
        categoryId={categoryId}
        onCategoryChange={handleCategoryChange}
        categories={categories}
        onClear={handleClear}
      />

      {isLoading && <p className="status">Loading spots…</p>}

      {error && (
        <div className="status error" role="alert">
          <p>Could not load spots: {error}</p>
          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </div>
      )}

      {!isLoading && !error && meta && (
        <>
          <p className="result-count">
            Showing {spots.length} of {meta.total} spots
          </p>

          {spots.length === 0 ? (
            <p className="empty">No spots match your filters.</p>
          ) : (
            <div className="spot-list">
              {spots.map((spot) => (
                <SpotCard key={spot.id} spot={spot} />
              ))}
            </div>
          )}

          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            onPageChange={setPage}
          />
        </>
      )}
    </main>
  )
}

export default App