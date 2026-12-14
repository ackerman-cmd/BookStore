import { Link, useParams } from 'react-router-dom';
import { dateTime, money, useTitle } from '../../app/format';
import { useShop } from '../../app/shop';
import './sales.css';

export function OrderPage() {
  const { id } = useParams();
  const { orders } = useShop();
  const order = orders.find((entry) => entry.id === id);
  useTitle(order ? `Заказ № ${order.id}` : 'Заказ не найден');

  if (!order) {
    return (
      <section className="empty-state">
        <h1 className="page-title">Заказ не найден</h1>
        <p>В этом браузере нет заказа с таким номером.</p>
        <Link className="button" to="/orders">К истории заказов</Link>
      </section>
    );
  }

  const { customer } = order;
  return (
    <>
      <div className="sales-heading">
        <h1 className="page-title">Заказ № {order.id}</h1>
        <Link className="text-link" to="/orders">Все заказы</Link>
      </div>
      <p className="sales-order-meta">Оформлен <time dateTime={order.createdAt}>{dateTime(order.createdAt)}</time> · сохранён в этом браузере</p>
      <section className="sales-order-section" aria-labelledby="order-items-heading">
        <h2 id="order-items-heading">Книги в заказе</h2>
        <ul className="sales-order-items">
          {order.items.map((item) => (
            <li key={item.productId}>
              <div><h3>{item.title}</h3><p>{item.author}</p></div>
              <span className="sales-order-item-price">{item.quantity} шт. × {money(item.unitPrice)}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="sales-order-section" aria-labelledby="order-customer-heading">
        <h2 id="order-customer-heading">Данные заказа</h2>
        <dl className="sales-order-customer">
          <div><dt>Покупатель</dt><dd>{customer.name}</dd></div>
          <div><dt>Email</dt><dd><a className="text-link" href={`mailto:${customer.email}`}>{customer.email}</a></dd></div>
          <div><dt>Телефон</dt><dd><a className="text-link" href={`tel:${customer.phone}`}>{customer.phone}</a></dd></div>
          <div><dt>Получение</dt><dd>{customer.method === 'delivery' ? 'Доставка' : 'Самовывоз'}</dd></div>
          {customer.method === 'delivery' ? (
            <>
              <div><dt>Город</dt><dd>{customer.city}</dd></div>
              <div><dt>Адрес</dt><dd>{customer.address}</dd></div>
            </>
          ) : null}
          {customer.comment ? <div><dt>Комментарий</dt><dd>{customer.comment}</dd></div> : null}
          <div className="sales-order-total"><dt>Итого</dt><dd>{money(order.total)}</dd></div>
        </dl>
      </section>
      <Link className="button secondary" to="/">Продолжить выбирать книги</Link>
    </>
  );
}
