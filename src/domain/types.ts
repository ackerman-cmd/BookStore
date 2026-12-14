export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  price: number;
  oldPrice: number | null;
  genres: string[];
  rating: number;
  inStock: boolean;
  pages: number;
  year: number;
  cover: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CustomerForm {
  name: string;
  email: string;
  phone: string;
  method: 'pickup' | 'delivery';
  city: string;
  address: string;
  comment: string;
}

interface CustomerContacts {
  name: string;
  email: string;
  phone: string;
  comment: string;
}

export type Customer = CustomerContacts & (
  | { method: 'pickup' }
  | { method: 'delivery'; city: string; address: string }
);

export interface OrderItem {
  productId: string;
  title: string;
  author: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: Customer;
  items: OrderItem[];
  total: number;
}

export interface CartRow extends CartLine {
  book: Book | undefined;
  lineTotal: number;
}

export interface CartSummary {
  rows: CartRow[];
  quantity: number;
  subtotal: number;
  discount: number;
  total: number;
  canCheckout: boolean;
}
