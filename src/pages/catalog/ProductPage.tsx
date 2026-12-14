import { useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { money, useTitle } from '../../app/format'
import { useShop } from '../../app/shop'
import { discountPercent } from '../../domain/cart'
import { books } from '../../storage/catalog'
import { BookCover } from './BookCover'
import './catalog.css'

function catalogPath(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'catalogSearch' in state &&
    typeof state.catalogSearch === 'string' && state.catalogSearch.startsWith('?')) {
    return `/${state.catalogSearch}`
  }
  return '/'
}

export function ProductPage() {
  const { id } = useParams()
  const location = useLocation()
  const book = books.find((item) => item.id === id)
  const { cart, add } = useShop()
  const [quantity, setQuantity] = useState(1)
  useTitle(book?.title ?? 'Товар не найден')
  if (!book) return <div className="empty-state"><h1>Товар не найден</h1><p>Книги с таким адресом нет в каталоге.</p><Link className="button" to="/">Перейти в каталог</Link></div>
  const inCart = cart.find((line) => line.productId === book.id)?.quantity ?? 0
  const availableQuantity = 10 - inCart
  const canAdd = book.inStock && quantity <= availableQuantity
  const discount = discountPercent(book)

  return (
    <>
      <Link className="text-link product-back" to={catalogPath(location.state)}>В каталог</Link>
      <article className="product-layout">
        <div className="product-cover"><BookCover book={book} /></div>
        <div className="product-details">
          <p className="product-genres">{book.genres.join(' / ')}</p>
          <h1 className="page-title">{book.title}</h1>
          <p className="product-author">{book.author}</p>
          <p className="product-rating"><span aria-hidden="true">★</span> Рейтинг {book.rating.toFixed(1)} из 5</p>
          <p className="product-description">{book.description}</p>
          <dl className="book-facts"><div><dt>Год издания</dt><dd>{book.year}</dd></div><div><dt>Страниц</dt><dd>{book.pages}</dd></div><div><dt>Артикул</dt><dd>{book.id}</dd></div></dl>
          <div className="product-purchase">
            <div className="product-price"><strong>{money(book.price)}</strong>{book.oldPrice !== null && <del>{money(book.oldPrice)}</del>}{discount > 0 && <span className="product-discount">Скидка {discount}%</span>}</div>
            {book.inStock ? <>
              <p className="availability">В наличии</p>
              <div className="product-actions">
                <label htmlFor="product-quantity">Количество<select id="product-quantity" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
                  {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => <option key={value} value={value}>{value}</option>)}
                </select></label>
                <button type="button" className="button" disabled={!canAdd} onClick={() => add(book, quantity)}>Добавить в корзину</button>
              </div>
              <p className="product-cart-note" role="status">{inCart > 0 ? `В корзине ${inCart} шт.` : 'До 10 экземпляров одной книги в корзине.'}</p>
              {!canAdd && <p className="range-hint">{availableQuantity === 0 ? 'В корзине уже 10 экземпляров этой книги.' : `Можно добавить ещё ${availableQuantity} шт. Уменьшите количество.`}</p>}
              {inCart > 0 && <Link className="text-link" to="/cart">Перейти в корзину</Link>}
            </> : <p className="product-unavailable">Нет в наличии. Добавление в корзину недоступно.</p>}
          </div>
        </div>
      </article>
    </>
  )
}
