import { describe, expect, it } from 'vitest';
import { createOrder, validateCustomer } from './checkout';
import type { Book, CustomerForm } from './types';

const form: CustomerForm = {
  name: ' Анна ', email: ' anna@example.ru ', phone: '8 (999) 123-45-67',
  method: 'pickup', city: 'Москва', address: 'Улица, 1', comment: ' Позвоните ',
};
const book: Book = {
  id: 'book', title: 'Книга', author: 'Автор', description: 'Описание.',
  price: 800, oldPrice: 1000, genres: ['Проза'], rating: 4.5,
  inStock: true, pages: 200, year: 2020, cover: '#123456',
};

describe('checkout domain', () => {
  it('reports all required contact errors on an empty form', () => {
    const result = validateCustomer({ ...form, name: '', email: '', phone: '' });
    expect(result.customer).toBeNull();
    expect(Object.keys(result.errors).sort()).toEqual(['email', 'name', 'phone']);
  });

  it('normalizes contacts and omits delivery fields for pickup', () => {
    expect(validateCustomer(form)).toEqual({
      customer: { name: 'Анна', email: 'anna@example.ru', phone: '+79991234567', method: 'pickup', comment: 'Позвоните' },
      errors: {},
    });
    expect(validateCustomer({ ...form, phone: '+7 999 123-45-67' }).customer?.phone).toBe('+79991234567');
  });

  it('requires both address fields for delivery', () => {
    expect(validateCustomer({ ...form, method: 'delivery', city: '', address: '' }).errors)
      .toEqual({ city: 'Укажите город.', address: 'Укажите адрес.' });
    expect(validateCustomer({ ...form, method: 'delivery' }).customer)
      .toMatchObject({ method: 'delivery', city: 'Москва', address: 'Улица, 1' });
  });

  it('checks name and comment boundaries and rejects malformed phones and email', () => {
    expect(validateCustomer({ ...form, name: 'А' }).errors.name).toBeDefined();
    expect(validateCustomer({ ...form, name: 'А'.repeat(60), comment: 'б'.repeat(300) }).customer).not.toBeNull();
    expect(validateCustomer({ ...form, name: 'А'.repeat(61), comment: 'б'.repeat(301) }).errors)
      .toHaveProperty('comment');
    for (const phone of ['12345', '+1 (999) 123-45-67', '+7abc9991234567', '7+9991234567', '++79991234567', '+8 (999) 123-45-67']) {
      expect(validateCustomer({ ...form, phone }).errors.phone).toBeDefined();
    }
    expect(validateCustomer({ ...form, email: 'a@@b.ru' }).errors.email).toBeDefined();
  });

  it('creates independent snapshots and supports distinct repeated orders', () => {
    const customer = validateCustomer(form).customer;
    if (!customer) throw new Error('Invalid test fixture');
    const cart = [{ productId: book.id, quantity: 2 }];
    const first = createOrder(cart, [book], customer, 'first', '2026-12-13T10:00:00.000Z');
    const second = createOrder(cart, [book], customer, 'second', '2026-12-13T10:01:00.000Z');
    customer.name = 'Другое имя';
    expect(first.customer.name).toBe('Анна');
    expect(first.items).toEqual([{ productId: book.id, title: 'Книга', author: 'Автор', unitPrice: 800, quantity: 2 }]);
    expect(first.total).toBe(1600);
    expect(second.id).not.toBe(first.id);
    expect(createOrder(cart, [{ ...book, price: 900 }], customer, 'third', first.createdAt).total).toBe(1800);
    expect(first.total).toBe(1600);
  });

  it('rejects empty or invalid carts and invalid order metadata', () => {
    const customer = validateCustomer(form).customer;
    if (!customer) throw new Error('Invalid test fixture');
    const date = '2026-12-13T10:00:00.000Z';
    expect(() => createOrder([], [book], customer, 'first', date)).toThrow();
    expect(() => createOrder([{ productId: book.id, quantity: 11 }], [book], customer, 'first', date)).toThrow();
    expect(() => createOrder([{ productId: book.id, quantity: 1 }], [{ ...book, inStock: false }], customer, 'first', date)).toThrow();
    expect(() => createOrder([{ productId: 'missing', quantity: 1 }], [book], customer, 'first', date)).toThrow();
    expect(() => createOrder([{ productId: book.id, quantity: 1 }], [book], customer, '', date)).toThrow();
  });
});
