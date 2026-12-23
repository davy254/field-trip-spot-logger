import { useState, type FormEvent } from 'react'
import { describeError } from '../api/errors'
import { createVisit, updateVisit } from '../api/visits'
import type { Visit } from '../types'
import { StarRatingInput } from './StarRating'

interface VisitFormProps {
  spotId: number
  visit?: Visit
  onSaved: () => void
  onCancel?: () => void
}

function VisitForm({ spotId, visit, onSaved, onCancel }: VisitFormProps) {
  const isEditing = visit !== undefined

  const [rating, setRating] = useState(visit?.rating ?? 0)
  const [note, setNote] = useState(visit?.note ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (rating < 1) {
      setError('Choose a rating from 1 to 5 stars.')
      return
    }

    setError(null)
    setIsSubmitting(true)

    const trimmedNote = note.trim()
    const payload = {
      rating,
      note: trimmedNote === '' ? (isEditing ? null : undefined) : trimmedNote,
    }

    try {
      if (isEditing) {
        await updateVisit(visit.id, payload)
      } else {
        await createVisit(spotId, payload)
      }
      onSaved()
    } catch (err) {
      setError(describeError(err))
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="field">
        <span id="rating-label">Your rating</span>
        <StarRatingInput value={rating} onChange={setRating} />
      </div>

      <div className="field">
        <label htmlFor="visit-note">Note (optional)</label>
        <textarea
          id="visit-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={500}
        />
      </div>

      <div className="form-actions">
        <button type="submit" className="primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : isEditing ? 'Update visit' : 'Save visit'}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default VisitForm