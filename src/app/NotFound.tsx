import { Link } from 'react-router-dom'
import { useTitle } from './format'

export function NotFound() {
  useTitle('Страница не найдена')
  return (
    <section className="empty-state">
      <span className="error-number">404</span>
      <h1 className="page-title">Страница не найдена</h1>
      <p>Проверьте адрес или вернитесь к выбору книг.</p>
      <Link to="/" className="button">В каталог</Link>
    </section>
  )
}

