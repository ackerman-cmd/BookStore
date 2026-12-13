import { summarizeCart } from './cart';
import type { Book, CartLine, Customer, CustomerForm, Order } from './types';

export function validateCustomer(form: CustomerForm): {
  customer: Customer | null;
  errors: Partial<Record<keyof CustomerForm, string>>;
} {
  const errors: Partial<Record<keyof CustomerForm, string>> = {};
  const name = form.name.trim();
  const email = form.email.trim();
  const comment = form.comment.trim();
  const phone = form.phone.trim();
  const digits = phone.replace(/\D/g, '');
  const normalizedDigits = digits.startsWith('8') ? `7${digits.slice(1)}` : digits;
  if (name.length < 2 || name.length > 60) errors.name = 'Введите имя от 2 до 60 символов.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Введите email, например reader@example.ru.';
  if (!/^\+?[\d\s()-]+$/.test(phone) || (phone.startsWith('+') && !phone.startsWith('+7'))
    || !/^7\d{10}$/.test(normalizedDigits)) {
    errors.phone = 'Введите российский номер из 11 цифр с 7 или 8.';
  }
  if (comment.length > 300) errors.comment = 'Комментарий должен содержать не больше 300 символов.';
  if (form.method === 'delivery') {
    if (!form.city.trim()) errors.city = 'Укажите город.';
    if (!form.address.trim()) errors.address = 'Укажите адрес.';
  }
  if (Object.keys(errors).length > 0) return { customer: null, errors };
  const contacts = { name, email, phone: `+${normalizedDigits}`, comment };
  const customer: Customer = form.method === 'delivery'
    ? { ...contacts, method: 'delivery', city: form.city.trim(), address: form.address.trim() }
    : { ...contacts, method: 'pickup' };
  return { customer, errors };
}

export function createOrder(
  cart: CartLine[], books: Book[], customer: Customer, id: string, createdAt: string,
): Order {
  const summary = summarizeCart(cart, books);
  if (!summary.canCheckout) throw new Error('В корзине должны быть только доступные книги с количеством от 1 до 10.');
  if (!id.trim() || !Number.isFinite(Date.parse(createdAt))) throw new Error('Неверные данные заказа.');
  const checked = validateCustomer({ city: '', address: '', ...customer });
  if (!checked.customer) throw new Error('Проверьте данные покупателя.');
  const items = summary.rows.map((row) => {
    if (!row.book) throw new Error('Книга отсутствует в каталоге.');
    return {
      productId: row.book.id,
      title: row.book.title,
      author: row.book.author,
      unitPrice: row.book.price,
      quantity: row.quantity,
    };
  });
  return { id, createdAt, customer: checked.customer, items, total: summary.total };
}
