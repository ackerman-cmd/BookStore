import { describe, expect, it } from 'vitest'
import { books, parseCatalog } from '../storage/catalog'
import { filterBooks, readCatalogFilters, writeCatalogFilters } from './catalog'
import type { Book } from './types'

const sampleBook: Book = {
  id: 'sample',
  title: 'Тёплый север',
  author: 'Фёдор Читатель',
  description: 'Описание тестовой книги.',
  price: 600,
  oldPrice: null,
  genres: ['Роман'],
  rating: 4.5,
  inStock: true,
  pages: 200,
  year: 2020,
  cover: '#153b35',
}

const fixture: Book[] = [
  { ...sampleBook, id: 'north' },
  { ...sampleBook, id: 'another', title: 'Ещё одна история', price: 400, rating: 4.9 },
  { ...sampleBook, id: 'white-nights', title: 'Белые ночи', author: 'Анна Поэт', genres: ['Поэзия'], inStock: false },
  { ...sampleBook, id: 'letters', title: 'Письма', author: 'Лев Толстой', price: 900, year: 2023 },
  { ...sampleBook, id: 'planet', title: 'Планета', author: 'Алексей Толстой', genres: ['Фантастика'], price: 1200, year: 2025 },
  { ...sampleBook, id: 'river', title: 'Ночь у реки', author: 'Михаил Булгаков', genres: ['Детектив'], rating: 4.8 },
]

describe('каталог', () => {
  it('содержит разнообразные валидные книги', () => {
    expect(books.length).toBeGreaterThanOrEqual(24)
    expect(books.length).toBeLessThanOrEqual(40)
    expect(new Set(books.map((book) => book.author)).size).toBeGreaterThanOrEqual(8)
    expect(new Set(books.flatMap((book) => book.genres)).size).toBeGreaterThanOrEqual(4)
    expect(books.some((book) => !book.inStock)).toBe(true)
    expect(books.some((book) => book.oldPrice !== null)).toBe(true)
    expect(() => parseCatalog([{ id: 'broken' }])).toThrow()
    expect(() => parseCatalog([sampleBook, sampleBook])).toThrow()
  })

  it('восстанавливает все фильтры из URL после сериализации', () => {
    const params = new URLSearchParams('q=Толстой&genre=Роман&genre=Фантастика&min=500&max=1500&stock=1&sort=price-asc')
    const filters = readCatalogFilters(params)
    expect(readCatalogFilters(writeCatalogFilters(filters))).toEqual(filters)
    const result = filterBooks(fixture, filters)
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((book) => book.inStock && book.price >= 500 && book.price <= 1500)).toBe(true)
    expect(result.map((book) => book.price)).toEqual(result.map((book) => book.price).sort((a, b) => a - b))
  })

  it('ищет по автору и названию без учёта регистра и краевых пробелов', () => {
    expect(filterBooks(fixture, readCatalogFilters(new URLSearchParams('q=  БУЛГАКОВ  '))).map((book) => book.id)).toEqual(['river'])
    expect(filterBooks(fixture, readCatalogFilters(new URLSearchParams('q=Белые ночи'))).map((book) => book.id)).toEqual(['white-nights'])
    expect(filterBooks(fixture, readCatalogFilters(new URLSearchParams('q=Федор Читатель')))).toHaveLength(2)
    expect(filterBooks(fixture, readCatalogFilters(new URLSearchParams('q=теплый север'))).map((book) => book.id)).toEqual(['north'])
  })

  it('выбирает любой из жанров и не изменяет исходный массив', () => {
    const before = fixture.map((book) => book.id)
    const result = filterBooks(fixture, readCatalogFilters(new URLSearchParams('genre=Поэзия&genre=Детектив&sort=rating')))
    expect(result.some((book) => book.genres.includes('Поэзия'))).toBe(true)
    expect(result.some((book) => book.genres.includes('Детектив'))).toBe(true)
    expect(fixture.map((book) => book.id)).toEqual(before)
    expect(result.map((book) => book.rating)).toEqual(result.map((book) => book.rating).sort((a, b) => b - a))
  })

  it('безопасно обрабатывает неверные query и пустой диапазон', () => {
    const filters = readCatalogFilters(new URLSearchParams('sort=nope&min=NaN&max=-1&genre=nope&stock=false'))
    expect(filters).toEqual({ query: '', genres: [], minPrice: null, maxPrice: null, inStock: false, sort: 'title' })
    expect(filterBooks(fixture, readCatalogFilters(new URLSearchParams('min=2000&max=100')))).toEqual([])
  })
})
