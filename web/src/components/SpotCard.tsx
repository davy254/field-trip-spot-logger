import { useState } from 'react'
import type { Category, Spot } from '../types'
import SpotForm from './SpotForm'

interface SpotCardProps {
  spot: Spot
  categories: Category[]
  canModify?: boolean
  isDeleting?: boolean
  onUpdated?: (spot: Spot) => void
  onDelete?: (spot: Spot) => void
  onViewDetails?: (spot: Spot) => void
}

function SpotCard({
  spot,
  categories,
  canModify = false,
  isDeleting = false,
  onUpdated,
  onDelete,
  onViewDetails,
}: SpotCardProps) {
  const [isEditing, setIsEditing] = useState(false)

  if (isEditing && onUpdated) {
    return (
      <SpotForm
        categories={categories}
        spot={spot}
        onCancel={() => setIsEditing(false)}
        onSaved={(updated) => {
          setIsEditing(false)
          onUpdated(updated)
        }}
      />
    )
  }

  return (
    <article className="spot-card">
      <h2>{spot.name}</h2>
      <span className="badge">{spot.category.name}</span>
      {spot.description && <p>{spot.description}</p>}
      <p className="coords">
        {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
      </p>
      {canModify && (
        <div className="card-actions">
          {onUpdated && (
            <button type="button" onClick={() => setIsEditing(true)}>
              Edit
            </button>
          )}
          {onDelete && (
            <button
              type="button"
              className="danger"
              disabled={isDeleting}
              onClick={() => onDelete(spot)}
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          )}
          {onViewDetails && (
            <button
              type="button"
              className="secondary"
              onClick={() => onViewDetails(spot)}
            >
              Details and visits
            </button>
          )}    
        </div>
      )}
    </article>
  )
}

export default SpotCard