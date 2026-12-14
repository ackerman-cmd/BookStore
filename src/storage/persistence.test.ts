import { describe, expect, it } from 'vitest';
import type { Order } from '../domain/types';
import { readCart, readOrders, saveCart, savePurchase, STORAGE_KEYS } from './persistence';

class MemoryStorage implements Storage {
  private readonly data = new Map<string, string>();
  failKey: string | null = null;

  get length(): number { return this.data.size; }
  clear(): void { this.data.clear(); }
  getItem(key: string): string | null { return this.data.get(key) ?? null; }
  key(index: number): string | null { return Array.from(this.data.keys())[index] ?? null; }
  removeItem(key: string): void { this.data.delete(key); }
  setItem(key: string, value: string): void {
    if (key === this.failKey) throw new Error('Storage quota exceeded');
    this.data.set(key, value);
  }
}

function order(id: string): Order {
  return {
    id, createdAt: '2026-12-13T10:00:00.000Z', total: 1600,
    customer: { method: 'pickup', name: 'Анна', email: 'anna@example.ru', phone: '+79991234567', comment: '' },
    items: [{ productId: 'book', title: 'Книга', author: 'Автор', unitPrice: 800, quantity: 2 }],
  };
}

describe('local persistence', () => {
  it('treats broken JSON and wrong nested schemas as empty storage', () => {
    const storage = new MemoryStorage();
    for (const invalid of ['{', '{}', 'null', '[{"productId":"a","quantity":11}]']) {
      storage.setItem(STORAGE_KEYS.cart, invalid);
      expect(readCart(storage)).toEqual([]);
    }
    for (const invalid of ['{', '{}', JSON.stringify([{ ...order('first'), customer: {} }]),
      JSON.stringify([{ ...order('first'), total: 1 }]),
      JSON.stringify([{ ...order('first'), items: [{ productId: 'a', quantity: 1 }] }])]) {
      storage.setItem(STORAGE_KEYS.orders, invalid);
      expect(readOrders(storage)).toEqual([]);
    }
  });

  it('persists cart identity and quantity only and merges duplicated legacy lines', () => {
    const storage = new MemoryStorage();
    saveCart(storage, [{ productId: 'book', quantity: 2 }]);
    expect(readCart(storage)).toEqual([{ productId: 'book', quantity: 2 }]);
    storage.setItem(STORAGE_KEYS.cart, JSON.stringify([
      { productId: 'book', quantity: 8, price: 999 }, { productId: 'book', quantity: 4 },
    ]));
    expect(readCart(storage)).toEqual([{ productId: 'book', quantity: 10 }]);
  });

  it('saves two separate orders, clears the cart and prevents duplicate ids', () => {
    const storage = new MemoryStorage();
    saveCart(storage, [{ productId: 'book', quantity: 2 }]);
    savePurchase(storage, order('first'), []);
    savePurchase(storage, order('second'), readOrders(storage));
    expect(readCart(storage)).toEqual([]);
    expect(readOrders(storage).map((purchase) => purchase.id)).toEqual(['second', 'first']);
    expect(storage.getItem(STORAGE_KEYS.purchase)).toBeNull();
    expect(() => savePurchase(storage, order('first'), readOrders(storage))).toThrow();
  });

  it('keeps the existing cart and history when the initial journal write fails', () => {
    const storage = new MemoryStorage();
    saveCart(storage, [{ productId: 'book', quantity: 2 }]);
    storage.failKey = STORAGE_KEYS.purchase;
    expect(() => savePurchase(storage, order('first'), [])).toThrow();
    expect(readCart(storage)).toEqual([{ productId: 'book', quantity: 2 }]);
    expect(readOrders(storage)).toEqual([]);
  });

  it('exposes an atomic purchase through the journal when finalizing orders fails', () => {
    const storage = new MemoryStorage();
    saveCart(storage, [{ productId: 'book', quantity: 2 }]);
    storage.failKey = STORAGE_KEYS.orders;
    savePurchase(storage, order('first'), []);
    expect(readCart(storage)).toEqual([]);
    expect(readOrders(storage)).toEqual([order('first')]);
    expect(() => saveCart(storage, [{ productId: 'book', quantity: 1 }])).toThrow();
    storage.failKey = null;
    expect(readOrders(storage)).toEqual([order('first')]);
    expect(readCart(storage)).toEqual([]);
    saveCart(storage, [{ productId: 'book', quantity: 1 }]);
    expect(storage.getItem(STORAGE_KEYS.purchase)).toBeNull();
    expect(readCart(storage)).toEqual([{ productId: 'book', quantity: 1 }]);
  });

  it('recovers after the order was saved but cart clearing was interrupted', () => {
    const storage = new MemoryStorage();
    saveCart(storage, [{ productId: 'book', quantity: 2 }]);
    storage.failKey = STORAGE_KEYS.cart;
    savePurchase(storage, order('first'), []);
    expect(readCart(storage)).toEqual([]);
    expect(readOrders(storage)).toEqual([order('first')]);
    storage.failKey = null;
    expect(readCart(storage)).toEqual([]);
    saveCart(storage, []);
    expect(storage.getItem(STORAGE_KEYS.purchase)).toBeNull();
  });
});
