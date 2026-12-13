import { useEffect, useRef } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useShop } from './shop'

export function Layout() {
  const { summary, error } = useShop()
  const { pathname } = useLocation()
  const lastPath = useRef(pathname)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    }
  }, [pathname])

  return (
    <>
      <a className="skip" href="#content">К содержанию</a>
      <header className="masthead">
        <div className="shell masthead-inner">
          <Link to="/" className="wordmark" aria-label="Переплёт, перейти в каталог">
            <img src="/mark.svg" width="40" height="40" alt="" />
            <span>Переплёт</span>
          </Link>
          <nav aria-label="Магазин">
            <NavLink to="/" end>Каталог</NavLink>
            <NavLink to="/orders">Заказы</NavLink>
            <NavLink to="/cart" className="nav-cart">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 8.5h16l-1 12H5zM8 9V7a4 4 0 0 1 8 0v2"/></svg>
              Корзина <span className="cart-count" aria-label={`Количество книг: ${summary.quantity}`}>{summary.quantity}</span>
            </NavLink>
          </nav>
        </div>
      </header>
      <main className="shell" id="content" tabIndex={-1} ref={main}>
        {error && <p className="storage-error" role="alert">{error}</p>}
        <Outlet />
      </main>
    </>
  )
}
