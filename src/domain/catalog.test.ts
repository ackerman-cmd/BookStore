import { describe, expect, it } from 'vitest'
import { books, parseCatalog } from '../storage/catalog'
import { filterBooks, readCatalogFilters, writeCatalogFilters } from './catalog'

describe('каталог', () => {
  it('содержит разнообразные валидные книги', () => {
    expect(books).toHaveLength(32)
    expect(new Set(books.map((book) => book.author)).size).toBeGreaterThanOrEqual(8)
    expect(new Set(books.flatMap((book) => book.genres)).size).toBeGreaterThanOrEqual(4)
    expect(books.some((book) => !book.inStock)).toBe(true)
    expect(books.some((book) => book.oldPrice !== null)).toBe(true)
    expect(() => parseCatalog([{ id: 'broken' }])).toThrow()
    expect(() => parseCatalog([books[0], books[0]])).toThrow()
  })

  it('восстанавливает все фильтры из URL после сериализации', () => {
    const params = new URLSearchParams('q=Толстой&genre=Роман&genre=Фантастика&min=500&max=1500&stock=1&sort=price-asc')
    const filters = readCatalogFilters(params)
    expect(readCatalogFilters(writeCatalogFilters(filters))).toEqual(filters)
    const result = filterBooks(books, filters)
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((book) => book.inStock && book.price >= 500 && book.price <= 1500)).toBe(true)
    expect(result.map((book) => book.price)).toEqual(result.map((book) => book.price).sort((a, b) => a - b))
  })

  it('ищет по автору и названию без учёта регистра и краевых пробелов', () => {
    expect(filterBooks(books, readCatalogFilters(new URLSearchParams('q=  БУЛГАКОВ  '))).map((book) => book.id)).toEqual(['master-margarita'])
    expect(filterBooks(books, readCatalogFilters(new URLSearchParams('q=Белые ночи'))).map((book) => book.id)).toEqual(['white-nights'])
  })

  it('выбирает любой из жанров и не изменяет исходный массив', () => {
    const before = books.map((book) => book.id)
    const result = filterBooks(books, readCatalogFilters(new URLSearchParams('genre=Поэзия&genre=Детектив&sort=rating')))
    expect(result.some((book) => book.genres.includes('Поэзия'))).toBe(true)
    expect(result.some((book) => book.genres.includes('Детектив'))).toBe(true)
    expect(books.map((book) => book.id)).toEqual(before)
    expect(result.map((book) => book.rating)).toEqual(result.map((book) => book.rating).sort((a, b) => b - a))
  })

  it('безопасно обрабатывает неверные query и пустой диапазон', () => {
    const filters = readCatalogFilters(new URLSearchParams('sort=nope&min=NaN&max=-1&genre=nope&stock=false'))
    expect(filters).toEqual({ query: '', genres: [], minPrice: null, maxPrice: null, inStock: false, sort: 'title' })
    expect(filterBooks(books, readCatalogFilters(new URLSearchParams('min=2000&max=100')))).toEqual([])
  })
})
