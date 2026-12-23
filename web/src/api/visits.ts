import type { Visit, VisitRecord } from '../types'
import { apiGet, request } from './client'

export interface NewVisit {
  rating: number
  note?: string | null
}

export function fetchVisits(spotId: number, signal?: AbortSignal) {
  return apiGet<Visit[]>(`/spots/${spotId}/visits`, signal)
}

export function createVisit(spotId: number, input: NewVisit) {
  return request<VisitRecord>(`/spots/${spotId}/visits`, {
    method: 'POST',
    body: input,
  })
}

export function deleteVisit(id: number) {
  return request<VisitRecord>(`/visits/${id}`, { method: 'DELETE' })
}

export function updateVisit(id: number, input: Partial<NewVisit>) {
  return request<VisitRecord>(`/visits/${id}`, {
    method: 'PATCH',
    body: input,
  })
}
