import type { Spot } from '../types'

interface SpotCardProps {
  spot: Spot
}

function SpotCard({ spot }: SpotCardProps) {
  return (
    <article className="spot-card">
      <h2>{spot.name}</h2>
      <span className="badge">{spot.category.name}</span>
      {spot.description && <p>{spot.description}</p>}
      <p className="coords">
        {spot.latitude.toFixed(4)}, {spot.longitude.toFixed(4)}
      </p>
    </article>
  )
}

export default SpotCard