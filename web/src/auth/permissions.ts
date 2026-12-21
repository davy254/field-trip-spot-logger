import type { Spot, User } from '../types'

// Mirrors the server's rule (owner or ADMIN). The API still enforces it.
export function canModifySpot(user: User | null, spot: Spot): boolean {
  return user !== null && (user.role === 'ADMIN' || spot.createdById === user.id)
}