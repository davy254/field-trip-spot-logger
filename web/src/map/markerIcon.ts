import { divIcon, point, type DivIcon } from 'leaflet'

export const CATEGORY_PALETTE = [
  '#1b5e20', // Forest green
  '#1565c0', // Deep blue
  '#c62828', // Crimson red
  '#ef6c00', // Burnt orange
  '#6a1b9a', // Royal purple
  '#00838f', // Teal
  '#4e342e', // Earth brown
]

export function getCategoryColor(categoryId: number): string {
  const index = Math.abs(categoryId) % CATEGORY_PALETTE.length
  return CATEGORY_PALETTE[index]
}

const iconCache = new Map<string, DivIcon>()

export function getCategoryMarkerIcon(color: string): DivIcon {
  const cached = iconCache.get(color)
  if (cached) return cached

  const created = divIcon({
    className: 'category-pin-wrapper',
    html: `<span class="category-pin" style="background-color: ${color}"></span>`,
    iconSize: point(26, 26),
    iconAnchor: point(13, 26),
    popupAnchor: point(0, -26),
  })

  iconCache.set(color, created)
  return created
}