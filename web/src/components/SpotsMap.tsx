import { latLngBounds } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import { spotIcon } from '../map/markerIcon'
import type { Spot } from '../types'

// Roughly the centre of Kenya, used until markers arrive
const DEFAULT_CENTER: [number, number] = [0.3, 37.9]
const DEFAULT_ZOOM = 6

export interface PickedCoords {
  lat: number
  lng: number
}

function FitToSpots({ spots }: { spots: Spot[] }) {
  const map = useMap()

  useEffect(() => {
    if (spots.length === 0) return

    const bounds = latLngBounds(
      spots.map((spot) => [spot.latitude, spot.longitude] as [number, number]),
    )
    map.fitBounds(bounds, { padding:[40, 40], maxZoom: 12 })
  }, [spots, map])

  return null
}

function LocationPicker({
  isPicking,
  onPick,
}: {
  isPicking: boolean
  onPick: (coords: PickedCoords) => void
}) {
  useMapEvents({
    click(event) {
      if (!isPicking) return
      onPick({ lat: event.latlng.lat, lng: event.latlng.lng })
    },
  })
  return null
}

interface SpotsMapProps {
  spots: Spot[]
  onViewDetails: (spot: Spot) => void
  isPicking?: boolean
  pickedLocation?: PickedCoords | null
  onPickLocation?: (coords: PickedCoords) => void
}

function SpotsMap({
  spots,
  onViewDetails,
  isPicking = false,
  pickedLocation = null,
  onPickLocation,
}: SpotsMapProps) {
  return (
    <MapContainer
      className={`spots-map${isPicking ? ' is-picking' : ''}`}
      center={DEFAULT_CENTER}
      zoom={DEFAULT_ZOOM}
      scrollWheelZoom={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitToSpots spots={spots} />

      {onPickLocation && (
        <LocationPicker isPicking={isPicking} onPick={onPickLocation} />
      )}

      {pickedLocation && (
        <Marker
          position={[pickedLocation.lat, pickedLocation.lng]}
          icon={spotIcon}
          title="Selected location"
        />
      )}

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