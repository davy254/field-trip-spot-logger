export interface Category {
  id: number
  name: string
}

export interface Spot {
  id: number
  name: string
  description: string | null
  latitude: number
  longitude: number
  createdAt: string
  categoryId: number
  createdById: number
  category: Category
}

export interface PaginationMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
}

export type Role = 'EXPLORER' | 'ADMIN'

export interface User {
  id: number
  email: string
  name: string
  role: Role
}

export type AuthMode = 'login' | 'register'

export interface SpotDetail extends Spot {
  createdBy: { id: number; name: string }
  averageRating: number | null
  visitCount: number
}

export interface Visit {
  id: number
  rating: number
  note: string | null
  visitedAt: string
  user: { id: number; name: string }
}

// What POST and DELETE /visits return: the raw row, without the nested user
export interface VisitRecord {
  id: number
  rating: number
  note: string | null
  visitedAt: string
  spotId: number
  userId: number
}