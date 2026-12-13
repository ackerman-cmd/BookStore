import { Link } from 'react-router-dom';
import { dateTime, money, useTitle } from '../../app/format';
import { useShop } from '../../app/shop';
import './sales.css';

export function OrdersPage() {
  useTitle('История заказов');
  const { orders } = useShop();
  const newestFirst = [...orders].sort((first, second) => second.createdAt.localeCompare(first.createdAt));

  return (
    <>
      <div className="sales-heading">
        <h1 className="page-title">История заказов</h1>
        <Link className="text-link" to="/">Перейти в каталог</Link>
      </div>
      {orders.length === 0 ? (
        <section className="empty-state">
          <h2>Ваша история ещё впереди</h2>
          <p>Здесь появятся заказы, оформленные в этом браузере.</p>
          <Link className="button" to="/">Выбрать книги</Link>
        </section>
      ) : (
        <ul className="sales-orders-list">
          {newestFirst.map((order) => (
            <li className="sales-order-card" key={order.id}>
              <div>
                <h2>Заказ № {order.id}</h2>
                <p><time dateTime={order.createdAt}>{dateTime(order.createdAt)}</time></p>
                <p>Позиций в заказе — {order.items.length}</p>
              </div>
              <div className="sales-order-card-total">
                <strong>{money(order.total)}</strong>
                <Link className="text-link" to={`/order/${encodeURIComponent(order.id)}`} aria-label={`Открыть заказ № ${order.id}`}>Открыть заказ</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
