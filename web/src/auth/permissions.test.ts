import { describe, expect, it } from 'vitest'
import { makeSpot, makeUser, makeVisit } from '../test/factories'
import { canDeleteVisit, canModifySpot } from './permissions'

describe('canModifySpot', () => {
  const spot = makeSpot({ createdById: 5 })

  it('is false when nobody is logged in', () => {
    expect(canModifySpot(null, spot)).toBe(false)
  })

  it('is true for the creator', () => {
    expect(canModifySpot(makeUser({ id: 5 }), spot)).toBe(true)
  })

  it('is false for a different explorer', () => {
    expect(canModifySpot(makeUser({ id: 6 }), spot)).toBe(false)
  })

  it('is true for an admin on any spot', () => {
    expect(canModifySpot(makeUser({ id: 99, role: 'ADMIN' }), spot)).toBe(true)
  })
})

describe('canDeleteVisit', () => {
  const visit = makeVisit({ user: { id: 5, name: 'Owner' } })

  it.each([
    ['logged out', null, false],
    ['the visit owner', makeUser({ id: 5 }), true],
    ['another explorer', makeUser({ id: 6 }), false],
    ['an admin', makeUser({ id: 99, role: 'ADMIN' }), true],
  ])('for %s the result is %s', (_who, user, expected) => {
    expect(canDeleteVisit(user, visit)).toBe(expected)
  })
})