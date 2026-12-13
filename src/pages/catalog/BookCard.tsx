import { Link, useLocation } from 'react-router-dom'
import { money } from '../../app/format'
import { useShop } from '../../app/shop'
import { discountPercent } from '../../domain/cart'
import type { Book } from '../../domain/types'
import { BookCover } from './BookCover'

export function BookCard({ book }: { book: Book }) {
  const { cart, add } = useShop()
  const location = useLocation()
  const catalogState = { catalogSearch: location.search }
  const quantity = cart.find((line) => line.productId === book.id)?.quantity ?? 0
  const discount = discountPercent(book)
  return (
    <article className="book-card">
      <Link to={`/product/${book.id}`} state={catalogState} className="book-cover-link" aria-label={`Подробнее о книге «${book.title}»`}>
        <BookCover book={book} />
        {discount > 0 && <span className="book-discount">−{discount}%</span>}
      </Link>
      <div className="book-card-info">
        <span className="book-rating"><span aria-hidden="true">★</span> {book.rating.toFixed(1)} <span className="book-year">/ {book.year}</span></span>
        <h2><Link to={`/product/${book.id}`} state={catalogState}>{book.title}</Link></h2>
        <p className="book-author">{book.author}</p>
        <div className="book-card-bottom">
          <div className="book-price"><strong>{money(book.price)}</strong>{book.oldPrice !== null && <del>{money(book.oldPrice)}</del>}</div>
          {book.inStock ? (
            <button type="button" className="button card-add" disabled={quantity >= 10} aria-label={`Добавить «${book.title}» в корзину`}
              onClick={() => add(book, 1)}>
              {quantity >= 10 ? 'В корзине 10' : quantity > 0 ? `В корзине ${quantity} · ещё +1` : 'В корзину'}
            </button>
          ) : <span className="out-of-stock">Нет в наличии</span>}
        </div>
        <span className="sr-only" role="status">{quantity > 0 ? `«${book.title}» в корзине ${quantity} шт.` : ''}</span>
      </div>
    </article>
  )
}
