import { useEffect, useState, type ReactNode } from 'react'
import { addToCart, setQuantity, summarizeCart } from '../domain/cart'
import { createOrder } from '../domain/checkout'
import type { CartLine, Customer, Order } from '../domain/types'
import { books } from '../storage/catalog'
import { readCart, readOrders, saveCart, savePurchase, STORAGE_KEYS } from '../storage/persistence'
import { ShopContext } from './shop'

function readSnapshot() {
  const storage = window.localStorage
  return { cart: readCart(storage), orders: readOrders(storage) }
}

const storageMessage = 'Не удалось сохранить изменения. Проверьте доступ к хранилищу браузера и свободное место.'

// Under localhost and HTTPS this also serializes purchases made in separate tabs.
async function withShopLock<T>(action: () => T): Promise<T> {
  if (navigator.locks) return navigator.locks.request('polka.shop', action)
  return action()
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<{ cart: CartLine[]; orders: Order[] }>(() => {
    try { return readSnapshot() }
    catch { return { cart: [], orders: [] } }
  })
  const [error, setError] = useState('')

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === null || Object.values(STORAGE_KEYS).includes(event.key)) {
        try { setSnapshot(readSnapshot()) }
        catch { setError('Не удалось прочитать данные магазина в этом браузере.') }
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function updateCart(edit: (current: CartLine[]) => CartLine[]) {
    void withShopLock(() => {
      const current = readSnapshot()
      const cart = edit(current.cart)
      saveCart(window.localStorage, cart)
      setSnapshot({ ...current, cart })
      setError('')
    }).catch(() => setError(storageMessage))
  }

  function checkout(customer: Customer) {
    return withShopLock(() => {
      let current: ReturnType<typeof readSnapshot>
      try { current = readSnapshot() }
      catch { throw new Error(storageMessage) }

      // Local numbers stay short enough to read aloud during pickup.
      const lastNumber = current.orders.reduce((max, order) => {
        const numericId = Number(order.id)
        return Number.isSafeInteger(numericId) ? Math.max(max, numericId) : max
      }, 1000)
      let id = String(lastNumber + 1)
      if (!Number.isSafeInteger(lastNumber + 1)) id = crypto.randomUUID()
      const order = createOrder(current.cart, books, customer, id, new Date().toISOString())
      try { savePurchase(window.localStorage, order, current.orders) }
      catch { throw new Error(storageMessage) }
      setSnapshot({ cart: [], orders: [order, ...current.orders] })
      setError('')
      return order
    })
  }

  return (
    <ShopContext.Provider value={{
      ...snapshot,
      summary: summarizeCart(snapshot.cart, books),
      error, checkout,
      add: (book, quantity) => updateCart((cart) => addToCart(cart, book, quantity)),
      change: (id, quantity) => updateCart((cart) => setQuantity(cart, id, quantity, books)),
      remove: (id) => updateCart((cart) => cart.filter((line) => line.productId !== id)),
    }}>
      {children}
    </ShopContext.Provider>
  )
}

