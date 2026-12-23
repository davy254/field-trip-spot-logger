interface StarRatingInputProps {
  value: number
  onChange: (value: number) => void
}

export function StarRatingInput({ value, onChange }: StarRatingInputProps) {
  return (
    <div className="stars" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
          className={n <= value ? 'star filled' : 'star'}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  )
}

interface StarDisplayProps {
  rating: number
}

export function StarDisplay({ rating }: StarDisplayProps) {
  const rounded = Math.round(rating)
  return (
    <span
      className="stars-static"
      role="img"
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
    >
      {'★'.repeat(rounded)}
      {'☆'.repeat(5 - rounded)}
    </span>
  )
}