import { Link } from 'react-router-dom';
import { money, useTitle } from '../../app/format';
import { useShop } from '../../app/shop';
import { OrderSummary } from './OrderSummary';
import './sales.css';

const quantities = Array.from({ length: 10 }, (_, index) => index + 1);

export function CartPage() {
  useTitle('Корзина');
  const { summary, change, remove } = useShop();

  return (
    <>
      <div className="sales-heading">
        <h1 className="page-title">Корзина</h1>
        <Link className="text-link" to="/">Продолжить выбирать</Link>
      </div>
      {summary.rows.length === 0 ? (
        <section className="empty-state">
          <h2>Пока ни одной книги</h2>
          <p>Найдите следующую историю в нашем каталоге.</p>
          <Link className="button" to="/">Перейти в каталог</Link>
        </section>
      ) : (
        <div className="sales-layout">
          <ul className="sales-cart-list">
            {summary.rows.map(({ productId, book, quantity, lineTotal }) => (
              <li className="sales-cart-row" key={productId}>
                <div className="sales-cart-book">
                  {book ? (
                    <h2><Link to={`/product/${encodeURIComponent(productId)}`}>{book.title}</Link></h2>
                  ) : <h2>Книга удалена из каталога</h2>}
                  {book ? <p>{book.author}</p> : <p>Артикул {productId}</p>}
                  <p className="sales-unit-price">{book ? `${money(book.price)} за штуку` : 'Цена недоступна'}</p>
                  {!book?.inStock ? (
                    <p className="sales-warning">{book ? 'Нет в наличии. Удалите книгу, чтобы оформить заказ.' : 'Удалите эту позицию, чтобы оформить заказ.'}</p>
                  ) : null}
                </div>
                <div className="sales-cart-actions">
                  <label className="sales-quantity" htmlFor={`quantity-${productId}`}>
                    Количество
                    <select
                      id={`quantity-${productId}`}
                      value={quantity}
                      onChange={(event) => change(productId, Number(event.target.value))}
                    >
                      {quantities.map((value) => (
                        <option key={value} value={value} disabled={!book?.inStock && value > quantity}>{value}</option>
                      ))}
                    </select>
                  </label>
                  <strong className="sales-line-total">{book ? money(lineTotal) : '—'}</strong>
                  <button className="sales-remove" type="button" onClick={() => remove(productId)} aria-label={`Удалить ${book?.title ?? 'недоступную книгу'} из корзины`}>
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <OrderSummary summary={summary}>
            {summary.canCheckout ? (
              <Link className="button" to="/checkout">Перейти к оформлению</Link>
            ) : (
              <>
                <p className="sales-warning">Для оформления удалите недоступные книги.</p>
                <button className="button" type="button" disabled>Перейти к оформлению</button>
              </>
            )}
          </OrderSummary>
        </div>
      )}
    </>
  );
}
