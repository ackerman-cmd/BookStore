import { useEffect } from 'react'

const priceFormat = new Intl.NumberFormat('ru-RU', {
  style: 'currency', currency: 'RUB', maximumFractionDigits: 0,
})
const dateFormat = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'long', timeStyle: 'short' })

export function money(value: number) {
  return priceFormat.format(value)
}

export function dateTime(iso: string) {
  return dateFormat.format(new Date(iso))
}

export function useTitle(title: string) {
  useEffect(() => { document.title = `${title} — Переплёт` }, [title])
}

