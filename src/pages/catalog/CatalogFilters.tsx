import { useState } from 'react'
import { genres, type CatalogFilters as Filters } from '../../domain/catalog'

interface Props {
  filters: Filters
  onChange: (filters: Filters) => void
  onReset: () => void
}

export function CatalogFilters({ filters, onChange, onReset }: Props) {
  const [expanded, setExpanded] = useState(false)
  function toggleGenre(genre: string) {
    onChange({ ...filters, genres: filters.genres.includes(genre) ? filters.genres.filter((item) => item !== genre) : [...filters.genres, genre] })
  }

  return (
    <aside className="catalog-filters" aria-label="Фильтры каталога">
      <div className="filters-heading">
        <h2 className="filters-title">Фильтры</h2>
        <button type="button" className="mobile-filters-toggle" aria-expanded={expanded} aria-controls="catalog-filter-panel" onClick={() => setExpanded(!expanded)}>Фильтры</button>
        <button type="button" className="text-link filters-reset" onClick={onReset}>Сбросить</button>
      </div>
      <div id="catalog-filter-panel" className="filters-content" data-expanded={expanded}>
      <fieldset>
        <legend>Жанры</legend>
        {genres.map((genre) => (
          <label className="filter-check" key={genre}>
            <input type="checkbox" checked={filters.genres.includes(genre)} onChange={() => toggleGenre(genre)} />{genre}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Цена, ₽</legend>
        <div className="price-range">
          <label>От<input type="number" min="0" step="1" inputMode="numeric" value={filters.minPrice ?? ''}
            onChange={(event) => onChange({ ...filters, minPrice: event.target.value === '' ? null : Math.max(0, Math.floor(Number(event.target.value))) })} /></label>
          <label>До<input type="number" min="0" step="1" inputMode="numeric" value={filters.maxPrice ?? ''}
            onChange={(event) => onChange({ ...filters, maxPrice: event.target.value === '' ? null : Math.max(0, Math.floor(Number(event.target.value))) })} /></label>
        </div>
        {filters.minPrice !== null && filters.maxPrice !== null && filters.minPrice > filters.maxPrice && <p className="range-hint">Цена «От» должна быть меньше цены «До».</p>}
      </fieldset>
      </div>
      <label className="filter-check stock-filter"><input type="checkbox" checked={filters.inStock} onChange={(event) => onChange({ ...filters, inStock: event.target.checked })} />Только в наличии</label>
    </aside>
  )
}
