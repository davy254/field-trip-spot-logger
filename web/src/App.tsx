import { useEffect, useState } from 'react'
import { describeError } from './api/errors'
import { deleteSpot, fetchCategories, fetchSpots } from './api/spots'
import { canModifySpot } from './auth/permissions'
import { useAuth } from './auth/useAuth'
import AddSpotSection from './components/AddSpotSection'
import AuthBar from './components/AuthBar'
import AuthForm from './components/AuthForm'
import Pagination from './components/Pagination'
import SpotCard from './components/SpotCard'
import SpotDetailsDialog from './components/SpotDetailsDialog'
import SpotFilters from './components/SpotFilters'
import SpotsMap, { type PickedCoords } from './components/SpotsMap'
import { useDebouncedValue } from './hooks/useDebouncedValue'
import { useMapSpots } from './hooks/useMapSpots'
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

  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [selectedSpotId, setSelectedSpotId] = useState<number | null>(null)

  const [isPickingLocation, setIsPickingLocation] = useState(false)
  const [pickedLocation, setPickedLocation] = useState<PickedCoords | null>(null)

  const debouncedSearch = useDebouncedValue(search.trim(), 300)

  const requestKey = JSON.stringify([debouncedSearch, categoryId, page, attempt])
  const mapData = useMapSpots(debouncedSearch, categoryId, attempt)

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

  function reload() {
    setAttempt((count) => count + 1)
  }

  function resetPickLocation() {
    setIsPickingLocation(false)
    setPickedLocation(null)
  }

  function handleSpotCreated(spot: Spot) {
    setActionError(null)
    setNotice(`Added “${spot.name}”. New spots appear at the end of the list.`)
    reload()
  }

  function handleSpotUpdated(spot: Spot) {
    setActionError(null)
    setNotice(`Updated “${spot.name}”.`)
    reload()
  }

  async function handleDeleteSpot(spot: Spot) {
    const confirmed = window.confirm(
      `Delete “${spot.name}”? Its visits will be deleted too.`,
    )
    if (!confirmed) return

    setActionError(null)
    setNotice(null)
    setDeletingId(spot.id)

    try {
      await deleteSpot(spot.id)
      setNotice(`Deleted “${spot.name}”.`)
      if (spots.length === 1 && page > 1) {
        setPage(page - 1)
      }
      reload()
    } catch (err) {
      setActionError(describeError(err))
    } finally {
      setDeletingId(null)
    }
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

      {user && (
        <AddSpotSection
          categories={categories}
          pickedLocation={pickedLocation}
          isPickingLocation={isPickingLocation}
          onTogglePickLocation={() => setIsPickingLocation((prev) => !prev)}
          onResetPickLocation={resetPickLocation}
          onCreated={handleSpotCreated}
        />
      )}

      {notice && (
        <p className="notice" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </p>
      )}

      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}

      <SpotFilters
        search={search}
        onSearchChange={handleSearchChange}
        categoryId={categoryId}
        onCategoryChange={handleCategoryChange}
        categories={categories}
        onClear={handleClear}
      />

      <section className="map-section" aria-label="Map of matching spots">
        <SpotsMap
          spots={mapData.spots}
          categories={categories}
          onViewDetails={(spot) => setSelectedSpotId(spot.id)}
          isPicking={Boolean(user) && isPickingLocation}
          pickedLocation={user ? pickedLocation : null}
          onPickLocation={(coords) => {
            setPickedLocation(coords)
            setIsPickingLocation(false)
          }}
        />

        {mapData.error && (
          <p className="form-error" role="alert">
            Could not load map markers: {mapData.error}
          </p>
        )}

        {!mapData.error && mapData.total > mapData.spots.length && (
          <p className="map-note">
            Showing the first {mapData.spots.length} of {mapData.total} matching
            spots on the map. Narrow your search to see the rest.
          </p>
        )}
      </section>

      {isInitialLoading && <p className="status">Loading spots…</p>}

      {error && (
        <div className="status error" role="alert">
          <p>Could not load spots: {error}</p>
          <button type="button" onClick={reload}>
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
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  categories={categories}
                  canModify={canModifySpot(user, spot)}
                  isDeleting={deletingId === spot.id}
                  onUpdated={handleSpotUpdated}
                  onDelete={handleDeleteSpot}
                  onViewDetails={(s) => setSelectedSpotId(s.id)}
                />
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

      {selectedSpotId !== null && (
        <SpotDetailsDialog
          key={selectedSpotId}
          spotId={selectedSpotId}
          onClose={() => setSelectedSpotId(null)}
        />
      )}
    </main>
  )
}

export default App