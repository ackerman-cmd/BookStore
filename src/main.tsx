import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import './app/base.css'
import { Layout } from './app/Layout'
import { NotFound } from './app/NotFound'
import { ShopProvider } from './app/ShopProvider'
import { CatalogPage } from './pages/catalog/CatalogPage'
import { ProductPage } from './pages/catalog/ProductPage'
import { CartPage } from './pages/sales/CartPage'
import { CheckoutPage } from './pages/sales/CheckoutPage'
import { OrderPage } from './pages/sales/OrderPage'
import { OrdersPage } from './pages/sales/OrdersPage'

const root = document.getElementById('root')
if (!root) throw new Error('В документе отсутствует корневой элемент приложения')

createRoot(root).render(
  <StrictMode>
    <BrowserRouter useTransitions={false}>
      <ShopProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<CatalogPage />} />
            <Route path="product/:id" element={<ProductPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="order/:id" element={<OrderPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </ShopProvider>
    </BrowserRouter>
  </StrictMode>,
)
