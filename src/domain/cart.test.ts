import { describe, expect, it } from 'vitest';
import { addToCart, discountPercent, setQuantity, summarizeCart } from './cart';
import type { Book } from './types';

const book: Book = {
  id: 'book', title: 'Книга', author: 'Автор', description: 'Описание.',
  price: 800, oldPrice: 1000, genres: ['Проза'], rating: 4.5,
  inStock: true, pages: 200, year: 2020, cover: '#123456',
};

describe('cart domain', () => {
  it('adds and combines lines without changing the source cart and caps quantity at ten', () => {
    const cart = [{ productId: book.id, quantity: 8 }];
    expect(addToCart(cart, book, 5)).toEqual([{ productId: book.id, quantity: 10 }]);
    expect(cart[0]?.quantity).toBe(8);
    expect(addToCart([], book, 2)).toEqual([{ productId: book.id, quantity: 2 }]);
  });

  it('rejects unavailable books and invalid quantities', () => {
    expect(addToCart([], { ...book, inStock: false }, 1)).toEqual([]);
    for (const quantity of [0, -1, 11, 1.5, Number.NaN]) {
      expect(addToCart([], book, quantity)).toEqual([]);
      expect(setQuantity([{ productId: book.id, quantity: 2 }], book.id, quantity, [book]))
        .toEqual([{ productId: book.id, quantity: 2 }]);
    }
  });

  it('lets unavailable books stay visible and decrease in quantity while preventing increases', () => {
    const unavailable = { ...book, inStock: false };
    const cart = [{ productId: book.id, quantity: 2 }];
    expect(setQuantity(cart, book.id, 3, [unavailable])).toEqual(cart);
    expect(setQuantity(cart, book.id, 1, [unavailable])[0]?.quantity).toBe(1);
    expect(summarizeCart(cart, [unavailable]).canCheckout).toBe(false);
    expect(summarizeCart(cart, []).rows[0]?.book).toBeUndefined();
    expect(summarizeCart(cart, []).canCheckout).toBe(false);
  });

  it('calculates totals from current prices, with discount and quantity', () => {
    const summary = summarizeCart([{ productId: book.id, quantity: 3 }], [book]);
    expect(summary).toMatchObject({ quantity: 3, subtotal: 3000, discount: 600, total: 2400, canCheckout: true });
    expect(summary.rows[0]?.lineTotal).toBe(2400);
    expect(summarizeCart([{ productId: book.id, quantity: 3 }], [{ ...book, price: 700 }]).total).toBe(2100);
    expect(summarizeCart([], [book]).canCheckout).toBe(false);
  });

  it('derives percentage only from a genuine old price', () => {
    expect(discountPercent(book)).toBe(20);
    expect(discountPercent({ ...book, price: 185, oldPrice: 200 })).toBe(8);
    expect(discountPercent({ ...book, oldPrice: null })).toBe(0);
    expect(discountPercent({ ...book, oldPrice: 700 })).toBe(0);
  });
});
