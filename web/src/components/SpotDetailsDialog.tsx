import { useEffect, useState } from 'react'
import { describeError } from '../api/errors'
import { fetchSpotDetail } from '../api/spots'
import { deleteVisit, fetchVisits } from '../api/visits'
import { canDeleteVisit, canEditVisit } from '../auth/permissions'
import { useAuth } from '../auth/useAuth'
import type { SpotDetail, Visit } from '../types'
import { StarDisplay } from './StarRating'
import VisitForm from './VisitForm'

interface SpotDetailsDialogProps {
  spotId: number
  onClose: () => void
}

interface Loaded {
  spot: SpotDetail
  visits: Visit[]
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { dateStyle: 'medium' })
}

function SpotDetailsDialog({ spotId, onClose }: SpotDetailsDialogProps) {
  const { user } = useAuth()
  const [data, setData] = useState<Loaded | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [editingVisitId, setEditingVisitId] = useState<number | null>(null)


  useEffect(() => {
    const controller = new AbortController()

    Promise.all([
      fetchSpotDetail(spotId, controller.signal),
      fetchVisits(spotId, controller.signal),
    ])
      .then(([spot, visits]) => {
        setData({ spot, visits })
        setLoadError(null)
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return
        }
        setLoadError(describeError(err))
      })

    return () => controller.abort()
  }, [spotId, reloadKey])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function reload() {
    setLoadError(null)
    setReloadKey((count) => count + 1)
  }

  async function handleDeleteVisit(visit: Visit) {
    if (!window.confirm('Delete this visit?')) return

    setActionError(null)
    setDeletingId(visit.id)
    try {
      await deleteVisit(visit.id)
      reload()
    } catch (err) {
      setActionError(describeError(err))
    } finally {
      setDeletingId(null)
    }
  }

  const myVisit =
    data && user ? data.visits.find((v) => v.user.id === user.id) : undefined

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="spot-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h2 id="spot-dialog-title">{data ? data.spot.name : 'Spot details'}</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {!data && !loadError && <p className="status">Loading…</p>}

        {loadError && (
          <div className="status error" role="alert">
            <p>Could not load this spot: {loadError}</p>
            <button type="button" onClick={reload}>
              Try again
            </button>
          </div>
        )}

        {data && (
          <>
            <span className="badge">{data.spot.category.name}</span>
            {data.spot.description && <p>{data.spot.description}</p>}
            <p className="coords">
              {data.spot.latitude.toFixed(4)}, {data.spot.longitude.toFixed(4)}
            </p>
            <p className="muted">Added by {data.spot.createdBy.name}</p>

            <div className="rating-summary">
              {data.spot.averageRating === null ? (
                <span className="muted">No ratings yet</span>
              ) : (
                <>
                  <StarDisplay rating={data.spot.averageRating} />
                  <span>{data.spot.averageRating.toFixed(1)}</span>
                </>
              )}
              <span className="muted">
                · {data.spot.visitCount}{' '}
                {data.spot.visitCount === 1 ? 'visit' : 'visits'}
              </span>
            </div>

            {!user && <p className="muted">Log in to log a visit.</p>}

            {user && !myVisit && (
              <>
                <h3>Log your visit</h3>
                <VisitForm spotId={spotId} onSaved={reload} />
              </>
            )}

            {user && myVisit && (
              <p className="muted">
                You have logged a visit here.You can edit or delete it below.
              </p>
            )}

            <h3>All visits</h3>

            {actionError && (
              <p className="form-error" role="alert">
                {actionError}
              </p>
            )}

            {data.visits.length === 0 ? (
              <p className="muted">No visits yet. Be the first!</p>
            ) : (
              <ul className="visit-list">
                {data.visits.map((visit) => (
                  <li key={visit.id} className="visit-item">
                      {editingVisitId === visit.id ? (
                        <VisitForm
                          spotId={spotId}
                          visit={visit}
                          onCancel={() => setEditingVisitId(null)}
                          onSaved={() => {
                            setEditingVisitId(null)
                            reload()
                          }}
                        />
                      ) : (
                        <>
                          <div className="visit-meta">
                            <strong>{visit.user.name}</strong>
                            <StarDisplay rating={visit.rating} />
                            <span>{formatDate(visit.visitedAt)}</span>
                          </div>
                          {visit.note && <p className="visit-note">{visit.note}</p>}
                          {(canEditVisit(user, visit) || canDeleteVisit(user, visit)) && (
                            <div className="card-actions">
                              {canEditVisit(user, visit) && (
                                <button
                                  type="button"
                                  onClick={() => setEditingVisitId(visit.id)}
                                >
                                  Edit
                                </button>
                              )}
                              {canDeleteVisit(user, visit) && (
                                <button
                                  type="button"
                                  className="danger"
                                  disabled={deletingId === visit.id}
                                  onClick={() => handleDeleteVisit(visit)}
                                >
                                  {deletingId === visit.id ? 'Deleting…' : 'Delete'}
                                </button>
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default SpotDetailsDialog