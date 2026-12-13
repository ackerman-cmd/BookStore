import type { Book } from './types'

export const genres = ['Классика', 'Роман', 'Фантастика', 'Детектив', 'Приключения', 'Поэзия', 'Нон-фикшн']
export type CatalogSort = 'title' | 'price-asc' | 'price-desc' | 'rating' | 'year'

export interface CatalogFilters {
  query: string
  genres: string[]
  minPrice: number | null
  maxPrice: number | null
  inStock: boolean
  sort: CatalogSort
}

export function isCatalogSort(value: string | null): value is CatalogSort {
  return value === 'title' || value === 'price-asc' || value === 'price-desc' || value === 'rating' || value === 'year'
}

function parsePrice(value: string | null): number | null {
  if (value === null || value.trim() === '') return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null
}

export function readCatalogFilters(params: URLSearchParams): CatalogFilters {
  const sort = params.get('sort')
  return {
    query: params.get('q') ?? '',
    genres: [...new Set(params.getAll('genre').filter((genre) => genres.includes(genre)))],
    minPrice: parsePrice(params.get('min')),
    maxPrice: parsePrice(params.get('max')),
    inStock: params.get('stock') === '1',
    sort: isCatalogSort(sort) ? sort : 'title',
  }
}

export function writeCatalogFilters(filters: CatalogFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.query) params.set('q', filters.query)
  filters.genres.forEach((genre) => params.append('genre', genre))
  if (filters.minPrice !== null) params.set('min', String(filters.minPrice))
  if (filters.maxPrice !== null) params.set('max', String(filters.maxPrice))
  if (filters.inStock) params.set('stock', '1')
  if (filters.sort !== 'title') params.set('sort', filters.sort)
  return params
}

export function filterBooks(books: readonly Book[], filters: CatalogFilters): Book[] {
  const query = filters.query.trim().toLocaleLowerCase('ru').replaceAll('ё', 'е')
  const comparisons: Record<CatalogSort, (left: Book, right: Book) => number> = {
    title: (left, right) => left.title.localeCompare(right.title, 'ru'),
    'price-asc': (left, right) => left.price - right.price,
    'price-desc': (left, right) => right.price - left.price,
    rating: (left, right) => right.rating - left.rating,
    year: (left, right) => right.year - left.year,
  }
  return books.filter((book) =>
    (!query || `${book.title} ${book.author}`.toLocaleLowerCase('ru').replaceAll('ё', 'е').includes(query)) &&
    (filters.genres.length === 0 || book.genres.some((genre) => filters.genres.includes(genre))) &&
    (filters.minPrice === null || book.price >= filters.minPrice) &&
    (filters.maxPrice === null || book.price <= filters.maxPrice) &&
    (!filters.inStock || book.inStock),
  ).sort((left, right) => comparisons[filters.sort](left, right) || left.id.localeCompare(right.id))
}
