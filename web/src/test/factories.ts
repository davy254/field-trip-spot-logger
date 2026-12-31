import type { Spot, User, Visit } from '../types'

export function makeUser(overrides: Partial<User> = {}): User {
  return {
    id: 1,
    email: 'user@example.com',
    name: 'Test User',
    role: 'EXPLORER',
    ...overrides,
  }
}

export function makeSpot(overrides: Partial<Spot> = {}): Spot {
  return {
    id: 1,
    name: 'Test Spot',
    description: null,
    latitude: -1.3,
    longitude: 36.8,
    createdAt: '2026-11-01T09:00:00.000Z',
    categoryId: 1,
    createdById: 1,
    category: { id: 1, name: 'Hiking Trail' },
    ...overrides,
  }
}

export function makeVisit(overrides: Partial<Visit> = {}): Visit {
  return {
    id: 1,
    rating: 4,
    note: null,
    visitedAt: '2026-11-02T09:00:00.000Z',
    user: { id: 1, name: 'Test User' },
    ...overrides,
  }
}