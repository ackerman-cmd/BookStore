import catalogData from '../data/books.json'
import { genres } from '../domain/catalog'
import type { Book } from '../domain/types'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

function isNonemptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function isBook(value: unknown): value is Book {
  if (!isRecord(value)) return false
  return isNonemptyString(value.id) && isNonemptyString(value.title) &&
    isNonemptyString(value.author) && isNonemptyString(value.description) &&
    isPositiveInteger(value.price) &&
    (value.oldPrice === null || (isPositiveInteger(value.oldPrice) && value.oldPrice > value.price)) &&
    Array.isArray(value.genres) && value.genres.length > 0 &&
    value.genres.every((genre: unknown) => typeof genre === 'string' && genres.includes(genre)) &&
    typeof value.rating === 'number' && value.rating >= 0 && value.rating <= 5 &&
    Math.abs(value.rating * 10 - Math.round(value.rating * 10)) < 0.00001 &&
    typeof value.inStock === 'boolean' && isPositiveInteger(value.pages) &&
    isPositiveInteger(value.year) && isNonemptyString(value.cover)
}

export function parseCatalog(value: unknown): Book[] {
  if (!Array.isArray(value) || !value.every(isBook)) throw new Error('Проверьте поля книг в books.json.')
  const ids = value.map((book) => book.id)
  if (new Set(ids).size !== ids.length) throw new Error('Идентификаторы книг должны быть уникальными.')
  return value
}

export const books: Book[] = parseCatalog(catalogData)
