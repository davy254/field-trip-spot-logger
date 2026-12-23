import { useState, type FormEvent } from 'react'
import { describeError } from '../api/errors'
import { createSpot, updateSpot } from '../api/spots'
import type { PickedCoords } from './SpotsMap'
import type { Category, Spot } from '../types'

interface SpotFormProps {
  categories: Category[]
  spot?: Spot
  pickedLocation?: PickedCoords | null
  isPickingLocation?: boolean
  onTogglePickLocation?: () => void
  onSaved: (spot: Spot) => void
  onCancel: () => void
}

function SpotForm({ categories, spot,pickedLocation, isPickingLocation,onTogglePickLocation , onSaved, onCancel }: SpotFormProps) {
  const isEditing = spot !== undefined

  const [name, setName] = useState(spot?.name ?? '')
  const [description, setDescription] = useState(spot?.description ?? '')
  const [latitude, setLatitude] = useState(spot ? String(spot.latitude) : '')
  const [longitude, setLongitude] = useState(spot ? String(spot.longitude) : '')
  const [categoryId, setCategoryId] = useState(
    spot ? String(spot.category.id) : '',
  )
  const [error, setError] = useState<string | null>(null)
  const [locationMessage, setLocationMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [prevPicked, setPrevPicked] = useState<PickedCoords | null>(null)

  if (pickedLocation && pickedLocation !== prevPicked) {
    setPrevPicked(pickedLocation)
    setLatitude(pickedLocation.lat.toFixed(6))
    setLongitude(pickedLocation.lng.toFixed(6))
    setLocationMessage(null)
  }


  function handleUseLocation() {
    if (!navigator.geolocation) {
      setLocationMessage('Your browser does not support geolocation.')
      return
    }
    setLocationMessage('Finding your location…')
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6))
        setLongitude(position.coords.longitude.toFixed(6))
        setLocationMessage(null)
      },
      () => setLocationMessage('Could not get your location. Enter it manually.'),
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const lat = Number(latitude)
    const lng = Number(longitude)
    // Number('') is 0, so empty input must be rejected explicitly
    if (
      latitude.trim() === '' ||
      longitude.trim() === '' ||
      !Number.isFinite(lat) ||
      !Number.isFinite(lng)
    ) {
      setError('Latitude and longitude must be numbers.')
      return
    }

    const payload = {
      name: name.trim(),
      description: description.trim() || undefined,
      latitude: lat,
      longitude: lng,
      categoryId: Number(categoryId),
    }

    setIsSubmitting(true)
    try {
      const saved = isEditing
        ? await updateSpot(spot.id, payload)
        : await createSpot(payload)
      onSaved(saved)
    } catch (err) {
      setError(describeError(err))
      setIsSubmitting(false)
    }
  }

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>{isEditing ? 'Edit spot' : 'Add a spot'}</h2>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="field">
        <label htmlFor="spot-name">Name</label>
        <input
          id="spot-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          maxLength={120}
        />
      </div>

      <div className="field">
        <label htmlFor="spot-description">Description (optional)</label>
        <textarea
          id="spot-description"
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          maxLength={1000}
        />
      </div>

      <div className="field">
        <label htmlFor="spot-category">Category</label>
        <select
          id="spot-category"
          value={categoryId}
          onChange={(event) => setCategoryId(event.target.value)}
          required
        >
          <option value="">Choose a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="spot-lat">Latitude</label>
          <input
            id="spot-lat"
            type="number"
            step="any"
            min={-90}
            max={90}
            value={latitude}
            onChange={(event) => setLatitude(event.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="spot-lng">Longitude</label>
          <input
            id="spot-lng"
            type="number"
            step="any"
            min={-180}
            max={180}
            value={longitude}
            onChange={(event) => setLongitude(event.target.value)}
            required
          />
        </div>
      </div>

      <p className="hint">
        <button type="button" className="link-button" onClick={handleUseLocation}>
          Use my location
        </button>
        {onTogglePickLocation && (
          <>
            {' · '}
            <button
              type="button"
              className="link-button"
              onClick={onTogglePickLocation}
            >
              {isPickingLocation
                ? 'Cancel map pick (click a spot on the map)'
                : 'Pick on map'}
            </button>
          </>
        )}
        {locationMessage && <span> {locationMessage}</span>}
      </p>

      <div className="form-actions">
        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isEditing ? 'Update spot' : 'Save spot'}
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}

export default SpotForm