import type { Spot } from '../types'

interface SpotCardProps {
  spot: Spot
  canDelete?: boolean
  isDeleting?: boolean
  onDelete?: (spot: Spot) => void
}

function SpotCard({ 
  spot ,
  canDelete = false,
  isDeleting = false,
  onDelete,
}: SpotCardProps) {
  return (
    <article className="spot-card">
      <h2>{spot.name}</h2>
      <span className="badge">{spot.category.name}</span>
      {spot.description && <p>{spot.description}</p>}
      <p className="coords">
        {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
      </p>
      {canDelete && onDelete && (
        <button
          type="button"
          className="danger"
          disabled={isDeleting}
          onClick={() => onDelete(spot)}
        >
          {isDeleting ? 'Deleting…' : 'Delete'}
        </button>
      )}
    </article>
  )
}

export default SpotCard