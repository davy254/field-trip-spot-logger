import { useState } from 'react'
import type { Category, Spot } from '../types'
import SpotForm from './SpotForm'

interface AddSpotSectionProps {
  categories: Category[]
  onCreated: (spot: Spot) => void
}

function AddSpotSection({ categories, onCreated }: AddSpotSectionProps) {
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
      onCancel={() => setIsOpen(false)}
      onCreated={(spot) => {
        setIsOpen(false)
        onCreated(spot)
      }}
    />
  )
}

export default AddSpotSection