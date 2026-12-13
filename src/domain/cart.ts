import type { Book, CartLine, CartSummary } from './types';

export function discountPercent(book: Book): number {
  if (book.oldPrice === null || book.oldPrice <= book.price) return 0;
  return Math.round((book.oldPrice - book.price) * 100 / book.oldPrice);
}

function validQuantity(quantity: number): boolean {
  return Number.isInteger(quantity) && quantity >= 1 && quantity <= 10;
}

export function addToCart(cart: CartLine[], book: Book, quantity: number): CartLine[] {
  if (!book.inStock || !validQuantity(quantity)) return cart;
  const existing = cart.find((line) => line.productId === book.id);
  if (!existing) return [...cart, { productId: book.id, quantity }];
  return cart.map((line) => line.productId === book.id
    ? { ...line, quantity: Math.min(10, line.quantity + quantity) }
    : line);
}

export function setQuantity(
  cart: CartLine[], productId: string, quantity: number, books: Book[],
): CartLine[] {
  if (!validQuantity(quantity)) return cart;
  const book = books.find((item) => item.id === productId);
  return cart.map((line) => {
    if (line.productId !== productId) return line;
    if (!book?.inStock && quantity > line.quantity) return line;
    return { ...line, quantity };
  });
}

export function summarizeCart(cart: CartLine[], books: Book[]): CartSummary {
  const rows = cart.map((line) => {
    const book = books.find((item) => item.id === line.productId);
    return { ...line, book, lineTotal: (book?.price ?? 0) * line.quantity };
  });
  const quantity = rows.reduce((sum, row) => sum + row.quantity, 0);
  const total = rows.reduce((sum, row) => sum + row.lineTotal, 0);
  const subtotal = rows.reduce((sum, row) => {
    if (!row.book) return sum;
    return sum + Math.max(row.book.price, row.book.oldPrice ?? 0) * row.quantity;
  }, 0);
  const canCheckout = rows.length > 0 && rows.every((row) =>
    row.book?.inStock && validQuantity(row.quantity));
  return { rows, quantity, subtotal, discount: subtotal - total, total, canCheckout };
}
