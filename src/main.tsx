import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

const root = document.getElementById('root')
if (!root) throw new Error('В документе отсутствует корневой элемент приложения')

createRoot(root).render(
  <StrictMode>
    <BrowserRouter><h1>Книжный магазин «Переплёт»</h1></BrowserRouter>
  </StrictMode>,
)

