import { createContext, useContext } from 'react'
import type { Book, CartLine, CartSummary, Customer, Order } from '../domain/types'

export interface Shop {
  cart: CartLine[]
  orders: Order[]
  summary: CartSummary
  error: string
  add: (book: Book, quantity: number) => void
  change: (productId: string, quantity: number) => void
  remove: (productId: string) => void
  checkout: (customer: Customer) => Promise<Order>
}

export const ShopContext = createContext<Shop | null>(null)

export function useShop(): Shop {
  const shop = useContext(ShopContext)
  if (!shop) throw new Error('Для работы магазина нужен ShopProvider')
  return shop
}

