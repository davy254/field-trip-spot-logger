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