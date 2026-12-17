import type { Category } from '../types'

interface SpotFiltersProps {
  search: string
  onSearchChange: (value: string) => void
  categoryId: string
  onCategoryChange: (value: string) => void
  categories: Category[]
  onClear: () => void
}

function SpotFilters({
  search,
  onSearchChange,
  categoryId,
  onCategoryChange,
  categories,
  onClear,
}: SpotFiltersProps) {
  return (
    <div className="filters">
      <input
        type="search"
        aria-label="Search spots"
        placeholder="Search by name or description"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <select
        aria-label="Filter by category"
        value={categoryId}
        onChange={(event) => onCategoryChange(event.target.value)}
      >
        <option value="">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      <button type="button" onClick={onClear}>
        Clear
      </button>
    </div>
  )
}

export default SpotFilters