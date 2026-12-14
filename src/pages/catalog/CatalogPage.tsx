import { useSearchParams } from 'react-router-dom'
import { useTitle } from '../../app/format'
import { filterBooks, isCatalogSort, readCatalogFilters, writeCatalogFilters, type CatalogFilters as Filters } from '../../domain/catalog'
import { books } from '../../storage/catalog'
import { BookCard } from './BookCard'
import { CatalogFilters } from './CatalogFilters'
import './catalog.css'

export function CatalogPage() {
  useTitle('Каталог книг')
  const [params, setParams] = useSearchParams()
  const filters = readCatalogFilters(params)
  const visibleBooks = filterBooks(books, filters)
  function update(next: Filters) { setParams(writeCatalogFilters(next)) }
  function reset() { setParams(new URLSearchParams()) }

  return (
    <>
      <h1 className="page-title catalog-intro">Каталог книг</h1>
      <div className="catalog-layout">
        <CatalogFilters filters={filters} onChange={update} onReset={reset} />
        <section className="catalog-results" aria-label="Каталог книг">
          <div className="catalog-search">
            <label htmlFor="catalog-search" className="sr-only">Поиск по названию или автору</label>
            <span className="search-symbol" aria-hidden="true" />
            <input id="catalog-search" type="search" placeholder="Название книги или автор" value={filters.query}
              onChange={(event) => update({ ...filters, query: event.target.value })} />
          </div>
          <div className="catalog-toolbar">
            <p role="status">Найдено книг <strong>{visibleBooks.length}</strong></p>
            <label>Сортировка<select value={filters.sort} onChange={(event) => {
              if (isCatalogSort(event.target.value)) update({ ...filters, sort: event.target.value })
            }}>
              <option value="title">По названию</option><option value="price-asc">Сначала дешевле</option>
              <option value="price-desc">Сначала дороже</option><option value="rating">По рейтингу</option><option value="year">Сначала новее</option>
            </select></label>
          </div>
          {visibleBooks.length > 0 ? <div className="book-grid">{visibleBooks.map((book) => <BookCard key={book.id} book={book} />)}</div> : (
            <div className="empty-state"><h2>Книги не найдены</h2><p>Попробуйте другое название, автора или измените фильтры.</p><button type="button" className="button" onClick={reset}>Сбросить фильтры</button></div>
          )}
        </section>
      </div>
    </>
  )
}
