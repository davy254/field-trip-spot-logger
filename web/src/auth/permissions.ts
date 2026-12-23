import type { Spot, User, Visit } from '../types'

// Mirrors the server's rule (owner or ADMIN). The API still enforces it.
export function canModifySpot(user: User | null, spot: Spot): boolean {
  return user !== null && (user.role === 'ADMIN' || spot.createdById === user.id)
}

// Mirrors the server: a visit can be deleted by its owner or an ADMIN
export function canDeleteVisit(user: User | null, visit: Visit): boolean {
  return user !== null && (user.role === 'ADMIN' || visit.user.id === user.id)
}

// Mirrors the server: only the owner may edit a visit (not even an ADMIN)
export function canEditVisit(user: User | null, visit: Visit): boolean {
  return user !== null && visit.user.id === user.id
}