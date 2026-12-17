import type { Category, PaginatedResponse, Spot } from '../types'
import { apiGet } from './client'

export function fetchSpots(signal?: AbortSignal) {
  return apiGet<PaginatedResponse<Spot>>('/spots?limit=100', signal)
}

export function fetchCategories(signal?: AbortSignal) {
  return apiGet<Category[]>('/categories', signal)
}