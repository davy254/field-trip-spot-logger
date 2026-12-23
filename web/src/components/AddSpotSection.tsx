import { useState } from 'react'
import type { Category, Spot } from '../types'
import SpotForm from './SpotForm'
import type { PickedCoords } from './SpotsMap'

interface AddSpotSectionProps {
  categories: Category[]
  pickedLocation: PickedCoords | null
  isPickingLocation: boolean
  onTogglePickLocation: () => void
  onResetPickLocation: () => void
  onCreated: (spot: Spot) => void
}

function AddSpotSection({
  categories,
  pickedLocation,
  isPickingLocation,
  onTogglePickLocation,
  onResetPickLocation,
  onCreated,
}: AddSpotSectionProps) {
  const [isOpen, setIsOpen] = useState(false)

  if (!isOpen) {
    return (
      <button type="button" className="add-spot" onClick={() => setIsOpen(true)}>
        + Add a spot
      </button>
    )
  }

  return (
    <SpotForm
      categories={categories}
      pickedLocation={pickedLocation}
      isPickingLocation={isPickingLocation}
      onTogglePickLocation={onTogglePickLocation}
      onCancel={() => {
        setIsOpen(false)
        onResetPickLocation()
      }}
      onSaved={(spot) => {
        setIsOpen(false)
        onResetPickLocation()
        onCreated(spot)
      }}
    />
  )
}

export default AddSpotSection