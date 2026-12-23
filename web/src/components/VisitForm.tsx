import { useState, type FormEvent } from 'react'
import { describeError } from '../api/errors'
import { createVisit } from '../api/visits'
import { StarRatingInput } from './StarRating'

interface VisitFormProps {
  spotId: number
  onLogged: () => void
}

function VisitForm({ spotId, onLogged }: VisitFormProps) {
  const [rating, setRating] = useState(0)
  const [note, setNote] = useState('')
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

    try {
      await createVisit(spotId, { rating, note: note.trim() || undefined })
      onLogged()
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

      <button type="submit" className="primary" disabled={isSubmitting}>
        {isSubmitting ? 'Saving…' : 'Save visit'}
      </button>
    </form>
  )
}

export default VisitForm