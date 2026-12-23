import type { Category, PaginatedResponse, Spot, SpotDetail } from '../types'
import { apiGet, request } from './client'

export interface SpotQuery {
  search?: string
  categoryId?: string
  page?: number
  limit?: number
}

export interface NewSpot {
  name: string
  description?: string
  latitude: number
  longitude: number
  categoryId: number
}

export function fetchSpots(query: SpotQuery = {}, signal?: AbortSignal) {
  const params = new URLSearchParams()
  if (query.search) params.set('search', query.search)
  if (query.categoryId) params.set('categoryId', query.categoryId)
  params.set('page', String(query.page ?? 1))
  params.set('limit', String(query.limit ?? 9))

  return apiGet<PaginatedResponse<Spot>>(`/spots?${params.toString()}`, signal)
}

export function fetchCategories(signal?: AbortSignal) {
  return apiGet<Category[]>('/categories', signal)
}

export function createSpot(input: NewSpot) {
  return request<Spot>('/spots', { method: 'POST', body: input })
}

export function deleteSpot(id: number) {
  return request<Spot>(`/spots/${id}`, { method: 'DELETE' })
}

export function updateSpot(id: number, input: Partial<NewSpot>) {
  return request<Spot>(`/spots/${id}`, { method: 'PATCH', body: input })
}

export function fetchSpotDetail(id: number, signal?: AbortSignal) {
  return apiGet<SpotDetail>(`/spots/${id}`, signal)
}