import type { CartLine, Customer, Order, OrderItem } from '../domain/types';

export const STORAGE_KEYS = {
  cart: 'polka.cart',
  orders: 'polka.orders',
  purchase: 'polka.purchase',
};

function parse(value: string | null): unknown {
  try { return value === null ? null : JSON.parse(value); }
  catch { return null; }
}

function read(storage: Storage, key: string): unknown {
  try { return parse(storage.getItem(key)); }
  catch { return null; }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isQuantity(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 10;
}

function isMoney(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isCartLine(value: unknown): value is CartLine {
  return isRecord(value) && isText(value.productId) && isQuantity(value.quantity);
}

function isCustomer(value: unknown): value is Customer {
  if (!isRecord(value) || !isText(value.name) || value.name.trim().length < 2
    || value.name.length > 60 || typeof value.email !== 'string'
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email)
    || typeof value.phone !== 'string' || !/^\+7\d{10}$/.test(value.phone)
    || typeof value.comment !== 'string' || value.comment.length > 300) return false;
  if (value.method === 'pickup') return !('city' in value) && !('address' in value);
  return value.method === 'delivery' && isText(value.city) && isText(value.address);
}

function isOrderItem(value: unknown): value is OrderItem {
  return isRecord(value) && isText(value.productId) && isText(value.title)
    && isText(value.author) && isMoney(value.unitPrice) && isQuantity(value.quantity);
}

function isOrder(value: unknown): value is Order {
  if (!isRecord(value) || !isText(value.id) || typeof value.createdAt !== 'string'
    || !/^\d{4}-\d{2}-\d{2}T/.test(value.createdAt)
    || !Number.isFinite(Date.parse(value.createdAt)) || !isCustomer(value.customer)
    || !Array.isArray(value.items) || value.items.length === 0
    || !value.items.every(isOrderItem) || !isMoney(value.total)) return false;
  return value.total === value.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
    && new Set(value.items.map((item) => item.productId)).size === value.items.length;
}

function isOrders(value: unknown): value is Order[] {
  return Array.isArray(value) && value.every(isOrder)
    && new Set(value.map((order) => order.id)).size === value.length;
}

function pendingOrders(storage: Storage): Order[] | null {
  const pending = read(storage, STORAGE_KEYS.purchase);
  if (!isRecord(pending) || !isOrders(pending.orders)) return null;
  return pending.orders;
}

function finishPurchase(storage: Storage, orders: Order[]): void {
  storage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  storage.setItem(STORAGE_KEYS.cart, '[]');
  storage.removeItem(STORAGE_KEYS.purchase);
}

export function readCart(storage: Storage): CartLine[] {
  if (pendingOrders(storage) !== null) return [];
  const value = read(storage, STORAGE_KEYS.cart);
  if (!Array.isArray(value) || !value.every(isCartLine)) return [];
  const quantities = new Map<string, number>();
  for (const line of value) {
    quantities.set(line.productId, Math.min(10, (quantities.get(line.productId) ?? 0) + line.quantity));
  }
  return Array.from(quantities, ([productId, quantity]) => ({ productId, quantity }));
}

export function readOrders(storage: Storage): Order[] {
  const pending = pendingOrders(storage);
  if (pending !== null) return pending;
  const value = read(storage, STORAGE_KEYS.orders);
  return isOrders(value) ? value : [];
}

export function saveCart(storage: Storage, cart: CartLine[]): void {
  if (!cart.every(isCartLine)) throw new Error('В корзине есть некорректные данные.');
  const pending = pendingOrders(storage);
  if (pending !== null) finishPurchase(storage, pending);
  storage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart.map(({ productId, quantity }) => ({ productId, quantity }))));
}

export function savePurchase(storage: Storage, order: Order, existingOrders: Order[]): void {
  if (!isOrder(order) || !isOrders(existingOrders)) throw new Error('В заказе есть некорректные данные.');
  const currentOrders = readOrders(storage);
  const orders = [...currentOrders, ...existingOrders.filter((previous) =>
    !currentOrders.some((current) => current.id === previous.id))];
  if (orders.some((previous) => previous.id === order.id)) throw new Error('Номер заказа уже используется.');
  const nextOrders = [order, ...orders];
  // One atomic setItem commits both the new order and the intent to empty the cart.
  storage.setItem(STORAGE_KEYS.purchase, JSON.stringify({ orders: nextOrders }));
  try { finishPurchase(storage, nextOrders); }
  catch { /* The durable journal remains authoritative until the next successful write. */ }
}
