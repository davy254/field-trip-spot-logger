import { useEffect, useState } from 'react'
import { fetchCategories, fetchSpots } from './api/spots'
import { useAuth } from './auth/useAuth'
import AuthBar from './components/AuthBar'
import AuthForm from './components/AuthForm'
import Pagination from './components/Pagination'
import SpotCard from './components/SpotCard'
import SpotFilters from './components/SpotFilters'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import type { AuthMode, Category, PaginatedResponse, Spot } from './types'

const PAGE_SIZE = 9

interface RequestOutcome {
  key: string
  error: string | null
}

function App() {
  const { user } = useAuth()
  const [authMode, setAuthMode] = useState<AuthMode | null>(null)

  const [categories, setCategories] = useState<Category[]>([])
  const [lastData, setLastData] = useState<PaginatedResponse<Spot> | null>(null)
  const [outcome, setOutcome] = useState<RequestOutcome | null>(null)
  const [attempt, setAttempt] = useState(0)

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [page, setPage] = useState(1)

  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  const requestKey = JSON.stringify([debouncedSearch, categoryId, page, attempt])

  const isFetching = outcome?.key !== requestKey
  const error = outcome?.key === requestKey ? outcome.error : null
  const isInitialLoading = isFetching && lastData === null
  const isUpdating = isFetching && lastData !== null

  const spots = lastData?.data ?? []
  const meta = lastData?.meta ?? null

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
      .then((data) => {
        setLastData(data)
        setOutcome({ key: requestKey, error: null })
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
        setOutcome({
          key: requestKey,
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
    setAttempt((count) => count + 1)
  }

  return (
    <main className="page">
      <header className="app-header">
        <div>
          <h1>Field Trip Spot Logger</h1>
          <p className="subtitle">Places worth the walk</p>
        </div>
        <AuthBar
          onLoginClick={() => setAuthMode('login')}
          onRegisterClick={() => setAuthMode('register')}
        />
      </header>

      {!user && authMode && (
        <AuthForm
          key={authMode}
          mode={authMode}
          onModeChange={setAuthMode}
          onClose={() => setAuthMode(null)}
        />
      )}

      <SpotFilters
        search={search}
        onSearchChange={handleSearchChange}
        categoryId={categoryId}
        onCategoryChange={handleCategoryChange}
        categories={categories}
        onClear={handleClear}
      />

      {isInitialLoading && <p className="status">Loading spots…</p>}

      {error && (
        <div className="status error" role="alert">
          <p>Could not load spots: {error}</p>
          <button type="button" onClick={handleRetry}>
            Try again
          </button>
        </div>
      )}

      {!isInitialLoading && !error && meta && (
        <>
          <p className="result-count">
            Showing {spots.length} of {meta.total} spots
            {isUpdating && <span className="updating"> · Updating…</span>}
          </p>

          {spots.length === 0 ? (
            <p className="empty">No spots match your filters.</p>
          ) : (
            <div className={`spot-list${isUpdating ? ' is-updating' : ''}`}>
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
