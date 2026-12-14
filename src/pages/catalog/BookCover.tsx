import type { Book } from '../../domain/types'
import './catalog.css'

const coverColors: Record<string, string> = {
  '#153b35': 'pine', '#b94435': 'coral', '#2c5482': 'blue', '#6e3045': 'wine',
  '#f6cb65': 'ochre', '#a3c4b5': 'mint', '#d7c3a3': 'sand',
}

function luminanceChannel(channel: number): number {
  const normalized = channel / 255
  return normalized <= .04045 ? normalized / 12.92 : ((normalized + .055) / 1.055) ** 2.4
}

export function BookCover({ book }: { book: Book }) {
  const color = coverColors[book.cover]
  const localCover = /^\/?covers\//.test(book.cover) && !book.cover.includes('..') && !book.cover.includes('\\')
  if (!color && localCover) {
    return <img className="book-cover-image" src={`/${book.cover.replace(/^\//, '')}`} alt={`Обложка книги «${book.title}»`} />
  }
  const customColor = /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(book.cover) ? book.cover : '#153b35'
  const hex = customColor.slice(1)
  const fullHex = hex.length === 3 ? hex.split('').map((digit) => digit + digit).join('') : hex
  const red = parseInt(fullHex.slice(0, 2), 16)
  const green = parseInt(fullHex.slice(2, 4), 16)
  const blue = parseInt(fullHex.slice(4, 6), 16)
  const luminance = luminanceChannel(red) * .2126 + luminanceChannel(green) * .7152 + luminanceChannel(blue) * .0722
  const foreground = luminance > .179 ? '#000000' : '#ffffff'
  return (
    <div className={`book-cover cover-${color ?? 'custom'}`} aria-hidden="true" style={color ? undefined : { backgroundColor: customColor, color: foreground }}>
      <span className="cover-author">{book.author}</span>
      <span className="cover-title">{book.title}</span>
      <span className="cover-art" />
      <span className="cover-publisher">Переплёт</span>
    </div>
  )
}
