import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { StarDisplay, StarRatingInput } from './StarRating'

describe('StarRatingInput', () => {
  it('renders five stars and marks the selected one', () => {
    render(<StarRatingInput value={3} onChange={() => {}} />)

    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(screen.getByRole('radio', { name: '3 stars' })).toHaveAttribute(
      'aria-checked',
      'true',
    )
    expect(screen.getByRole('radio', { name: '4 stars' })).toHaveAttribute(
      'aria-checked',
      'false',
    )
  })

  it('reports the star that was clicked', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<StarRatingInput value={0} onChange={onChange} />)

    await user.click(screen.getByRole('radio', { name: '4 stars' }))

    expect(onChange).toHaveBeenCalledWith(4)
  })

  it('uses the singular for one star', () => {
    render(<StarRatingInput value={0} onChange={() => {}} />)

    expect(screen.getByRole('radio', { name: '1 star' })).toBeInTheDocument()
  })
})

describe('StarDisplay', () => {
  it('describes the rating for screen readers', () => {
    render(<StarDisplay rating={4.4} />)

    expect(
      screen.getByRole('img', { name: '4.4 out of 5 stars' }),
    ).toBeInTheDocument()
  })
})