import { latLngBounds } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import { spotIcon } from '../map/markerIcon'
import type { Spot } from '../types'

// Roughly the centre of Kenya, used until markers arrive
const DEFAULT_CENTER: [number, number] = [0.3, 37.9]
const DEFAULT_ZOOM = 6

function FitToSpots({ spots }: { spots: Spot[] }) {
  const map = useMap()

  useEffect(() => {
    if (spots.length === 0) return

    const bounds = latLngBounds(
      spots.map((spot) => [spot.latitude, spot.longitude] as [number, number]),
    )
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 12 })
  }, [spots, map])

  return null
}

interface SpotsMapProps {
  spots: Spot[]
  onViewDetails: (spot: Spot) => void
}

function SpotsMap({ spots, onViewDetails }: SpotsMapProps) {
  return (
    <MapContainer
      className="spots-map"
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitToSpots spots={spots} />

      {spots.map((spot) => (
        <Marker
          key={spot.id}
          position={[spot.latitude, spot.longitude]}
          icon={spotIcon}
          title={spot.name}
        >
          <Popup>
            <strong>{spot.name}</strong>
            <br />
            <span>{spot.category.name}</span>
            <br />
            <button type="button" onClick={() => onViewDetails(spot)}>
              Details and visits
            </button>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  )
}

export default SpotsMap